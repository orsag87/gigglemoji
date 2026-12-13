import { renderBase } from '../art/bases';
import { defs, type Ctx } from '../art/defs';
import { getAcc, getBase, getColor, getFeature } from './catalog';
import type { EmojiModel, Stroke, Transform } from './types';

export type Layer =
  | { kind: 'svg'; body: string }
  | { kind: 'img'; src: string; t: Transform; w: number; h: number };

let counter = 0;
export const newPrefix = () => `e${(counter++).toString(36)}_`;

export const fluentUrl = (name: string) => `${(import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/"}fluent/${name}.png`;

export const tf = (t: Transform) => `translate(${r(t.x)} ${r(t.y)}) rotate(${r(t.rotate)}) scale(${r(t.flip ? -t.scale : t.scale)} ${r(t.scale)})`;
const r = (v: number) => Math.round(v * 100) / 100;

export function strokePath(pts: number[]): string {
  if (pts.length < 2) return '';
  if (pts.length === 2) return `M${r(pts[0])},${r(pts[1])} l0.01,0`;
  let d = `M${r(pts[0])},${r(pts[1])}`;
  for (let i = 2; i < pts.length; i += 2) d += ` L${r(pts[i])},${r(pts[i + 1])}`;
  return d;
}

/** Drawing layer. Eraser strokes mask everything painted before them. */
export function strokesSvg(strokes: Stroke[], p: string): string {
  let inner = '';
  let masks = '';
  strokes.forEach((s, i) => {
    const d = strokePath(s.points);
    if (!d) return;
    const attrs = `d="${d}" fill="none" stroke-width="${r(s.size)}" stroke-linecap="round" stroke-linejoin="round"`;
    if (!s.erase) inner += `<path ${attrs} stroke="${s.color}"/>`;
    else {
      masks += `<mask id="${p}m${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><rect width="512" height="512" fill="#fff"/><path ${attrs} stroke="#000"/></mask>`;
      inner = `<g mask="url(#${p}m${i})">${inner}</g>`;
    }
  });
  return inner ? `<defs>${masks}</defs>${inner}` : '';
}

/** The emoji split into paint layers, bottom to top. */
export function layers(m: EmojiModel, p: string): Layer[] {
  const ctx: Ctx = { p, color: getColor(m.color) };
  const out: Layer[] = [];
  out.push({ kind: 'svg', body: renderBase(getBase(m.base), ctx) });
  const face = (['eyes', 'brows', 'mouth'] as const).map((s) => getFeature(s, m[s])?.svg(ctx) ?? '').join('');
  out.push({ kind: 'svg', body: face });
  for (const slot of m.order) {
    const placed = m.acc[slot];
    if (!placed) continue;
    const part = getAcc(slot, placed.id);
    if (!part) continue;
    if (part.img) out.push({ kind: 'img', src: fluentUrl(part.img), t: placed.t, w: part.box[0], h: part.box[1] });
    else if (part.svg) out.push({ kind: 'svg', body: `<g transform="${tf(placed.t)}">${part.svg(ctx)}</g>` });
  }
  const draw = strokesSvg(m.strokes, p);
  if (draw) out.push({ kind: 'svg', body: draw });
  return out;
}

export function layerToSvg(l: Layer): string {
  if (l.kind === 'svg') return l.body;
  return `<g transform="${tf(l.t)}"><image href="${l.src}" x="${-l.w / 2}" y="${-l.h / 2}" width="${l.w}" height="${l.h}"/></g>`;
}

/** One complete SVG document for the emoji. */
export function toSvg(m: EmojiModel, opts: { prefix?: string; size?: number; onlyLayers?: Layer[] } = {}): string {
  const p = opts.prefix ?? newPrefix();
  const ctx: Ctx = { p, color: getColor(m.color) };
  const ls = opts.onlyLayers ?? layers(m, p);
  const size = opts.size ? ` width="${opts.size}" height="${opts.size}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"${size}><defs>${defs(ctx)}</defs>${ls.map(layerToSvg).join('')}</svg>`;
}
