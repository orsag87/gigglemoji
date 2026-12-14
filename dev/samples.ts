// Dev only: contact sheet of every part in one slot (or the premade packs). Not shipped.
import { toSvg } from '../src/model/render';
import { PACKS } from '../src/model/packs';
import { OPTIONS } from '../src/model/catalog';
import { applyOption, defaultModel } from '../src/model/model';
import type { EmojiModel, Slot } from '../src/model/types';
const g = document.getElementById('g')!;
const add = (name: string, m: EmojiModel) => { const d = document.createElement('div'); d.className = 't'; d.innerHTML = `<div>${toSvg(m)}</div>${name}`; g.appendChild(d); };
const head = (t: string) => { const h = document.createElement('h3'); h.textContent = t; g.appendChild(h); };
const q = new URLSearchParams(location.search);
const which = q.get('s') || 'packs';
if (which === 'packs') { for (const p of PACKS) for (const it of p.items) add(it.name, it.model); }
else {
  const slot = which as Slot;
  let base = slot === 'base' || slot === 'color' ? defaultModel() : applyOption(defaultModel(), 'brows', 'arch');
  if (q.get('legs')) base = applyOption(base, 'legs', q.get('legs')!);
  let sec = '';
  for (const o of OPTIONS[slot]) { if (o.sec !== sec) head((sec = o.sec)); add(o.id + (o.bonus ? ' *' : ''), applyOption(base, slot, o.id)); }
}
