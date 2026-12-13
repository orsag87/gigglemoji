import type { MoveResult } from './engine';

/** kind -1 means "any tile". type 'lines' counts lines of 3+, 'collect' counts tiles. */
export interface Goal {
  type: 'collect' | 'lines';
  kind: number;
  count: number;
}
export interface Level {
  n: number;
  moves: number;
  kinds: number;
  goals: Goal[];
}

const C = (kind: number, count: number): Goal => ({ type: 'collect', kind, count });
const Ln = (count: number): Goal => ({ type: 'lines', kind: -1, count });

export const LEVELS: Level[] = [
  { n: 1, moves: 15, kinds: 5, goals: [Ln(4)] },
  { n: 2, moves: 15, kinds: 5, goals: [C(0, 9)] },
  { n: 3, moves: 16, kinds: 5, goals: [C(1, 12)] },
  { n: 4, moves: 15, kinds: 5, goals: [Ln(8)] },
  { n: 5, moves: 18, kinds: 5, goals: [C(2, 10), C(3, 10)] },
  { n: 6, moves: 18, kinds: 5, goals: [C(-1, 60)] },
  { n: 7, moves: 18, kinds: 6, goals: [C(4, 12)] },
  { n: 8, moves: 18, kinds: 6, goals: [Ln(10)] },
  { n: 9, moves: 20, kinds: 6, goals: [C(0, 12), C(5, 12)] },
  { n: 10, moves: 20, kinds: 6, goals: [C(-1, 75)] },
  { n: 11, moves: 20, kinds: 6, goals: [C(1, 15)] },
  { n: 12, moves: 20, kinds: 6, goals: [Ln(12)] },
  { n: 13, moves: 22, kinds: 6, goals: [C(2, 14), C(4, 14)] },
  { n: 14, moves: 20, kinds: 6, goals: [C(3, 18)] },
  { n: 15, moves: 22, kinds: 6, goals: [C(-1, 90)] },
  { n: 16, moves: 22, kinds: 6, goals: [C(0, 14), C(1, 14), C(2, 14)] },
  { n: 17, moves: 22, kinds: 6, goals: [Ln(16)] },
  { n: 18, moves: 24, kinds: 6, goals: [C(5, 22)] },
  { n: 19, moves: 24, kinds: 6, goals: [C(3, 16), C(4, 16), C(5, 16)] },
  { n: 20, moves: 25, kinds: 6, goals: [C(-1, 120), Ln(14)] },
];

export interface PlayState {
  level: Level;
  movesLeft: number;
  got: number[];
  status: 'playing' | 'won' | 'lost';
}

export const startLevel = (level: Level): PlayState => ({ level, movesLeft: level.moves, got: level.goals.map(() => 0), status: 'playing' });

export const goalsMet = (s: PlayState) => s.level.goals.every((g, i) => s.got[i] >= g.count);

/** Count a finished move toward the goals and decide win / lose. */
export function applyResult(s: PlayState, res: MoveResult): PlayState {
  if (!res.ok || s.status !== 'playing') return s;
  const got = [...s.got];
  for (const step of res.steps)
    s.level.goals.forEach((g, i) => {
      if (g.type === 'lines') got[i] += step.groups;
      else got[i] += step.cleared.filter((c) => g.kind === -1 || c.kind === g.kind).length;
    });
  const next: PlayState = { ...s, got, movesLeft: s.movesLeft - 1 };
  if (goalsMet(next)) next.status = 'won';
  else if (next.movesLeft <= 0) next.status = 'lost';
  return next;
}
