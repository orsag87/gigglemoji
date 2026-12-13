import { describe, expect, it } from 'vitest';
import { findGroups, findMatches, findMove, hasMove, isValidSwap, makeMove, newBoard, resolve, shuffle, type Board } from '../../src/game/engine';
import { applyResult, LEVELS, startLevel } from '../../src/game/levels';
import { makeRng } from '../../src/model/model';

let id = 1000;
const B = (rows: number[][]): Board => rows.map((r) => r.map((kind) => ({ id: id++, kind })));
const kinds = (b: Board) => b.map((r) => r.map((c) => c.kind));

describe('match detection', () => {
  it('finds horizontal, vertical and long lines', () => {
    const b = B([
      [0, 0, 0, 1],
      [2, 3, 4, 1],
      [2, 4, 3, 1],
      [2, 1, 1, 1],
    ]);
    const g = findGroups(b);
    expect(g.length).toBe(4); // row0, row3 (3 long), col0, col3 (4 long)
    expect(g.some((x) => x.length === 4)).toBe(true);
    expect(findMatches(b).length).toBe(3 + 3 + 3 + 4 - 1); // corner (3,3) shared
  });
  it('finds nothing on a calm board', () => {
    expect(findMatches(B([[0, 1, 0], [1, 0, 1], [0, 1, 0]]))).toEqual([]);
  });
});

describe('swap rules', () => {
  const b = B([
    [0, 1, 0, 2],
    [1, 0, 2, 1],
    [2, 2, 1, 0],
  ]);
  it('only adjacent swaps that make a match are allowed', () => {
    expect(isValidSwap(b, { r: 0, c: 1 }, { r: 1, c: 1 })).toBe(true); // brings 0 into row 0: 0 0 0
    expect(isValidSwap(b, { r: 0, c: 0 }, { r: 2, c: 3 })).toBe(false); // not neighbours
    expect(isValidSwap(b, { r: 0, c: 0 }, { r: 1, c: 1 })).toBe(false); // diagonal
    expect(isValidSwap(b, { r: 0, c: 0 }, { r: 0, c: 2 })).toBe(false);
    expect(isValidSwap(b, { r: 1, c: 3 }, { r: 2, c: 3 })).toBe(false); // no match made
  });
  it('an invalid swap changes nothing and uses no move', () => {
    const r = makeMove(b, { r: 1, c: 3 }, { r: 2, c: 3 }, 3, makeRng(1));
    expect(r.ok).toBe(false);
    expect(r.final).toBe(b);
    const s = startLevel(LEVELS[0]);
    expect(applyResult(s, r)).toBe(s);
  });
});

describe('new boards', () => {
  it('never start with a match and always have a move (500 boards)', () => {
    for (let seed = 1; seed <= 500; seed++) {
      const b = newBoard(7, 7, seed % 2 ? 5 : 6, makeRng(seed));
      expect(findMatches(b)).toEqual([]);
      expect(hasMove(b)).toBe(true);
      expect(new Set(b.flat().map((c) => c.id)).size).toBe(49);
    }
  });
});

describe('cascades', () => {
  it('falling tiles make a second match (combo 2)', () => {
    const b = B([
      [1, 2, 3, 4],
      [0, 3, 4, 1],
      [2, 0, 0, 0],
      [3, 1, 2, 1],
      [4, 2, 3, 1],
    ]);
    const vals = [0.1, 0.5, 0.3, 0.7, 0.9, 0.2, 0.6, 0.4];
    let i = 0;
    const rng = () => vals[i++ % vals.length];
    const r = resolve(b, 5, rng);
    expect(r.steps.length).toBeGreaterThanOrEqual(2);
    expect(r.steps[0].combo).toBe(1);
    expect(r.steps[1].combo).toBe(2);
    expect(r.steps[0].cleared.map((c) => c.kind)).toEqual([0, 0, 0]);
    expect(r.steps[1].cleared.every((c) => c.kind === 1)).toBe(true);
    // tiles fell: the 3 that sat in row 1 col 1 is now in row 2
    expect(r.steps[0].board[2][1].kind).toBe(3);
    expect(findMatches(r.final)).toEqual([]);
    expect(hasMove(r.final)).toBe(true);
  });

  it('a real move resolves to a calm board with a move left (300 games)', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const rng = makeRng(seed);
      let b = newBoard(7, 7, 6, rng);
      for (let k = 0; k < 10; k++) {
        const mv = findMove(b)!;
        const r = makeMove(b, mv[0], mv[1], 6, rng);
        expect(r.ok).toBe(true);
        expect(findMatches(r.final)).toEqual([]);
        expect(hasMove(r.final)).toBe(true);
        b = r.final;
      }
    }
  });
});

describe('shuffle when stuck', () => {
  const dead = B(Array.from({ length: 7 }, (_, r) => Array.from({ length: 7 }, (_, c) => (r + c) % 3)));
  it('the stripe board really has no moves', () => {
    expect(findMatches(dead)).toEqual([]);
    expect(hasMove(dead)).toBe(false);
  });
  it('shuffles into a playable board with the same tiles', () => {
    const s = shuffle(dead, makeRng(3));
    expect(findMatches(s)).toEqual([]);
    expect(hasMove(s)).toBe(true);
    expect(kinds(s).flat().sort()).toEqual(kinds(dead).flat().sort());
  });
  it('resolve auto-shuffles when no move is left', () => {
    const r = resolve(dead, 3, makeRng(4));
    expect(r.shuffled).toBe(true);
    expect(hasMove(r.final)).toBe(true);
  });
});

describe('levels', () => {
  it('has 20 levels with goals and move limits', () => {
    expect(LEVELS.length).toBe(20);
    for (const l of LEVELS) {
      expect(l.moves).toBeGreaterThan(0);
      expect(l.goals.length).toBeGreaterThan(0);
      for (const g of l.goals) expect(g.kind).toBeLessThan(l.kinds);
    }
  });
  const fake = (groups: number, cleared: number[]) => ({ ok: true, steps: [{ groups, combo: 1, spawned: [], board: [], cleared: cleared.map((kind) => ({ r: 0, c: 0, id: 0, kind })) }], final: [], shuffled: false });
  it('wins when the goals are met', () => {
    let s = startLevel(LEVELS[0]); // 4 lines
    for (let i = 0; i < 3; i++) s = applyResult(s, fake(1, [0, 0, 0]));
    expect(s.status).toBe('playing');
    s = applyResult(s, fake(1, [2, 2, 2]));
    expect(s.status).toBe('won');
    expect(s.movesLeft).toBe(LEVELS[0].moves - 4);
  });
  it('counts only the right face for collect goals and loses when out of moves', () => {
    let s = startLevel(LEVELS[1]); // collect 9 of kind 0 in 15
    s = applyResult(s, fake(1, [1, 1, 1]));
    expect(s.got[0]).toBe(0);
    s = applyResult(s, fake(1, [0, 0, 0]));
    expect(s.got[0]).toBe(3);
    for (let i = 0; i < 13; i++) s = applyResult(s, fake(1, [3, 3, 3]));
    expect(s.movesLeft).toBe(0);
    expect(s.status).toBe('lost');
  });
  it('level 1 can be won by just making moves (real engine)', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const rng = makeRng(seed);
      const L = LEVELS[0];
      let b = newBoard(7, 7, L.kinds, rng);
      let s = startLevel(L);
      while (s.status === 'playing') {
        const mv = findMove(b)!;
        const r = makeMove(b, mv[0], mv[1], L.kinds, rng);
        s = applyResult(s, r);
        b = r.final;
      }
      expect(s.status).toBe('won');
    }
  });
});
