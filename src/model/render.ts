import { renderBase } from '../art/bases';
import { defs, u, type Ctx } from '../art/defs';
import { getAcc, getBase, getColor, getFeature, getLegs } from './catalog';
import { photoUrl } from './photos';
import type { EmojiModel, Stroke, Transform } from './types';

export type Layer =
  | { kind: 'svg'; body: string }
  | { kind: 'img'; src: string; t: Transform; w: number; h: number }
  | { kind: 'photo'; src: string; cx: number; cy: number; r: number };

let counter = 0;
export const newPrefix = () => `e${(counter++).toString(36)}_`;

const BASE_URL = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
/** Microsoft Fluent Emoji 3D (MIT), bundled as 160px WebP. */
export const fluentUrl = (name: string) => `${BASE_URL}fluent/w/${name}.webp`;

export const tf = (t: Transform) => `translate(${r(t.x)} ${r(t.y)}) rotate(${r(t.rotate)}) scale(${r(t.flip ? -t.scale : t.scale)} ${r(t.scale)})`;
const r = (v: number) => Math.round(v * 100) / 100;

/** Where the body sits. With legs the body shrinks and moves up so the feet fit inside the 512 frame. */
export interface Body { s: number; dx: number; dy: number }
const FULL: Body = { s: 1, dx: 0, dy: 0 };
const LEG_S = 0.72;
const ON_LEGS: Body = { s: LEG_S, dx: 256 - 256 * LEG_S, dy: 204 - 280 * LEG_S };
export const hasLegs = (m: EmojiModel) => !!m.legs && m.legs !== 'none' && !!getLegs(m.legs);
export const bodyOf = (m: EmojiModel): Body => (hasLegs(m) ? ON_LEGS : FULL);
/** An accessory transform as it is drawn on screen (body scale applied). */
export const onBody = (b: Body, t: Transform): Transform => (b.s === 1 ? t : { ...t, x: t.x * b.s + b.dx, y: t.y * b.s + b.dy, scale: t.scale * b.s });
/** Bottom of the body on screen, where the legs start. */
export const hipY = (b: Body) => (280 + 190) * b.s + b.dy;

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

const shadowAt = (y: number, rx: number, ctx: Ctx) => `<ellipse cx="256" cy="${y}" rx="${rx}" ry="14" fill="#3b0a2a" opacity="0.2" filter="url(#${ctx.p}bl)"/>`;

/** The emoji split into paint layers, bottom to top. */
export function layers(m: EmojiModel, p: string): Layer[] {
  const ctx: Ctx = { p, color: getColor(m.color) };
  const B = bodyOf(m);
  const wrap = (svg: string) => (!svg || B.s === 1 ? svg : `<g transform="matrix(${B.s} 0 0 ${B.s} ${r(B.dx)} ${r(B.dy)})">${svg}</g>`);
  const out: Layer[] = [];
  const svg = (body: string) => body && out.push({ kind: 'svg', body });

  // legs stand on the floor, behind the body
  const legs = hasLegs(m) ? getLegs(m.legs!) : undefined;
  if (legs) svg(shadowAt(492, 120, ctx) + legs.svg(ctx, hipY(B)));

  // long hair hangs behind the head
  const hair = m.acc.hair && getAcc('hair', m.acc.hair.id);
  if (hair?.back) svg(wrap(`<g transform="${tf(m.acc.hair!.t)}">${hair.back(ctx)}</g>`));

  const photo = photoUrl(m.photo);
  const base = getBase(m.base);
  if (photo) {
    if (!legs) svg(shadowAt(486, 150, ctx));
    out.push({ kind: 'photo', src: photo, cx: 256 * B.s + B.dx, cy: 280 * B.s + B.dy, r: 190 * B.s });
    svg(wrap(`<circle cx="256" cy="280" r="190" fill="${u(ctx, 'sh')}"/><ellipse cx="190" cy="160" rx="70" ry="34" transform="rotate(-24 190 160)" fill="${u(ctx, 'hl')}" opacity="0.55"/>`));
  } else if (base.img) {
    if (!legs) svg(shadowAt(486, 150, ctx));
    const size = base.size ?? 430;
    out.push({ kind: 'img', src: fluentUrl(base.img), t: onBody(B, { x: 256, y: base.y ?? 280, scale: 1, rotate: 0, flip: false }), w: size, h: size });
  } else svg(wrap(renderBase(base, ctx, !legs)));

  svg(wrap((['eyes', 'brows', 'mouth'] as const).map((s) => getFeature(s, m[s])?.svg(ctx) ?? '').join('')));
  for (const slot of m.order) {
    const placed = m.acc[slot];
    if (!placed) continue;
    const part = getAcc(slot, placed.id);
    if (!part) continue;
    if (part.img) out.push({ kind: 'img', src: fluentUrl(part.img), t: onBody(B, placed.t), w: part.box[0], h: part.box[1] });
    else if (part.svg) svg(wrap(`<g transform="${tf(placed.t)}">${part.svg(ctx)}</g>`));
  }
  svg(strokesSvg(m.strokes, p));
  return out;
}

export function layerToSvg(l: Layer, p: string): string {
  if (l.kind === 'svg') return l.body;
  if (l.kind === 'photo') {
    const id = `${p}ph${Math.round(l.cx)}`;
    return `<clipPath id="${id}"><circle cx="${r(l.cx)}" cy="${r(l.cy)}" r="${r(l.r)}"/></clipPath><image href="${l.src}" x="${r(l.cx - l.r)}" y="${r(l.cy - l.r)}" width="${r(l.r * 2)}" height="${r(l.r * 2)}" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/>`;
  }
  return `<g transform="${tf(l.t)}"><image href="${l.src}" x="${-l.w / 2}" y="${-l.h / 2}" width="${l.w}" height="${l.h}"/></g>`;
}

/** One complete SVG document for the emoji. */
export function toSvg(m: EmojiModel, opts: { prefix?: string; size?: number; onlyLayers?: Layer[] } = {}): string {
  const p = opts.prefix ?? newPrefix();
  const ctx: Ctx = { p, color: getColor(m.color) };
  const ls = opts.onlyLayers ?? layers(m, p);
  const size = opts.size ? ` width="${opts.size}" height="${opts.size}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"${size}><defs>${defs(ctx)}</defs>${ls.map((l) => layerToSvg(l, p)).join('')}</svg>`;
}
