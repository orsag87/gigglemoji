import { describe, expect, it } from 'vitest';
import { BONUS_KEYS } from '../../src/model/catalog';
import { makeRng } from '../../src/model/model';
import { emptyProgress, highestUnlockedLevel, isUnlocked, lockedNotPromised, openPack, PACK_SIZE, packsWaiting, recordWin } from '../../src/game/unlocks';

describe('puzzle rewards', () => {
  it('locks only bonus parts at the start', () => {
    const p = emptyProgress();
    expect(isUnlocked(p, 'hat:crown')).toBe(true);
    expect(isUnlocked(p, 'hat:wizard')).toBe(false);
    expect(isUnlocked(p, 'color:gold')).toBe(false);
    expect(isUnlocked(p, 'base:gem')).toBe(false);
    expect(isUnlocked(p, 'base:round')).toBe(true);
  });

  it('has bonus parts in many tabs, enough for every level', () => {
    const slots = new Set(BONUS_KEYS.map((k) => k.split(':')[0]));
    for (const s of ['base', 'color', 'eyes', 'mouth', 'legs', 'hair', 'hat', 'effect', 'extra']) expect(slots.has(s)).toBe(true);
    expect(BONUS_KEYS.length).toBeGreaterThanOrEqual(20 * PACK_SIZE);
  });

  it('earns a pack for a first win and for replays while parts stay locked', () => {
    let p = emptyProgress();
    p = recordWin(p, 1).progress;
    expect(packsWaiting(p)).toBe(1);
    const again = recordWin(p, 1);
    expect(again.earned).toBe(true);
    expect(again.progress.beaten).toEqual([1]);
    expect(packsWaiting(again.progress)).toBe(2);
    expect(highestUnlockedLevel(p)).toBe(2);
  });

  it('stops earning packs once every locked part is promised', () => {
    let p = emptyProgress();
    let earned = 0;
    for (let i = 0; i < 100; i++) if (recordWin(p, 1).earned) (p = recordWin(p, 1).progress), earned++;
    expect(earned).toBe(Math.ceil(BONUS_KEYS.length / PACK_SIZE));
    expect(lockedNotPromised(p)).toBeLessThanOrEqual(0);
    const last = recordWin(p, 2);
    expect(last.earned).toBe(false);
    expect(last.progress.beaten).toEqual([1, 2]);
  });

  it('opening a pack unlocks new parts; nothing happens without a pack', () => {
    const p = emptyProgress();
    expect(openPack(p).items).toEqual([]);
    const won = recordWin(p, 1).progress;
    const r = openPack(won, makeRng(7));
    expect(r.items.length).toBe(PACK_SIZE);
    for (const k of r.items) expect(isUnlocked(r.progress, k)).toBe(true);
    expect(packsWaiting(r.progress)).toBe(0);
  });

  it('levels then replays unlock every bonus part with no repeats', () => {
    let p = emptyProgress();
    const got: string[] = [];
    for (let i = 1; i <= 40; i++) {
      p = recordWin(p, Math.min(20, i)).progress;
      const r = openPack(p, makeRng(i));
      got.push(...r.items);
      p = r.progress;
    }
    expect(new Set(got).size).toBe(got.length);
    expect(got.sort()).toEqual([...BONUS_KEYS].sort());
    expect(BONUS_KEYS.every((k) => isUnlocked(p, k))).toBe(true);
  });
});
