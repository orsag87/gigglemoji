import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TILES } from '../../src/game/tiles';
import { SFX } from '../../src/fx/sound';
import { ACC } from '../../src/model/catalog';

const pub = (p: string) => new URL(`../../public/${p}`, import.meta.url);
const ANIM = ['fire', 'glowing_star', 'high_voltage', 'party_popper', 'partying_face', 'rocket', 'smiling_face_with_sunglasses', 'sparkling_heart', 'star-struck'];

describe('bundled assets (everything works offline)', () => {
  it('every puzzle tile picture is bundled, and the six are all different', () => {
    for (const t of TILES) expect(existsSync(pub(`fluent/${t.id}.png`)), t.id).toBe(true);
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
      for (const a of list) if ('img' in a && a.img) expect(existsSync(pub(`fluent/${a.img}.png`)), a.id).toBe(true);
  });
  it('extras has the new 3D stickers and at least 15 options', () => {
    const ids = ACC.extra.map((a) => a.id);
    for (const id of ['skull', 'alien', 'robot', 'hundred_points', 'rocket']) expect(ids).toContain(id);
    expect(ids.length).toBeGreaterThanOrEqual(15);
  });
});
