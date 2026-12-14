import { u, type Ctx } from './defs';
import { E, EYE_L, EYE_R, heartPath, INK, LIP, starPath } from './util';

export interface FeatureDef {
  id: string;
  label: string;
  svg: (ctx: Ctx) => string;
  bonus?: boolean;
  sec?: string;
}

type Side = -1 | 1; // -1 = her left side of the screen, 1 = right
const both = (f: (x: number, y: number, s: Side) => string) => f(EYE_L.x, EYE_L.y, -1) + f(EYE_R.x, EYE_R.y, 1);
const shine = (x: number, y: number, r = 9) => `<circle cx="${x - r}" cy="${y - r * 1.3}" r="${r}" fill="#fff"/><circle cx="${x + r * 0.9}" cy="${y + r}" r="${r * 0.45}" fill="#fff" opacity="0.9"/>`;
const line = (d: string, w = 13, col = INK) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (c: Ctx, x: number, y: number, rx = 26, ry = 34) => `<path d="${E(x, y, rx, ry)}" fill="${u(c, 'ink')}"/>${shine(x, y, rx * 0.36)}`;

// ---------------------------------------------------------------- eyes
export const EYES: FeatureDef[] = [
  { id: 'dots', label: 'Classic', svg: (c) => both((x, y) => dot(c, x, y)) },
  { id: 'happy', label: 'Happy', svg: () => both((x, y) => line(`M${x - 32},${y + 10} Q${x},${y - 34} ${x + 32},${y + 10}`, 15)) },
  {
    id: 'hearts', label: 'Love',
    svg: (c) => both((x, y) => `<path d="${heartPath(x, y + 2, 40)}" fill="${u(c, 'red')}"/><ellipse cx="${x - 16}" cy="${y - 18}" rx="9" ry="6" transform="rotate(-30 ${x - 16} ${y - 18})" fill="#fff" opacity="0.9"/>`),
  },
  {
    id: 'stars', label: 'Starry',
    svg: (c) => both((x, y) => `<path d="${starPath(x, y, 44, 20)}" fill="${u(c, 'gold')}" stroke="#e8a200" stroke-width="3" stroke-linejoin="round"/><circle cx="${x - 8}" cy="${y - 12}" r="6" fill="#fff"/>`),
  },
  { id: 'wink', label: 'Wink', svg: (c) => dot(c, EYE_L.x, EYE_L.y) + line(`M${EYE_R.x - 32},${EYE_R.y} Q${EYE_R.x},${EYE_R.y + 18} ${EYE_R.x + 32},${EYE_R.y}`, 15) },
  {
    id: 'sparkly', label: 'Sparkly',
    svg: (c) => both((x, y) =>
      `<path d="${E(x, y, 38, 46)}" fill="${u(c, 'ink')}"/><path d="${E(x, y + 18, 28, 22)}" fill="#a35cff" opacity="0.55"/><circle cx="${x - 13}" cy="${y - 16}" r="14" fill="#fff"/><circle cx="${x + 14}" cy="${y + 18}" r="6" fill="#fff"/><circle cx="${x + 16}" cy="${y - 22}" r="4" fill="#fff"/>`),
  },
  { id: 'sleepy', label: 'Sleepy', svg: () => both((x, y, s) => line(`M${x - 32},${y + 2} Q${x},${y + 22} ${x + 32},${y + 2}`, 14) + line(`M${x + 30 * s},${y + 4} L${x + 42 * s},${y + 14}`, 8)) },
  {
    id: 'crying', label: 'Teary',
    svg: (c) => both((x, y) => dot(c, x, y) + `<path d="M${x + 4},${y + 30} Q${x + 18},${y + 60} ${x + 4},${y + 78} Q${x - 10},${y + 60} ${x + 4},${y + 30}Z" fill="${u(c, 'tear')}"/>`),
  },
  {
    id: 'dizzy', label: 'Dizzy',
    svg: () => both((x, y) => line(`M${x},${y} m-4,0 a4,4 0 1,1 8,0 a10,10 0 1,1 -18,0 a16,16 0 1,1 30,0 a22,22 0 1,1 -42,4`, 8)),
  },
  { id: 'xx', label: 'Knocked', svg: () => both((x, y) => line(`M${x - 24},${y - 24} L${x + 24},${y + 24} M${x + 24},${y - 24} L${x - 24},${y + 24}`, 14)) },
  {
    id: 'angry', label: 'Grumpy',
    svg: (c) => both((x, y, s) => `<clipPath id="${c.p}ang${s}"><path d="M${x - 50},${y + (s < 0 ? -26 : -2)} L${x + 50},${y + (s < 0 ? -2 : -26)} L${x + 50},${y + 60} L${x - 50},${y + 60}Z"/></clipPath><g clip-path="url(#${c.p}ang${s})">${dot(c, x, y + 6)}</g>` + line(s < 0 ? `M${x - 34},${y - 30} L${x + 30},${y - 4}` : `M${x + 34},${y - 30} L${x - 30},${y - 4}`, 10)),
  },
  {
    id: 'surprised', label: 'Wow',
    svg: (c) => both((x, y) => `<path d="${E(x, y, 40, 44)}" fill="${u(c, 'wh')}" stroke="#cbbfd9" stroke-width="2"/><path d="${E(x, y + 4, 18, 20)}" fill="${u(c, 'ink')}"/><circle cx="${x - 6}" cy="${y - 4}" r="6" fill="#fff"/>`),
  },
  {
    id: 'side', label: 'Side-eye',
    svg: (c) => both((x, y) => `<path d="${E(x, y, 38, 30)}" fill="${u(c, 'wh')}" stroke="#cbbfd9" stroke-width="2"/><path d="${E(x + 16, y + 2, 16, 20)}" fill="${u(c, 'ink')}"/><circle cx="${x + 10}" cy="${y - 6}" r="5" fill="#fff"/>`),
  },
  { id: 'lashes', label: 'Lashes', svg: (c) => both((x, y, s) => dot(c, x, y) + line(`M${x + 18 * s},${y - 28} L${x + 34 * s},${y - 44} M${x + 26 * s},${y - 18} L${x + 46 * s},${y - 28} M${x + 30 * s},${y - 4} L${x + 50 * s},${y - 8}`, 7)) },
  { id: 'laugh', label: 'Giggle', svg: () => both((x, y, s) => line(s < 0 ? `M${x - 26},${y - 24} L${x + 22},${y} L${x - 26},${y + 24}` : `M${x + 26},${y - 24} L${x - 22},${y} L${x + 26},${y + 24}`, 15)) },
  {
    id: 'googly', label: 'Googly',
    svg: (c) => both((x, y, s) => `<path d="${E(x, y, 44, 44)}" fill="${u(c, 'wh')}" stroke="#bfb2cf" stroke-width="3"/><circle cx="${x + (s < 0 ? -14 : 16)}" cy="${y + (s < 0 ? 16 : -10)}" r="20" fill="${INK}"/>`),
  },
  {
    id: 'catseye', label: 'Cat eyes',
    svg: (c) => both((x, y) => `<path d="${E(x, y, 34, 38)}" fill="${u(c, 'green')}"/><path d="M${x},${y - 32} Q${x + 10},${y} ${x},${y + 32} Q${x - 10},${y} ${x},${y - 32}Z" fill="${INK}"/><circle cx="${x - 12}" cy="${y - 14}" r="6" fill="#fff"/>`),
  },
  { id: 'smiley', label: 'Smiley', svg: (c) => both((x, y) => `<path d="M${x - 34},${y + 12} Q${x},${y - 44} ${x + 34},${y + 12} Q${x},${y - 14} ${x - 34},${y + 12}Z" fill="${u(c, 'ink')}"/>`) },
  { id: 'tiny', label: 'Tiny', svg: (c) => both((x, y) => `<path d="${E(x, y, 13, 16)}" fill="${u(c, 'ink')}"/><circle cx="${x - 4}" cy="${y - 6}" r="4" fill="#fff"/>`) },
  {
    id: 'rolling', label: 'Eye roll',
    svg: (c) => both((x, y) => `<path d="${E(x, y, 38, 34)}" fill="${u(c, 'wh')}" stroke="#cbbfd9" stroke-width="2"/><path d="${E(x, y - 16, 18, 14)}" fill="${u(c, 'ink')}"/>`),
  },
];

// ---------------------------------------------------------------- eyebrows
const BY = 192;
export const BROWS: FeatureDef[] = [
  { id: 'none', label: 'None', svg: () => '' },
  { id: 'arch', label: 'Arches', svg: () => both((x) => line(`M${x - 34},${BY + 8} Q${x},${BY - 14} ${x + 34},${BY + 8}`)) },
  { id: 'raised', label: 'Raised', svg: () => both((x) => line(`M${x - 34},${BY - 14} Q${x},${BY - 40} ${x + 34},${BY - 14}`)) },
  { id: 'angry', label: 'Cross', svg: () => both((x, _y, s) => line(s < 0 ? `M${x - 34},${BY - 12} L${x + 32},${BY + 14}` : `M${x + 34},${BY - 12} L${x - 32},${BY + 14}`, 15)) },
  { id: 'sad', label: 'Sad', svg: () => both((x, _y, s) => line(s < 0 ? `M${x - 34},${BY + 12} Q${x},${BY - 4} ${x + 30},${BY - 16}` : `M${x + 34},${BY + 12} Q${x},${BY - 4} ${x - 30},${BY - 16}`)) },
  { id: 'worried', label: 'Worried', svg: () => both((x, _y, s) => line(`M${x - 34 * s},${BY + 6} q${12 * s},-10 ${24 * s},-4 q${12 * s},6 ${24 * s},-16`, 11)) },
  { id: 'thick', label: 'Bushy', svg: () => both((x) => line(`M${x - 34},${BY + 6} Q${x},${BY - 14} ${x + 34},${BY + 6}`, 24)) },
  { id: 'thin', label: 'Thin', svg: () => both((x) => line(`M${x - 34},${BY + 4} Q${x},${BY - 12} ${x + 34},${BY + 4}`, 6)) },
  { id: 'uni', label: 'Unibrow', svg: () => line(`M150,${BY + 6} Q200,${BY - 18} 256,${BY + 2} Q312,${BY - 18} 362,${BY + 6}`, 16) },
  { id: 'wavy', label: 'Wavy', svg: () => both((x) => line(`M${x - 36},${BY} q12,-14 24,0 q12,14 24,0 q12,-14 24,0`, 10)) },
  { id: 'onebrow', label: 'Hmm?', svg: () => line(`M${EYE_L.x - 34},${BY + 6} L${EYE_L.x + 34},${BY + 6}`) + line(`M${EYE_R.x - 34},${BY - 18} Q${EYE_R.x},${BY - 46} ${EYE_R.x + 34},${BY - 20}`) },
  {
    id: 'fluffy', label: 'Fluffy',
    svg: (c) => both((x) => [-24, 0, 24].map((d, i) => `<path d="${E(x + d, BY - (i === 1 ? 6 : 0), 16, 13)}" fill="${u(c, 'brown')}"/>`).join('')),
  },
  { id: 'dots', label: 'Mochi', svg: () => both((x) => `<path d="${E(x - 6, BY, 15, 10)}" fill="${INK}" opacity="0.85"/>`) },
  { id: 'flat', label: 'Flat', svg: () => both((x) => line(`M${x - 32},${BY} L${x + 32},${BY}`)) },
  { id: 'surprised', label: 'Eek', svg: () => both((x) => line(`M${x - 28},${BY - 18} Q${x},${BY - 54} ${x + 28},${BY - 18}`, 11)) },
  { id: 'furrow', label: 'Thinking', svg: () => both((x, _y, s) => line(`M${x - 10 * s},${BY + 10} L${x + 30 * s},${BY - 6}`, 12)) },
  { id: 'block', label: 'Bold', svg: () => both((x, _y, s) => `<rect x="${x - 34}" y="${BY - 10}" width="68" height="20" rx="10" fill="${INK}" transform="rotate(${s * -8} ${x} ${BY})"/>`) },
];

// ---------------------------------------------------------------- mouths
const MY = 360;
const teethTop = (d: string, c: Ctx, key: string) => `<clipPath id="${c.p}m${key}"><path d="${d}"/></clipPath><g clip-path="url(#${c.p}m${key})"><rect x="150" y="${MY - 40}" width="212" height="32" fill="#fff"/></g>`;
export const MOUTHS: FeatureDef[] = [
  { id: 'smile', label: 'Smile', svg: () => line(`M196,${MY - 10} Q256,${MY + 42} 316,${MY - 10}`, 14, LIP) },
  {
    id: 'grin', label: 'Grin',
    svg: (c) => {
      const d = `M184,${MY - 22} Q256,${MY - 14} 328,${MY - 22} Q322,${MY + 62} 256,${MY + 64} Q190,${MY + 62} 184,${MY - 22}Z`;
      return `<path d="${d}" fill="${u(c, 'mo')}"/>${teethTop(d, c, 'g')}<clipPath id="${c.p}mg2"><path d="${d}"/></clipPath><g clip-path="url(#${c.p}mg2)"><path d="${E(256, MY + 66, 50, 34)}" fill="${u(c, 'tg')}"/></g>`;
    },
  },
  {
    id: 'laugh', label: 'Laugh',
    svg: (c) => {
      const d = `M170,${MY - 34} Q256,${MY - 26} 342,${MY - 34} Q340,${MY + 80} 256,${MY + 82} Q172,${MY + 80} 170,${MY - 34}Z`;
      return `<path d="${d}" fill="${u(c, 'mo')}"/>${teethTop(d, c, 'l')}<clipPath id="${c.p}ml2"><path d="${d}"/></clipPath><g clip-path="url(#${c.p}ml2)"><path d="${E(256, MY + 82, 64, 44)}" fill="${u(c, 'tg')}"/></g>`;
    },
  },
  { id: 'o', label: 'Ooh', svg: (c) => `<path d="${E(256, MY + 6, 24, 30)}" fill="${u(c, 'mo')}"/><path d="${E(256, MY + 24, 14, 9)}" fill="${u(c, 'tg')}" opacity="0.9"/>` },
  {
    id: 'tongue', label: 'Bleh',
    svg: (c) => `<path d="M230,${MY + 4} Q228,${MY + 64} 258,${MY + 66} Q288,${MY + 64} 284,${MY + 4}Z" fill="${u(c, 'tg')}"/>${line(`M257,${MY + 14} L257,${MY + 44}`, 5, '#d93463')}${line(`M196,${MY - 6} Q256,${MY + 28} 316,${MY - 6}`, 14, LIP)}`,
  },
  { id: 'flat', label: 'Meh', svg: () => line(`M210,${MY + 8} L302,${MY + 8}`, 14, LIP) },
  { id: 'frown', label: 'Frown', svg: () => line(`M204,${MY + 24} Q256,${MY - 14} 308,${MY + 24}`, 14, LIP) },
  { id: 'wavy', label: 'Wobbly', svg: () => line(`M192,${MY + 8} q16,-16 32,0 q16,16 32,0 q16,-16 32,0 q16,16 32,0`, 11, LIP) },
  { id: 'cat', label: 'Kitty', svg: () => line(`M206,${MY - 4} q25,30 50,0 q25,30 50,0`, 12, LIP) },
  {
    id: 'kiss', label: 'Kiss',
    svg: (c) => `<path d="M236,${MY - 20} Q264,${MY - 22} 262,${MY - 6} Q256,${MY + 2} 262,${MY + 8} Q266,${MY + 26} 238,${MY + 24}" fill="none" stroke="${LIP}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="${heartPath(300, MY - 40, 16)}" fill="${u(c, 'red')}"/>`,
  },
  {
    id: 'teeth', label: 'Eek!',
    svg: () => `<rect x="194" y="${MY - 22}" width="124" height="56" rx="20" fill="#fff" stroke="${LIP}" stroke-width="9"/>${line(`M198,${MY + 6} L314,${MY + 6} M225,${MY - 20} L225,${MY + 32} M256,${MY - 20} L256,${MY + 32} M287,${MY - 20} L287,${MY + 32}`, 5, '#cbbfd9')}`,
  },
  {
    id: 'vampire', label: 'Fangs',
    svg: () => `${line(`M190,${MY - 12} Q256,${MY + 34} 322,${MY - 12}`, 13, LIP)}<path d="M214,${MY + 2} L224,${MY + 30} L234,${MY + 10}Z M278,${MY + 10} L288,${MY + 30} L298,${MY + 2}Z" fill="#fff" stroke="#cbbfd9" stroke-width="2" stroke-linejoin="round"/>`,
  },
  {
    id: 'buck', label: 'Bunny teeth',
    svg: () => `<rect x="236" y="${MY + 2}" width="19" height="28" rx="5" fill="#fff" stroke="#cbbfd9" stroke-width="3"/><rect x="257" y="${MY + 2}" width="19" height="28" rx="5" fill="#fff" stroke="#cbbfd9" stroke-width="3"/>${line(`M204,${MY - 6} Q256,${MY + 22} 308,${MY - 6}`, 12, LIP)}`,
  },
  {
    id: 'yum', label: 'Yum',
    svg: (c) => `<path d="M286,${MY + 6} Q318,${MY + 2} 316,${MY + 30} Q300,${MY + 46} 282,${MY + 22}Z" fill="${u(c, 'tg')}"/>${line(`M196,${MY - 8} Q256,${MY + 34} 316,${MY - 8}`, 14, LIP)}`,
  },
  {
    id: 'scream', label: 'Scream',
    svg: (c) => `<path d="${E(256, MY + 16, 36, 54)}" fill="${u(c, 'mo')}"/><path d="${E(256, MY + 52, 22, 12)}" fill="${u(c, 'tg')}"/>`,
  },
  { id: 'smirk', label: 'Smirk', svg: () => line(`M214,${MY + 10} Q268,${MY + 22} 308,${MY - 16}`, 14, LIP) },
  {
    id: 'drool', label: 'Drool',
    svg: (c) => `${line(`M196,${MY - 8} Q256,${MY + 34} 316,${MY - 8}`, 14, LIP)}<path d="M300,${MY + 10} Q312,${MY + 40} 300,${MY + 52} Q288,${MY + 40} 300,${MY + 10}Z" fill="${u(c, 'tear')}"/>`,
  },
  {
    id: 'bigsmile', label: 'Beam',
    svg: (c) => {
      const d = `M180,${MY - 20} L332,${MY - 20} Q330,${MY + 60} 256,${MY + 62} Q182,${MY + 60} 180,${MY - 20}Z`;
      return `<path d="${d}" fill="${u(c, 'mo')}"/><clipPath id="${c.p}mb"><path d="${d}"/></clipPath><g clip-path="url(#${c.p}mb)"><path d="${E(256, MY + 62, 52, 32)}" fill="${u(c, 'tg')}"/></g>`;
    },
  },
  {
    id: 'zip', label: 'Zip it',
    svg: () => `${line(`M200,${MY + 6} L312,${MY + 6}`, 10, LIP)}${line([212, 228, 244, 260, 276, 292].map((x) => `M${x},${MY - 6} L${x},${MY + 18}`).join(' '), 5, LIP)}<rect x="306" y="${MY - 6}" width="14" height="24" rx="4" fill="#d7d2e0" stroke="${LIP}" stroke-width="3"/>`,
  },
  {
    id: 'uwu', label: 'Cute', svg: () => line(`M232,${MY} q12,14 24,0 q12,14 24,0`, 10, LIP),
  },
];
