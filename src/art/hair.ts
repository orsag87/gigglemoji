// Hair: an accessory with a front part (over the face) and a back part (behind the head).
// Drawn on the 512 grid around the default round head, then shifted so the accessory
// handle sits on the top of the head.
import { clay, u, type Ctx } from './defs';
import type { SvgAcc } from './accessories';
import { bumpy, E, smoothClosed } from './util';

const AT = { x: 256, y: 170 };
const shift = (svg: string) => `<g transform="translate(${-AT.x} ${-AT.y})">${svg}</g>`;

interface Style {
  id: string;
  label: string;
  front: (c: Ctx, col: string, k: string) => string;
  back?: (c: Ctx, col: string, k: string) => string;
}
const H = (c: Ctx, col: string, k: string, d: string, hl?: [number, number, number, number, number]) => clay(c, k, d, { fill: u(c, col), hl });
const CAP = `M70,262 Q66,96 256,80 Q446,96 442,262 Q420,166 340,134 Q256,112 172,134 Q92,166 70,262Z`;
const PART = `M70,300 Q60,100 256,80 Q452,100 442,300 Q420,200 340,150 Q300,140 256,112 Q212,140 172,150 Q92,200 70,300Z`;
const tie = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="16" fill="#ff4fa3"/><circle cx="${x - 5}" cy="${y - 5}" r="5" fill="#fff" opacity="0.7"/>`;
const braid = (c: Ctx, col: string, k: string, x: number) =>
  Array.from({ length: 6 }, (_, i) => H(c, col, `${k}${i}`, E(x + (i % 2 ? 6 : -6), 300 + i * 34, 30, 22), [x - 10, 292 + i * 34, 8, 4, -20])).join('') + tie(x, 500);

const STYLES: Style[] = [
  {
    id: 'bangs', label: 'Bangs',
    back: (c, col, k) => H(c, col, k, `M56,280 Q50,90 256,70 Q462,90 456,280 L460,430 Q420,452 380,430 L132,430 Q92,452 52,430Z`),
    front: (c, col, k) => H(c, col, k, `M66,290 Q58,104 256,82 Q454,104 446,290 L428,300 Q420,232 382,208 Q342,228 318,202 Q288,228 256,200 Q224,228 194,202 Q170,228 130,208 Q92,232 84,300Z`, [170, 120, 60, 18, -12]),
  },
  {
    id: 'long', label: 'Long',
    back: (c, col, k) => H(c, col, k, `M60,260 Q50,80 256,64 Q462,80 452,260 L470,496 Q256,520 42,496Z`),
    front: (c, col, k) => H(c, col, k, PART, [170, 126, 54, 16, -20]),
  },
  {
    id: 'pony', label: 'Ponytail',
    back: (c, col, k) => H(c, col, k, `M300,96 Q380,10 452,54 Q496,150 436,262 Q446,150 360,112Z`, [430, 80, 10, 26, 20]) + tie(332, 92),
    front: (c, col, k) => H(c, col, k, CAP, [180, 118, 56, 16, -14]),
  },
  {
    id: 'pigtails', label: 'Pigtails',
    back: (c, col, k) =>
      H(c, col, k + 'a', smoothClosed([[96, 200], [40, 260], [26, 360], [56, 420], [90, 360], [110, 250]])) + tie(92, 210) +
      H(c, col, k + 'b', smoothClosed([[416, 200], [472, 260], [486, 360], [456, 420], [422, 360], [402, 250]])) + tie(420, 210),
    front: (c, col, k) => H(c, col, k, PART, [170, 126, 54, 16, -20]),
  },
  {
    id: 'buns', label: 'Space buns',
    back: (c, col, k) => H(c, col, k + 'a', E(138, 98, 62), [118, 76, 18, 10, -30]) + H(c, col, k + 'b', E(374, 98, 62), [354, 76, 18, 10, -30]) +
      `<g fill="none" stroke="#000" stroke-width="5" opacity="0.18"><path d="M110,90 Q138,64 166,96 Q150,120 126,108"/><path d="M346,90 Q374,64 402,96 Q386,120 362,108"/></g>`,
    front: (c, col, k) => H(c, col, k, PART, [170, 126, 54, 16, -20]),
  },
  {
    id: 'afro', label: 'Curly',
    back: (c, col, k) => H(c, col, k, bumpy(256, 238, 214, 12, 22), [160, 110, 50, 20, -30]),
    front: (c, col, k) => [96, 138, 182, 228, 274, 320, 364, 408].map((x, i) => H(c, col, `${k}${i}`, E(x, 148 - Math.sin((i / 7) * Math.PI) * 44, 34))).join(''),
  },
  {
    id: 'spiky', label: 'Spiky',
    front: (c, col, k) => H(c, col, k, `M70,236 L52,120 L118,150 L122,58 L188,118 L228,32 L270,108 L332,40 L352,120 L414,66 L402,150 L462,126 L442,236 Q400,170 256,160 Q112,170 70,236Z`, [200, 110, 30, 12, -20]),
  },
  {
    id: 'mohawk', label: 'Mohawk',
    front: (c, col, k) => H(c, col, k, `M214,206 L196,70 L218,84 L222,20 L246,54 L262,0 L280,54 L300,22 L304,86 L322,72 L298,206Z`, [236, 90, 8, 30, 0]),
  },
  {
    id: 'swoop', label: 'Swoop',
    back: (c, col, k) => H(c, col, k, `M60,280 Q50,90 256,70 Q462,90 452,280 L452,340 L60,340Z`),
    front: (c, col, k) => H(c, col, k, `M60,300 Q52,96 256,78 Q456,96 452,262 Q430,170 380,150 Q300,170 226,236 Q150,282 86,318Z`, [330, 110, 50, 14, 10]),
  },
  {
    id: 'braids', label: 'Braids',
    back: (c, col, k) => braid(c, col, k + 'a', 92) + braid(c, col, k + 'b', 420),
    front: (c, col, k) => H(c, col, k, PART, [170, 126, 54, 16, -20]),
  },
];

const COLS: [string, string][] = [['brown', 'brown'], ['dark', 'black'], ['gold', 'blonde'], ['orange', 'ginger'], ['pink', 'pink'], ['blue', 'blue']];
const NICE: Record<string, string> = { brown: 'Brown', black: 'Black', blonde: 'Blonde', ginger: 'Ginger', pink: 'Pink', blue: 'Blue', purple: 'Purple', silver: 'Silver' };

/** Every style in every colour. Purple and silver are puzzle rewards. */
export const HAIR: (SvgAcc & { sec: string; back?: (ctx: Ctx) => string })[] = STYLES.flatMap((s) =>
  [...COLS, ...(['long', 'buns', 'afro', 'pony'].includes(s.id) ? ([['purple', 'purple'], ['silver', 'silver']] as [string, string][]) : [])].map(([grad, name]) => ({
    id: `${s.id}-${name}`,
    label: `${NICE[name]} ${s.label.toLowerCase()}`,
    sec: s.label,
    box: [420, 300] as [number, number],
    at: AT,
    bonus: name === 'purple' || name === 'silver' || undefined,
    svg: (c: Ctx) => shift(s.front(c, grad, `hf${s.id}${name}`)),
    back: s.back ? (c: Ctx) => shift(s.back!(c, grad, `hb${s.id}${name}`)) : undefined,
  })),
);
