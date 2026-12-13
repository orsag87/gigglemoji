import { createStore, del, entries, get, set, type UseStore } from 'idb-keyval';
import { clone, defaultModel, validate } from '../model/model';
import type { EmojiModel, SavedEmoji } from '../model/types';
import { emptyProgress, type Progress } from '../game/unlocks';

let emojiStore: UseStore | null = null;
let metaStore: UseStore | null = null;
const emojis = () => (emojiStore ??= createStore('gigglemoji-emojis', 'emojis'));
const meta = () => (metaStore ??= createStore('gigglemoji-meta', 'meta'));

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export async function saveEmoji(e: SavedEmoji): Promise<void> {
  await set(e.id, clone(e), emojis());
}

export async function createEmoji(name: string, model: EmojiModel): Promise<SavedEmoji> {
  const now = Date.now();
  const e: SavedEmoji = { id: newId(), name, model: clone(model), created: now, updated: now };
  await saveEmoji(e);
  return e;
}

export async function getEmoji(id: string): Promise<SavedEmoji | undefined> {
  const e = await get<SavedEmoji>(id, emojis());
  return e && validate(e.model) ? e : undefined;
}

export async function listEmojis(): Promise<SavedEmoji[]> {
  const all = await entries<string, SavedEmoji>(emojis());
  return all.map(([, e]) => e).filter((e) => e && validate(e.model)).sort((a, b) => b.updated - a.updated);
}

export async function deleteEmoji(id: string): Promise<void> {
  await del(id, emojis());
}

export async function duplicateEmoji(id: string): Promise<SavedEmoji | undefined> {
  const e = await getEmoji(id);
  if (!e) return undefined;
  return createEmoji(`${e.name} copy`, e.model);
}

export async function getProgress(): Promise<Progress> {
  return (await get<Progress>('progress', meta())) ?? emptyProgress();
}
export async function setProgress(p: Progress): Promise<void> {
  await set('progress', clone(p), meta());
}

export interface Draft { model: EmojiModel; editingId?: string }
export async function getDraft(): Promise<Draft | undefined> {
  const d = await get<Draft>('draft', meta());
  return d && validate(d.model) ? d : undefined;
}
export async function setDraft(d: Draft | null): Promise<void> {
  if (!d) await del('draft', meta());
  else await set('draft', clone(d), meta());
}

export async function getFlag(k: string): Promise<boolean> {
  return (await get<boolean>(`flag:${k}`, meta())) === true;
}
export async function setFlag(k: string): Promise<void> {
  await set(`flag:${k}`, true, meta());
}

/** Ask the browser to keep our data even when space is low. */
export function askPersist() {
  try {
    void navigator.storage?.persist?.();
  } catch {
    /* not supported */
  }
}

export { defaultModel };
