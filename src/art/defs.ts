import type { ColorDef } from './colors';

export interface Ctx {
  /** unique id prefix for this render (gradients must not clash between many emojis on one page) */
  p: string;
  color: ColorDef;
}

export const u = (ctx: Ctx, id: string) => `url(#${ctx.p}${id})`;

const stop = (o: number, c: string, a = 1) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`;

function radial(id: string, cols: string[], cx = 0.36, cy = 0.3, r = 0.85): string {
  const step = 1 / (cols.length - 1);
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${cols.map((c, i) => stop(i * step, c)).join('')}</radialGradient>`;
}
function linear(id: string, cols: string[], x2 = 0, y2 = 1): string {
  const step = 1 / (cols.length - 1);
  return `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${cols.map((c, i) => stop(i * step, c)).join('')}</linearGradient>`;
}

/** All shared gradients and filters, prefixed for this render. */
export function defs(ctx: Ctx): string {
  const { p, color } = ctx;
  const face = color.multi
    ? `<linearGradient id="${p}f" x1="0.1" y1="0" x2="0.9" y2="1">${color.multi.map(([o, c]) => stop(o, c)).join('')}</linearGradient>`
    : radial(`${p}f`, [color.stops[0], color.stops[1], color.stops[2]], 0.36, 0.28, 0.9);
  return [
    face,
    // darker rim that makes everything look round
    `<radialGradient id="${p}sh" cx="0.42" cy="0.34" r="0.72">${stop(0.62, '#3b0a2a', 0)}${stop(1, '#3b0a2a', 0.3)}</radialGradient>`,
    `<radialGradient id="${p}hl" cx="0.5" cy="0.5" r="0.5">${stop(0, '#ffffff', 0.95)}${stop(0.6, '#ffffff', 0.35)}${stop(1, '#ffffff', 0)}</radialGradient>`,
    `<filter id="${p}bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>`,
    `<filter id="${p}bs" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>`,
    radial(`${p}ink`, ['#6a4673', '#2e1836', '#150a1a'], 0.35, 0.3, 0.8),
    radial(`${p}wh`, ['#ffffff', '#f6f2fa', '#d9cfe6'], 0.4, 0.35, 0.8),
    radial(`${p}mo`, ['#8a2040', '#5a0f28', '#30051a'], 0.5, 0.3, 0.9),
    radial(`${p}tg`, ['#ffb0c4', '#ff6f93', '#d93463'], 0.45, 0.3, 0.9),
    radial(`${p}gold`, ['#fff7c2', '#ffd23a', '#d08a00'], 0.35, 0.3, 0.9),
    radial(`${p}red`, ['#ffb3c2', '#ff3d6e', '#c00a3c'], 0.35, 0.3, 0.9),
    radial(`${p}pink`, ['#ffe0f0', '#ff7ab9', '#d6247a'], 0.35, 0.3, 0.9),
    radial(`${p}hotpinkg`, ['#ffc8e4', '#ff4fa3', '#c8136f'], 0.35, 0.3, 0.9),
    radial(`${p}orange`, ['#ffe0a0', '#ff9a3c', '#d9520c'], 0.35, 0.3, 0.9),
    radial(`${p}silver`, ['#ffffff', '#c8ccd8', '#6a6e80'], 0.35, 0.3, 0.9),
    radial(`${p}teal`, ['#c8fff4', '#2ad2b8', '#0a7a6a'], 0.35, 0.3, 0.9),
    radial(`${p}blue`, ['#e0f7ff', '#5cc8ff', '#1f7fe0'], 0.35, 0.3, 0.9),
    radial(`${p}purple`, ['#f0d9ff', '#a45cff', '#5a1cb8'], 0.35, 0.3, 0.9),
    radial(`${p}green`, ['#e2ffd0', '#6fd65a', '#21913a'], 0.35, 0.3, 0.9),
    radial(`${p}brown`, ['#f0c49a', '#a8683c', '#5c3014'], 0.35, 0.3, 0.9),
    radial(`${p}dark`, ['#7a7488', '#3a3446', '#141018'], 0.35, 0.3, 0.9),
    radial(`${p}white`, ['#ffffff', '#f7f3fb', '#d8cfe4'], 0.35, 0.3, 0.9),
    radial(`${p}horn`, ['#ffb3b3', '#ff3d4f', '#a3001f'], 0.35, 0.3, 0.9),
    radial(`${p}blush`, ['#ff6fa8', '#ff8fbd'], 0.5, 0.5, 0.5).replace('</radialGradient>', `${stop(1, '#ff8fbd', 0)}</radialGradient>`),
    linear(`${p}rain`, ['#ff5fa2', '#ffa63d', '#ffe23d', '#6fdb4f', '#3fb8ff', '#9b5cff'], 1, 0),
    linear(`${p}lens`, ['#e6f6ff', '#b9e3ff'], 0, 1),
    linear(`${p}shade`, ['#57506a', '#14111c'], 0, 1),
    linear(`${p}tear`, ['#c8f0ff', '#3fb0ff'], 0, 1),
  ].join('');
}

/**
 * A "clay" piece: gradient fill, darker rim and a soft highlight, clipped to its own shape.
 * hl = [cx, cy, rx, ry, rotateDeg]
 */
export function clay(
  ctx: Ctx,
  key: string,
  d: string,
  opts: { fill?: string; hl?: [number, number, number, number, number]; transform?: string; rim?: boolean } = {},
): string {
  const fill = opts.fill ?? u(ctx, 'f');
  const cid = `${ctx.p}c${key}`;
  const hl = opts.hl
    ? `<ellipse cx="${opts.hl[0]}" cy="${opts.hl[1]}" rx="${opts.hl[2]}" ry="${opts.hl[3]}" transform="rotate(${opts.hl[4]} ${opts.hl[0]} ${opts.hl[1]})" fill="${u(ctx, 'hl')}"/>`
    : '';
  const rim = opts.rim === false ? '' : `<path d="${d}" fill="${u(ctx, 'sh')}"/>`;
  const body = `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${cid})">${rim}${hl}</g>`;
  return opts.transform ? `<g transform="${opts.transform}">${body}</g>` : body;
}

/** Tiny white 4-point sparkles, used by the shimmery colours. */
export function sparkles(ctx: Ctx, clipId: string): string {
  const spots: [number, number, number][] = [
    [150, 220, 9], [360, 180, 7], [330, 410, 8], [190, 400, 6], [400, 300, 6], [120, 320, 5], [260, 150, 6], [280, 450, 5],
  ];
  const s = (x: number, y: number, r: number) => {
    const k = r * 0.25;
    return `M${x},${y - r} Q${x + k},${y - k} ${x + r},${y} Q${x + k},${y + k} ${x},${y + r} Q${x - k},${y + k} ${x - r},${y} Q${x - k},${y - k} ${x},${y - r}Z`;
  };
  return `<g clip-path="url(#${clipId})" fill="#ffffff" opacity="0.85">${spots.map(([x, y, r]) => `<path d="${s(x, y, r)}"/>`).join('')}</g>`;
}
