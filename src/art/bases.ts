import { clay, sparkles, u, type Ctx } from './defs';
import { blob, bumpy, E, FACE, heartPath, INK, mx, onFace, rrect, seeded, smoothClosed, starPath } from './util';

export interface BaseDef {
  id: string;
  label: string;
  /** section name shown in the editor */
  sec: string;
  head: string;
  back?: (ctx: Ctx) => string;
  front?: (ctx: Ctx) => string;
  /** painted inside the head, under the shine */
  pattern?: (ctx: Ctx) => string;
  /** see-through head (glass) */
  alpha?: number;
  /** a Fluent Emoji 3D picture instead of a drawn head */
  img?: string;
  size?: number;
  y?: number;
  /** the picture already has its own eyes and mouth: picking it clears ours */
  ownFace?: boolean;
  /** colour that suits it, applied when she picks it */
  suggest?: string;
  bonus?: boolean;
}

const ROUND = E(FACE.cx, FACE.cy, FACE.r);

/** A matching pair of clay pieces, the right one mirrored across the centre line. */
function pair(ctx: Ctx, key: string, d: string, inner?: string, innerFill?: string, hl?: [number, number, number, number, number]): string {
  const one = (side: 'l' | 'r') => {
    const t = side === 'r' ? 'matrix(-1 0 0 1 512 0)' : '';
    const inside = inner ? `<path d="${inner}" fill="${innerFill ?? ctx.color.ear}" opacity="0.9"/>` : '';
    return `<g${t ? ` transform="${t}"` : ''}>${clay(ctx, key + side, d, { hl })}${inside}</g>`;
  };
  return one('l') + one('r');
}

const CORE: Omit<BaseDef, 'sec'>[] = [
  { id: 'round', label: 'Round', head: ROUND },
  {
    id: 'bunny', label: 'Bunny', head: ROUND,
    back: (c) => pair(c, 'ear', `M150,150 C120,60 140,-10 178,6 C214,22 222,100 214,150 Z`, `M164,140 C146,74 156,30 176,36 C196,44 200,100 196,140 Z`, undefined, [168, 50, 14, 30, -15]),
  },
  {
    id: 'bear', label: 'Bear', head: ROUND,
    back: (c) => pair(c, 'ear', E(118, 128, 58), E(118, 132, 32), undefined, [104, 104, 20, 12, -30]),
  },
  {
    id: 'cat', label: 'Kitty', head: ROUND,
    back: (c) => pair(c, 'ear', `M88,214 Q86,92 112,56 Q128,40 150,58 Q196,92 230,122 Z`, `M112,186 Q112,110 128,84 Q140,74 152,86 Q180,110 196,128 Z`, undefined, [118, 90, 10, 24, 10]),
  },
  {
    id: 'devil', label: 'Devil', head: ROUND,
    front: (c) =>
      [`M150,128 Q110,80 112,20 Q150,64 206,102 Z`, `M${mx(150)},128 Q${mx(110)},80 ${mx(112)},20 Q${mx(150)},64 ${mx(206)},102 Z`]
        .map((d, i) => clay(c, `horn${i}`, d, { fill: u(c, 'horn'), hl: [i ? 382 : 130, 60, 6, 18, i ? -30 : 30] }))
        .join(''),
  },
  {
    id: 'mouse', label: 'Mouse', head: ROUND,
    back: (c) => pair(c, 'ear', E(100, 130, 82), E(100, 134, 52), undefined, [78, 96, 26, 14, -30]),
  },
  {
    id: 'fox', label: 'Fox', head: ROUND,
    back: (c) => pair(c, 'ear', `M78,236 Q70,60 112,26 Q150,48 236,112 Z`, `M102,204 Q100,96 120,66 Q146,84 196,120 Z`, '#fff6ec', [104, 70, 8, 26, 20]),
    front: (c) =>
      `<g opacity="0.95">${clay(c, 'chkL', E(150, 372, 70, 48), { fill: u(c, 'white'), rim: false })}${clay(c, 'chkR', E(362, 372, 70, 48), { fill: u(c, 'white'), rim: false })}</g>`,
  },
  {
    id: 'panda', label: 'Panda', head: ROUND,
    back: (c) => pair(c, 'ear', E(116, 124, 56), undefined, undefined, [100, 104, 16, 10, -30]).replaceAll(u(c, 'f'), u(c, 'dark')),
    front: (c) =>
      `<g opacity="0.55"><ellipse cx="180" cy="268" rx="56" ry="66" transform="rotate(30 180 268)" fill="#3a3446"/><ellipse cx="332" cy="268" rx="56" ry="66" transform="rotate(-30 332 268)" fill="#3a3446"/></g>`,
  },
  {
    id: 'frog', label: 'Froggy', head: ROUND,
    back: (c) => pair(c, 'bump', E(164, 112, 66), undefined, undefined, [144, 84, 22, 12, -30]),
  },
  {
    id: 'puppy', label: 'Puppy', head: ROUND,
    front: (c) =>
      `<g opacity="1">${pair(c, 'ear', `M120,120 C60,120 30,200 40,300 C48,360 90,380 110,340 C130,300 130,200 150,150 Z`, undefined, undefined, [70, 200, 12, 40, 10])}</g>` +
      `<g opacity="0.22">${['M120,120 C60,120 30,200 40,300 C48,360 90,380 110,340 C130,300 130,200 150,150 Z'].map((d) => `<path d="${d}" fill="#3b0a2a"/><path d="${d}" fill="#3b0a2a" transform="matrix(-1 0 0 1 512 0)"/>`).join('')}</g>`,
  },
  {
    id: 'alien', label: 'Alien', head: ROUND,
    back: (c) =>
      `<g stroke="${c.color.stops[2]}" stroke-width="12" stroke-linecap="round" fill="none"><path d="M200,110 Q180,60 160,34"/><path d="M312,110 Q332,60 352,34"/></g>` +
      clay(c, 'ball1', E(160, 34, 24), { hl: [152, 26, 8, 6, -30] }) + clay(c, 'ball2', E(352, 34, 24), { hl: [344, 26, 8, 6, -30] }),
  },
  {
    id: 'unicorn', label: 'Unicorn', head: ROUND,
    back: (c) => pair(c, 'ear', `M120,170 Q112,92 138,70 Q164,84 196,116 Z`, `M134,150 Q132,104 146,90 Q160,100 176,118 Z`),
    front: (c) =>
      clay(c, 'horn', `M256,0 L296,112 Q256,128 216,112 Z`, { fill: u(c, 'gold'), hl: [246, 50, 6, 26, -10] }) +
      `<g stroke="#e8a200" stroke-width="5" stroke-linecap="round" opacity="0.8"><path d="M238,62 L276,52"/><path d="M228,90 L286,78"/></g>`,
  },
  {
    id: 'pig', label: 'Piggy', head: ROUND,
    back: (c) => pair(c, 'ear', `M96,180 Q80,100 120,74 Q170,96 196,124 Z`, `M112,160 Q104,112 126,96 Q156,110 172,128 Z`),
  },
  {
    id: 'monkey', label: 'Monkey', head: ROUND,
    back: (c) => pair(c, 'ear', E(70, 290, 58), E(74, 292, 34), undefined, [56, 268, 16, 10, -30]),
  },
  {
    id: 'elf', label: 'Elf', head: ROUND,
    back: (c) => pair(c, 'ear', `M96,236 Q40,200 6,150 Q60,170 110,190 Q96,250 96,330 Z`, `M90,238 Q56,210 34,180 Q70,196 100,210 Z`),
  },
  {
    id: 'angel', label: 'Angel', head: ROUND,
    back: (c) =>
      `<ellipse cx="256" cy="66" rx="112" ry="30" fill="none" stroke="${u(c, 'gold')}" stroke-width="20"/>` +
      `<ellipse cx="236" cy="50" rx="40" ry="5" fill="#fff" opacity="0.8"/>`,
  },
  {
    id: 'dino', label: 'Dino', head: ROUND,
    back: (c) =>
      [[-74, 104, 0.9], [0, 66, 1.1], [74, 104, 0.9]]
        .map(([dx, y, s], i) => {
          const x = 256 + dx;
          const d = `M${x - 46 * s},${y + 60} Q${x - 10 * s},${y - 50 * s} ${x},${y - 60 * s} Q${x + 10 * s},${y - 50 * s} ${x + 46 * s},${y + 60} Z`;
          return clay(c, `spk${i}`, d, { fill: u(c, 'green'), hl: [x - 10, y - 10, 6, 18, 10] });
        })
        .join(''),
  },
  {
    id: 'chick', label: 'Chick', head: ROUND,
    back: (c) =>
      clay(c, 'tuft1', `M252,100 Q220,40 236,10 Q262,50 268,100 Z`, { hl: [240, 40, 4, 12, 0] }) +
      clay(c, 'tuft2', `M262,100 Q280,30 318,28 Q296,62 284,104 Z`, { hl: [296, 46, 4, 12, 30] }) +
      clay(c, 'tuft3', `M244,104 Q212,56 182,56 Q210,80 230,112 Z`, { hl: [206, 70, 4, 10, -40] }),
  },
  {
    id: 'heart',
    label: 'Heart',
    head: 'M256,476 C140,404 58,334 58,226 C58,146 118,96 182,96 C222,96 246,116 256,140 C266,116 290,96 330,96 C394,96 454,146 454,226 C454,334 372,404 256,476 Z',
  },
  {
    id: 'ghost',
    label: 'Ghost',
    head: 'M70,290 A186,186 0 0 1 442,290 L442,452 Q420,486 396,456 Q372,424 348,456 Q324,488 300,456 Q278,424 256,456 Q234,488 212,456 Q188,424 164,456 Q140,488 116,456 Q92,424 70,456 Z',
  },
  {
    id: 'squircle',
    label: 'Squishy',
    head: 'M256,96 C412,96 442,126 442,280 C442,434 412,464 256,464 C100,464 70,434 70,280 C70,126 100,96 256,96 Z',
  },
  {
    id: 'star',
    label: 'Star',
    head: starPath(256, 292, 232, 150, 5, -90).replace(/Z$/, 'Z'),
  },
];

/** Shadow + ears + head + front bits. Always the bottom layer. */
export function renderBase(base: BaseDef, ctx: Ctx, shadow = true): string {
  const clipId = `${ctx.p}chead`;
  const head = clay(ctx, 'head', base.head, { hl: [188, 156, 98, 52, -24] });
  return [
    shadow ? `<ellipse cx="256" cy="486" rx="150" ry="16" fill="#3b0a2a" opacity="0.2" filter="url(#${ctx.p}bl)"/>` : '',
    base.back?.(ctx) ?? '',
    base.alpha ? `<g opacity="${base.alpha}">${head}</g><path d="${base.head}" fill="none" stroke="#fff" stroke-width="6" opacity="0.8"/>` : head,
    base.pattern
      ? `<g clip-path="url(#${clipId})">${base.pattern(ctx)}<path d="${base.head}" fill="${u(ctx, 'sh')}" opacity="0.8"/><ellipse cx="188" cy="156" rx="98" ry="52" transform="rotate(-24 188 156)" fill="${u(ctx, 'hl')}" opacity="0.8"/></g>`
      : '',
    `<g clip-path="url(#${clipId})">`,
    `<ellipse cx="150" cy="196" rx="16" ry="10" transform="rotate(-40 150 196)" fill="#fff" opacity="0.9"/>`,
    `<ellipse cx="256" cy="440" rx="120" ry="34" fill="${u(ctx, 'hl')}" opacity="0.25"/>`,
    `</g>`,
    ctx.color.sparkle ? sparkles(ctx, clipId) : '',
    base.front?.(ctx) ?? '',
  ].join('');
}

// ------------------------------------------------------------------ v2: more bases
const dk = (c: Ctx) => c.color.stops[2];
/** Mirror a clay piece across the centre line with its own fill. */
function twin(c: Ctx, key: string, d: string, fill: string, hl?: [number, number, number, number, number]): string {
  return clay(c, key + 'l', d, { fill, hl }) + `<g transform="matrix(-1 0 0 1 512 0)">${clay(c, key + 'r', d, { fill, hl })}</g>`;
}
const mirror = (svg: string) => svg + `<g transform="matrix(-1 0 0 1 512 0)">${svg}</g>`;
const inHead = (c: Ctx, svg: string) => `<g clip-path="url(#${c.p}chead)">${svg}</g>`;
/** Drips hanging under the round head. */
function drips(list: [number, number, number][]): string {
  return list
    .map(([x, len, w]) => {
      const y0 = FACE.cy + Math.sqrt(FACE.r * FACE.r - (x - FACE.cx) ** 2) - 30;
      return `M${x - w},${y0} L${x - w},${y0 + len} a${w},${w} 0 0,0 ${2 * w},0 L${x + w},${y0}Z`;
    })
    .join(' ');
}
function bitten(): string {
  const [a1, a2] = [-72, -18];
  const p1 = onFace(a1);
  const p2 = onFace(a2);
  let d = `M${p1[0]},${p1[1]} A190,190 0 1,0 ${p2[0]},${p2[1]}`;
  const steps = 3;
  for (let i = 1; i <= steps; i++) {
    const q = onFace(a2 + ((a1 - a2) * i) / steps);
    d += ` A36,36 0 0,0 ${q[0]},${q[1]}`;
  }
  return d + 'Z';
}
function dots(seed: number, count: number, rMin: number, rMax: number, fill: string, op = 1): string {
  const rnd = seeded(seed);
  let s = '';
  for (let i = 0; i < count; i++) s += `<circle cx="${Math.round(70 + rnd() * 372)}" cy="${Math.round(96 + rnd() * 372)}" r="${Math.round(rMin + rnd() * (rMax - rMin))}" fill="${fill}" opacity="${op}"/>`;
  return s;
}
function scatter(seed: number, count: number, f: (x: number, y: number, k: number, i: number) => string): string {
  const rnd = seeded(seed);
  let s = '';
  for (let i = 0; i < count; i++) s += f(Math.round(70 + rnd() * 372), Math.round(96 + rnd() * 372), rnd(), i);
  return s;
}
const leaf = (x: number, y: number, len: number, w: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  const tx = x + Math.cos(a) * len, ty = y + Math.sin(a) * len;
  const mx2 = (x + tx) / 2, my = (y + ty) / 2;
  const px = -Math.sin(a) * w, py = Math.cos(a) * w;
  return `M${x.toFixed(1)},${y.toFixed(1)} Q${(mx2 + px).toFixed(1)},${(my + py).toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)} Q${(mx2 - px).toFixed(1)},${(my - py).toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}Z`;
};
const COW_EAR = `M150,196 Q96,146 36,170 Q62,230 150,218Z`;
const COW_EAR_IN = `M138,200 Q98,170 62,180 Q82,214 138,210Z`;

const SHAPES: Omit<BaseDef, 'sec'>[] = [
  { id: 'egg', label: 'Egg', head: smoothClosed([[256, 70], [382, 162], [424, 316], [364, 450], [256, 484], [148, 450], [88, 316], [130, 162]]) },
  { id: 'blob', label: 'Blob', head: blob(256, 286, 198, 0.16, 8, 7) },
  { id: 'cloud', label: 'Cloud', head: bumpy(256, 286, 176, 14, 11) },
  { id: 'drop', label: 'Drop', head: `M256,36 C300,118 446,206 446,300 A190,190 0 0 1 66,300 C66,206 212,118 256,36Z` },
  {
    id: 'flower', label: 'Flower',
    head: [0, 45, 90, 135, 180, 225, 270, 315].map((a) => E(256 + Math.cos((a * Math.PI) / 180) * 148, 280 + Math.sin((a * Math.PI) / 180) * 148, 80)).join(' ') + ' ' + E(256, 280, 168),
  },
  {
    id: 'gem', label: 'Gem', head: 'M150,104 L362,104 L452,228 L256,472 L60,228Z',
    front: () => `<g stroke="#fff" stroke-width="5" opacity="0.45" fill="none" stroke-linejoin="round"><path d="M60,228 L452,228 M150,104 L200,228 L256,472 L312,228 L362,104 M200,228 L256,104 L312,228"/></g>`,
  },
  { id: 'block', label: 'Block', head: rrect(76, 98, 360, 360, 64) },
];

const FUN: Omit<BaseDef, 'sec'>[] = [
  { id: 'drip', label: 'Drippy', head: ROUND + ' ' + drips([[170, 46, 22], [238, 78, 20], [326, 36, 24]]) },
  { id: 'melt', label: 'Melting', head: smoothClosed([[256, 92], [376, 132], [444, 262], [436, 382], [484, 444], [470, 480], [256, 488], [42, 480], [28, 444], [76, 382], [68, 262], [136, 132]]) },
  {
    id: 'sprout', label: 'Sprout', head: ROUND,
    back: (c) => `<path d="M256,100 Q252,60 262,30" fill="none" stroke="#3f9a2a" stroke-width="12" stroke-linecap="round"/>` +
      clay(c, 'lf1', leaf(262, 36, 86, 30, -160), { fill: u(c, 'green'), hl: [220, 30, 14, 6, -20] }) + clay(c, 'lf2', leaf(262, 36, 78, 26, -30), { fill: u(c, 'green'), hl: [296, 20, 12, 5, 20] }),
  },
  { id: 'curl', label: 'Curl', head: ROUND, back: (c) => `<path d="M250,96 C246,48 306,36 308,74 C310,104 268,104 274,78" fill="none" stroke="${dk(c)}" stroke-width="16" stroke-linecap="round"/>` },
  { id: 'bitten', label: 'Bitten', head: bitten() },
  { id: 'squish', label: 'Squish', head: E(256, 312, 228, 164) },
  { id: 'cracked', label: 'Cracked', head: ROUND, front: () => `<path d="M290,92 L274,136 L306,166 L282,206 M306,166 L340,174" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0.75"/>` },
  { id: 'fuzzy', label: 'Fuzzy', head: bumpy(256, 280, 184, 5, 44) },
  { id: 'splat', label: 'Splat', head: blob(256, 284, 204, 0.32, 15, 3) },
  {
    id: 'glass', label: 'Glass', head: ROUND, alpha: 0.5,
    front: () => `<path d="M136,180 Q170,120 236,104" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round" opacity="0.85"/><path d="M380,380 Q356,420 316,440" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.6"/>`,
  },
  {
    id: 'glitch', label: 'Glitch', head: ROUND,
    back: () => `<path d="${E(240, 280, 190)}" fill="#00e5ff" opacity="0.75"/><path d="${E(272, 280, 190)}" fill="#ff2bd6" opacity="0.75"/>`,
    front: (c) => inHead(c, `<rect x="40" y="150" width="440" height="16" fill="#00e5ff" opacity="0.5" transform="translate(-18 0)"/><rect x="40" y="410" width="440" height="22" fill="#ff2bd6" opacity="0.45" transform="translate(22 0)"/><rect x="40" y="300" width="440" height="8" fill="#fff" opacity="0.5"/>`),
  },
  { id: 'sweat', label: 'Sweaty', head: ROUND, front: (c) => `<path d="M392,128 Q420,176 410,196 Q392,222 368,200 Q356,176 392,128Z" fill="${u(c, 'tear')}"/><ellipse cx="384" cy="186" rx="6" ry="10" fill="#fff" opacity="0.8"/>` },
];

const EARS2: Omit<BaseDef, 'sec'>[] = [
  {
    id: 'cow', label: 'Moo', head: ROUND, suggest: 'cream',
    back: (c) => twin(c, 'horn', `M184,118 Q164,62 190,36 Q202,80 220,104Z`, u(c, 'white'), [186, 70, 4, 12, -10]) + pair(c, 'ear', COW_EAR, COW_EAR_IN),
  },
  { id: 'elephant', label: 'Elephant', head: ROUND, suggest: 'gray', back: (c) => pair(c, 'ear', E(76, 262, 92, 126), E(84, 266, 58, 88), undefined, [52, 200, 20, 30, -20]) },
  { id: 'koala', label: 'Koala', head: ROUND, suggest: 'gray', back: (c) => pair(c, 'ear', E(98, 152, 84), bumpy(102, 158, 46, 5, 14), '#ffffff', [76, 112, 24, 14, -30]) },
  {
    id: 'sheep', label: 'Sheep', head: ROUND, suggest: 'peach',
    back: (c) => pair(c, 'ear', COW_EAR, COW_EAR_IN),
    front: (c) => [-160, -138, -116, -90, -64, -42, -20].map((a, i) => { const [x, y] = onFace(a, 168); return clay(c, `wool${i}`, E(x, y, 50), { fill: u(c, 'white'), hl: [x - 14, y - 18, 14, 9, -30] }); }).join(''),
  },
  {
    id: 'lion', label: 'Lion', head: ROUND, suggest: 'orange',
    back: (c) => clay(c, 'mane', bumpy(256, 276, 214, 10, 18), { fill: u(c, 'brown'), rim: true }) + pair(c, 'ear', E(150, 116, 40), E(150, 120, 22)),
  },
  { id: 'owl', label: 'Owl', head: ROUND, suggest: 'brown', back: (c) => pair(c, 'tuft', `M156,124 L104,30 Q166,62 216,102Z`, undefined, undefined, [130, 70, 5, 16, 30]) },
  {
    id: 'hamster', label: 'Hamster', head: ROUND, suggest: 'peach',
    back: (c) => pair(c, 'ear', E(138, 114, 42), E(138, 118, 24)),
    front: () => `<g fill="#fff" opacity="0.6"><path d="${E(146, 376, 72, 54)}"/><path d="${E(366, 376, 72, 54)}"/></g>`,
  },
  {
    id: 'raccoon', label: 'Raccoon', head: ROUND, suggest: 'gray',
    back: (c) => pair(c, 'ear', `M118,172 Q104,82 140,62 Q192,90 212,120Z`, `M134,154 Q126,100 146,86 Q176,104 188,124Z`, '#3a3446'),
    front: (c) => `<path d="M84,246 Q120,200 186,214 Q230,222 256,250 Q282,222 326,214 Q392,200 428,246 Q410,312 326,312 Q280,312 256,290 Q232,312 186,312 Q102,312 84,246Z" fill="${u(c, 'dark')}" opacity="0.8"/>`,
  },
  {
    id: 'dragon', label: 'Dragon', head: ROUND, suggest: 'green',
    back: (c) => twin(c, 'horn', `M176,124 Q118,70 70,58 Q128,36 204,104Z`, u(c, 'gold'), [120, 64, 5, 14, 60]) + pair(c, 'ear', `M96,236 Q40,214 18,180 Q70,182 110,196Z`),
  },
  {
    id: 'axolotl', label: 'Axolotl', head: ROUND, suggest: 'pink',
    back: (c) => mirror([[94, 212, -150], [80, 262, 180], [92, 312, 150]].map(([x, y, a], i) => `<path d="${leaf(x, y, 92, 22, a)}" fill="${u(c, 'hotpinkg')}"/><path d="${leaf(x, y, 60, 9, a)}" fill="#fff" opacity="0.35"/>`).join('')),
  },
];

const PATTERNS: Omit<BaseDef, 'sec'>[] = [
  { id: 'p-cow', label: 'Cow', head: ROUND, suggest: 'cream', pattern: (c) => [[170, 168, 62, 2], [352, 240, 70, 5], [226, 424, 58, 9], [424, 400, 44, 4], [86, 330, 48, 11]].map(([x, y, r, s]) => `<path d="${blob(x, y, r, 0.45, 7, s)}" fill="${u(c, 'dark')}"/>`).join('') },
  { id: 'p-dalmatian', label: 'Spotty', head: ROUND, suggest: 'cream', pattern: () => dots(21, 22, 8, 18, '#2a2430') },
  { id: 'p-leopard', label: 'Leopard', head: ROUND, suggest: 'peach', pattern: () => scatter(31, 16, (x, y, k, i) => `<path d="${blob(x, y, 20, 0.3, 6, i + 1)}" fill="#c86a1a" opacity="0.65"/><path d="${blob(x, y, 30 + k * 6, 0.3, 6, i + 7)}" fill="none" stroke="#2a1630" stroke-width="9" stroke-dasharray="34 16" stroke-linecap="round"/>`) },
  { id: 'p-pinkleopard', label: 'Pink leopard', head: ROUND, suggest: 'hotpink', pattern: () => scatter(37, 16, (x, y, k, i) => `<path d="${blob(x, y, 20, 0.3, 6, i + 3)}" fill="#ff9cd0" opacity="0.8"/><path d="${blob(x, y, 30 + k * 6, 0.3, 6, i + 9)}" fill="none" stroke="#5a0f3a" stroke-width="9" stroke-dasharray="34 16" stroke-linecap="round"/>`) },
  { id: 'p-cheetah', label: 'Cheetah', head: ROUND, suggest: 'yellow', pattern: () => dots(41, 34, 7, 13, '#3a1f12') },
  {
    id: 'p-tiger', label: 'Tiger', head: ROUND, suggest: 'orange',
    pattern: () => `<g fill="${INK}">` + mirror([150, 214, 280, 346, 412].map((y, i) => `<path d="M50,${y - 16} Q${130 + (i % 2) * 20},${y} ${168 - (i % 2) * 14},${y + 6} Q120,${y + 18} 50,${y + 24}Z"/>`).join('')) + `<path d="M226,90 Q240,130 256,150 Q272,130 286,90Z"/></g>`,
  },
  { id: 'p-zebra', label: 'Zebra', head: ROUND, suggest: 'cream', pattern: () => `<g fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round">${[110, 168, 226, 284, 342, 400, 458].map((y, i) => `<path d="M30,${y} Q140,${y + (i % 2 ? 30 : -30)} 256,${y} Q372,${y + (i % 2 ? -30 : 30)} 482,${y}"/>`).join('')}</g>` },
  { id: 'p-giraffe', label: 'Giraffe', head: ROUND, suggest: 'yellow', pattern: () => [0, 1, 2, 3, 4].flatMap((r) => [0, 1, 2, 3, 4].map((col) => `<path d="${blob(80 + col * 92 + (r % 2) * 46, 110 + r * 92, 38, 0.35, 6, r * 7 + col)}" fill="#b8661e" opacity="0.9"/>`)).join('') },
  { id: 'p-snake', label: 'Snake', head: ROUND, suggest: 'green', pattern: () => `<g fill="none" stroke="#14501f" stroke-width="4" opacity="0.5">${Array.from({ length: 13 }, (_, r) => Array.from({ length: 12 }, (_, col) => `<path d="M${50 + col * 40 + (r % 2) * 20},${100 + r * 32} a20,20 0 0,0 40,0"/>`).join('')).join('')}</g>` },
  { id: 'p-ladybug', label: 'Ladybug', head: ROUND, suggest: 'red', pattern: () => `<g fill="${INK}"><circle cx="150" cy="160" r="30"/><circle cx="370" cy="170" r="26"/><circle cx="104" cy="320" r="28"/><circle cx="420" cy="320" r="30"/><circle cx="170" cy="452" r="28"/><circle cx="350" cy="450" r="30"/></g>` },
  { id: 'p-bee', label: 'Bee', head: ROUND, suggest: 'yellow', pattern: () => `<g fill="${INK}"><rect x="40" y="128" width="440" height="40"/><rect x="40" y="418" width="440" height="44"/></g>` },
  { id: 'p-polka', label: 'Polka', head: ROUND, suggest: 'pink', pattern: () => Array.from({ length: 7 }, (_, r) => Array.from({ length: 7 }, (_, col) => `<circle cx="${70 + col * 64 + (r % 2) * 32}" cy="${100 + r * 60}" r="14" fill="#fff" opacity="0.85"/>`).join('')).join('') },
  { id: 'p-stripes', label: 'Stripes', head: ROUND, suggest: 'sky', pattern: () => `<g stroke="#fff" stroke-width="28" opacity="0.45">${[-200, -100, 0, 100, 200, 300, 400].map((o) => `<path d="M${o},520 L${o + 500},20"/>`).join('')}</g>` },
  { id: 'p-hearts', label: 'Lovey', head: ROUND, suggest: 'lavender', pattern: (c) => scatter(51, 18, (x, y, k) => `<path d="${heartPath(x, y, 14 + k * 10)}" fill="${u(c, 'pink')}" opacity="0.9"/>`) },
  { id: 'p-stars', label: 'Starry', head: ROUND, suggest: 'blue', pattern: () => scatter(61, 20, (x, y, k) => `<path d="${starPath(x, y, 12 + k * 10, 6 + k * 4)}" fill="#fff" opacity="0.85"/>`) },
  { id: 'p-checker', label: 'Checks', head: ROUND, suggest: 'lime', pattern: () => Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, col) => ((r + col) % 2 ? `<rect x="${col * 64}" y="${64 + r * 64}" width="64" height="64" fill="#14501f" opacity="0.16"/>` : '')).join('')).join('') },
  { id: 'p-camo', label: 'Camo', head: ROUND, suggest: 'green', pattern: () => scatter(71, 14, (x, y, k, i) => `<path d="${blob(x, y, 40 + k * 26, 0.5, 7, i + 2)}" fill="${['#3d6b2a', '#8a7b3a', '#1f3d1a'][i % 3]}" opacity="0.85"/>`) },
  {
    id: 'p-sprinkles', label: 'Sprinkles', head: ROUND, suggest: 'pink',
    pattern: () => scatter(81, 34, (x, y, k, i) => `<rect x="${x - 12}" y="${y - 4}" width="24" height="8" rx="4" fill="${['#fff', '#ffd23a', '#4fc3ff', '#5fd66a', '#a45cff', '#ff3b3b'][i % 6]}" transform="rotate(${Math.round(k * 180)} ${x} ${y})"/>`),
  },
];

const HALLOWEEN: Omit<BaseDef, 'sec'>[] = [
  {
    id: 'pumpkin', label: 'Pumpkin', head: E(256, 290, 204, 184), suggest: 'orange',
    pattern: () => `<g fill="none" stroke="#a83a06" stroke-width="9" opacity="0.4">${[60, 130].map((rx) => `<path d="${E(256, 290, rx, 184)}"/>`).join('')}</g>`,
    back: (c) => clay(c, 'stem', `M240,112 Q236,70 252,48 L278,56 Q266,80 272,112Z`, { fill: u(c, 'green'), hl: [254, 66, 3, 10, 10] }),
  },
  {
    id: 'mummy', label: 'Mummy', head: ROUND, suggest: 'cream',
    pattern: () => [96, 140, 184, 300, 344, 388, 432, 476].map((y, i) => `<rect x="-40" y="${y - 20}" width="600" height="38" rx="10" fill="#fffaf0" stroke="#d8ccb8" stroke-width="4" transform="rotate(${i % 2 ? 7 : -6} 256 ${y})"/>`).join(''),
  },
  {
    id: 'monster', label: 'Monster', head: ROUND, suggest: 'green',
    back: (c) => twin(c, 'bolt', rrect(40, 316, 48, 34, 8), u(c, 'white'), [56, 322, 10, 4, 0]),
    front: (c) => inHead(c, `<path d="M40,206 L40,40 L472,40 L472,206 Q420,172 360,192 Q306,160 256,188 Q206,160 152,192 Q92,172 40,206Z" fill="${INK}"/>`) +
      `<path d="M330,410 L410,370" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M346,388 L358,416 M366,378 L378,406 M386,368 L398,396" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  },
  {
    id: 'vampire', label: 'Vampire', head: ROUND, suggest: 'lavender',
    back: () => `<path d="M40,500 L84,300 Q124,424 256,470 Q388,424 428,300 L472,500Z" fill="#3a0a1e"/><path d="M84,300 Q124,424 256,470 Q388,424 428,300" fill="none" stroke="#c8102e" stroke-width="10"/>`,
    front: (c) => inHead(c, `<path d="M40,40 L472,40 L472,222 Q420,150 330,150 Q290,150 256,204 Q222,150 182,150 Q92,150 40,222Z" fill="${INK}"/>`),
  },
  {
    id: 'slime', label: 'Slime', head: ROUND + ' ' + drips([[160, 60, 20], [222, 92, 18], [300, 50, 22], [360, 74, 16]]), suggest: 'lime',
    front: () => `<g fill="#fff" opacity="0.55"><circle cx="330" cy="150" r="14"/><circle cx="356" cy="182" r="8"/><circle cx="120" cy="300" r="10"/></g>`,
  },
  {
    id: 'zombie', label: 'Zombie', head: ROUND, suggest: 'zombie',
    front: () => `<path d="M120,200 L210,150" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M136,178 L148,198 M160,164 L172,184 M184,152 L196,172" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="${rrect(330, 380, 70, 50, 10)}" fill="#d9c7a3" stroke="#a8916a" stroke-width="4" transform="rotate(-14 365 405)"/>`,
  },
  {
    id: 'werewolf', label: 'Werewolf', head: ROUND, suggest: 'brown',
    back: (c) => pair(c, 'ear', `M100,200 Q80,90 118,40 Q176,80 210,120Z`, `M118,176 Q106,104 128,72 Q164,100 184,126Z`, '#5c3014'),
    front: () => mirror(`<path d="M66,300 L40,330 L80,334 L52,372 L96,366 L80,410 L120,388 L140,430 Q100,380 90,300Z" fill="#5c3014" opacity="0.7"/>`) + `<path d="M220,96 L240,140 L256,104 L272,140 L292,96 Q256,86 220,96Z" fill="#5c3014" opacity="0.7"/>`,
  },
  { id: 'bat', label: 'Bat', head: ROUND, suggest: 'navy', back: (c) => pair(c, 'ear', `M146,168 L64,14 Q150,64 226,112Z`, `M150,150 L94,50 Q150,84 200,116Z`, '#ff9ec4', [100, 70, 5, 18, 30]) },
];

const XMAS: Omit<BaseDef, 'sec'>[] = [
  {
    id: 'reindeer', label: 'Reindeer', head: ROUND, suggest: 'brown',
    back: (c) => mirror(`<path d="M196,112 Q170,60 120,30 M150,48 Q150,20 170,0 M170,82 Q130,80 96,90" fill="none" stroke="#6e3e20" stroke-width="18" stroke-linecap="round"/>`) + pair(c, 'ear', COW_EAR, COW_EAR_IN),
    front: (c) => clay(c, 'nose', E(256, 312, 30, 26), { fill: u(c, 'red'), hl: [246, 302, 9, 6, -30] }),
  },
  { id: 'snowman', label: 'Snowman', head: ROUND, suggest: 'cream', front: () => `<path d="M252,296 L352,318 L252,334Z" fill="#ff8a1e" stroke="#d9620c" stroke-width="4" stroke-linejoin="round"/>` },
  {
    id: 'penguin', label: 'Penguin', head: ROUND, suggest: 'cream',
    front: (c) => inHead(c, `<path d="M0,0 L512,0 L512,512 L0,512Z M256,186 C200,136 116,168 116,270 C116,384 190,452 256,452 C322,452 396,384 396,270 C396,168 312,136 256,186Z" fill="${u(c, 'dark')}" fill-rule="evenodd"/>`),
  },
  {
    id: 'wreath', label: 'Wreath', head: ROUND,
    back: (c) => Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * 360; const [x, y] = onFace(a, 214); return `<path d="${leaf(x, y, 60, 24, a + 75)}" fill="${u(c, i % 2 ? 'green' : 'teal')}"/>`; }).join('') +
      Array.from({ length: 10 }, (_, i) => { const [x, y] = onFace(i * 36 + 20, 222); return `<circle cx="${x}" cy="${y}" r="13" fill="${u(c, 'red')}"/>`; }).join(''),
    front: (c) => clay(c, 'bowl', `M256,70 Q206,24 190,60 Q196,96 256,74Z`, { fill: u(c, 'red') }) + clay(c, 'bowr', `M256,70 Q306,24 322,60 Q316,96 256,74Z`, { fill: u(c, 'red') }) + `<circle cx="256" cy="72" r="14" fill="#c00a3c"/>`,
  },
  { id: 'gingerbread', label: 'Gingerbread', head: ROUND, suggest: 'brown', front: () => `<path d="${bumpy(256, 280, 164, 5, 26)}" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round" opacity="0.95"/>` },
  {
    id: 'ornament', label: 'Ornament', head: ROUND, suggest: 'red',
    back: (c) => `<path d="M256,64 a20,20 0 1,1 0.1,0" fill="none" stroke="#c28400" stroke-width="8"/>` + clay(c, 'cap', rrect(214, 76, 84, 40, 8), { fill: u(c, 'gold'), hl: [236, 86, 14, 5, 0] }),
    pattern: () => `<path d="M40,150 L80,128 L120,150 L160,128 L200,150 L240,128 L280,150 L320,128 L360,150 L400,128 L440,150 L480,128" fill="none" stroke="#ffd23a" stroke-width="10"/><path d="M40,440 L80,418 L120,440 L160,418 L200,440 L240,418 L280,440 L320,418 L360,440 L400,418 L440,440 L480,418" fill="none" stroke="#ffd23a" stroke-width="10"/>`,
  },
  {
    id: 'present', label: 'Present', head: rrect(80, 112, 352, 352, 48), suggest: 'blue',
    pattern: (c) => `<rect x="40" y="410" width="440" height="34" fill="${u(c, 'pink')}"/>`,
    back: (c) => clay(c, 'pbl', `M256,114 Q190,40 168,86 Q172,124 256,118Z`, { fill: u(c, 'pink') }) + clay(c, 'pbr', `M256,114 Q322,40 344,86 Q340,124 256,118Z`, { fill: u(c, 'pink') }),
  },
];

/** Microsoft Fluent Emoji 3D pictures used as the whole head. */
type ImgSpec = [id: string, label: string, ownFace?: boolean];
const img = (sec: string, list: ImgSpec[], size?: number): BaseDef[] => list.map(([id, label, own]) => ({ id: `i-${id}`, label, sec, head: ROUND, img: id, ownFace: own || undefined, size }));

const S = (sec: string, list: Omit<BaseDef, 'sec'>[]): BaseDef[] => list.map((b) => ({ ...b, sec }));
const byId = (ids: string[]) => ids.map((id) => CORE.find((b) => b.id === id)!);

export const BASES: BaseDef[] = [
  ...S('Shapes', [...byId(['round', 'squircle', 'heart', 'star', 'ghost']), ...SHAPES]),
  ...S('Fun', FUN),
  ...S('Ears', [...byId(['bunny', 'bear', 'cat', 'devil', 'mouse', 'fox', 'panda', 'frog', 'puppy', 'alien', 'unicorn', 'pig', 'monkey', 'elf', 'angel', 'dino', 'chick']), ...EARS2]),
  ...S('Animal print', PATTERNS),
  ...img('Animal faces', [
    ['dog_face', 'Doggo', true], ['cat_face', 'Kitty cat', true], ['rabbit_face', 'Bunny', true], ['bear', 'Bear', true], ['panda', 'Panda', true],
    ['koala', 'Koala', true], ['fox', 'Fox', true], ['lion', 'Lion', true], ['tiger_face', 'Tiger', true], ['monkey_face', 'Monkey', true],
    ['see-no-evil_monkey', 'No peeking', true], ['pig_face', 'Pig', true], ['cow_face', 'Cow', true], ['horse_face', 'Horse', true], ['mouse_face', 'Mouse', true],
    ['hamster', 'Hamster', true], ['wolf', 'Wolf', true], ['raccoon', 'Raccoon', true], ['boar', 'Boar', true], ['polar_bear', 'Polar bear', true],
    ['frog', 'Frog', true], ['unicorn', 'Unicorn', true], ['dragon_face', 'Dragon', true], ['owl', 'Owl', true], ['penguin', 'Penguin', true], ['chicken', 'Chicken', true],
  ]),
  ...img('Cat moods', [
    ['grinning_cat', 'Grin cat', true], ['grinning_cat_with_smiling_eyes', 'Happy cat', true], ['cat_with_tears_of_joy', 'LOL cat', true],
    ['smiling_cat_with_heart-eyes', 'Love cat', true], ['cat_with_wry_smile', 'Sly cat', true], ['kissing_cat', 'Kiss cat', true],
    ['weary_cat', 'Shocked cat', true], ['crying_cat', 'Sad cat', true], ['pouting_cat', 'Grumpy cat', true],
  ]),
  ...img('Sports', [['soccer_ball', 'Soccer'], ['basketball', 'Basketball'], ['baseball', 'Baseball'], ['softball', 'Softball'], ['volleyball', 'Volleyball'], ['pool_8_ball', '8 ball'], ['american_football', 'Football'], ['rugby_football', 'Rugby']]),
  ...img('Food', [['tangerine', 'Orange'], ['lemon', 'Lemon'], ['green_apple', 'Green apple'], ['red_apple', 'Apple'], ['peach', 'Peach'], ['tomato', 'Tomato'], ['coconut', 'Coconut'], ['kiwi_fruit', 'Kiwi'], ['melon', 'Melon'], ['egg', 'Egg'], ['cookie', 'Cookie'], ['moon_cake', 'Moon cake'], ['doughnut', 'Donut']]),
  ...img('Space', [['full_moon', 'Moon'], ['globe_showing_europe-africa', 'Earth'], ['ringed_planet', 'Planet'], ['crystal_ball', 'Crystal ball'], ['mirror_ball', 'Disco ball'], ['sun_with_face', 'Sunny', true], ['full_moon_face', 'Moon face', true], ['new_moon_face', 'Dark moon', true]]),
  ...S('Halloween', HALLOWEEN),
  ...img('Halloween', [['jack-o-lantern', 'Jack-o', true], ['ghost', 'Boo', true], ['skull', 'Skull', true], ['alien', 'Alien', true], ['robot', 'Robot', true], ['ogre', 'Ogre', true], ['goblin', 'Goblin', true], ['clown_face', 'Clown', true], ['smiling_face_with_horns', 'Little devil', true]]),
  ...S('Christmas', XMAS),
  ...img('Silly', [['pile_of_poo', 'Poop', true]]),
];

/** Special faces she earns from Mystery Packs. */
const BONUS_BASES = ['gem', 'glass', 'glitch', 'axolotl', 'i-mirror_ball', 'i-ringed_planet'];
for (const b of BASES) if (BONUS_BASES.includes(b.id)) b.bonus = true;
if (BASES.filter((b) => b.bonus).length !== BONUS_BASES.length) throw new Error('bonus base id missing');
