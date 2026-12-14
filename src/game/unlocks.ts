import { BONUS_KEYS } from '../model/catalog';
import type { Rng } from '../model/model';

export interface Progress {
  /** level numbers she has beaten at least once */
  beaten: number[];
  packsEarned: number;
  packsOpened: number;
  /** bonus part keys like "hat:wizard" */
  unlocked: string[];
}

export const emptyProgress = (): Progress => ({ beaten: [], packsEarned: 0, packsOpened: 0, unlocked: [] });

const BONUS = new Set(BONUS_KEYS);

export const isBonus = (k: string) => BONUS.has(k);
export const isUnlocked = (p: Progress, k: string) => !BONUS.has(k) || p.unlocked.includes(k);
export const packsWaiting = (p: Progress) => Math.max(0, p.packsEarned - p.packsOpened);
export const highestUnlockedLevel = (p: Progress) => Math.min(20, (p.beaten.length ? Math.max(...p.beaten) : 0) + 1);

/** Parts in one Mystery Pack. */
export const PACK_SIZE = 3;
/** Parts still locked that no waiting pack will give. */
export const lockedNotPromised = (p: Progress) => BONUS_KEYS.filter((k) => !p.unlocked.includes(k)).length - packsWaiting(p) * PACK_SIZE;

/** Every win earns a Mystery Pack while parts are still locked (first wins and replays alike). */
export function recordWin(p: Progress, level: number): { progress: Progress; earned: boolean } {
  const first = !p.beaten.includes(level);
  const earned = lockedNotPromised(p) > 0;
  if (!first && !earned) return { progress: p, earned: false };
  return {
    progress: { ...p, beaten: first ? [...p.beaten, level].sort((a, b) => a - b) : p.beaten, packsEarned: p.packsEarned + (earned ? 1 : 0) },
    earned,
  };
}

/** How many parts the next pack holds. */
export const packSize = (_opened: number) => PACK_SIZE;

/** Open one waiting pack. Returns the newly unlocked part keys (empty if she already has everything). */
export function openPack(p: Progress, rng: Rng = Math.random): { progress: Progress; items: string[] } {
  if (packsWaiting(p) <= 0) return { progress: p, items: [] };
  const locked = BONUS_KEYS.filter((k) => !p.unlocked.includes(k));
  const items: string[] = [];
  const n = Math.min(packSize(p.packsOpened), locked.length);
  for (let i = 0; i < n; i++) {
    const j = Math.floor(rng() * locked.length) % locked.length;
    items.push(locked.splice(j, 1)[0]);
  }
  return { progress: { ...p, packsOpened: p.packsOpened + 1, unlocked: [...p.unlocked, ...items] }, items };
}
