import { useCallback, useEffect, useRef, useState, type PointerEvent as RPE } from 'react';
import { useApp } from '../App';
import { EmojiView } from '../components/EmojiView';
import { Icon, TabArt } from '../components/Icons';
import { HeartBurst, Modal } from '../components/Ui';
import { play } from '../fx/sound';
import { isUnlocked } from '../game/unlocks';
import { getAcc, key } from '../model/catalog';
import { applyOption, applyPhoto, clone, defaultModel, isAccSlot, moveLayer, randomModel, removeAcc, setTransform } from '../model/model';
import { photoIds } from '../model/photos';
import { bodyOf, onBody } from '../model/render';
import { PhotoCrop } from './PhotoCrop';
import { Tiles } from './Tiles';
import { PACKS } from '../model/packs';
import type { AccSlot, EmojiModel, Slot, Transform } from '../model/types';
import { createEmoji, getDraft, getEmoji, getPrefs, savePhoto, saveEmoji, setDraft, setPrefs, type Prefs } from '../storage/db';

type Tab = Slot | 'draw';
const TABS: { id: Tab; label: string }[] = [
  { id: 'base', label: 'Face' },
  { id: 'color', label: 'Color' },
  { id: 'eyes', label: 'Eyes' },
  { id: 'brows', label: 'Brows' },
  { id: 'mouth', label: 'Mouth' },
  { id: 'hair', label: 'Hair' },
  { id: 'legs', label: 'Legs' },
  { id: 'glasses', label: 'Glasses' },
  { id: 'hat', label: 'Hats' },
  { id: 'effect', label: 'Hearts' },
  { id: 'hand', label: 'Hands' },
  { id: 'extra', label: 'Extras' },
  { id: 'draw', label: 'Draw' },
];

const FUN_NAMES = ['Captain Chaos', 'Neon Ninja', 'Glitch', 'Turbo', 'Nova', 'Blaze', 'Pixel', 'Comet', 'Vibe Check', 'Sir Sparkle', 'Galaxy Brain', 'Big Mood', 'Zap', 'Main Character'];

interface Hist {
  past: EmojiModel[];
  present: EmojiModel;
  future: EmojiModel[];
}

export function Editor({ params }: { params: URLSearchParams }) {
  const { progress, go, toast } = useApp();
  const [ready, setReady] = useState(false);
  const [hist, setHist] = useState<Hist>({ past: [], present: defaultModel(), future: [] });
  const [live, setLive] = useState<EmojiModel | null>(null);
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [tab, setTab] = useState<Tab>((params.get('tab') as Tab) || 'base');
  const [selected, setSelected] = useState<AccSlot | null>(null);
  const [brush, setBrush] = useState({ color: '#ff4fa3', size: 14, erase: false });
  const [saving, setSaving] = useState(false);
  const [burstId, setBurstId] = useState<string | null>(null);
  const tipShown = useRef(false);
  const [prefs, setPrefsState] = useState<Prefs>({ recent: {}, favs: [] });
  /** Recent row is a snapshot from when the tab opened, so tiles never jump under her finger. */
  const [recentSnap, setRecentSnap] = useState<string[]>([]);
  const [photos, setPhotos] = useState<string[]>(photoIds);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const highlight = params.get('hl');

  // ---- load the starting emoji
  useEffect(() => {
    let alive = true;
    (async () => {
      let m: EmojiModel = defaultModel();
      let ed: { id: string; name: string } | null = null;
      const editId = params.get('edit');
      const pack = params.get('pack');
      if (editId) {
        const e = await getEmoji(editId);
        if (e) {
          m = e.model;
          ed = { id: e.id, name: e.name };
        }
      } else if (pack) {
        const p = PACKS.find((x) => x.id === pack);
        const it = p?.items[Number(params.get('i')) || 0];
        if (it) m = clone(it.model);
      } else if (params.get('new') !== '1') {
        const d = await getDraft();
        if (d) {
          m = d.model;
          if (d.editingId) {
            const e = await getEmoji(d.editingId);
            if (e) ed = { id: e.id, name: e.name };
          }
        }
      }
      const pr = await getPrefs().catch(() => ({ recent: {}, favs: [] }) as Prefs);
      if (!alive) return;
      setPrefsState(pr);
      setRecentSnap(pr.recent[(params.get('tab') as Tab) || 'base'] ?? []);
      setHist({ past: [], present: m, future: [] });
      setEditing(ed);
      setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, [params]);

  // ---- keep a draft so nothing is lost if the app closes
  useEffect(() => {
    if (!ready || burstId) return;
    const t = setTimeout(() => void setDraft({ model: hist.present, editingId: editing?.id }), 300);
    return () => clearTimeout(t);
  }, [hist.present, editing, ready, burstId]);

  const model = live ?? hist.present;
  const commit = useCallback((m: EmojiModel) => {
    setLive(null);
    setHist((h) => (JSON.stringify(h.present) === JSON.stringify(m) ? h : { past: [...h.past.slice(-80), h.present], present: m, future: [] }));
  }, []);
  const undo = () => setHist((h) => (h.past.length ? { past: h.past.slice(0, -1), present: h.past[h.past.length - 1], future: [h.present, ...h.future] } : h));
  const redo = () => setHist((h) => (h.future.length ? { past: [...h.past, h.present], present: h.future[0], future: h.future.slice(1) } : h));

  const unlocked = (k: string) => isUnlocked(progress, k);

  const pick = (slot: Slot, id: string) => {
    if (!unlocked(key(slot, id))) {
      play('nope');
      toast('Locked. Beat puzzle levels to unlock it.');
      return;
    }
    if (id.startsWith('photo:')) {
      commit(applyPhoto(hist.present, id.slice(6)));
      return;
    }
    commit(applyOption(hist.present, slot, id));
    if (id !== 'none') {
      const list = [id, ...(prefs.recent[slot] ?? []).filter((x) => x !== id)].slice(0, 4);
      const n = { ...prefs, recent: { ...prefs.recent, [slot]: list } };
      setPrefsState(n);
      void setPrefs(n);
    }
    if (isAccSlot(slot)) {
      setSelected(id === 'none' ? null : slot);
      if (id !== 'none' && !tipShown.current) {
        tipShown.current = true;
        toast('Drag to move it. Pinch to resize.');
      }
    }
  };

  const toggleFav = (k: string) => {
    const on = !prefs.favs.includes(k);
    const n = { ...prefs, favs: on ? [k, ...prefs.favs] : prefs.favs.filter((x) => x !== k) };
    setPrefsState(n);
    void setPrefs(n);
    play(on ? 'pick' : 'undo');
    toast(on ? 'Added to Favourites!' : 'Taken out of Favourites.');
  };

  const addPhoto = async (dataUrl: string) => {
    setCropFile(null);
    try {
      const id = await savePhoto(dataUrl);
      setPhotos(photoIds());
      commit(applyPhoto(hist.present, id));
      play('save');
      toast('Your photo is the face now!');
    } catch {
      toast('Could not keep that photo. Try again.');
    }
  };

  const changeSel = (f: (t: Transform) => Partial<Transform>) => {
    if (!selected || !hist.present.acc[selected]) return;
    commit(setTransform(hist.present, selected, f(hist.present.acc[selected]!.t)));
  };

  const doSave = async (name: string) => {
    const nm = name.trim() || 'My Emoji';
    let id: string;
    if (editing) {
      const e = await getEmoji(editing.id);
      const now = Date.now();
      await saveEmoji({ id: editing.id, name: nm, model: clone(hist.present), created: e?.created ?? now, updated: now });
      id = editing.id;
    } else {
      id = (await createEmoji(nm, hist.present)).id;
    }
    await setDraft(null);
    play('save');
    setSaving(false);
    setBurstId(id);
  };

  if (!ready) return <main className="editor screen" />;
  const drawing = tab === 'draw';
  const selPart = selected && model.acc[selected];

  return (
    <main className="editor screen">
      <header className="ed-top">
        <button className="round-btn" onClick={() => go('/')} aria-label="Home">
          {Icon.home(28)}
        </button>
        <h1 className="ed-title">{editing ? editing.name : 'Create'}</h1>
        <button className="round-btn save-btn" onClick={() => setSaving(true)} aria-label="Save" data-testid="save">
          {Icon.check(32)}
        </button>
      </header>

      <Stage
        model={model}
        selected={drawing ? null : selected}
        setSelected={setSelected}
        drawing={drawing}
        brush={brush}
        onLive={setLive}
        onCommit={commit}
      />

      {selPart && !drawing ? (
        <div className="actions acc-tools" data-testid="acc-tools">
          <button className="tool" onClick={() => changeSel((t) => ({ flip: !t.flip }))} aria-label="Flip">{Icon.flip()}</button>
          <button className="tool" onClick={() => changeSel((t) => ({ rotate: t.rotate - 15 }))} aria-label="Turn left">{Icon.rotL()}</button>
          <button className="tool" onClick={() => changeSel((t) => ({ rotate: t.rotate + 15 }))} aria-label="Turn right">{Icon.rotR()}</button>
          <button className="tool" onClick={() => changeSel((t) => ({ scale: t.scale / 1.15 }))} aria-label="Smaller">{Icon.minus()}</button>
          <button className="tool" onClick={() => changeSel((t) => ({ scale: t.scale * 1.15 }))} aria-label="Bigger" data-testid="bigger">{Icon.plus()}</button>
          <button className="tool" onClick={() => selected && commit(moveLayer(hist.present, selected, -1))} aria-label="Send back">{Icon.down()}</button>
          <button className="tool" onClick={() => selected && commit(moveLayer(hist.present, selected, 1))} aria-label="Bring front">{Icon.up()}</button>
          <button
            className="tool danger"
            onClick={() => {
              if (selected) commit(removeAcc(hist.present, selected));
              setSelected(null);
            }}
            aria-label="Remove"
            data-sfx="trash"
            data-testid="remove-acc"
          >
            {Icon.trash()}
          </button>
        </div>
      ) : (
        <div className="actions">
          <button className="tool sky" onClick={() => { commit(randomModel(Math.random, unlocked)); setSelected(null); }} aria-label="Random" data-testid="random">{Icon.dice()}</button>
          <button className="tool" onClick={undo} disabled={!hist.past.length} data-sfx="undo" aria-label="Undo" data-testid="undo">{Icon.undo()}</button>
          <button className="tool" onClick={redo} disabled={!hist.future.length} data-sfx="undo" aria-label="Redo" data-testid="redo">{Icon.redo()}</button>
          <button className="tool" onClick={() => { commit(defaultModel()); setSelected(null); }} aria-label="Start over" data-testid="reset">{Icon.reset()}</button>
        </div>
      )}

      <div className="tabs" role="tablist" aria-label="Parts">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={`tab ${tab === t.id ? 'on' : ''}`}
            onClick={() => {
              setTab(t.id);
              panelRef.current?.scrollTo({ top: 0 });
              if (t.id !== 'draw') setRecentSnap(prefs.recent[t.id] ?? []);
              if (t.id === 'draw') setSelected(null);
              else if (isAccSlot(t.id) && hist.present.acc[t.id]) setSelected(t.id);
            }}
            data-testid={`tab-${t.id}`}
          >
            <TabArt tab={t.id} />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <div className="panel" role="tabpanel" ref={panelRef}>
        {drawing ? (
          <DrawPanel brush={brush} setBrush={setBrush} onClear={() => commit({ ...clone(hist.present), strokes: [] })} hasStrokes={hist.present.strokes.length > 0} />
        ) : (
          <Tiles
            key={tab}
            slot={tab as Slot}
            model={hist.present}
            unlocked={unlocked}
            onPick={pick}
            highlight={highlight}
            recent={recentSnap}
            favs={prefs.favs}
            onFav={toggleFav}
            photos={tab === 'base' ? photos : undefined}
            onAddPhoto={tab === 'base' ? () => fileRef.current?.click() : undefined}
          />
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        data-testid="photo-input"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) setCropFile(f);
        }}
      />
      {cropFile && <PhotoCrop file={cropFile} onDone={(d) => void addPhoto(d)} onClose={() => setCropFile(null)} />}
      {saving && <SaveModal initial={editing?.name ?? FUN_NAMES[Math.floor(Math.random() * FUN_NAMES.length)]} model={hist.present} onSave={doSave} onClose={() => setSaving(false)} />}
      {burstId && <HeartBurst onDone={() => go(`/mine?new=${burstId}`)} />}
    </main>
  );
}

// ------------------------------------------------------------------ drawing
const BRUSH_COLORS: [string, string][] = [
  ['#ff4fa3', 'pink'], ['#ff3b3b', 'red'], ['#ff9a3c', 'orange'], ['#ffd23a', 'yellow'], ['#5fd66a', 'green'],
  ['#4fc3ff', 'blue'], ['#a45cff', 'purple'], ['#8a5a3a', 'brown'], ['#2a1630', 'black'], ['#ffffff', 'white'],
];
function DrawPanel({ brush, setBrush, onClear, hasStrokes }: { brush: { color: string; size: number; erase: boolean }; setBrush: (b: { color: string; size: number; erase: boolean }) => void; onClear: () => void; hasStrokes: boolean }) {
  return (
    <div className="draw-panel" data-testid="draw-panel">
      <div className="swatches">
        {BRUSH_COLORS.map(([c, n]) => (
          <button
            key={c}
            className={`swatch ${!brush.erase && brush.color === c ? 'on' : ''}`}
            style={{ background: c }}
            aria-label={`${n} paint`}
            aria-pressed={!brush.erase && brush.color === c}
            onClick={() => setBrush({ ...brush, color: c, erase: false })}
          />
        ))}
      </div>
      <div className="draw-row">
        {[6, 14, 28].map((s, i) => (
          <button key={s} className={`size-btn ${brush.size === s ? 'on' : ''}`} aria-label={['Thin brush', 'Medium brush', 'Fat brush'][i]} aria-pressed={brush.size === s} onClick={() => setBrush({ ...brush, size: s })}>
            <span style={{ width: s + 4, height: s + 4, background: brush.erase ? '#bbb' : brush.color }} />
          </button>
        ))}
        <button className={`size-btn ${brush.erase ? 'on' : ''}`} aria-label="Eraser" aria-pressed={brush.erase} onClick={() => setBrush({ ...brush, erase: !brush.erase })} data-testid="eraser">
          {Icon.eraser(30)}
        </button>
        <button className="size-btn" aria-label="Clear drawing" disabled={!hasStrokes} onClick={onClear}>
          {Icon.trash(28)}
        </button>
      </div>
      <p className="hint">Draw on it with your finger.</p>
    </div>
  );
}

// ------------------------------------------------------------------ save
function SaveModal({ initial, model, onSave, onClose }: { initial: string; model: EmojiModel; onSave: (n: string) => Promise<void>; onClose: () => void }) {
  const [name, setName] = useState(initial);
  const [busy, setBusy] = useState(false);
  return (
    <Modal label="Name your emoji" onClose={onClose} testId="save-modal">
      <EmojiView model={model} className="save-preview" />
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          setBusy(true);
          try {
            await onSave(name);
          } finally {
            setBusy(false);
          }
        }}
      >
        <label className="field-label" htmlFor="emoji-name">Name it</label>
        <input id="emoji-name" className="name-input" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} autoComplete="off" enterKeyHint="done" data-testid="name-input" />
        <div className="modal-btns">
          <button type="button" className="pill ghost" onClick={onClose}>Back</button>
          <button type="submit" className="pill lime" data-testid="confirm-save" data-sfx="none" data-autofocus>
            {Icon.check(24)} Save
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ------------------------------------------------------------------ live preview with touch editing
interface Gesture {
  pointers: Map<number, { x: number; y: number }>;
  slot?: AccSlot;
  start?: Transform;
  startPt?: { x: number; y: number };
  pinch?: { dist: number; angle: number; mid: { x: number; y: number }; t: Transform };
  current?: EmojiModel;
  moved?: boolean;
  drawing?: boolean;
}

function Stage({ model, selected, setSelected, drawing, brush, onLive, onCommit }: {
  model: EmojiModel; selected: AccSlot | null; setSelected: (s: AccSlot | null) => void; drawing: boolean;
  brush: { color: string; size: number; erase: boolean }; onLive: (m: EmojiModel) => void; onCommit: (m: EmojiModel) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const g = useRef<Gesture>({ pointers: new Map() });
  const modelRef = useRef(model);
  modelRef.current = model;

  const units = (e: RPE) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * 512) / r.width, y: ((e.clientY - r.top) * 512) / r.height };
  };
  const two = () => {
    const [a, b] = [...g.current.pointers.values()];
    return { dist: Math.hypot(b.x - a.x, b.y - a.y) || 1, angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI, mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
  };

  const down = (e: RPE) => {
    e.preventDefault();
    ref.current?.setPointerCapture?.(e.pointerId);
    const p = units(e);
    const G = g.current;
    G.pointers.set(e.pointerId, p);
    const m = modelRef.current;
    if (drawing) {
      if (G.pointers.size === 1) {
        const n = clone(m);
        n.strokes.push({ color: brush.color, size: brush.size, erase: brush.erase, points: [Math.round(p.x), Math.round(p.y)] });
        G.current = n;
        G.drawing = true;
        onLive(n);
      }
      return;
    }
    if (G.pointers.size === 1) {
      const slot = (e.target as HTMLElement).closest('[data-slot]')?.getAttribute('data-slot') as AccSlot | null;
      if (slot && m.acc[slot]) {
        setSelected(slot);
        G.slot = slot;
        G.start = { ...m.acc[slot]!.t };
        G.startPt = p;
        G.current = m;
        G.moved = false;
      } else {
        G.slot = undefined;
        setSelected(null);
      }
    } else if (G.pointers.size === 2 && G.slot && G.current) {
      // pinch works in screen units; the stored transform is in body units
      const t = two();
      G.pinch = { ...t, t: { ...G.current.acc[G.slot]!.t } };
    }
  };

  const move = (e: RPE) => {
    const G = g.current;
    if (!G.pointers.has(e.pointerId)) return;
    const p = units(e);
    G.pointers.set(e.pointerId, p);
    if (G.drawing && G.current) {
      const st = G.current.strokes[G.current.strokes.length - 1];
      const n = st.points.length;
      if (Math.hypot(p.x - st.points[n - 2], p.y - st.points[n - 1]) < 2) return;
      const nm = { ...G.current, strokes: [...G.current.strokes.slice(0, -1), { ...st, points: [...st.points, Math.round(p.x), Math.round(p.y)] }] };
      G.current = nm;
      onLive(nm);
      return;
    }
    if (!G.slot || !G.current) return;
    let nm: EmojiModel;
    if (G.pointers.size >= 2 && G.pinch) {
      const t = two();
      const P = G.pinch;
      const bs = bodyOf(G.current).s;
      nm = setTransform(G.current, G.slot, {
        scale: (P.t.scale * t.dist) / P.dist,
        rotate: P.t.rotate + (t.angle - P.angle),
        x: P.t.x + (t.mid.x - P.mid.x) / bs,
        y: P.t.y + (t.mid.y - P.mid.y) / bs,
      });
    } else {
      if (!G.moved && Math.hypot(p.x - G.startPt!.x, p.y - G.startPt!.y) < 4) return;
      const bs = bodyOf(G.current).s;
      nm = setTransform(G.current, G.slot, { x: G.start!.x + (p.x - G.startPt!.x) / bs, y: G.start!.y + (p.y - G.startPt!.y) / bs });
    }
    G.moved = true;
    G.current = nm;
    onLive(nm);
  };

  const up = (e: RPE) => {
    const G = g.current;
    if (!G.pointers.has(e.pointerId)) return;
    G.pointers.delete(e.pointerId);
    if (G.drawing) {
      if (G.pointers.size === 0) {
        if (G.current) onCommit(G.current);
        G.drawing = false;
        G.current = undefined;
      }
      return;
    }
    if (!G.slot) return;
    if (G.pointers.size === 0) {
      if (G.moved && G.current) onCommit(G.current);
      G.pinch = undefined;
      G.slot = undefined;
    } else if (G.pointers.size === 1 && G.current) {
      G.pinch = undefined;
      G.start = { ...G.current.acc[G.slot]!.t };
      G.startPt = [...G.pointers.values()][0];
    }
  };

  return (
    <div className="stage-wrap">
      <div
        className={`stage ${drawing ? 'drawing' : ''}`}
        ref={ref}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        data-testid="stage"
      >
        <EmojiView model={model} label="Your emoji" className="stage-emoji" />
        {!drawing &&
          model.order.map((slot) => {
            const placed = model.acc[slot]!;
            const part = getAcc(slot, placed.id);
            if (!part) return null;
            const t = onBody(bodyOf(model), placed.t);
            return (
              <div
                key={slot}
                data-slot={slot}
                data-testid={`handle-${slot}`}
                className={`handle ${selected === slot ? 'on' : ''}`}
                style={{
                  left: `${(t.x / 512) * 100}%`,
                  top: `${(t.y / 512) * 100}%`,
                  width: `${((part.box[0] * t.scale) / 512) * 100}%`,
                  height: `${((part.box[1] * t.scale) / 512) * 100}%`,
                  transform: `translate(-50%, -50%) rotate(${t.rotate}deg)`,
                }}
              />
            );
          })}
      </div>
    </div>
  );
}
