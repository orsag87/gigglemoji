// v2: more eyes, brows and mouths, with editor sections.
import { u, type Ctx } from './defs';
import type { FeatureDef } from './face';
import { E, EYE_L, EYE_R, heartPath, INK, LIP, rrect, sparklePath, starPath } from './util';

type Side = -1 | 1;
const both = (f: (x: number, y: number, s: Side) => string) => f(EYE_L.x, EYE_L.y, -1) + f(EYE_R.x, EYE_R.y, 1);
const line = (d: string, w = 13, col = INK) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shine = (x: number, y: number, r = 9) => `<circle cx="${x - r}" cy="${y - r * 1.3}" r="${r}" fill="#fff"/><circle cx="${x + r * 0.9}" cy="${y + r}" r="${r * 0.45}" fill="#fff" opacity="0.9"/>`;
const dot = (c: Ctx, x: number, y: number, rx = 26, ry = 34) => `<path d="${E(x, y, rx, ry)}" fill="${u(c, 'ink')}"/>${shine(x, y, rx * 0.36)}`;
const white = (c: Ctx, x: number, y: number, rx = 38, ry = 42) => `<path d="${E(x, y, rx, ry)}" fill="${u(c, 'wh')}" stroke="#cbbfd9" stroke-width="2"/>`;
const F = (id: string, label: string, svg: (c: Ctx) => string, bonus = false): FeatureDef => ({ id, label, svg, bonus: bonus || undefined });

// ---------------------------------------------------------------- eyes
const anime = (iris: string) => (c: Ctx) => both((x, y, s) =>
  `<path d="${E(x, y, 36, 46)}" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="${E(x, y + 6, 29, 38)}" fill="${u(c, iris)}"/><path d="${E(x, y + 10, 14, 19)}" fill="${INK}"/>` +
  `<circle cx="${x - 11}" cy="${y - 12}" r="11" fill="#fff"/><circle cx="${x + 12}" cy="${y + 20}" r="5" fill="#fff"/>` + line(`M${x - 40},${y - 30} Q${x},${y - 60} ${x + 40},${y - 30} L${x + 46 * s},${y - 40}`, 9));

export const EYES2: [string, FeatureDef][] = [
  ['Basic', F('none', 'No eyes', () => '')],
  ['Basic', F('closed', 'Closed', () => both((x, y, s) => line(`M${x - 32},${y} Q${x},${y + 22} ${x + 32},${y}`, 12) + line(`M${x - 22},${y + 12} L${x - 30},${y + 26} M${x},${y + 16} L${x},${y + 32} M${x + 22},${y + 12} L${x + 30},${y + 26}`, 6)))],
  ['Basic', F('bored', 'Bored', (c) => both((x, y, s) => `<clipPath id="${c.p}bo${s}"><rect x="${x - 40}" y="${y - 2}" width="80" height="60"/></clipPath><g clip-path="url(#${c.p}bo${s})">${dot(c, x, y)}</g>` + line(`M${x - 34},${y - 2} L${x + 34},${y - 2}`, 10)))],
  ['Basic', F('crossed', 'Cross-eyed', (c) => both((x, y, s) => white(c, x, y) + `<circle cx="${x - 16 * s}" cy="${y + 4}" r="17" fill="${INK}"/>`))],
  ['Basic', F('flatline', 'Unimpressed', () => both((x, y) => line(`M${x - 32},${y} L${x + 32},${y}`, 16)))],
  ['Love & stars', F('hearts-pink', 'Pink love', (c) => both((x, y) => `<path d="${heartPath(x, y + 2, 40)}" fill="${u(c, 'pink')}"/><ellipse cx="${x - 16}" cy="${y - 18}" rx="9" ry="6" fill="#fff" opacity="0.9"/>`))],
  ['Love & stars', F('hearts-purple', 'Purple love', (c) => both((x, y) => `<path d="${heartPath(x, y + 2, 40)}" fill="${u(c, 'purple')}"/><ellipse cx="${x - 16}" cy="${y - 18}" rx="9" ry="6" fill="#fff" opacity="0.9"/>`))],
  ['Love & stars', F('heartbreak', 'Heartbroken', (c) => both((x, y) => `<path d="${heartPath(x, y + 2, 40)}" fill="${u(c, 'red')}"/>` + line(`M${x - 2},${y - 26} L${x + 8},${y - 6} L${x - 8},${y + 8} L${x + 2},${y + 30}`, 6, '#fff')))],
  ['Love & stars', F('heartpupil', 'Heart pupils', (c) => both((x, y) => white(c, x, y) + `<path d="${heartPath(x, y + 4, 24)}" fill="${u(c, 'red')}"/>`))],
  ['Love & stars', F('starpupil', 'Star pupils', (c) => both((x, y) => dot(c, x, y, 30, 38) + `<path d="${sparklePath(x, y, 18)}" fill="#fff"/>`))],
  ['Love & stars', F('stars-blue', 'Blue stars', (c) => both((x, y) => `<path d="${starPath(x, y, 44, 20)}" fill="${u(c, 'blue')}" stroke="#1f7fe0" stroke-width="3" stroke-linejoin="round"/><circle cx="${x - 8}" cy="${y - 12}" r="6" fill="#fff"/>`))],
  ['Anime', F('anime-blue', 'Big blue', anime('blue'))],
  ['Anime', F('anime-green', 'Big green', anime('green'))],
  ['Anime', F('anime-purple', 'Big purple', anime('purple'))],
  ['Anime', F('anime-pink', 'Big pink', anime('pink'))],
  ['Anime', F('anime-brown', 'Big brown', anime('brown'))],
  ['Anime', F('puppy', 'Puppy eyes', (c) => both((x, y) => `<path d="${E(x, y, 38, 44)}" fill="${u(c, 'ink')}"/><circle cx="${x - 12}" cy="${y - 14}" r="15" fill="#fff"/><circle cx="${x + 14}" cy="${y + 14}" r="8" fill="#fff"/><circle cx="${x + 18}" cy="${y - 18}" r="5" fill="#fff"/>` + line(`M${x - 30},${y + 38} Q${x},${y + 50} ${x + 30},${y + 38}`, 6, '#3fb0ff')))],
  ['Mood', F('waterfall', 'Sobbing', (c) => both((x, y) => line(`M${x - 32},${y + 4} Q${x},${y - 20} ${x + 32},${y + 4}`, 13) + `<path d="M${x - 14},${y + 10} L${x + 14},${y + 10} L${x + 20},${y + 230} L${x - 20},${y + 230}Z" fill="${u(c, 'tear')}" opacity="0.85"/>`))],
  ['Mood', F('shook', 'Shook', (c) => both((x, y) => white(c, x, y, 42, 46) + `<circle cx="${x}" cy="${y}" r="8" fill="${INK}"/>`))],
  ['Mood', F('tired', 'Tired', (c) => both((x, y, s) => `<clipPath id="${c.p}ti${s}"><rect x="${x - 40}" y="${y - 6}" width="80" height="60"/></clipPath><g clip-path="url(#${c.p}ti${s})">${dot(c, x, y)}</g>` + line(`M${x - 34},${y - 6} L${x + 34},${y - 6}`, 9) + line(`M${x - 26},${y + 46} Q${x},${y + 58} ${x + 26},${y + 46}`, 6, '#9a6aee')))],
  ['Mood', F('furious', 'Furious', (c) => both((x, y, s) => `<path d="M${x - 40},${y + (s < 0 ? -24 : 4)} L${x + 40},${y + (s < 0 ? 4 : -24)} L${x + 36},${y + 30} Q${x},${y + 44} ${x - 36},${y + 30}Z" fill="${u(c, 'red')}"/><circle cx="${x}" cy="${y + 14}" r="10" fill="#fff"/>`))],
  ['Mood', F('squint', 'Squint', () => both((x, y) => line(`M${x - 34},${y - 6} Q${x},${y + 6} ${x + 34},${y - 6}`, 14)))],
  ['Wild', F('money', 'Money', (c) => both((x, y) => `<path d="${E(x, y, 36)}" fill="${u(c, 'green')}" stroke="#21913a" stroke-width="4"/>` + line(`M${x + 14},${y - 18} Q${x - 18},${y - 24} ${x - 14},${y - 6} Q${x - 8},${y + 2} ${x + 8},${y + 4} Q${x + 20},${y + 12} ${x + 10},${y + 20} Q${x - 6},${y + 26} ${x - 16},${y + 16} M${x},${y - 30} L${x},${y + 30}`, 7, '#fff')))],
  ['Wild', F('hypno', 'Hypno', () => both((x, y) => [44, 34, 24, 14].map((r, i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? '#fff' : '#a45cff'}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="5" fill="${INK}"/>`))],
  ['Wild', F('glitch', 'Glitchy', (c) => both((x, y) => `<path d="${E(x - 8, y, 26, 34)}" fill="#00e5ff" opacity="0.8"/><path d="${E(x + 8, y, 26, 34)}" fill="#ff2bd6" opacity="0.8"/>${dot(c, x, y)}<rect x="${x - 40}" y="${y - 4}" width="80" height="7" fill="#fff" opacity="0.8"/>`))],
  ['Wild', F('pixel', '8-bit', () => both((x, y) => `<rect x="${x - 24}" y="${y - 30}" width="48" height="60" fill="${INK}"/><rect x="${x - 16}" y="${y - 22}" width="14" height="14" fill="#fff"/>`))],
  ['Wild', F('cyclops', 'One eye', (c) => white(c, 256, 250, 64, 66) + `<path d="${E(256, 256, 34, 38)}" fill="${u(c, 'blue')}"/><circle cx="256" cy="258" r="17" fill="${INK}"/><circle cx="242" cy="240" r="9" fill="#fff"/>`)],
  ['Wild', F('three', 'Three eyes', (c) => both((x, y) => dot(c, x, y + 6, 22, 28)) + dot(c, 256, 196, 22, 28))],
  ['Wild', F('robot', 'Robot', (c) => both((x, y) => `<rect x="${x - 42}" y="${y - 14}" width="84" height="28" rx="14" fill="#00e5ff" opacity="0.5" filter="url(#${c.p}bs)"/><rect x="${x - 38}" y="${y - 11}" width="76" height="22" rx="11" fill="#00e5ff"/><rect x="${x - 28}" y="${y - 5}" width="36" height="6" rx="3" fill="#fff" opacity="0.8"/>`))],
  ['Wild', F('laser', 'Laser', (c) => both((x, y) => `<circle cx="${x}" cy="${y}" r="40" fill="#ff1e3c" opacity="0.6" filter="url(#${c.p}bs)"/><circle cx="${x}" cy="${y}" r="26" fill="#ff1e3c"/><circle cx="${x}" cy="${y}" r="11" fill="#fff"/>`), true)],
  ['Wild', F('fire', 'Fire eyes', (c) => both((x, y) => `<path d="M${x},${y - 52} Q${x + 30},${y - 20} ${x + 34},${y + 10} Q${x + 30},${y + 42} ${x},${y + 44} Q${x - 30},${y + 42} ${x - 34},${y + 10} Q${x - 24},${y - 10} ${x - 10},${y - 22} Q${x - 6},${y - 6} ${x + 2},${y - 4} Q${x - 4},${y - 30} ${x},${y - 52}Z" fill="${u(c, 'orange')}"/><path d="${E(x, y + 18, 16, 20)}" fill="#ffe74a"/>`))],
  ['Wild', F('flower', 'Flower eyes', (c) => both((x, y) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + Math.cos((a * Math.PI) / 180) * 24).toFixed(1)}" cy="${(y + Math.sin((a * Math.PI) / 180) * 24).toFixed(1)}" r="18" fill="${u(c, 'pink')}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="15" fill="${u(c, 'gold')}"/>`))],
  ['Wild', F('buttons', 'Buttons', (c) => both((x, y) => `<circle cx="${x}" cy="${y}" r="34" fill="${u(c, 'brown')}" stroke="#5c3014" stroke-width="4"/>` + [[-10, -10], [10, -10], [-10, 10], [10, 10]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="5" fill="#3a1f10"/>`).join('') + line(`M${x - 10},${y - 10} L${x + 10},${y + 10} M${x + 10},${y - 10} L${x - 10},${y + 10}`, 3, '#fff')))],
  ['Wild', F('alien', 'Alien', () => both((x, y, s) => `<path d="M${x - 40 * s},${y - 30} Q${x + 46 * s},${y - 40} ${x + 30 * s},${y + 20} Q${x},${y + 50} ${x - 34 * s},${y + 10} Q${x - 50 * s},${y - 10} ${x - 40 * s},${y - 30}Z" fill="${INK}"/><ellipse cx="${x - 10 * s}" cy="${y - 14}" rx="10" ry="6" fill="#fff" opacity="0.9"/>`))],
  ['Wild', F('snake', 'Snake', (c) => both((x, y) => `<path d="${E(x, y, 36, 32)}" fill="${u(c, 'gold')}" stroke="#c28400" stroke-width="3"/><path d="M${x},${y - 28} Q${x + 9},${y} ${x},${y + 28} Q${x - 9},${y} ${x},${y - 28}Z" fill="${INK}"/>`))],
  ['Wild', F('galaxy', 'Galaxy', (c) => both((x, y) => `<path d="${E(x, y, 36, 42)}" fill="${u(c, 'purple')}"/><path d="${E(x, y + 10, 26, 26)}" fill="#140a3a" opacity="0.6"/>` + [[-12, -14, 4], [10, -4, 3], [-4, 14, 2], [14, 18, 3]].map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r}" fill="#fff"/>`).join('')), true)],
  ['Wild', F('rainbow', 'Rainbow eyes', (c) => both((x, y) => white(c, x, y) + `<path d="${E(x, y + 4, 26, 30)}" fill="${u(c, 'rain')}"/><circle cx="${x}" cy="${y + 4}" r="11" fill="${INK}"/><circle cx="${x - 8}" cy="${y - 6}" r="5" fill="#fff"/>`), true)],
  ['Wild', F('zombie', 'Zombie', (c) => white(c, EYE_L.x, EYE_L.y, 44, 48) + `<circle cx="${EYE_L.x + 6}" cy="${EYE_L.y + 6}" r="8" fill="${INK}"/>` + dot(c, EYE_R.x, EYE_R.y + 8, 16, 20))],
];

// ---------------------------------------------------------------- brows
const BY = 192;
export const BROWS2: [string, FeatureDef][] = [
  ['Moody', F('evil', 'Evil', () => both((x, _y, s) => line(s < 0 ? `M${x - 40},${BY - 20} L${x + 34},${BY + 18}` : `M${x + 40},${BY - 20} L${x - 34},${BY + 18}`, 20)))],
  ['Moody', F('uneven', 'Uneven', () => line(`M${EYE_L.x - 34},${BY - 16} Q${EYE_L.x},${BY - 40} ${EYE_L.x + 34},${BY - 16}`) + line(`M${EYE_R.x - 34},${BY + 10} L${EYE_R.x + 34},${BY + 2}`))],
  ['Moody', F('tiny', 'Tiny', () => both((x) => line(`M${x - 10},${BY} L${x + 10},${BY}`, 12)))],
  ['Moody', F('swoosh', 'Swoosh', () => both((x, _y, s) => line(`M${x - 40 * s},${BY + 12} Q${x},${BY - 30} ${x + 44 * s},${BY - 10}`, 10)))],
  ['Moody', F('curly', 'Curly', () => both((x, _y, s) => line(`M${x - 34 * s},${BY + 4} Q${x},${BY - 18} ${x + 30 * s},${BY - 4} q${10 * s},6 ${4 * s},14 q${-8 * s},4 ${-10 * s},-6`, 9)))],
  ['Fancy', F('hearts', 'Heart brows', (c) => both((x) => `<path d="${heartPath(x, BY - 4, 18)}" fill="${u(c, 'red')}"/>`))],
  ['Fancy', F('bolts', 'Lightning', (c) => both((x) => `<path d="M${x - 34},${BY + 2} L${x - 6},${BY - 14} L${x - 2},${BY - 2} L${x + 34},${BY - 18} L${x + 6},${BY + 6} L${x + 2},${BY - 6}Z" fill="${u(c, 'gold')}" stroke="#c28400" stroke-width="3" stroke-linejoin="round"/>`))],
  ['Fancy', F('sparkle', 'Sparkly', (c) => both((x) => `<path d="${sparklePath(x - 18, BY, 14)}" fill="${u(c, 'gold')}"/><path d="${sparklePath(x + 14, BY - 8, 10)}" fill="${u(c, 'gold')}"/>`))],
  ['Fancy', F('rainbow', 'Rainbow', (c) => both((x) => line(`M${x - 36},${BY + 8} Q${x},${BY - 16} ${x + 36},${BY + 8}`, 16, u(c, 'rain'))), true)],
  ['Fancy', F('glitter', 'Glitter', (c) => both((x) => line(`M${x - 34},${BY + 6} Q${x},${BY - 14} ${x + 34},${BY + 6}`, 20, '#ff4fa3') + [[-20, 0], [0, -6], [20, 0]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${BY + dy}" r="3" fill="#fff"/>`).join('')))],
  ['Fancy', F('pixel', '8-bit', () => both((x, _y, s) => `<g fill="${INK}"><rect x="${x - 36}" y="${BY}" width="24" height="12"/><rect x="${x - 12}" y="${BY - 10}" width="24" height="12"/><rect x="${x + 12}" y="${BY - (s < 0 ? 0 : 20)}" width="24" height="12"/></g>`))],
  ['Fancy', F('triangles', 'Pointy', () => both((x) => `<path d="M${x - 30},${BY + 8} L${x},${BY - 22} L${x + 30},${BY + 8}Z" fill="${INK}"/>`))],
  ['Fancy', F('feather', 'Feathery', (c) => both((x, _y, s) => `<path d="M${x - 40 * s},${BY + 10} Q${x},${BY - 40} ${x + 46 * s},${BY - 6} Q${x},${BY - 10} ${x - 40 * s},${BY + 10}Z" fill="${u(c, 'brown')}"/>`))],
];

// ---------------------------------------------------------------- mouths
const MY = 360;
const mo = (c: Ctx, d: string) => `<path d="${d}" fill="${u(c, 'mo')}"/>`;
const clipped = (c: Ctx, key: string, d: string, inner: string) => `<clipPath id="${c.p}k${key}"><path d="${d}"/></clipPath><g clip-path="url(#${c.p}k${key})">${inner}</g>`;
const OPEN = `M206,${MY - 6} Q256,${MY - 2} 306,${MY - 6} Q302,${MY + 46} 256,${MY + 48} Q210,${MY + 46} 206,${MY - 6}Z`;
const kiss = (fill: (c: Ctx) => string) => (c: Ctx) =>
  `<path d="M236,${MY - 20} Q264,${MY - 22} 262,${MY - 6} Q256,${MY + 2} 262,${MY + 8} Q266,${MY + 26} 238,${MY + 24}" fill="none" stroke="${LIP}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="${heartPath(304, MY - 40, 18)}" fill="${fill(c)}"/>`;
const puke = (fill: (c: Ctx) => string, extra: (c: Ctx) => string = () => '') => (c: Ctx) =>
  mo(c, E(256, MY + 8, 44, 30)) +
  `<path d="M222,${MY + 4} Q214,${MY + 80} 196,490 L316,490 Q298,${MY + 80} 290,${MY + 4} Q256,${MY + 24} 222,${MY + 4}Z" fill="${fill(c)}"/><path d="${E(256, 494, 120, 18)}" fill="${fill(c)}"/>` + extra(c) +
  `<path d="M236,${MY + 30} Q232,${MY + 80} 222,${MY + 120}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.45"/>`;
const bits = (f: (x: number, y: number, i: number) => string) => [[236, 420], [272, 446], [240, 470], [290, 400], [206, 490], [300, 488]].map(([x, y], i) => f(x, y, i)).join('');
const BEARD = [[132, 334, 52], [168, 402, 58], [216, 446, 62], [296, 446, 62], [344, 402, 58], [380, 334, 52], [256, 462, 60], [256, 420, 60]].map(([x, y, r]) => E(x, y, r)).join(' ');
const beard = (inner: (c: Ctx) => string) => (c: Ctx) =>
  `<path d="${BEARD}" fill="${u(c, 'white')}"/><path d="${E(214, 348, 48, 26)}" fill="${u(c, 'white')}"/><path d="${E(298, 348, 48, 26)}" fill="${u(c, 'white')}"/>` + inner(c) +
  `<path d="M206,342 Q226,330 246,342" fill="none" stroke="#d8cfe4" stroke-width="5" stroke-linecap="round"/><path d="M266,342 Q286,330 306,342" fill="none" stroke="#d8cfe4" stroke-width="5" stroke-linecap="round"/>`;
const TEETH = `M190,${MY - 16} Q256,${MY - 8} 322,${MY - 16} Q320,${MY + 36} 256,${MY + 38} Q192,${MY + 36} 190,${MY - 16}Z`;

export const MOUTHS2: [string, FeatureDef][] = [
  ['Happy', F('none', 'No mouth', () => '')],
  ['Happy', F('teethsmile', 'Toothy', (c) => mo(c, TEETH) + clipped(c, 'ts', TEETH, `<rect x="180" y="${MY - 20}" width="160" height="26" fill="#fff"/><rect x="180" y="${MY + 22}" width="160" height="20" fill="#fff"/>`))],
  ['Happy', F('gap', 'Gap tooth', (c) => line(`M196,${MY - 10} Q256,${MY + 42} 316,${MY - 10}`, 14, LIP) + `<rect x="232" y="${MY + 6}" width="20" height="24" rx="5" fill="#fff" stroke="#cbbfd9" stroke-width="3"/><rect x="262" y="${MY + 6}" width="20" height="24" rx="5" fill="#fff" stroke="#cbbfd9" stroke-width="3"/>`)],
  ['Happy', F('braces', 'Braces', (c) => mo(c, TEETH) + clipped(c, 'br', TEETH, `<rect x="180" y="${MY - 20}" width="160" height="30" fill="#fff"/><path d="M190,${MY} L322,${MY}" stroke="#a8b0c0" stroke-width="5"/>${[214, 238, 262, 286].map((x) => `<rect x="${x}" y="${MY - 7}" width="12" height="12" rx="2" fill="#8a94a8"/>`).join('')}`))],
  ['Happy', F('tinysmile', 'Little smile', () => line(`M234,${MY + 4} Q256,${MY + 20} 278,${MY + 4}`, 11, LIP))],
  ['Happy', F('opensmile', 'Yay', (c) => mo(c, OPEN) + clipped(c, 'os', OPEN, `<path d="${E(256, MY + 50, 34, 22)}" fill="${u(c, 'tg')}"/>`))],
  ['Happy', F('whistle', 'Whistle', (c) => mo(c, E(286, MY + 6, 16, 18)) + `<path d="M330,${MY - 50} l0,-34 22,-6 0,30" fill="none" stroke="${INK}" stroke-width="6"/><circle cx="324" cy="${MY - 48}" r="9" fill="${INK}"/><circle cx="346" cy="${MY - 54}" r="9" fill="${INK}"/>`)],
  ['Happy', F('bubblegum', 'Bubblegum', (c) => `<path d="${E(256, MY + 24, 72)}" fill="${u(c, 'pink')}" opacity="0.92"/><ellipse cx="226" cy="${MY - 6}" rx="22" ry="12" fill="#fff" opacity="0.7" transform="rotate(-30 226 ${MY - 6})"/>`)],
  ['Happy', F('cheese', 'Say cheese', (c) => { const d = `M170,${MY - 20} Q256,${MY - 30} 342,${MY - 20} Q330,${MY + 40} 256,${MY + 42} Q182,${MY + 40} 170,${MY - 20}Z`; return mo(c, d) + clipped(c, 'ch', d, `<rect x="160" y="${MY - 30}" width="200" height="60" fill="#fff"/><path d="M180,${MY + 2} L332,${MY + 2}" stroke="#cbbfd9" stroke-width="4"/>`); })],
  ['Sad', F('pout', 'Pout', () => line(`M226,${MY + 16} Q256,${MY - 4} 286,${MY + 16}`, 12, LIP) + line(`M234,${MY + 24} Q256,${MY + 34} 278,${MY + 24}`, 8, LIP))],
  ['Sad', F('wail', 'Wail', (c) => { const d = `M196,${MY + 40} Q200,${MY - 20} 256,${MY - 22} Q312,${MY - 20} 316,${MY + 40}Z`; return mo(c, d) + clipped(c, 'wa', d, `<path d="${E(256, MY + 46, 40, 22)}" fill="${u(c, 'tg')}"/>`); })],
  ['Sad', F('quiver', 'Quiver', () => line(`M214,${MY + 16} q10,-10 21,0 q10,10 21,0 q10,-10 21,0 q10,10 21,0`, 9, LIP))],
  ['Sad', F('sadopen', 'Oh no', (c) => mo(c, `M222,${MY + 30} Q226,${MY - 4} 256,${MY - 6} Q286,${MY - 4} 290,${MY + 30}Z`))],
  ['Angry', F('grit', 'Gritted', () => `<rect x="190" y="${MY - 18}" width="132" height="46" rx="14" fill="#fff" stroke="${LIP}" stroke-width="8"/>${line(`M194,${MY + 5} L318,${MY + 5}`, 4, '#cbbfd9')}${[212, 234, 256, 278, 300].map((x) => line(`M${x},${MY - 14} L${x},${MY + 24}`, 3, '#cbbfd9')).join('')}`)],
  ['Angry', F('shout', 'Shout', (c) => { const d = rrect(200, MY - 24, 112, 74, 22); return mo(c, d) + clipped(c, 'sh', d, `<rect x="190" y="${MY - 28}" width="132" height="16" fill="#fff"/><path d="${E(256, MY + 52, 36, 20)}" fill="${u(c, 'tg')}"/>`); })],
  ['Angry', F('snarl', 'Snarl', () => `<path d="M196,${MY + 14} Q240,${MY + 6} 270,${MY - 6} Q300,${MY - 20} 320,${MY - 6}" fill="none" stroke="${LIP}" stroke-width="12" stroke-linecap="round"/><path d="M276,${MY - 6} L284,${MY + 12} L292,${MY - 10} L300,${MY + 8} L308,${MY - 8}" fill="#fff" stroke="#cbbfd9" stroke-width="2"/>`)],
  ['Angry', F('zigzag', 'Grr', () => line(`M196,${MY + 8} L216,${MY - 8} L236,${MY + 8} L256,${MY - 8} L276,${MY + 8} L296,${MY - 8} L316,${MY + 8}`, 10, LIP))],
  ['Love', F('kiss-pink', 'Pink kiss', kiss((c) => u(c, 'pink')))],
  ['Love', F('kiss-purple', 'Purple kiss', kiss((c) => u(c, 'purple')))],
  ['Love', F('kiss-blue', 'Blue kiss', kiss((c) => u(c, 'blue')))],
  ['Love', F('kiss-gold', 'Gold kiss', kiss((c) => u(c, 'gold')))],
  ['Love', F('kiss-black', 'Dark kiss', kiss((c) => u(c, 'dark')))],
  ['Love', F('kiss-rainbow', 'Rainbow kiss', kiss((c) => u(c, 'rain')), true)],
  ['Love', F('heartmouth', 'Heart mouth', (c) => `<path d="${heartPath(256, MY + 10, 40)}" fill="${u(c, 'red')}"/><ellipse cx="238" cy="${MY - 6}" rx="9" ry="6" fill="#fff" opacity="0.8"/>`)],
  ['Love', F('lips', 'Lipstick', (c) => `<path d="M206,${MY + 4} Q230,${MY - 22} 256,${MY - 8} Q282,${MY - 22} 306,${MY + 4} Q282,${MY + 34} 256,${MY + 34} Q230,${MY + 34} 206,${MY + 4}Z" fill="${u(c, 'red')}"/><path d="M210,${MY + 4} Q256,${MY + 12} 302,${MY + 4}" fill="none" stroke="#8a0a2a" stroke-width="4"/><ellipse cx="236" cy="${MY + 20}" rx="10" ry="5" fill="#fff" opacity="0.6"/>`)],
  ['Love', F('lips-pink', 'Pink lips', (c) => `<path d="M206,${MY + 4} Q230,${MY - 22} 256,${MY - 8} Q282,${MY - 22} 306,${MY + 4} Q282,${MY + 34} 256,${MY + 34} Q230,${MY + 34} 206,${MY + 4}Z" fill="${u(c, 'hotpinkg')}"/><path d="M210,${MY + 4} Q256,${MY + 12} 302,${MY + 4}" fill="none" stroke="#9a0a5a" stroke-width="4"/><ellipse cx="236" cy="${MY + 20}" rx="10" ry="5" fill="#fff" opacity="0.6"/>`)],
  ['Love', F('smooch', 'Smooch', (c) => `<path d="${E(256, MY + 6, 22, 18)}" fill="${u(c, 'hotpinkg')}"/><path d="${E(256, MY + 6, 8, 6)}" fill="${LIP}"/>` + [[300, MY - 40, 12], [330, MY - 70, 9], [314, MY - 100, 7]].map(([x, y, s]) => `<path d="${heartPath(x, y, s)}" fill="${u(c, 'red')}"/>`).join(''))],
  ['Vomit', F('puke-green', 'Slimy', puke((c) => u(c, 'green'), () => bits((x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="#c4ffa0" opacity="0.8"/>`)))],
  ['Vomit', F('puke-rainbow', 'Rainbow', puke((c) => u(c, 'rain')))],
  ['Vomit', F('puke-hearts', 'Hearts', puke((c) => u(c, 'pink'), (c) => bits((x, y) => `<path d="${heartPath(x, y, 12)}" fill="${u(c, 'red')}"/>`)))],
  ['Vomit', F('puke-stars', 'Stars', puke((c) => u(c, 'gold'), () => bits((x, y) => `<path d="${starPath(x, y, 13, 6)}" fill="#fff"/>`)))],
  ['Vomit', F('puke-glitter', 'Glitter', puke((c) => u(c, 'purple'), () => bits((x, y, i) => `<path d="${sparklePath(x, y, 8 + (i % 3) * 3)}" fill="#fff"/>`)), true)],
  ['Vomit', F('puke-blue', 'Bubbles', puke((c) => u(c, 'blue'), () => bits((x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#fff" stroke-width="3"/>`)))],
  ['Vomit', F('puke-confetti', 'Confetti', puke(() => '#fff4fa', () => bits((x, y, i) => `<rect x="${x - 9}" y="${y - 4}" width="18" height="8" rx="3" fill="${['#ff4fa3', '#4fc3ff', '#ffd23a', '#5fd66a', '#a45cff', '#ff3b3b'][i]}" transform="rotate(${i * 40} ${x} ${y})"/>`)))],
  ['Vomit', F('puke-choc', 'Chocolate', puke((c) => u(c, 'brown'), () => bits((x, y, i) => `<rect x="${x - 7}" y="${y - 3}" width="14" height="6" rx="3" fill="${['#ff4fa3', '#4fc3ff', '#ffd23a'][i % 3]}" transform="rotate(${i * 50} ${x} ${y})"/>`)))],
  ['Spooky', F('fangs-open', 'Big fangs', (c) => mo(c, OPEN) + `<path d="M222,${MY - 4} L232,${MY + 28} L242,${MY - 2}Z M270,${MY - 2} L280,${MY + 28} L290,${MY - 4}Z" fill="#fff"/>`)],
  ['Spooky', F('monster', 'Monster', (c) => { const d = `M176,${MY - 20} Q256,${MY - 30} 336,${MY - 20} Q330,${MY + 56} 256,${MY + 58} Q182,${MY + 56} 176,${MY - 20}Z`; return mo(c, d) + clipped(c, 'mn', d, `<path d="M170,${MY - 30} L196,${MY + 4} L216,${MY - 24} L236,${MY + 8} L256,${MY - 24} L276,${MY + 8} L296,${MY - 24} L316,${MY + 4} L342,${MY - 30}Z M180,${MY + 70} L204,${MY + 34} L228,${MY + 64} L256,${MY + 30} L284,${MY + 64} L308,${MY + 34} L332,${MY + 70}Z" fill="#fff"/>`); })],
  ['Spooky', F('shark', 'Shark', (c) => { const d = `M180,${MY - 14} Q256,${MY - 4} 332,${MY - 14} Q320,${MY + 44} 256,${MY + 46} Q192,${MY + 44} 180,${MY - 14}Z`; return mo(c, d) + clipped(c, 'sk', d, Array.from({ length: 8 }, (_, i) => `<path d="M${182 + i * 19},${MY - 16} l9.5,22 9.5,-22Z M${182 + i * 19},${MY + 48} l9.5,-20 9.5,20Z" fill="#fff"/>`).join('')); })],
  ['Spooky', F('stitched', 'Stitched', () => line(`M196,${MY + 6} L316,${MY + 6}`, 8, LIP) + [208, 232, 256, 280, 304].map((x) => line(`M${x},${MY - 10} L${x},${MY + 22}`, 5, LIP)).join(''))],
  ['Spooky', F('jacko', 'Jack-o', () => `<path d="M176,${MY - 14} L206,${MY + 4} L226,${MY - 10} L246,${MY + 8} L266,${MY - 10} L286,${MY + 8} L306,${MY - 10} L336,${MY - 14} Q320,${MY + 54} 256,${MY + 56} Q192,${MY + 54} 176,${MY - 14}Z" fill="#3a1a06"/><path d="M200,${MY + 30} L320,${MY + 30}" stroke="#ffb020" stroke-width="5" opacity="0.6"/>`)],
  ['Santa beards', F('beard-smile', 'Ho ho', beard(() => line(`M232,376 Q256,394 280,376`, 10, LIP)))],
  ['Santa beards', F('beard-open', 'Ho ho ho!', beard((c) => mo(c, E(256, 384, 22, 18)) + `<path d="${E(256, 394, 12, 7)}" fill="${u(c, 'tg')}"/>`))],
  ['Santa beards', F('beard-tongue', 'Beard bleh', beard((c) => `<path d="M240,378 Q238,414 256,416 Q274,414 272,378Z" fill="${u(c, 'tg')}"/>` + line(`M230,374 Q256,390 282,374`, 10, LIP)))],
  ['Santa beards', F('beard-kiss', 'Beard kiss', beard((c) => line(`M248,370 Q266,370 264,380 Q258,386 264,392 Q266,404 250,402`, 8, LIP) + `<path d="${heartPath(300, 330, 16)}" fill="${u(c, 'red')}"/>`))],
  ['Santa beards', F('beard-grin', 'Beard grin', beard((c) => { const d = `M226,368 Q256,372 286,368 Q284,398 256,400 Q228,398 226,368Z`; return mo(c, d) + clipped(c, 'bg', d, `<rect x="220" y="364" width="72" height="12" fill="#fff"/>`); }))],
  ['Tongues', F('longtongue', 'Long tongue', (c) => `<path d="M234,${MY + 4} Q226,${MY + 130} 256,${MY + 132} Q286,${MY + 130} 278,${MY + 4}Z" fill="${u(c, 'tg')}"/>${line(`M256,${MY + 16} L256,${MY + 90}`, 5, '#d93463')}${line(`M196,${MY - 6} Q256,${MY + 28} 316,${MY - 6}`, 14, LIP)}`)],
  ['Tongues', F('forked', 'Snake tongue', () => `${line(`M206,${MY} Q256,${MY + 20} 306,${MY}`, 12, LIP)}<path d="M256,${MY + 10} L256,${MY + 60} M256,${MY + 60} L240,${MY + 80} M256,${MY + 60} L272,${MY + 80}" fill="none" stroke="#e0123c" stroke-width="7" stroke-linecap="round"/>`)],
  ['Tongues', F('sidetongue', 'Silly', (c) => `<path d="M274,${MY + 2} Q300,${MY + 2} 306,${MY + 30} Q300,${MY + 54} 280,${MY + 44} Q270,${MY + 20} 274,${MY + 2}Z" fill="${u(c, 'tg')}"/>${line(`M200,${MY - 4} Q250,${MY + 24} 316,${MY - 10}`, 13, LIP)}`)],
  ['Tongues', F('lick', 'Lick', (c) => line(`M200,${MY} Q256,${MY + 30} 312,${MY}`, 12, LIP) + `<path d="M216,${MY + 4} Q206,${MY - 26} 232,${MY - 30} Q246,${MY - 22} 240,${MY + 10}Z" fill="${u(c, 'tg')}"/>`)],
  ['Tongues', F('raspberry', 'Pbbbt', (c) => `<path d="M230,${MY + 4} Q228,${MY + 64} 258,${MY + 66} Q288,${MY + 64} 284,${MY + 4}Z" fill="${u(c, 'tg')}"/>${line(`M212,${MY + 2} Q256,${MY - 10} 300,${MY + 2}`, 12, LIP)}` + [[320, MY + 10], [334, MY + 34], [314, MY + 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#7fd6ff"/>`).join(''))],
  ['Tongues', F('rainbowtongue', 'Rainbow tongue', (c) => `<path d="M230,${MY + 4} Q228,${MY + 84} 258,${MY + 86} Q288,${MY + 84} 284,${MY + 4}Z" fill="${u(c, 'rain')}"/>${line(`M196,${MY - 6} Q256,${MY + 28} 316,${MY - 6}`, 14, LIP)}`, true)],
  ['Extra', F('mask', 'Mask', (c) => `<path d="M160,${MY - 50} Q256,${MY - 70} 352,${MY - 50} L346,${MY + 40} Q256,${MY + 80} 166,${MY + 40}Z" fill="${u(c, 'lens')}" stroke="#9ac8e8" stroke-width="4"/><path d="M170,${MY - 20} L342,${MY - 20} M172,${MY + 10} L340,${MY + 10}" stroke="#9ac8e8" stroke-width="4"/><path d="M160,${MY - 40} L110,${MY - 80} M352,${MY - 40} L402,${MY - 80}" stroke="#fff" stroke-width="6"/>`)],
  ['Extra', F('moneymouth', 'Cha-ching', (c) => mo(c, OPEN) + clipped(c, 'mm', OPEN, `<rect x="226" y="${MY + 10}" width="60" height="40" rx="6" fill="${u(c, 'green')}"/>${line(`M268,${MY + 18} Q246,${MY + 14} 248,${MY + 26} Q252,${MY + 32} 262,${MY + 33} Q272,${MY + 36} 266,${MY + 44} Q256,${MY + 48} 244,${MY + 42} M256,${MY + 12} L256,${MY + 50}`, 5, '#fff')}`))],
  ['Extra', F('vampdrip', 'Ketchup fangs', () => `${line(`M196,${MY - 10} Q256,${MY + 30} 316,${MY - 10}`, 13, LIP)}<path d="M220,${MY + 4} L230,${MY + 30} L240,${MY + 10}Z M272,${MY + 10} L282,${MY + 30} L292,${MY + 4}Z" fill="#fff"/><path d="M230,${MY + 30} Q232,${MY + 44} 230,${MY + 50}" stroke="#e0123c" stroke-width="5" stroke-linecap="round"/>`)],
];

/** Sections for the parts that came with v1. */
export const EYE_SEC: Record<string, string> = {
  dots: 'Basic', happy: 'Basic', wink: 'Basic', sleepy: 'Basic', tiny: 'Basic', side: 'Basic', rolling: 'Basic', surprised: 'Basic', googly: 'Basic', smiley: 'Basic', lashes: 'Basic',
  hearts: 'Love & stars', stars: 'Love & stars', sparkly: 'Love & stars',
  crying: 'Mood', dizzy: 'Mood', xx: 'Mood', angry: 'Mood', laugh: 'Mood',
  catseye: 'Wild',
};
export const BROW_SEC = (id: string) => (['angry', 'sad', 'worried', 'furrow', 'onebrow', 'surprised'].includes(id) ? 'Moody' : id === 'none' ? 'Basic' : 'Basic');
export const MOUTH_SEC: Record<string, string> = {
  smile: 'Happy', grin: 'Happy', laugh: 'Happy', bigsmile: 'Happy', smirk: 'Happy', uwu: 'Happy', cat: 'Happy', buck: 'Happy', o: 'Happy',
  frown: 'Sad', wavy: 'Sad', flat: 'Sad', scream: 'Sad',
  teeth: 'Angry',
  kiss: 'Love',
  vampire: 'Spooky',
  tongue: 'Tongues', yum: 'Tongues', drool: 'Tongues',
  zip: 'Extra',
};
