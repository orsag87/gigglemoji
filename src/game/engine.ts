// Match-3 engine. Pure functions, no DOM, so it is easy to test.
import type { Rng } from '../model/model';

export interface Cell {
  id: number;
  kind: number;
}
export type Board = Cell[][]; // board[row][col]
export interface Pos {
  r: number;
  c: number;
}

export interface Cleared extends Pos {
  id: number;
  kind: number;
}
export interface Step {
  cleared: Cleared[];
  /** number of separate lines of 3+ in this step */
  groups: number;
  /** cascade number, 1 for the first clear */
  combo: number;
  /** board after the clear, fall and refill */
  board: Board;
  /** ids of tiles that are new this step */
  spawned: number[];
}
export interface MoveResult {
  ok: boolean;
  swapped?: Board;
  steps: Step[];
  final: Board;
  shuffled: boolean;
}

let nextId = 1;
const newCell = (kind: number): Cell => ({ id: nextId++, kind });

export const rows = (b: Board) => b.length;
export const cols = (b: Board) => b[0]?.length ?? 0;
export const copy = (b: Board): Board => b.map((row) => row.map((c) => ({ ...c })));
export const adjacent = (a: Pos, b: Pos) => Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;
const inside = (b: Board, p: Pos) => p.r >= 0 && p.c >= 0 && p.r < rows(b) && p.c < cols(b);

export function swap(b: Board, a: Pos, c: Pos): Board {
  const n = copy(b);
  const t = n[a.r][a.c];
  n[a.r][a.c] = n[c.r][c.c];
  n[c.r][c.c] = t;
  return n;
}

/** All horizontal and vertical runs of 3 or more of the same kind. */
export function findGroups(b: Board): Pos[][] {
  const groups: Pos[][] = [];
  const R = rows(b), C = cols(b);
  for (let r = 0; r < R; r++) {
    let start = 0;
    for (let c = 1; c <= C; c++) {
      if (c < C && b[r][c].kind === b[r][start].kind) continue;
      if (c - start >= 3) groups.push(Array.from({ length: c - start }, (_, i) => ({ r, c: start + i })));
      start = c;
    }
  }
  for (let c = 0; c < C; c++) {
    let start = 0;
    for (let r = 1; r <= R; r++) {
      if (r < R && b[r][c].kind === b[start][c].kind) continue;
      if (r - start >= 3) groups.push(Array.from({ length: r - start }, (_, i) => ({ r: start + i, c })));
      start = r;
    }
  }
  return groups;
}

export function findMatches(b: Board): Pos[] {
  const seen = new Set<string>();
  const out: Pos[] = [];
  for (const g of findGroups(b))
    for (const p of g) {
      const k = `${p.r},${p.c}`;
      if (!seen.has(k)) {
        seen.add(k);
        out.push(p);
      }
    }
  return out;
}

/** Would swapping these two make a match? */
export function isValidSwap(b: Board, a: Pos, c: Pos): boolean {
  if (!inside(b, a) || !inside(b, c) || !adjacent(a, c)) return false;
  if (b[a.r][a.c].kind === b[c.r][c.c].kind) return false;
  return findMatches(swap(b, a, c)).length > 0;
}

/** First swap that makes a match, or null. */
export function findMove(b: Board): [Pos, Pos] | null {
  for (let r = 0; r < rows(b); r++)
    for (let c = 0; c < cols(b); c++) {
      const a = { r, c };
      for (const d of [{ r, c: c + 1 }, { r: r + 1, c }]) if (isValidSwap(b, a, d)) return [a, d];
    }
  return null;
}
export const hasMove = (b: Board) => findMove(b) !== null;

function randomKindAvoiding(b: (Cell | null)[][], r: number, c: number, kinds: number, rng: Rng): number {
  const bad = new Set<number>();
  if (c >= 2 && b[r][c - 1] && b[r][c - 2] && b[r][c - 1]!.kind === b[r][c - 2]!.kind) bad.add(b[r][c - 1]!.kind);
  if (r >= 2 && b[r - 1][c] && b[r - 2][c] && b[r - 1][c]!.kind === b[r - 2][c]!.kind) bad.add(b[r - 1][c]!.kind);
  const ok = Array.from({ length: kinds }, (_, i) => i).filter((k) => !bad.has(k));
  return ok[Math.floor(rng() * ok.length) % ok.length];
}

/** A fresh board with no matches and at least one possible move. */
export function newBoard(R: number, C: number, kinds: number, rng: Rng): Board {
  for (let attempt = 0; attempt < 200; attempt++) {
    const b: (Cell | null)[][] = Array.from({ length: R }, () => Array<Cell | null>(C).fill(null));
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) b[r][c] = newCell(randomKindAvoiding(b, r, c, kinds, rng));
    const board = b as Board;
    if (findMatches(board).length === 0 && hasMove(board)) return board;
  }
  throw new Error('could not make a board');
}

/** Mix the tiles until there is no match and at least one move. */
export function shuffle(b: Board, rng: Rng): Board {
  const cells = b.flat();
  for (let attempt = 0; attempt < 500; attempt++) {
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    const n: Board = b.map((row, r) => row.map((_, c) => ({ ...cells[r * cols(b) + c] })));
    if (findMatches(n).length === 0 && hasMove(n)) return n;
  }
  const kinds = Math.max(...cells.map((c) => c.kind)) + 1;
  return newBoard(rows(b), cols(b), Math.max(kinds, 3), rng);
}

/** Clear matches, let tiles fall, refill from the top; repeat until calm. */
export function resolve(start: Board, kinds: number, rng: Rng): { steps: Step[]; final: Board; shuffled: boolean } {
  let b = copy(start);
  const steps: Step[] = [];
  for (let combo = 1; combo < 100; combo++) {
    const groups = findGroups(b);
    if (!groups.length) break;
    const matched = findMatches(b);
    const cleared: Cleared[] = matched.map((p) => ({ ...p, id: b[p.r][p.c].id, kind: b[p.r][p.c].kind }));
    const gone = new Set(matched.map((p) => `${p.r},${p.c}`));
    const n: Board = b.map((row) => row.map((c) => ({ ...c })));
    const spawned: number[] = [];
    for (let c = 0; c < cols(b); c++) {
      const keep: Cell[] = [];
      for (let r = rows(b) - 1; r >= 0; r--) if (!gone.has(`${r},${c}`)) keep.push(b[r][c]);
      for (let r = rows(b) - 1, i = 0; r >= 0; r--, i++) {
        if (i < keep.length) n[r][c] = { ...keep[i] };
        else {
          const cell = newCell(Math.floor(rng() * kinds) % kinds);
          spawned.push(cell.id);
          n[r][c] = cell;
        }
      }
    }
    b = n;
    steps.push({ cleared, groups: groups.length, combo, board: copy(b), spawned });
  }
  let shuffled = false;
  if (!hasMove(b)) {
    b = shuffle(b, rng);
    shuffled = true;
  }
  return { steps, final: b, shuffled };
}

/** Try to swap two tiles. Invalid swaps change nothing. */
export function makeMove(b: Board, a: Pos, c: Pos, kinds: number, rng: Rng): MoveResult {
  if (!isValidSwap(b, a, c)) return { ok: false, steps: [], final: b, shuffled: false };
  const swapped = swap(b, a, c);
  const { steps, final, shuffled } = resolve(swapped, kinds, rng);
  return { ok: true, swapped, steps, final, shuffled };
}
