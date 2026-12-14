import { useEffect, useMemo, useRef, useState } from 'react';
import { EmojiView } from '../components/EmojiView';
import { Icon } from '../components/Icons';
import { key, OPTIONS, type Option } from '../model/catalog';
import { applyOption, applyPhoto, current, isAccSlot } from '../model/model';
import type { EmojiModel, Slot } from '../model/types';

/** Two rows of four show before "Show more". */
const FIRST = 8;

interface Section { name: string; items: Option[]; main: boolean }

export interface TilesProps {
  slot: Slot;
  model: EmojiModel;
  unlocked: (k: string) => boolean;
  onPick: (s: Slot, id: string) => void;
  highlight: string | null;
  /** recently picked ids for this slot, newest first (a snapshot from when the tab opened) */
  recent: string[];
  /** favourite part keys like "hat:crown" */
  favs: string[];
  onFav: (k: string) => void;
  /** her photo ids (Face tab only) */
  photos?: string[];
  onAddPhoto?: () => void;
}

export function Tiles({ slot, model, unlocked, onPick, highlight, recent, favs, onFav, photos, onAddPhoto }: TilesProps) {
  const cur = current(model, slot);
  const sections = useMemo(() => {
    const all = OPTIONS[slot];
    const byId = new Map(all.map((o) => [o.id, o]));
    const out: Section[] = [];
    const rec = recent.map((id) => byId.get(id)).filter((o): o is Option => !!o);
    if (rec.length) out.push({ name: 'Recent', items: rec, main: false });
    const fav = favs.filter((k) => k.startsWith(`${slot}:`)).map((k) => byId.get(k.slice(slot.length + 1))).filter((o): o is Option => !!o);
    if (fav.length) out.push({ name: 'Favourites', items: fav, main: false });
    if (photos) out.push({ name: 'My photos', items: photos.map((p) => ({ id: `photo:${p}`, label: 'My photo', sec: 'My photos' })), main: true });
    for (const o of all) {
      let s = out.find((x) => x.main && x.name === o.sec);
      if (!s) out.push((s = { name: o.sec, items: [], main: true }));
      s.items.push(o);
    }
    const firstMain = out.find((x) => x.main && x.name !== 'My photos');
    if (firstMain && (isAccSlot(slot) || slot === 'legs')) firstMain.items.unshift({ id: 'none', label: 'None', sec: firstMain.name });
    return out;
  }, [slot, recent, favs, photos]);

  const hlId = highlight?.startsWith(`${slot}:`) ? highlight.slice(slot.length + 1) : null;
  const [open, setOpen] = useState<Set<string>>(() => {
    const s = sections.find((x) => x.main && x.items.some((o) => o.id === hlId));
    return new Set(s ? [s.name] : []);
  });
  const hlRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    hlRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [slot]);

  return (
    <div className="secs">
      {sections.map((s) => {
        const isOpen = open.has(s.name);
        const showAdd = s.name === 'My photos' && onAddPhoto;
        const limit = showAdd ? FIRST - 1 : FIRST;
        const shown = isOpen ? s.items : s.items.slice(0, limit);
        const more = s.items.length - shown.length;
        const id = `sec-${slot}-${s.name.replace(/\W+/g, '-').toLowerCase()}`;
        return (
          <section key={s.name} className="sec" aria-labelledby={id} data-testid={id}>
            <h2 className="sec-title" id={id}>
              {s.name === 'Favourites' && <span aria-hidden="true">♥ </span>}
              {s.name}
            </h2>
            <div className="tiles">
              {showAdd && (
                <button className="tile add-tile" onClick={onAddPhoto} data-testid="add-photo">
                  {Icon.camera(40)}
                  <span>Add photo</span>
                </button>
              )}
              {shown.map((o) => {
                const k = key(slot, o.id);
                const isNew = s.main && hlId === o.id;
                return (
                  <Tile
                    key={o.id}
                    o={o}
                    preview={o.id.startsWith('photo:') ? applyPhoto(model, o.id.slice(6)) : applyOption(model, slot, o.id)}
                    sel={cur === o.id}
                    locked={!unlocked(k)}
                    fav={favs.includes(k)}
                    isNew={isNew}
                    btnRef={isNew ? hlRef : undefined}
                    testId={s.main ? `opt-${slot}-${o.id}` : `${s.name === 'Recent' ? 'rec' : 'fav'}-${slot}-${o.id}`}
                    onPick={() => onPick(slot, o.id)}
                    onFav={o.id === 'none' || o.id.startsWith('photo:') ? undefined : () => onFav(k)}
                  />
                );
              })}
            </div>
            {(more > 0 || isOpen) && s.items.length > limit && (
              <button
                className="pill ghost more-btn"
                aria-expanded={isOpen}
                data-testid={`more-${id}`}
                onClick={() => setOpen((o) => {
                  const n = new Set(o);
                  if (isOpen) n.delete(s.name);
                  else n.add(s.name);
                  return n;
                })}
              >
                {isOpen ? 'Show less' : `Show more (${more})`}
              </button>
            )}
          </section>
        );
      })}
    </div>
  );
}

/** Tap to pick. Press and hold to add or remove a favourite. */
function Tile({ o, preview, sel, locked, fav, isNew, btnRef, testId, onPick, onFav }: {
  o: Option; preview: EmojiModel; sel: boolean; locked: boolean; fav: boolean; isNew: boolean;
  btnRef?: React.Ref<HTMLButtonElement>; testId: string; onPick: () => void; onFav?: () => void;
}) {
  const timer = useRef<number | undefined>(undefined);
  const held = useRef(false);
  const cancel = () => window.clearTimeout(timer.current);
  return (
    <button
      ref={btnRef}
      className={`tile ${sel ? 'sel' : ''} ${locked ? 'locked' : ''} ${isNew ? 'new' : ''}`}
      aria-label={`${o.label}${locked ? ', locked' : ''}${fav ? ', favourite' : ''}`}
      aria-pressed={sel}
      onPointerDown={() => {
        held.current = false;
        if (!onFav) return;
        cancel();
        timer.current = window.setTimeout(() => {
          held.current = true;
          onFav();
        }, 550);
      }}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => e.preventDefault()}
      onClick={() => {
        if (held.current) {
          held.current = false;
          return;
        }
        onPick();
      }}
      data-testid={testId}
      data-sfx={locked ? 'none' : 'pick'}
      data-locked={locked ? 'true' : 'false'}
    >
      <EmojiView model={preview} />
      {o.id === 'none' && <span className="none-badge" aria-hidden="true">✕</span>}
      {locked && <span className="lock-badge" aria-hidden="true">{Icon.lock(20)}</span>}
      {fav && <span className="fav-badge" aria-hidden="true">♥</span>}
      {isNew && <span className="new-badge" aria-hidden="true">NEW</span>}
    </button>
  );
}
