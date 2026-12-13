// Small SVG helpers. Everything is drawn on a 512 x 512 grid.
// Face centre is (256, 280); eyes sit at (186, 262) and (326, 262); mouth around (256, 360).

export const FACE = { cx: 256, cy: 280, r: 190 } as const;
export const EYE_L = { x: 186, y: 262 } as const;
export const EYE_R = { x: 326, y: 262 } as const;

const n = (v: number) => Math.round(v * 100) / 100;

/** Ellipse as a path (so it can be clipped / reused). */
export const E = (cx: number, cy: number, rx: number, ry: number = rx) =>
  `M${n(cx - rx)},${n(cy)} a${n(rx)},${n(ry)} 0 1,0 ${n(rx * 2)},0 a${n(rx)},${n(ry)} 0 1,0 ${n(-rx * 2)},0Z`;

/** Star polygon path. */
export function starPath(cx: number, cy: number, R: number, r: number, points = 5, rot = -90): string {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? R : r;
    const a = ((rot + (i * 180) / points) * Math.PI) / 180;
    pts.push(`${n(cx + rad * Math.cos(a))},${n(cy + rad * Math.sin(a))}`);
  }
  return `M${pts.join(' L')}Z`;
}

/** Rounded 4-point sparkle path. */
export function sparklePath(cx: number, cy: number, s: number): string {
  const k = s * 0.22;
  return `M${n(cx)},${n(cy - s)} Q${n(cx + k)},${n(cy - k)} ${n(cx + s)},${n(cy)} Q${n(cx + k)},${n(cy + k)} ${n(cx)},${n(cy + s)} Q${n(cx - k)},${n(cy + k)} ${n(cx - s)},${n(cy)} Q${n(cx - k)},${n(cy - k)} ${n(cx)},${n(cy - s)}Z`;
}

/** Heart path centred on (cx, cy); s is half the width. */
export function heartPath(cx: number, cy: number, s: number): string {
  const p = (x: number, y: number) => `${n(cx + x * s)},${n(cy + y * s)}`;
  return `M${p(0, 0.9)} C${p(-0.6, 0.5)} ${p(-1, 0.1)} ${p(-1, -0.35)} C${p(-1, -0.75)} ${p(-0.65, -0.95)} ${p(-0.35, -0.95)} C${p(-0.15, -0.95)} ${p(-0.03, -0.82)} ${p(0, -0.68)} C${p(0.03, -0.82)} ${p(0.15, -0.95)} ${p(0.35, -0.95)} C${p(0.65, -0.95)} ${p(1, -0.75)} ${p(1, -0.35)} C${p(1, 0.1)} ${p(0.6, 0.5)} ${p(0, 0.9)}Z`;
}

/** Rounded rectangle path. */
export function rrect(x: number, y: number, w: number, h: number, r: number): string {
  r = Math.min(r, w / 2, h / 2);
  return `M${n(x + r)},${n(y)} H${n(x + w - r)} Q${n(x + w)},${n(y)} ${n(x + w)},${n(y + r)} V${n(y + h - r)} Q${n(x + w)},${n(y + h)} ${n(x + w - r)},${n(y + h)} H${n(x + r)} Q${n(x)},${n(y + h)} ${n(x)},${n(y + h - r)} V${n(y + r)} Q${n(x)},${n(y)} ${n(x + r)},${n(y)}Z`;
}

/** Mirror an x coordinate across the face centre line. */
export const mx = (x: number) => 512 - x;

export const INK = '#2a1630';
export const LIP = '#5a1f3a';
