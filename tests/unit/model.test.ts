import { describe, expect, it } from 'vitest';
import { ACC, BONUS_KEYS, OPTIONS } from '../../src/model/catalog';
import { applyOption, defaultModel, deserialize, makeRng, moveLayer, randomModel, removeAcc, serialize, setTransform, validate } from '../../src/model/model';
import { layers, strokesSvg, toSvg } from '../../src/model/render';
import { PACKS } from '../../src/model/packs';
import { ACC_SLOTS, type Slot } from '../../src/model/types';

describe('catalog', () => {
  it('has at least 15 choices in every category', () => {
    for (const [slot, list] of Object.entries(OPTIONS)) {
      const real = list.filter((o) => o.id !== 'none' && !o.bonus);
      expect(real.length, slot).toBeGreaterThanOrEqual(15);
    }
  });
  it('has unique ids per category and 30 puzzle rewards', () => {
    for (const list of Object.values(OPTIONS)) expect(new Set(list.map((o) => o.id)).size).toBe(list.length);
    expect(BONUS_KEYS.length).toBe(30);
  });
  it('every part draws without throwing', () => {
    for (const slot of Object.keys(OPTIONS) as Slot[])
      for (const o of OPTIONS[slot]) {
        const svg = toSvg(applyOption(defaultModel(), slot, o.id));
        expect(svg.startsWith('<svg')).toBe(true);
        expect(svg).not.toContain('undefined');
        expect(svg).not.toContain('NaN');
      }
  });
});

describe('layer model', () => {
  it('starts valid', () => expect(validate(defaultModel())).toBe(true));

  it('applies face parts and refuses unknown ids', () => {
    const m = applyOption(defaultModel(), 'eyes', 'hearts');
    expect(m.eyes).toBe('hearts');
    expect(applyOption(m, 'eyes', 'nope').eyes).toBe('hearts');
  });

  it('adds accessories as layers with their default spot, replaces within a category, removes with none', () => {
    let m = applyOption(defaultModel(), 'hat', 'crown');
    m = applyOption(m, 'glasses', 'heart');
    expect(m.order).toEqual(['hat', 'glasses']);
    expect(m.acc.hat!.t).toEqual(ACC.hat.find((p) => p.id === 'crown')!.t);
    m = applyOption(m, 'hat', 'party');
    expect(m.order).toEqual(['hat', 'glasses']);
    expect(m.acc.hat!.id).toBe('party');
    m = applyOption(m, 'hat', 'none');
    expect(m.order).toEqual(['glasses']);
    expect(m.acc.hat).toBeUndefined();
    expect(validate(m)).toBe(true);
  });

  it('moves layers up and down and removes them', () => {
    let m = applyOption(applyOption(applyOption(defaultModel(), 'hat', 'crown'), 'hand', 'thumbs_up'), 'extra', 'blush');
    m = moveLayer(m, 'extra', -1);
    expect(m.order).toEqual(['hat', 'extra', 'hand']);
    expect(moveLayer(m, 'hat', -1).order).toEqual(m.order); // already at bottom
    m = removeAcc(m, 'extra');
    expect(m.order).toEqual(['hat', 'hand']);
  });

  it('keeps transforms in safe ranges and does not change the original', () => {
    const a = applyOption(defaultModel(), 'hat', 'crown');
    const b = setTransform(a, 'hat', { scale: 99, rotate: 370, x: 5000, flip: true });
    expect(b.acc.hat!.t).toMatchObject({ scale: 4, rotate: 10, x: 600, flip: true });
    expect(a.acc.hat!.t.scale).toBe(1);
  });

  it('rejects broken models', () => {
    const m = applyOption(defaultModel(), 'hat', 'crown');
    expect(validate({ ...m, base: 'dragon' })).toBe(false);
    expect(validate({ ...m, order: [] })).toBe(false);
    expect(validate({ ...m, acc: { hat: { id: 'crown', t: { ...m.acc.hat!.t, scale: NaN } } } })).toBe(false);
    expect(validate({ ...m, strokes: [{ color: '#000', size: 4, erase: false, points: [1, 2, 3] }] })).toBe(false);
    expect(validate(null)).toBe(false);
  });

  it('round-trips through JSON exactly', () => {
    let m = applyOption(applyOption(defaultModel(), 'hat', 'wizard'), 'effect', 'sparkles');
    m = setTransform(m, 'hat', { x: 123.4, rotate: -33, flip: true });
    m.strokes.push({ color: '#ff4fa3', size: 14, erase: false, points: [10, 20, 30, 40] }, { color: '#000', size: 6, erase: true, points: [15, 25] });
    expect(deserialize(serialize(m))).toEqual(m);
    expect(deserialize('{bad json')).toBeNull();
  });

  it('Random always makes a valid emoji and only uses unlocked parts', () => {
    const locked = new Set(BONUS_KEYS);
    for (let seed = 1; seed <= 2000; seed++) {
      const m = randomModel(makeRng(seed), (k) => !locked.has(k));
      expect(validate(m), `seed ${seed}`).toBe(true);
      for (const s of ['base', 'color', 'eyes', 'brows', 'mouth'] as const) expect(locked.has(`${s}:${m[s]}`)).toBe(false);
      for (const s of m.order) expect(locked.has(`${s}:${m.acc[s]!.id}`)).toBe(false);
    }
  });

  it('every premade pack emoji and puzzle tile is valid', () => {
    for (const p of PACKS) for (const it of p.items) expect(validate(it.model), it.name).toBe(true);
  });

  it('renders base, face, each accessory and drawing as separate layers in order', () => {
    let m = applyOption(applyOption(defaultModel(), 'glasses', 'round'), 'hand', 'waving_hand');
    m.strokes.push({ color: '#ff0000', size: 10, erase: false, points: [1, 1, 50, 50] });
    const ls = layers(m, 't_');
    expect(ls.map((l) => l.kind)).toEqual(['svg', 'svg', 'svg', 'img', 'svg']);
    expect((ls[3] as { src: string }).src).toContain('fluent/waving_hand.png');
  });

  it('eraser strokes mask only what was drawn before them', () => {
    const svg = strokesSvg(
      [
        { color: '#f00', size: 10, erase: false, points: [0, 0, 10, 10] },
        { color: '#000', size: 10, erase: true, points: [5, 5] },
        { color: '#0f0', size: 10, erase: false, points: [20, 20, 30, 30] },
      ],
      'p_',
    );
    expect(svg).toContain('<mask id="p_m1"');
    expect(svg.indexOf('stroke="#f00"')).toBeGreaterThan(svg.indexOf('<g mask="url(#p_m1)">'));
    expect(svg.indexOf('stroke="#0f0"')).toBeGreaterThan(svg.lastIndexOf('</g>'));
  });

  it('accessory slots list matches the model', () => expect([...ACC_SLOTS].sort()).toEqual(Object.keys(ACC).sort()));
});
