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

/** Winning a level for the first time earns one Mystery Pack. */
export function recordWin(p: Progress, level: number): { progress: Progress; earned: boolean } {
  if (p.beaten.includes(level)) return { progress: p, earned: false };
  return { progress: { ...p, beaten: [...p.beaten, level].sort((a, b) => a - b), packsEarned: p.packsEarned + 1 }, earned: true };
}

/** How many parts the next pack holds: 2 for the first ten packs, then 1 (30 parts over 20 levels). */
export const packSize = (opened: number) => (opened < 10 ? 2 : 1);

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
