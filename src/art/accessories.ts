// Hand-drawn accessories. Each is drawn around (0, 0) in its own local space;
// the emoji model stores where it sits (x, y, size, turn, flip).
import { clay, u, type Ctx } from './defs';
import { E, heartPath, INK, rrect, sparklePath, starPath } from './util';

export interface SvgAcc {
  id: string;
  label: string;
  svg: (ctx: Ctx) => string;
  box: [number, number];
  at: { x: number; y: number; rotate?: number; scale?: number };
  bonus?: boolean;
}

const L = -70, R = 70; // lens centres
const glare = (x: number, y: number, r: number) => `<path d="M${x - r * 0.55},${y - r * 0.1} Q${x - r * 0.5},${y - r * 0.55} ${x - r * 0.05},${y - r * 0.6}" fill="none" stroke="#fff" stroke-width="${Math.max(4, r * 0.14)}" stroke-linecap="round" opacity="0.85"/>`;
const bridge = (col: string, w = 10, y = -4) => `<path d="M-26,${y} Q0,${y - 16} 26,${y}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
const arms = (col: string, y = -10) => `<path d="M-118,${y} L-156,${y - 10} M118,${y} L156,${y - 10}" stroke="${col}" stroke-width="10" stroke-linecap="round"/>`;
const both = (f: (x: number) => string) => f(L) + f(R);
const GA = { x: 256, y: 262 };

export const GLASSES: SvgAcc[] = [
  {
    id: 'round', label: 'Round', box: [330, 120], at: GA,
    svg: (c) => arms(INK) + bridge(INK) + both((x) => `<path d="${E(x, 0, 48)}" fill="${u(c, 'lens')}" opacity="0.45" stroke="${INK}" stroke-width="11"/>${glare(x, 0, 48)}`),
  },
  {
    id: 'square', label: 'Square', box: [330, 110], at: GA,
    svg: (c) => arms('#2848cc') + bridge('#2848cc') + both((x) => `<path d="${rrect(x - 50, -40, 100, 80, 18)}" fill="${u(c, 'lens')}" opacity="0.5" stroke="#2848cc" stroke-width="11"/>${glare(x, 0, 44)}`),
  },
  {
    id: 'heart', label: 'Hearts', box: [340, 130], at: GA,
    svg: (c) => arms('#d6247a') + bridge('#d6247a') + both((x) => `<path d="${heartPath(x, 4, 56)}" fill="${u(c, 'pink')}" opacity="0.8" stroke="#d6247a" stroke-width="9" stroke-linejoin="round"/>${glare(x, -6, 40)}`),
  },
  {
    id: 'star', label: 'Stars', box: [350, 140], at: GA,
    svg: (c) => arms('#e8a200') + bridge('#e8a200') + both((x) => `<path d="${starPath(x, 4, 64, 34)}" fill="${u(c, 'gold')}" opacity="0.75" stroke="#e08a00" stroke-width="8" stroke-linejoin="round"/>${glare(x, 0, 36)}`),
  },
  {
    id: 'shades', label: 'Cool', box: [340, 110], at: GA,
    svg: (c) => arms('#14111c') + `<path d="M-30,-30 L30,-30" stroke="#14111c" stroke-width="12"/>` +
      both((x) => `<path d="M${x - 58},-36 L${x + 58},-36 Q${x + 60},36 ${x + 6},38 Q${x - 54},38 ${x - 58},-36Z" fill="${u(c, 'shade')}" stroke="#14111c" stroke-width="8" stroke-linejoin="round"/><path d="M${x - 38},-24 L${x - 10},-24 L${x - 30},14Z" fill="#fff" opacity="0.35"/>`),
  },
  {
    id: 'aviator', label: 'Pilot', box: [340, 130], at: GA,
    svg: (c) => arms('#c28400') + `<path d="M-30,-34 L30,-34" stroke="#c28400" stroke-width="7"/>` + bridge('#c28400', 7, -14) +
      both((x) => `<path d="M${x - 56},-36 Q${x},-46 ${x + 56},-36 Q${x + 54},44 ${x},46 Q${x - 54},44 ${x - 56},-36Z" fill="#ff9a3c" opacity="0.6" stroke="${u(c, 'gold')}" stroke-width="7"/>${glare(x, 0, 44)}`),
  },
  {
    id: 'cateye', label: 'Fancy', box: [350, 120], at: GA,
    svg: (c) => arms('#6420cc') + bridge('#6420cc') + both((x) => {
      const s = x < 0 ? -1 : 1;
      return `<path d="M${x - 52 * s},-6 Q${x - 50 * s},40 ${x},38 Q${x + 50 * s},36 ${x + 66 * s},-44 Q${x},-34 ${x - 52 * s},-6Z" fill="${u(c, 'lens')}" opacity="0.5" stroke="${u(c, 'purple')}" stroke-width="12" stroke-linejoin="round"/>${glare(x, 6, 38)}`;
    }),
  },
  {
    id: 'nerd', label: 'Smarty', box: [340, 120], at: GA,
    svg: (c) => arms(INK) + `<path d="M-24,-6 L24,-6" stroke="${INK}" stroke-width="16"/><rect x="-14" y="-18" width="28" height="24" rx="4" fill="#fff" stroke="#cbbfd9" stroke-width="2"/>` +
      both((x) => `<path d="${rrect(x - 54, -42, 108, 84, 26)}" fill="${u(c, 'lens')}" opacity="0.4" stroke="${INK}" stroke-width="18"/>${glare(x, 0, 40)}`),
  },
  {
    id: '3d', label: 'Movie', box: [340, 110], at: GA,
    svg: () => arms('#f4eff8') + `<path d="${rrect(-130, -44, 260, 88, 20)}" fill="#fff" stroke="#d9cfe6" stroke-width="4"/>` +
      `<path d="${rrect(-116, -30, 94, 60, 12)}" fill="#ff3d6e" opacity="0.85"/><path d="${rrect(22, -30, 94, 60, 12)}" fill="#3fc8ff" opacity="0.85"/>` + glare(-70, 0, 36) + glare(70, 0, 36),
  },
  {
    id: 'monocle', label: 'Monocle', box: [200, 220], at: { x: 326, y: 280 },
    svg: (c) => `<path d="M40,40 Q70,90 50,150" fill="none" stroke="${u(c, 'gold')}" stroke-width="6" stroke-dasharray="2 10" stroke-linecap="round"/><path d="${E(0, 0, 52)}" fill="${u(c, 'lens')}" opacity="0.45" stroke="${u(c, 'gold')}" stroke-width="12"/>${glare(0, 0, 52)}`,
  },
  {
    id: 'goggles', label: 'Swim', box: [400, 130], at: GA,
    svg: (c) => `<path d="M-200,-6 L200,-6" stroke="#2fa8ff" stroke-width="22" stroke-linecap="round"/>` + bridge('#1f7fe0', 12) +
      both((x) => `<path d="${E(x, 0, 52, 44)}" fill="${u(c, 'blue')}" opacity="0.65" stroke="#1f7fe0" stroke-width="14"/>${glare(x, 0, 44)}`),
  },
  {
    id: 'visor', label: 'Visor', box: [380, 120], at: GA,
    svg: (c) => `<path d="M-180,-20 Q0,-60 180,-20 L170,30 Q0,6 -170,30Z" fill="${u(c, 'rain')}" opacity="0.85" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M-130,-20 Q0,-46 130,-20" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.7"/>`,
  },
  {
    id: 'tiny', label: 'Tiny', box: [300, 90], at: { x: 256, y: 268 },
    svg: (c) => arms('#c28400', -4) + bridge('#c28400', 6, 0) + both((x) => `<path d="${E(x, 4, 28)}" fill="${u(c, 'lens')}" opacity="0.5" stroke="${u(c, 'gold')}" stroke-width="6"/>`),
  },
  {
    id: 'shutter', label: 'Party', box: [340, 110], at: GA,
    svg: () => arms('#ff4fa3') + bridge('#ff4fa3') + both((x) => `<path d="${rrect(x - 56, -40, 112, 80, 20)}" fill="none" stroke="#ff4fa3" stroke-width="10"/>${[-20, 0, 20].map((y) => `<path d="M${x - 50},${y} L${x + 50},${y}" stroke="#ff4fa3" stroke-width="8"/>`).join('')}`),
  },
  {
    id: 'flower', label: 'Flower', box: [360, 150], at: GA,
    svg: () => arms('#ff8a3d') + bridge('#ff8a3d') + both((x) => [0, 60, 120, 180, 240, 300].map((a) => {
      const r = (a * Math.PI) / 180;
      return `<circle cx="${x + Math.cos(r) * 50}" cy="${Math.sin(r) * 50}" r="24" fill="#ffd23a" stroke="#ff8a3d" stroke-width="5"/>`;
    }).join('') + `<path d="${E(x, 0, 44)}" fill="#e6f6ff" opacity="0.9" stroke="#ff8a3d" stroke-width="6"/>${glare(x, 0, 40)}`),
  },
  {
    id: 'rainbow', label: 'Rainbow', box: [340, 130], at: GA,
    svg: (c) => arms('#9b5cff') + bridge('#ffa63d') + both((x) => `<path d="${E(x, 0, 50)}" fill="${u(c, 'lens')}" opacity="0.4" stroke="${u(c, 'rain')}" stroke-width="14"/>${glare(x, 0, 48)}`),
  },
];

// ---------------------------------------------------------------- drawn hats
const TOP = { x: 256, y: 92 };
export const SVG_HATS: SvgAcc[] = [
  {
    id: 'party', label: 'Party', box: [170, 230], at: { x: 300, y: 100, rotate: 16, scale: 0.8 },
    svg: (c) => {
      const d = `M-74,92 L0,-96 L74,92 Q0,112 -74,92Z`;
      return `<clipPath id="${c.p}hp"><path d="${d}"/></clipPath>${clay(c, 'hp0', d, { fill: u(c, 'blue'), hl: [-20, -10, 10, 50, 20] })}<g clip-path="url(#${c.p}hp)" opacity="0.9"><path d="M-100,0 L100,-40 L100,-10 L-100,30Z M-100,70 L100,30 L100,60 L-100,100Z" fill="#ffd23a"/>${[[-20, 40], [24, 10], [-4, -40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#ff4fa3"/>`).join('')}</g>${clay(c, 'hp1', E(0, -100, 24), { fill: u(c, 'pink'), hl: [-8, -110, 8, 6, -30] })}`;
    },
  },
  {
    id: 'beanie', label: 'Beanie', box: [320, 210], at: { x: 256, y: 128, scale: 0.8 },
    svg: (c) => clay(c, 'bn0', `M-140,40 Q-140,-110 0,-110 Q140,-110 140,40Z`, { fill: u(c, 'red'), hl: [-60, -70, 40, 18, -20] }) +
      `<g stroke="#c00a3c" stroke-width="5" opacity="0.4">${[-90, -45, 0, 45, 90].map((x) => `<path d="M${x},30 Q${x * 0.9},-40 ${x * 0.6},-100"/>`).join('')}</g>` +
      clay(c, 'bn1', rrect(-156, 20, 312, 56, 28), { fill: u(c, 'white'), hl: [-80, 34, 40, 8, 0] }) +
      clay(c, 'bn2', E(0, -120, 34), { fill: u(c, 'white'), hl: [-10, -132, 12, 8, -30] }),
  },
  {
    id: 'witch', label: 'Witch', box: [360, 280], at: { x: 256, y: 120, scale: 0.75 },
    svg: (c) => clay(c, 'wt0', E(0, 90, 176, 36), { fill: u(c, 'purple') }) +
      clay(c, 'wt1', `M-96,90 Q-40,-40 10,-130 Q60,-150 96,-120 Q50,-100 40,-40 Q70,20 96,90Z`, { fill: u(c, 'purple'), hl: [-20, 0, 14, 60, 20] }) +
      `<path d="M-90,70 Q0,90 92,70 L94,90 Q0,110 -94,90Z" fill="#ffd23a"/><path d="${sparklePath(-30, 10, 16)}" fill="#ffd23a"/>`,
  },
  {
    id: 'santa', label: 'Holiday', box: [320, 240], at: { x: 266, y: 112, scale: 0.85 },
    svg: (c) => clay(c, 'st0', `M-130,60 Q-110,-90 40,-100 Q130,-96 150,10 Q100,-30 80,-40 Q120,10 130,60Z`, { fill: u(c, 'red'), hl: [-40, -50, 40, 14, -20] }) +
      clay(c, 'st1', rrect(-150, 40, 300, 56, 28), { fill: u(c, 'white'), rim: false }) +
      clay(c, 'st2', E(150, 20, 32), { fill: u(c, 'white'), hl: [140, 10, 10, 6, -30] }),
  },
  {
    id: 'chef', label: 'Chef', box: [280, 250], at: { x: 256, y: 118, scale: 0.75 },
    svg: (c) => [[-70, -40, 60], [0, -80, 70], [70, -40, 60], [-30, -20, 60], [40, -20, 60]].map(([x, y, r], i) => clay(c, `cf${i}`, E(x, y, r), { fill: u(c, 'white'), hl: [x - r * 0.3, y - r * 0.4, r * 0.3, r * 0.2, -30] })).join('') +
      clay(c, 'cfb', rrect(-110, 20, 220, 90, 20), { fill: u(c, 'white'), hl: [-50, 40, 40, 10, 0] }),
  },
  {
    id: 'cowboy', label: 'Cowboy', box: [400, 200], at: { x: 256, y: 92 },
    svg: (c) => clay(c, 'cb0', `M-200,30 Q-190,70 -110,70 Q0,86 110,70 Q190,70 200,30 Q180,50 110,46 Q0,40 -110,46 Q-180,50 -200,30Z`, { fill: u(c, 'brown') }) +
      clay(c, 'cb1', `M-110,50 Q-120,-80 -50,-90 Q0,-60 50,-90 Q120,-80 110,50Z`, { fill: u(c, 'brown'), hl: [-60, -40, 20, 40, 10] }) +
      `<path d="M-108,20 Q0,36 108,20 L110,44 Q0,58 -110,44Z" fill="#ff4fa3"/>`,
  },
  {
    id: 'propeller', label: 'Propeller', box: [300, 220], at: { x: 256, y: 136, scale: 0.85 },
    svg: (c) => {
      const cap = `M-140,40 Q-140,-90 0,-90 Q140,-90 140,40Z`;
      return `<clipPath id="${c.p}pr"><path d="${cap}"/></clipPath>${clay(c, 'pr0', cap, { fill: u(c, 'red'), hl: [-60, -50, 40, 16, -20] })}<g clip-path="url(#${c.p}pr)"><path d="M-46,-100 L-20,50 L20,50 L46,-100Z" fill="#ffd23a"/><path d="M-160,-100 L-100,50 L-140,50 Z M160,-100 L100,50 L140,50Z" fill="#3fb8ff"/></g>` +
        `<path d="M0,-90 L0,-120" stroke="${INK}" stroke-width="8"/>` + clay(c, 'pr1', E(-50, -124, 50, 14), { fill: u(c, 'blue') }) + clay(c, 'pr2', E(50, -124, 50, 14), { fill: u(c, 'green') }) + `<circle cx="0" cy="-124" r="10" fill="${u(c, 'gold')}"/>`;
    },
  },
  {
    id: 'beret', label: 'Artist', box: [300, 150], at: { x: 236, y: 110, rotate: -10 },
    svg: (c) => clay(c, 'br0', E(0, 0, 140, 56), { fill: u(c, 'pink'), hl: [-50, -20, 50, 14, -10] }) + `<path d="M0,-56 L6,-80" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`,
  },
  // ---- bonus hats
  {
    id: 'wizard', label: 'Wizard', box: [340, 300], at: { x: 256, y: 118, scale: 0.75 }, bonus: true,
    svg: (c) => clay(c, 'wz0', E(0, 110, 168, 34), { fill: u(c, 'blue') }) +
      clay(c, 'wz1', `M-100,110 L0,-150 L100,110Z`, { fill: u(c, 'blue'), hl: [-24, 0, 12, 60, 20] }) +
      [[-20, 40, 16], [30, -30, 12], [-6, -90, 10], [40, 70, 10]].map(([x, y, s]) => `<path d="${starPath(x, y, s, s * 0.45)}" fill="#ffd23a"/>`).join(''),
  },
  {
    id: 'halo', label: 'Halo', box: [280, 90], at: { x: 256, y: 56 }, bonus: true,
    svg: (c) => `<ellipse cx="0" cy="0" rx="116" ry="30" fill="none" stroke="#fff3a8" stroke-width="30" opacity="0.6" filter="url(#${c.p}bs)"/><ellipse cx="0" cy="0" rx="112" ry="28" fill="none" stroke="${u(c, 'gold')}" stroke-width="18"/><ellipse cx="-30" cy="-18" rx="40" ry="5" fill="#fff" opacity="0.8"/>`,
  },
  {
    id: 'pirate', label: 'Pirate', box: [380, 200], at: { x: 256, y: 96 }, bonus: true,
    svg: (c) => clay(c, 'pi0', `M-190,40 Q-150,-100 0,-100 Q150,-100 190,40 Q100,10 0,20 Q-100,10 -190,40Z`, { fill: u(c, 'dark'), hl: [-60, -60, 50, 14, -10] }) +
      `<path d="M-180,40 Q0,0 180,40" fill="none" stroke="#ffd23a" stroke-width="8"/><circle cx="0" cy="-40" r="26" fill="#fff"/><circle cx="-9" cy="-44" r="6" fill="${INK}"/><circle cx="9" cy="-44" r="6" fill="${INK}"/><path d="M-30,-6 L30,-26 M-30,-26 L30,-6" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
  },
  {
    id: 'viking', label: 'Viking', box: [400, 220], at: { x: 256, y: 118, scale: 0.85 }, bonus: true,
    svg: (c) => clay(c, 'vk1', `M-110,0 Q-190,-30 -180,-130 Q-150,-60 -100,-50Z`, { fill: u(c, 'white'), hl: [-160, -80, 6, 20, 20] }) +
      clay(c, 'vk2', `M110,0 Q190,-30 180,-130 Q150,-60 100,-50Z`, { fill: u(c, 'white'), hl: [160, -80, 6, 20, -20] }) +
      clay(c, 'vk0', `M-140,50 Q-140,-100 0,-100 Q140,-100 140,50Z`, { fill: u(c, 'dark'), hl: [-60, -60, 40, 16, -20] }) +
      clay(c, 'vk3', rrect(-150, 30, 300, 40, 18), { fill: u(c, 'gold'), rim: false }) +
      [-100, -50, 0, 50, 100].map((x) => `<circle cx="${x}" cy="50" r="6" fill="#fff7c2"/>`).join(''),
  },
  {
    id: 'flowercrown', label: 'Flowers', box: [360, 140], at: TOP, bonus: true,
    svg: (c) => `<path d="M-160,30 Q0,-40 160,30" fill="none" stroke="#5fd66a" stroke-width="12" stroke-linecap="round"/>` +
      [[-140, 22, 'pink'], [-80, -4, 'gold'], [-20, -16, 'purple'], [40, -14, 'pink'], [100, 0, 'blue'], [152, 24, 'gold']].map(([x, y, col], i) => {
        const X = x as number, Y = y as number;
        return [0, 72, 144, 216, 288].map((a) => {
          const r = (a * Math.PI) / 180;
          return `<circle cx="${X + Math.cos(r) * 18}" cy="${Y + Math.sin(r) * 18}" r="16" fill="${u(c, col as string)}"/>`;
        }).join('') + `<circle cx="${X}" cy="${Y}" r="11" fill="#fff7c2"/>` + (i % 2 ? `<ellipse cx="${X + 26}" cy="${Y + 22}" rx="16" ry="8" fill="#5fd66a" transform="rotate(30 ${X + 26} ${Y + 22})"/>` : '');
      }).join(''),
  },
  {
    id: 'tiara', label: 'Tiara', box: [300, 150], at: { x: 256, y: 92 }, bonus: true,
    svg: (c) => clay(c, 'ti0', `M-130,50 L-110,-10 L-60,20 L-30,-50 L0,-80 L30,-50 L60,20 L110,-10 L130,50 Q0,30 -130,50Z`, { fill: u(c, 'white'), hl: [-40, -10, 30, 10, 0] }) +
      `<path d="${heartPath(0, -30, 22)}" fill="${u(c, 'pink')}"/><circle cx="-64" cy="22" r="10" fill="${u(c, 'blue')}"/><circle cx="64" cy="22" r="10" fill="${u(c, 'blue')}"/><path d="${sparklePath(40, -70, 14)}" fill="#fff"/>`,
  },
];

// ---------------------------------------------------------------- drawn effects + extras
export const SVG_EFFECTS: SvgAcc[] = [
  {
    id: 'tears', label: 'Tears', box: [260, 230], at: { x: 256, y: 380 },
    svg: (c) => [-70, 70].map((x) => `<path d="M${x - 18},-90 Q${x - 26},0 ${x - 14 + (x < 0 ? -20 : 20)},90 L${x + 16 + (x < 0 ? -20 : 20)},90 Q${x + 20},0 ${x + 18},-90Z" fill="${u(c, 'tear')}" opacity="0.85"/><path d="M${x - 8},-70 L${x - 10},30" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`).join(''),
  },
];

export const SVG_EXTRAS: SvgAcc[] = [
  {
    id: 'blush', label: 'Blush', box: [330, 90], at: { x: 256, y: 326 },
    svg: (c) => `<ellipse cx="-118" cy="0" rx="48" ry="28" fill="${u(c, 'blush')}" opacity="0.85"/><ellipse cx="118" cy="0" rx="48" ry="28" fill="${u(c, 'blush')}" opacity="0.85"/>`,
  },
  {
    id: 'freckles', label: 'Freckles', box: [300, 60], at: { x: 256, y: 322 },
    svg: () => [[-130, -10], [-108, 6], [-90, -14], [-112, -26], [130, -10], [108, 6], [90, -14], [112, -26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#b8643a" opacity="0.7"/>`).join(''),
  },
  {
    id: 'bandaid', label: 'Band-aid', box: [130, 80], at: { x: 360, y: 190, rotate: -30 },
    svg: () => `<path d="${rrect(-60, -20, 120, 40, 20)}" fill="#ffc29e" stroke="#e58a64" stroke-width="3"/><path d="${rrect(-20, -20, 40, 40, 4)}" fill="#ffe0cc"/>${[[-40, -6], [-40, 6], [40, -6], [40, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#e58a64"/>`).join('')}`,
  },
  {
    id: 'mustache', label: 'Mustache', box: [220, 80], at: { x: 256, y: 324 },
    svg: (c) => clay(c, 'mu', `M0,-6 Q30,-34 70,-20 Q96,-10 110,-30 Q110,20 60,20 Q20,20 0,4 Q-20,20 -60,20 Q-110,20 -110,-30 Q-96,-10 -70,-20 Q-30,-34 0,-6Z`, { fill: u(c, 'brown'), hl: [-50, -14, 24, 6, 0] }),
  },
  {
    id: 'sparkle3', label: 'Twinkles', box: [380, 200], at: { x: 256, y: 160 },
    svg: () => [[-160, -40, 26], [150, -70, 34], [170, 40, 18], [-140, 70, 16]].map(([x, y, s]) => `<path d="${sparklePath(x, y, s)}" fill="#fff" stroke="#ffd23a" stroke-width="4"/>`).join(''),
  },
];

// ------------------------------------------------------------------ v2
export const GLASSES2: SvgAcc[] = [
  {
    id: 'heartshades', label: 'Love shades', box: [340, 130], at: GA,
    svg: (c) => arms('#14111c') + bridge('#14111c') + both((x) => `<path d="${heartPath(x, 4, 58)}" fill="${u(c, 'shade')}" stroke="#14111c" stroke-width="7" stroke-linejoin="round"/><path d="M${x - 34},-20 L${x - 14},-20 L${x - 28},6Z" fill="#ff7ab9" opacity="0.6"/>`),
  },
  {
    id: 'pixel', label: 'Pixel shades', box: [360, 100], at: { x: 256, y: 258 },
    svg: () => `<g fill="#14111c"><rect x="-150" y="-30" width="300" height="16"/><rect x="-130" y="-14" width="100" height="16"/><rect x="30" y="-14" width="100" height="16"/><rect x="-118" y="2" width="76" height="16"/><rect x="42" y="2" width="76" height="16"/><rect x="-100" y="18" width="40" height="14"/><rect x="60" y="18" width="40" height="14"/></g><g fill="#fff"><rect x="-114" y="-10" width="14" height="8"/><rect x="46" y="-10" width="14" height="8"/></g>`,
  },
  {
    id: 'vr', label: 'VR', box: [380, 140], at: GA,
    svg: (c) => `<path d="M-200,-10 L200,-10" stroke="#3a3446" stroke-width="22" stroke-linecap="round"/>${clay(c, 'vr', rrect(-150, -56, 300, 112, 36), { fill: u(c, 'white'), hl: [-90, -36, 40, 10, 0] })}<rect x="-126" y="-30" width="252" height="60" rx="24" fill="${u(c, 'shade')}"/><rect x="-110" y="-20" width="90" height="12" rx="6" fill="#00e5ff" opacity="0.7"/>`,
  },
  {
    id: 'ski', label: 'Ski goggles', box: [400, 140], at: GA,
    svg: (c) => `<path d="M-200,-4 L200,-4" stroke="#ff4fa3" stroke-width="24" stroke-linecap="round"/><path d="M-150,-40 Q0,-66 150,-40 Q164,40 60,46 Q0,30 -60,46 Q-164,40 -150,-40Z" fill="${u(c, 'rain')}" stroke="#2a1630" stroke-width="10" stroke-linejoin="round"/><path d="M-110,-30 Q-40,-44 20,-36" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.7"/>`,
  },
  {
    id: 'snorkel', label: 'Snorkel', box: [340, 240], at: { x: 256, y: 270 },
    svg: (c) => `<path d="M150,60 L150,-110 Q150,-130 170,-130" fill="none" stroke="#ffd23a" stroke-width="22" stroke-linecap="round"/><path d="${rrect(-140, -50, 280, 100, 40)}" fill="${u(c, 'lens')}" opacity="0.55" stroke="#1f7fe0" stroke-width="16"/>${glare(-70, 0, 44)}${glare(70, 0, 44)}`,
  },
  {
    id: 'sleepmask', label: 'Sleep mask', box: [360, 120], at: GA,
    svg: (c) => `<path d="M-200,-6 L200,-6" stroke="${INK}" stroke-width="8"/><path d="M-150,-40 Q0,-60 150,-40 Q170,40 70,50 Q0,40 -70,50 Q-170,40 -150,-40Z" fill="${u(c, 'pink')}"/>` + both((x) => `<path d="M${x - 34},-2 Q${x},${22} ${x + 34},-2" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${x - 20},12 L${x - 26},24 M${x},16 L${x},30 M${x + 20},12 L${x + 26},24" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`),
  },
  {
    id: 'hero', label: 'Hero mask', box: [380, 120], at: GA,
    svg: (c) => `<path d="M-170,-10 Q-100,-60 0,-30 Q100,-60 170,-10 Q150,50 60,40 Q0,30 -60,40 Q-150,50 -170,-10Z ${E(-70, 0, 30, 24)} ${E(70, 0, 30, 24)}" fill="${u(c, 'red')}" fill-rule="evenodd"/><path d="M168,-10 L210,30 L196,-14 L230,10" fill="none" stroke="#c00a3c" stroke-width="10" stroke-linecap="round"/>`,
  },
  {
    id: 'roundgold', label: 'Gold rims', box: [330, 120], at: GA,
    svg: (c) => arms('#c28400') + bridge('#c28400', 6) + both((x) => `<path d="${E(x, 0, 46)}" fill="${u(c, 'lens')}" opacity="0.35" stroke="${u(c, 'gold')}" stroke-width="7"/>${glare(x, 0, 46)}`),
  },
  {
    id: 'butterfly', label: 'Butterfly', box: [380, 150], at: GA,
    svg: (c) => bridge('#6420cc') + both((x) => { const s = x < 0 ? -1 : 1; return `<path d="M${x - 40 * s},-6 Q${x + 10 * s},-80 ${x + 70 * s},-40 Q${x + 80 * s},0 ${x + 40 * s},10 Q${x + 70 * s},40 ${x + 30 * s},56 Q${x - 20 * s},60 ${x - 40 * s},-6Z" fill="${u(c, 'purple')}" opacity="0.8" stroke="#6420cc" stroke-width="6" stroke-linejoin="round"/>${glare(x, -6, 34)}`; }),
  },
  {
    id: 'clout', label: 'Clout', box: [340, 110], at: GA,
    svg: (c) => arms('#fff') + bridge('#fff', 12) + both((x) => `<path d="${E(x, 0, 56, 36)}" fill="${u(c, 'shade')}" stroke="#fff" stroke-width="16"/>`),
  },
  {
    id: 'catshades', label: 'Kitty shades', box: [360, 150], at: GA,
    svg: (c) => arms('#ff4fa3') + bridge('#ff4fa3') + both((x) => `<path d="M${x - 54},-30 L${x - 50},-62 L${x - 24},-40 L${x + 24},-40 L${x + 50},-62 L${x + 54},-30 Q${x + 56},40 ${x},42 Q${x - 56},40 ${x - 54},-30Z" fill="${u(c, 'shade')}" stroke="#ff4fa3" stroke-width="9" stroke-linejoin="round"/>${glare(x, 0, 38)}`),
  },
];

/** Head top: local (0, 0) sits at (256, 96); the head circle is centred at (0, 184), radius 190. */
const HT = { x: 256, y: 96 };
const band = (col: string, w = 18) => `<path d="M-150,58 A196,196 0 0,1 150,58" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
const bowShape = (c: Ctx, key: string, fill: string, dots = false) =>
  clay(c, key + 'l', `M0,0 Q-70,-60 -96,-20 Q-104,30 0,6Z`, { fill, hl: [-64, -26, 14, 6, -20] }) +
  clay(c, key + 'r', `M0,0 Q70,-60 96,-20 Q104,30 0,6Z`, { fill, hl: [56, -26, 14, 6, 20] }) +
  `<path d="M-10,8 L-30,60 L-8,50 Z M10,8 L30,60 L8,50Z" fill="${fill}"/>` + clay(c, key + 'k', E(0, 4, 20, 18), { fill }) +
  (dots ? `<g fill="#fff" opacity="0.9"><circle cx="-60" cy="-14" r="7"/><circle cx="-36" cy="4" r="6"/><circle cx="60" cy="-14" r="7"/><circle cx="38" cy="4" r="6"/><circle cx="-76" cy="6" r="5"/><circle cx="78" cy="6" r="5"/></g>` : '');

export const SVG_HATS2: SvgAcc[] = [
  { id: 'bunnyband', label: 'Bunny band', box: [320, 260], at: HT, svg: (c) => [-1, 1].map((s) => clay(c, `be${s}`, E(s * 56, -70, 30, 86), { fill: u(c, 'white'), hl: [s * 50, -110, 8, 26, 0] }) + `<path d="${E(s * 56, -64, 14, 60)}" fill="#ff9ec4"/>`).join('') + band('#ff4fa3') },
  { id: 'catband', label: 'Kitty band', box: [320, 200], at: HT, svg: (c) => [-1, 1].map((s) => clay(c, `ce${s}`, `M${s * 40},20 L${s * 70},-70 L${s * 120},30Z`, { fill: u(c, 'dark') }) + `<path d="M${s * 56},14 L${s * 72},-40 L${s * 100},20Z" fill="#ff9ec4"/>`).join('') + band(INK) },
  { id: 'devilband', label: 'Devil horns', box: [320, 200], at: HT, svg: (c) => [-1, 1].map((s) => clay(c, `dh${s}`, `M${s * 50},30 Q${s * 70},-30 ${s * 120},-60 Q${s * 110},-10 ${s * 110},40Z`, { fill: u(c, 'horn'), hl: [s * 92, -20, 5, 14, 0] })).join('') + band('#a3001f', 14) },
  { id: 'unicornband', label: 'Unicorn horn', box: [320, 240], at: HT, svg: (c) => clay(c, 'uh', `M0,-130 L30,10 Q0,22 -30,10Z`, { fill: u(c, 'gold'), hl: [-8, -60, 4, 22, -10] }) + `<g fill="${u(c, 'pink')}"><circle cx="-70" cy="20" r="20"/><circle cx="70" cy="20" r="20"/></g><g fill="#fff"><circle cx="-70" cy="20" r="7"/><circle cx="70" cy="20" r="7"/></g>` + band('#a45cff', 14) },
  { id: 'antenna', label: 'Boppers', box: [320, 260], at: HT, svg: (c) => [-1, 1].map((s) => `<path d="M${s * 60},40 Q${s * 70},-40 ${s * 100},-100" fill="none" stroke="${INK}" stroke-width="6"/><path d="${heartPath(s * 104, -110, 26)}" fill="${u(c, 'red')}"/>`).join('') + band(INK, 12) },
  { id: 'bucket', label: 'Bucket hat', box: [380, 200], at: { x: 256, y: 110 }, svg: (c) => clay(c, 'bkb', `M-180,40 Q0,0 180,40 Q170,80 0,70 Q-170,80 -180,40Z`, { fill: u(c, 'green') }) + clay(c, 'bkt', `M-110,40 Q-110,-70 0,-76 Q110,-70 110,40Z`, { fill: u(c, 'green'), hl: [-50, -40, 24, 10, -20] }) + `<path d="M-110,24 Q0,10 110,24" fill="none" stroke="#fff" stroke-width="10" opacity="0.6"/>` },
  { id: 'pompom', label: 'Pom-pom', box: [320, 260], at: { x: 256, y: 120 }, svg: (c) => clay(c, 'pb', `M-150,60 Q-150,-110 0,-110 Q150,-110 150,60Z`, { fill: u(c, 'pink'), hl: [-60, -60, 30, 14, -20] }) + `<g stroke="#fff" stroke-width="8" opacity="0.5">${[-100, -50, 0, 50, 100].map((x) => `<path d="M${x},-90 L${x},50"/>`).join('')}</g><rect x="-164" y="30" width="328" height="44" rx="20" fill="${u(c, 'white')}"/>` + clay(c, 'pp', E(0, -120, 38), { fill: u(c, 'white'), hl: [-12, -132, 10, 6, -30] }) },
  { id: 'sweatband', label: 'Sweatband', box: [400, 100], at: { x: 256, y: 166 }, svg: (c) => `<path d="M-186,-10 Q0,-60 186,-10 L186,26 Q0,-24 -186,26Z" fill="${u(c, 'white')}"/><path d="M-186,4 Q0,-46 186,4" fill="none" stroke="#ff4fa3" stroke-width="10"/>` },
  { id: 'ninja', label: 'Ninja band', box: [440, 120], at: { x: 256, y: 170 }, svg: (c) => `<path d="M-190,-20 Q0,-70 190,-20 L190,18 Q0,-30 -190,18Z" fill="${u(c, 'red')}"/><path d="M180,-4 Q230,10 250,60 M180,4 Q220,30 220,80" fill="none" stroke="#c00a3c" stroke-width="16" stroke-linecap="round"/><rect x="-30" y="-46" width="60" height="30" rx="6" fill="${u(c, 'silver')}"/>` },
  { id: 'bandana', label: 'Bandana', box: [400, 200], at: { x: 256, y: 120 }, svg: (c) => clay(c, 'bd', `M-180,60 Q-170,-90 0,-96 Q170,-90 180,60 Q0,20 -180,60Z`, { fill: u(c, 'blue'), hl: [-70, -50, 30, 12, -20] }) + `<g fill="#fff" opacity="0.8">${[[-90, -20], [-30, -50], [40, -40], [100, -10], [0, 0], [-120, 30], [130, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7"/>`).join('')}</g><path d="M170,40 L220,70 L200,90Z M170,40 L210,20 L226,48Z" fill="${u(c, 'blue')}"/>` },
  { id: 'elfhat', label: 'Elf hat', box: [300, 300], at: { x: 256, y: 92 }, svg: (c) => clay(c, 'eh', `M-140,60 Q-60,-120 120,-150 Q60,-60 140,60Z`, { fill: u(c, 'green'), hl: [-20, -40, 16, 40, 30] }) + `<rect x="-150" y="40" width="300" height="40" rx="20" fill="${u(c, 'red')}"/>` + clay(c, 'ebell', E(130, -150, 22), { fill: u(c, 'gold'), hl: [124, -158, 6, 4, 0] }) },
  { id: 'antlers', label: 'Antlers', box: [380, 220], at: HT, svg: () => [-1, 1].map((s) => `<path d="M${s * 70},40 Q${s * 90},-40 ${s * 150},-90 M${s * 120},-60 Q${s * 120},-100 ${s * 104},-130 M${s * 96},-14 Q${s * 150},-16 ${s * 180},-40" fill="none" stroke="#7a4a22" stroke-width="18" stroke-linecap="round"/>`).join('') + band('#c00a3c', 12) },
  { id: 'pumpkinhat', label: 'Pumpkin hat', box: [240, 200], at: { x: 256, y: 92 }, svg: (c) => `<path d="M-6,-70 Q-10,-104 8,-120" fill="none" stroke="#21913a" stroke-width="14" stroke-linecap="round"/>` + clay(c, 'ph', E(0, -4, 110, 76), { fill: u(c, 'orange'), hl: [-50, -40, 24, 10, -20] }) + `<g fill="none" stroke="#a83a06" stroke-width="6" opacity="0.4"><path d="${E(0, -4, 40, 76)}"/><path d="${E(0, -4, 80, 76)}"/></g>` },
  { id: 'sailor', label: 'Sailor', box: [300, 160], at: { x: 256, y: 100 }, svg: (c) => clay(c, 'sl', `M-120,40 Q-130,-60 0,-66 Q130,-60 120,40Z`, { fill: u(c, 'white'), hl: [-50, -40, 24, 10, -20] }) + `<rect x="-130" y="20" width="260" height="34" rx="14" fill="${u(c, 'blue')}"/><path d="M-130,37 L130,37" stroke="#fff" stroke-width="4"/>` },
  { id: 'bow-pink', label: 'Big bow', box: [220, 140], at: { x: 256, y: 92 }, svg: (c) => bowShape(c, 'bp', u(c, 'hotpinkg')) },
  { id: 'bow-polka', label: 'Polka bow', box: [220, 140], at: { x: 352, y: 116, rotate: 22, scale: 0.8 }, svg: (c) => bowShape(c, 'bk', u(c, 'red'), true) },
  { id: 'bow-blue', label: 'Blue bow', box: [220, 140], at: { x: 166, y: 120, rotate: -20, scale: 0.8 }, svg: (c) => bowShape(c, 'bb', u(c, 'blue')) },
  { id: 'bow-gold', label: 'Gold bow', box: [220, 140], at: { x: 256, y: 92 }, svg: (c) => bowShape(c, 'bg', u(c, 'gold'), true), bonus: true },
  { id: 'heartcrown', label: 'Heart crown', box: [300, 160], at: { x: 256, y: 92 }, bonus: true, svg: (c) => clay(c, 'hc', `M-120,40 L-130,-40 L-70,0 L-30,-70 L0,-10 L30,-70 L70,0 L130,-40 L120,40Z`, { fill: u(c, 'gold'), hl: [-60, -10, 20, 8, 0] }) + [-60, 0, 60].map((x) => `<path d="${heartPath(x, 18, 16)}" fill="${u(c, 'red')}"/>`).join('') },
  { id: 'flowerclip', label: 'Flower clip', box: [150, 150], at: { x: 360, y: 140 }, svg: (c) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${(Math.cos((a * Math.PI) / 180) * 36).toFixed(1)}" cy="${(Math.sin((a * Math.PI) / 180) * 36).toFixed(1)}" r="30" fill="${u(c, 'pink')}"/>`).join('') + clay(c, 'fc', E(0, 0, 24), { fill: u(c, 'gold') }) },
];
