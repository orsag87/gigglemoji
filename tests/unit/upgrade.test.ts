import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BONUS_KEYS, has } from '../../src/model/catalog';
import { validate } from '../../src/model/model';
import { isUnlocked, packsWaiting, type Progress } from '../../src/game/unlocks';
import type { Slot } from '../../src/model/types';

/** Every part and prize of v1 (the first version she used), dumped from main a8ab72a. */
const v1 = JSON.parse(readFileSync(new URL('./fixtures/v1-parts.json', import.meta.url), 'utf8')) as { ids: string[]; bonus: string[] };

describe('updating from v1 keeps her saves', () => {
  it('every v1 part still exists, so saved emojis keep loading', () => {
    expect(v1.ids.length).toBe(229);
    for (const k of v1.ids) {
      const [slot, id] = k.split(':') as [Slot, string];
      expect(has(slot, id), k).toBe(true);
    }
  });
  it('a saved emoji in the v1 format (no legs, no photo) still loads', () => {
    const saved = {
      v: 1, base: 'bunny', color: 'gold', eyes: 'hearts', brows: 'arch', mouth: 'grin',
      acc: { hat: { id: 'wizard', t: { x: 256, y: 90, scale: 1.2, rotate: 10, flip: true } }, hand: { id: 'thumbs_up', t: { x: 392, y: 412, scale: 1, rotate: 0, flip: false } } },
      order: ['hat', 'hand'], strokes: [{ color: '#ff4fa3', size: 14, erase: false, points: [10, 10, 40, 40] }],
    };
    expect(validate(saved)).toBe(true);
  });
  it('prizes she won stay unlocked, free parts stay free, and her levels and packs carry over', () => {
    for (const k of v1.bonus) expect(BONUS_KEYS, k).toContain(k);
    const v1Free = v1.ids.filter((k) => !v1.bonus.includes(k));
    expect(v1Free.filter((k) => BONUS_KEYS.includes(k))).toEqual([]);
    const p: Progress = { beaten: [1, 2, 3], packsEarned: 3, packsOpened: 2, unlocked: v1.bonus.slice(0, 4) };
    for (const k of p.unlocked) expect(isUnlocked(p, k)).toBe(true);
    expect(packsWaiting(p)).toBe(1);
  });
});
