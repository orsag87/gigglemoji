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

/** Smooth closed path through points (Catmull-Rom turned into Bezier curves). */
export function smoothClosed(pts: [number, number][]): string {
  const k = pts.length;
  const P = (i: number) => pts[(i + k) % k];
  let d = `M${n(pts[0][0])},${n(pts[0][1])}`;
  for (let i = 0; i < k; i++) {
    const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${n(c1[0])},${n(c1[1])} ${n(c2[0])},${n(c2[1])} ${n(p2[0])},${n(p2[1])}`;
  }
  return d + 'Z';
}

/** Small fixed pseudo-random numbers so shapes look hand-made but never change. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a * 1664525 + 1013904223) >>> 0;
    return a / 4294967296;
  };
}

/** A wobbly blob around (cx, cy). */
export function blob(cx: number, cy: number, r: number, wobble = 0.25, points = 7, seed = 1, ry = r): string {
  const rnd = seeded(seed);
  const pts: [number, number][] = [];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2 + rnd() * 0.3;
    const k = 1 - wobble / 2 + rnd() * wobble;
    pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * ry * k]);
  }
  return smoothClosed(pts);
}

/** A circle with a scalloped edge (cloud, fur, mane). amp > 0 bumps outwards. */
export function bumpy(cx: number, cy: number, r: number, amp: number, count: number, start = -90): string {
  let d = '';
  for (let i = 0; i <= count; i++) {
    const a = ((start + (i * 360) / count) * Math.PI) / 180;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) d = `M${n(x)},${n(y)}`;
    else {
      const m = ((start + ((i - 0.5) * 360) / count) * Math.PI) / 180;
      d += ` Q${n(cx + Math.cos(m) * (r + amp * 2))},${n(cy + Math.sin(m) * (r + amp * 2))} ${n(x)},${n(y)}`;
    }
  }
  return d + 'Z';
}

/** Point on the face circle at an angle in degrees (0 = right, -90 = top). */
export const onFace = (deg: number, r: number = FACE.r): [number, number] => [n(FACE.cx + Math.cos((deg * Math.PI) / 180) * r), n(FACE.cy + Math.sin((deg * Math.PI) / 180) * r)];
