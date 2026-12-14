import { existsSync, readdirSync } from 'node:fs';
import { BASES } from '../../src/art/bases';
import { describe, expect, it } from 'vitest';
import { TILES } from '../../src/game/tiles';
import { SFX } from '../../src/fx/sound';
import { ACC } from '../../src/model/catalog';

const pub = (p: string) => new URL(`../../public/${p}`, import.meta.url);
const ANIM = ['fire', 'glowing_star', 'high_voltage', 'party_popper', 'partying_face', 'rocket', 'smiling_face_with_sunglasses', 'sparkling_heart', 'star-struck'];

describe('bundled assets (everything works offline)', () => {
  it('every puzzle tile picture is bundled, and the six are all different', () => {
    for (const t of TILES) expect(existsSync(pub(`fluent/w/${t.id}.webp`)), t.id).toBe(true);
    expect(new Set(TILES.map((t) => t.id)).size).toBe(6);
  });
  it('every sound is bundled', () => {
    for (const s of SFX) expect(existsSync(pub(`sfx/${s}.mp3`)), s).toBe(true);
    expect(existsSync(pub('sfx/LICENSE-kenney.txt'))).toBe(true);
  });
  it('every animated emoji is bundled', () => {
    for (const a of ANIM) expect(existsSync(pub(`fluent/anim/${a}.webp`)), a).toBe(true);
  });
  it('every Fluent accessory picture is bundled', () => {
    for (const list of Object.values(ACC))
      for (const a of list) if ('img' in a && a.img) expect(existsSync(pub(`fluent/w/${a.img}.webp`)), a.id).toBe(true);
  });
  it('every 3D face picture is bundled', () => {
    const faces = BASES.filter((b) => b.img);
    expect(faces.length).toBeGreaterThan(50);
    for (const b of faces) expect(existsSync(pub(`fluent/w/${b.img}.webp`)), b.id).toBe(true);
  });
  it('every picture the screens use directly is bundled as WebP (no PNG copies left)', () => {
    for (const n of ['wrapped_gift', 'sparkles', 'crown', 'waving_hand', 'lollipop', 'red_heart', 'pink_heart', 'sparkling_heart', 'fire', 'glowing_star', 'hundred_points', 'high_voltage', 'party_popper', 'rocket', 'smiling_face_with_sunglasses'])
      expect(existsSync(pub(`fluent/w/${n}.webp`)), n).toBe(true);
    expect(readdirSync(pub('fluent/')).filter((f) => f.endsWith('.png'))).toEqual([]);
  });
  it('extras has the new 3D stickers and at least 15 options', () => {
    const ids = ACC.extra.map((a) => a.id);
    for (const id of ['skull', 'alien', 'robot', 'hundred_points', 'rocket']) expect(ids).toContain(id);
    expect(ids.length).toBeGreaterThanOrEqual(15);
  });
});
