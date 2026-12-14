import { useEffect, useRef, useState, type PointerEvent as RPE } from 'react';
import { useApp } from '../App';
import { Noodle } from '../components/Cat';
import { EmojiView } from '../components/EmojiView';
import { Icon } from '../components/Icons';
import { HeartBurst, Modal, MuteButton, TopBar } from '../components/Ui';
import { animUrl, confettiBurst } from '../fx/fx';
import { play as sfx } from '../fx/sound';
import { adjacent, makeMove, newBoard, type Board, type Pos } from '../game/engine';
import { applyResult, LEVELS, startLevel, type PlayState } from '../game/levels';
import { highestUnlockedLevel, openPack, packsWaiting, recordWin } from '../game/unlocks';
import { OPTIONS } from '../model/catalog';
import { applyOption, defaultModel } from '../model/model';
import { TILE_NAMES, tileUrl } from '../game/tiles';
import type { Slot } from '../model/types';

const SIZE = 7;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const T = (ms: number) => (reduced() ? 30 : ms);

export function Puzzle({ level }: { level: number }) {
  const lv = LEVELS.find((l) => l.n === level);
  return lv ? <Game n={level} /> : <LevelMap />;
}

// ------------------------------------------------------------------ level map
function LevelMap() {
  const { go, progress } = useApp();
  const [opening, setOpening] = useState(false);
  const top = highestUnlockedLevel(progress);
  const waiting = packsWaiting(progress);
  return (
    <main className="puzzle screen">
      <TopBar title="Puzzle" onBack={() => go('/')} />
      <Noodle tips={['Match 3 or more. Chain combos for huge cascades.', 'Swipe a tile to swap it.', 'Every win drops a Mystery Pack until you have all the prizes.']} size={96} />
      {waiting > 0 && (
        <button className="pill sun big mystery-btn" onClick={() => setOpening(true)} data-testid="open-mystery" data-sfx="open">
          <img src={`${import.meta.env.BASE_URL}fluent/w/wrapped_gift.webp`} alt="" width={40} height={40} /> Open Mystery Pack ({waiting})
        </button>
      )}
      <div className="level-grid">
        {LEVELS.map((l) => {
          const beaten = progress.beaten.includes(l.n);
          const locked = l.n > top;
          return (
            <button
              key={l.n}
              className={`level ${beaten ? 'beaten' : ''} ${l.n === top && !beaten ? 'next' : ''}`}
              disabled={locked}
              onClick={() => go(`/puzzle/${l.n}`)}
              aria-label={`Level ${l.n}${beaten ? ', done' : locked ? ', locked' : ''}`}
              data-testid={`level-${l.n}`}
            >
              {locked ? Icon.lock(22) : <span>{l.n}</span>}
              {beaten && <i className="level-star" aria-hidden="true">{Icon.star(18)}</i>}
            </button>
          );
        })}
      </div>
      {opening && <MysteryPack onClose={() => setOpening(false)} />}
    </main>
  );
}

// ------------------------------------------------------------------ game
function Game({ n }: { n: number }) {
  const { go, progress, setProgress } = useApp();
  const level = LEVELS[n - 1];
  const [board, setBoard] = useState<Board>(() => newBoard(SIZE, SIZE, level.kinds, Math.random));
  const [play, setPlay] = useState<PlayState>(() => startLevel(level));
  const [sel, setSel] = useState<Pos | null>(null);
  const [busy, setBusy] = useState(false);
  const [popping, setPopping] = useState<Set<number>>(new Set());
  const [spawned, setSpawned] = useState<Set<number>>(new Set());
  const [shake, setShake] = useState<Set<number>>(new Set());
  const [combo, setCombo] = useState(0);
  const [banner, setBanner] = useState<string | null>(null);
  const [earned, setEarned] = useState(false);
  const [opening, setOpening] = useState(false);
  const [burst, setBurst] = useState(false);
  const swipe = useRef<{ r: number; c: number; x: number; y: number; done: boolean } | null>(null);

  const restart = () => {
    setBoard(newBoard(SIZE, SIZE, level.kinds, Math.random));
    setPlay(startLevel(level));
    setSel(null);
    setEarned(false);
  };

  const attempt = async (a: Pos, b: Pos) => {
    if (busy || play.status !== 'playing') return;
    setSel(null);
    const res = makeMove(board, a, b, level.kinds, Math.random);
    if (!res.ok) {
      sfx('nope');
      setShake(new Set([board[a.r][a.c].id, board[b.r][b.c].id]));
      setTimeout(() => setShake(new Set()), 360);
      return;
    }
    setBusy(true);
    setBoard(res.swapped!);
    await wait(T(190));
    for (const step of res.steps) {
      setPopping(new Set(step.cleared.map((c) => c.id)));
      sfx('match', { rate: Math.min(1 + (step.combo - 1) * 0.12, 1.8) });
      if (step.combo >= 2) setCombo(step.combo);
      await wait(T(200));
      setPopping(new Set());
      setSpawned(new Set(step.spawned));
      setBoard(step.board);
      await wait(T(260));
    }
    if (res.shuffled) {
      sfx('shuffle');
      setBanner('Shuffle!');
      await wait(T(500));
      setBoard(res.final);
      await wait(T(400));
      setBanner(null);
    }
    setSpawned(new Set());
    setCombo(0);
    const next = applyResult(play, res);
    setPlay(next);
    setBusy(false);
    if (next.status === 'won') {
      const r = recordWin(progress, n);
      setEarned(r.earned);
      if (r.earned) await setProgress(r.progress);
      sfx('win');
      setBurst(true);
    }
    if (next.status === 'lost') sfx('nope');
  };

  const tap = (p: Pos) => {
    if (swipe.current?.done) return;
    if (busy || play.status !== 'playing') return;
    if (!sel) setSel(p);
    else if (sel.r === p.r && sel.c === p.c) setSel(null);
    else if (adjacent(sel, p)) void attempt(sel, p);
    else setSel(p);
  };

  const pdown = (e: RPE, r: number, c: number) => {
    swipe.current = { r, c, x: e.clientX, y: e.clientY, done: false };
  };
  const pmove = (e: RPE) => {
    const s = swipe.current;
    if (!s || s.done) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
    s.done = true;
    const to = Math.abs(dx) > Math.abs(dy) ? { r: s.r, c: s.c + Math.sign(dx) } : { r: s.r + Math.sign(dy), c: s.c };
    if (to.r >= 0 && to.c >= 0 && to.r < SIZE && to.c < SIZE) void attempt({ r: s.r, c: s.c }, to);
  };
  const pup = () => {
    setTimeout(() => (swipe.current = null), 0);
  };

  // tiles keyed by id so they slide
  const cells: { id: number; kind: number; r: number; c: number }[] = [];
  board.forEach((row, r) => row.forEach((cell, c) => cells.push({ ...cell, r, c })));
  cells.sort((a, b) => a.id - b.id);

  return (
    <main className="game screen">
      <TopBar title={`Level ${n}`} onBack={() => go('/puzzle')} right={<MuteButton className="round-btn" />} />
      <div className="game-hud">
        <div className="moves" data-testid="moves" aria-label={`${play.movesLeft} moves left`}>
          <b>{play.movesLeft}</b>
          <span>moves</span>
        </div>
        <div className="goals" aria-label="Goals">
          {level.goals.map((g, i) => {
            const done = play.got[i] >= g.count;
            return (
              <div key={i} className={`goal ${done ? 'done' : ''}`} data-testid={`goal-${i}`}>
                {g.type === 'lines' ? (
                  <span className="goal-lines" aria-hidden="true"><img src={tileUrl(0)} alt="" /><img src={tileUrl(0)} alt="" /><img src={tileUrl(0)} alt="" /></span>
                ) : g.kind === -1 ? (
                  <img src={`${import.meta.env.BASE_URL}fluent/w/sparkles.webp`} alt="" />
                ) : (
                  <img src={tileUrl(g.kind)} alt="" />
                )}
                <span aria-label={`${g.type === 'lines' ? 'lines' : g.kind === -1 ? 'any tiles' : TILE_NAMES[g.kind]}: ${Math.min(play.got[i], g.count)} of ${g.count}`}>
                  {done ? '✓' : `${Math.min(play.got[i], g.count)}/${g.count}`}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="board-wrap">
        <div className="board" data-testid="board" data-busy={busy ? 'true' : 'false'} onPointerMove={pmove} onPointerUp={pup} onPointerCancel={pup} style={{ '--n': SIZE } as React.CSSProperties}>
          {cells.map((cell) => (
            <button
              key={cell.id}
              className={`gtile ${sel && sel.r === cell.r && sel.c === cell.c ? 'sel' : ''} ${popping.has(cell.id) ? 'pop' : ''} ${spawned.has(cell.id) ? 'drop' : ''} ${shake.has(cell.id) ? 'shake' : ''}`}
              style={{ '--r': cell.r, '--c': cell.c } as React.CSSProperties}
              onPointerDown={(e) => pdown(e, cell.r, cell.c)}
              onClick={() => tap({ r: cell.r, c: cell.c })}
              data-sfx="none"
              aria-label={`${TILE_NAMES[cell.kind]}, row ${cell.r + 1}, column ${cell.c + 1}`}
              data-r={cell.r}
              data-c={cell.c}
              data-kind={cell.kind}
            >
              <img src={tileUrl(cell.kind)} alt="" draggable={false} />
            </button>
          ))}
          {combo >= 2 && <div className="combo pop-in" key={combo}><img src={animUrl('fire')} alt="" />Combo x{combo}!</div>}
          {banner && <div className="combo pop-in"><img src={animUrl('high_voltage')} alt="" />{banner}</div>}
        </div>
      </div>

      {burst && <HeartBurst kind="win" onDone={() => setBurst(false)} />}
      {play.status === 'won' && !burst && !opening && (
        <Modal label="You won!" testId="win-modal">
          <div className="win-anim" aria-hidden="true"><img src={animUrl('partying_face')} alt="" /></div>
          <h2 className="sheet-name big">Level cleared!</h2>
          <div className="win-stars" aria-hidden="true">{Icon.star(44)}{Icon.star(56)}{Icon.star(44)}</div>
          {earned ? (
            <>
              <p className="modal-text">You earned a Mystery Pack.</p>
              <div className="modal-btns">
                <button className="pill sun" onClick={() => setOpening(true)} data-testid="win-open" data-autofocus>
                  <img src={`${import.meta.env.BASE_URL}fluent/w/wrapped_gift.webp`} alt="" width={32} height={32} /> Open it!
                </button>
              </div>
            </>
          ) : (
            <div className="modal-btns">
              <button className="pill ghost" onClick={() => go('/puzzle')}>Levels</button>
              {n < 20 && <button className="pill lime" onClick={() => go(`/puzzle/${n + 1}`)} data-autofocus>Next level</button>}
              {n === 20 && <p className="modal-text">All 20 levels done. Legend.</p>}
            </div>
          )}
        </Modal>
      )}
      {opening && (
        <MysteryPack
          onClose={() => {
            setOpening(false);
            setEarned(false);
          }}
        />
      )}
      {play.status === 'lost' && (
        <Modal label="Out of moves" testId="lose-modal">
          <h2 className="sheet-name big">Out of moves!</h2>
          <p className="modal-text">So close. Run it back?</p>
          <div className="modal-btns">
            <button className="pill ghost" onClick={() => go('/puzzle')}>Levels</button>
            <button className="pill pink" onClick={restart} data-autofocus>Retry</button>
          </div>
        </Modal>
      )}
    </main>
  );
}

// ------------------------------------------------------------------ mystery pack
export function MysteryPack({ onClose }: { onClose: () => void }) {
  const { progress, setProgress, go } = useApp();
  const [stage, setStage] = useState<'closed' | 'opening' | 'open'>('closed');
  const [items, setItems] = useState<string[]>([]);
  const ran = useRef(false);

  const open = async () => {
    if (ran.current) return;
    ran.current = true;
    sfx('open');
    setStage('opening');
    const r = openPack(progress, Math.random);
    setItems(r.items);
    await setProgress(r.progress);
    await wait(T(900));
    setStage('open');
    sfx('win');
    confettiBurst('pack');
  };
  useEffect(() => {
    // nothing; wait for her tap
  }, []);

  const preview = (k: string) => {
    const [slot, id] = k.split(':') as [Slot, string];
    return applyOption(defaultModel(), slot, id);
  };
  const label = (k: string) => {
    const [slot, id] = k.split(':') as [Slot, string];
    return OPTIONS[slot].find((o) => o.id === id)?.label ?? id;
  };

  return (
    <Modal label="Mystery Pack" testId="mystery-modal" onClose={stage === 'open' ? onClose : undefined}>
      {stage !== 'open' ? (
        <div className="mystery">
          <button className={`mystery-box ${stage}`} onClick={open} aria-label="Tap to open the Mystery Pack" data-testid="mystery-box" data-sfx="none" data-autofocus>
            <img src={`${import.meta.env.BASE_URL}fluent/w/wrapped_gift.webp`} alt="" />
          </button>
          <p className="modal-text">{stage === 'closed' ? 'Tap the box to open it' : 'Ooooh…'}</p>
        </div>
      ) : (
        <div className="mystery open">
          <div className="win-anim" aria-hidden="true"><img src={animUrl('glowing_star')} alt="" /></div>
          <h2 className="sheet-name big">{items.length ? 'New parts unlocked!' : 'You’ve unlocked everything!'}</h2>
          <div className="mystery-items">
            {items.map((k) => (
              <div key={k} className="mystery-item pop-in" data-testid="mystery-item" data-key={k}>
                <EmojiView model={preview(k)} />
                <span>{label(k)}</span>
              </div>
            ))}
            {!items.length && <div className="win-stars" aria-hidden="true">{Icon.star(56)}</div>}
          </div>
          <div className="modal-btns">
            <button className="pill ghost" onClick={onClose} data-testid="mystery-close">Nice</button>
            {items.length > 0 && (
              <button className="pill pink" data-testid="mystery-try" data-autofocus onClick={() => go(`/create?tab=${items[0].split(':')[0]}&hl=${encodeURIComponent(items[0])}`)}>
                Try it now
              </button>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
