import { toSvg } from '../src/model/render';
import { PACKS, TILE_MODELS } from '../src/model/packs';
import { OPTIONS } from '../src/model/catalog';
import { applyOption, defaultModel } from '../src/model/model';
import type { Slot } from '../src/model/types';
const g = document.getElementById('g')!;
const add = (name: string, m: any) => { const d = document.createElement('div'); d.className = 't'; d.innerHTML = `<div>${toSvg(m)}</div>${name}`; g.appendChild(d); };
const which = new URLSearchParams(location.search).get('s') || 'packs';
if (which === 'packs') { for (const p of PACKS) for (const it of p.items) add(it.name, it.model); TILE_MODELS.forEach((m, i) => add('tile ' + i, m)); }
else { const slot = which as Slot; const base = slot === 'base' || slot === 'color' ? defaultModel() : applyOption(defaultModel(), 'brows', 'arch'); for (const o of OPTIONS[slot]) add(o.id, applyOption(base, slot, o.id)); }
