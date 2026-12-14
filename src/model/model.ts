import { ACC, getAcc, getBase, has, key, OPTIONS } from './catalog';
import { ACC_SLOTS, FACE_SLOTS, type AccSlot, type EmojiModel, type Slot, type Transform } from './types';

export type Rng = () => number;

/** Small seeded random generator (mulberry32). */
export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const isAccSlot = (s: Slot): s is AccSlot => (ACC_SLOTS as string[]).includes(s);

export function defaultModel(): EmojiModel {
  return { v: 1, base: 'round', color: 'yellow', eyes: 'dots', brows: 'none', mouth: 'smile', acc: {}, order: [], strokes: [] };
}

export const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** Which option is currently chosen for a slot ('none' for an empty accessory slot or no legs). */
export function current(m: EmojiModel, slot: Slot): string {
  if (isAccSlot(slot)) return m.acc[slot]?.id ?? 'none';
  if (slot === 'legs') return m.legs ?? 'none';
  if (slot === 'base' && m.photo) return `photo:${m.photo}`;
  return m[slot];
}

/** A face picture with its own eyes and mouth: ours are hidden when it is picked. */
const clearFace = (n: EmojiModel) => Object.assign(n, { eyes: 'none', brows: 'none', mouth: 'none' });

/** Use one of her photos as the face. */
export function applyPhoto(m: EmojiModel, photoId: string): EmojiModel {
  const n = clone(m);
  if (!n.photo) clearFace(n);
  n.photo = photoId;
  return n;
}

/** Return a new model with one option applied. 'none' removes an accessory or the legs. */
export function applyOption(m: EmojiModel, slot: Slot, id: string): EmojiModel {
  const n = clone(m);
  if (slot === 'legs') {
    if (id === 'none') delete n.legs;
    else if (has('legs', id)) n.legs = id;
    return n;
  }
  if (!isAccSlot(slot)) {
    if (!has(slot, id)) return n;
    if (slot === 'base') {
      const b = getBase(id);
      const wasPhotoOrPicture = !!n.photo || getBase(n.base).ownFace;
      delete n.photo;
      if (b.ownFace) clearFace(n);
      else if (wasPhotoOrPicture && n.eyes === 'none' && n.mouth === 'none') Object.assign(n, { eyes: 'dots', mouth: 'smile' });
      if (b.suggest && has('color', b.suggest)) n.color = b.suggest;
    }
    n[slot] = id;
    return n;
  }
  if (id === 'none') return removeAcc(n, slot);
  const part = getAcc(slot, id);
  if (!part) return n;
  n.acc[slot] = { id, t: { ...part.t } };
  if (!n.order.includes(slot)) n.order.push(slot);
  return n;
}

export function removeAcc(m: EmojiModel, slot: AccSlot): EmojiModel {
  const n = clone(m);
  delete n.acc[slot];
  n.order = n.order.filter((s) => s !== slot);
  return n;
}

export function setTransform(m: EmojiModel, slot: AccSlot, t: Partial<Transform>): EmojiModel {
  const placed = m.acc[slot];
  if (!placed) return m;
  const n = clone(m);
  const nt = { ...placed.t, ...t };
  nt.scale = Math.min(4, Math.max(0.2, nt.scale));
  nt.x = Math.min(600, Math.max(-88, nt.x));
  nt.y = Math.min(600, Math.max(-88, nt.y));
  nt.rotate = ((nt.rotate % 360) + 540) % 360 - 180;
  n.acc[slot] = { id: placed.id, t: nt };
  return n;
}

/** Move an accessory one layer up (+1) or down (-1). */
export function moveLayer(m: EmojiModel, slot: AccSlot, dir: 1 | -1): EmojiModel {
  const i = m.order.indexOf(slot);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= m.order.length) return m;
  const n = clone(m);
  [n.order[i], n.order[j]] = [n.order[j], n.order[i]];
  return n;
}

const finite = (v: unknown) => typeof v === 'number' && Number.isFinite(v);

/** Strict check that a model only uses real parts and sane numbers. */
export function validate(m: unknown): m is EmojiModel {
  if (!m || typeof m !== 'object') return false;
  const x = m as EmojiModel;
  if (x.v !== 1) return false;
  for (const s of FACE_SLOTS) if (typeof x[s] !== 'string' || !has(s, x[s])) return false;
  if (x.legs !== undefined && (typeof x.legs !== 'string' || !has('legs', x.legs))) return false;
  if (x.photo !== undefined && (typeof x.photo !== 'string' || !x.photo)) return false;
  if (!x.acc || typeof x.acc !== 'object' || !Array.isArray(x.order) || !Array.isArray(x.strokes)) return false;
  const accKeys = Object.keys(x.acc);
  if (accKeys.length !== x.order.length || new Set(x.order).size !== x.order.length) return false;
  for (const s of x.order) {
    if (!(ACC_SLOTS as string[]).includes(s)) return false;
    const p = x.acc[s];
    if (!p || !getAcc(s, p.id)) return false;
    const t = p.t;
    if (!t || !finite(t.x) || !finite(t.y) || !finite(t.scale) || !finite(t.rotate) || typeof t.flip !== 'boolean' || t.scale <= 0) return false;
  }
  for (const st of x.strokes) {
    if (typeof st.color !== 'string' || !finite(st.size) || typeof st.erase !== 'boolean' || !Array.isArray(st.points)) return false;
    if (st.points.length % 2 !== 0 || !st.points.every(finite)) return false;
  }
  return true;
}

export const serialize = (m: EmojiModel) => JSON.stringify(m);
export function deserialize(s: string): EmojiModel | null {
  try {
    const m = JSON.parse(s);
    return validate(m) ? m : null;
  } catch {
    return null;
  }
}

/** A random emoji that only uses parts she has unlocked. */
export function randomModel(rng: Rng = Math.random, unlocked: (k: string) => boolean = () => true): EmojiModel {
  const pick = (slot: Slot) => {
    const list = OPTIONS[slot].filter((o) => o.id !== 'none' && unlocked(key(slot, o.id)));
    return list[Math.floor(rng() * list.length) % list.length].id;
  };
  let m = defaultModel();
  m.base = rng() < 0.35 ? 'round' : pick('base');
  m.color = pick('color');
  if (getBase(m.base).ownFace) Object.assign(m, { eyes: 'none', brows: 'none', mouth: 'none' });
  else {
    m.eyes = pick('eyes');
    m.brows = rng() < 0.4 ? 'none' : pick('brows');
    m.mouth = pick('mouth');
  }
  if (rng() < 0.3) m.legs = pick('legs');
  const accCount = Math.floor(rng() * 3); // 0..2 accessories
  const slots = [...ACC_SLOTS].sort(() => rng() - 0.5).slice(0, accCount);
  for (const s of slots) {
    const list = ACC[s].filter((p) => unlocked(key(s, p.id)));
    if (list.length) m = applyOption(m, s, list[Math.floor(rng() * list.length) % list.length].id);
  }
  return m;
}
