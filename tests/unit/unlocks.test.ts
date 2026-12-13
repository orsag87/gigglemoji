import { describe, expect, it } from 'vitest';
import { BONUS_KEYS } from '../../src/model/catalog';
import { makeRng } from '../../src/model/model';
import { emptyProgress, highestUnlockedLevel, isUnlocked, openPack, packsWaiting, recordWin } from '../../src/game/unlocks';

describe('puzzle rewards', () => {
  it('locks only bonus parts at the start', () => {
    const p = emptyProgress();
    expect(isUnlocked(p, 'hat:crown')).toBe(true);
    expect(isUnlocked(p, 'hat:wizard')).toBe(false);
    expect(isUnlocked(p, 'color:gold')).toBe(false);
  });

  it('earns one pack the first time a level is won', () => {
    let p = emptyProgress();
    p = recordWin(p, 1).progress;
    expect(packsWaiting(p)).toBe(1);
    const again = recordWin(p, 1);
    expect(again.earned).toBe(false);
    expect(packsWaiting(again.progress)).toBe(1);
    expect(highestUnlockedLevel(p)).toBe(2);
  });

  it('opening a pack unlocks new parts; nothing happens without a pack', () => {
    const p = emptyProgress();
    expect(openPack(p).items).toEqual([]);
    const won = recordWin(p, 1).progress;
    const r = openPack(won, makeRng(7));
    expect(r.items.length).toBe(2);
    for (const k of r.items) expect(isUnlocked(r.progress, k)).toBe(true);
    expect(packsWaiting(r.progress)).toBe(0);
  });

  it('all 20 levels unlock all 30 parts with no repeats', () => {
    let p = emptyProgress();
    const got: string[] = [];
    for (let lv = 1; lv <= 20; lv++) {
      p = recordWin(p, lv).progress;
      const r = openPack(p, makeRng(lv));
      got.push(...r.items);
      p = r.progress;
    }
    expect(new Set(got).size).toBe(got.length);
    expect(got.sort()).toEqual([...BONUS_KEYS].sort());
    expect(BONUS_KEYS.every((k) => isUnlocked(p, k))).toBe(true);
  });
});
