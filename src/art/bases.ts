import { clay, sparkles, u, type Ctx } from './defs';
import { E, FACE, mx, starPath } from './util';

export interface BaseDef {
  id: string;
  label: string;
  head: string;
  back?: (ctx: Ctx) => string;
  front?: (ctx: Ctx) => string;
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

export const BASES: BaseDef[] = [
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
export function renderBase(base: BaseDef, ctx: Ctx): string {
  const clipId = `${ctx.p}chead`;
  return [
    `<ellipse cx="256" cy="486" rx="150" ry="16" fill="#3b0a2a" opacity="0.2" filter="url(#${ctx.p}bl)"/>`,
    base.back?.(ctx) ?? '',
    clay(ctx, 'head', base.head, { hl: [188, 156, 98, 52, -24] }),
    `<g clip-path="url(#${clipId})">`,
    `<ellipse cx="150" cy="196" rx="16" ry="10" transform="rotate(-40 150 196)" fill="#fff" opacity="0.9"/>`,
    `<ellipse cx="256" cy="440" rx="120" ry="34" fill="${u(ctx, 'hl')}" opacity="0.25"/>`,
    `</g>`,
    ctx.color.sparkle ? sparkles(ctx, clipId) : '',
    base.front?.(ctx) ?? '',
  ].join('');
}
