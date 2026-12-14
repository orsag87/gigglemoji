// Legs and shoes: their own layer under any body. Drawn on the final 512 grid:
// the body sits higher and smaller when legs are on (see render.ts), `hip` is where it ends.
import { clay, u, type Ctx } from './defs';
import { E, INK, rrect } from './util';

export interface LegDef {
  id: string;
  label: string;
  sec: string;
  svg: (ctx: Ctx, hip: number) => string;
  bonus?: boolean;
}

const LX = 210, RX = 302; // leg x
const ANKLE = 450;
type Limb = 'stick' | 'chunky' | 'sock' | 'stripes' | 'metal' | 'none';

/** Left foot drawn around the ankle at (0,0), toe pointing left; the right foot is its mirror. */
const feet = (key: string, c: Ctx, f: (c: Ctx, side: string) => string, y = ANKLE) =>
  `<g transform="translate(${LX} ${y})">${f(c, key + 'l')}</g><g transform="translate(${RX} ${y}) scale(-1 1)">${f(c, key + 'r')}</g>`;

function limbs(c: Ctx, hip: number, kind: Limb, col = INK, y2 = ANKLE): string {
  const top = hip - 40;
  const both = (f: (x: number) => string) => f(LX) + f(RX);
  if (kind === 'none') return '';
  if (kind === 'stick') return both((x) => `<path d="M${x},${top} L${x},${y2}" stroke="${col}" stroke-width="11" stroke-linecap="round"/>`);
  if (kind === 'chunky') return both((x) => clay(c, `leg${x}`, rrect(x - 19, top, 38, y2 - top + 10, 19), { hl: [x - 8, top + 60, 5, 30, 0] }));
  if (kind === 'metal') return both((x) => `<rect x="${x - 10}" y="${top}" width="20" height="${y2 - top}" rx="6" fill="${u(c, 'silver')}" stroke="#6a6e80" stroke-width="3"/><circle cx="${x}" cy="${(top + y2) / 2}" r="12" fill="#6a6e80"/>`);
  const sock = kind === 'stripes'
    ? (x: number) => `<rect x="${x - 15}" y="${y2 - 80}" width="30" height="86" rx="10" fill="#fff"/>` + [0, 1, 2, 3].map((i) => `<rect x="${x - 15}" y="${y2 - 76 + i * 20}" width="30" height="9" fill="${['#ff4fa3', '#4fc3ff', '#ffd23a', '#5fd66a'][i]}"/>`).join('')
    : (x: number) => `<rect x="${x - 14}" y="${y2 - 46}" width="28" height="52" rx="10" fill="#fff" stroke="#d9cfe6" stroke-width="3"/><path d="M${x - 14},${y2 - 36} L${x + 14},${y2 - 36}" stroke="#4fc3ff" stroke-width="5"/>`;
  return both((x) => `<path d="M${x},${top} L${x},${y2 - 30}" stroke="${col}" stroke-width="11" stroke-linecap="round"/>` + sock(x));
}

const SOLE = `M24,22 L24,30 Q24,40 12,40 L-64,40 Q-84,40 -80,24Z`;
const sneaker = (main: string, trim = '#ffffff') => (c: Ctx, k: string) =>
  clay(c, k, `M22,-18 L24,26 L-80,26 Q-82,4 -48,-2 Q-20,-6 -8,-22Z`, { fill: main, hl: [-40, 2, 18, 6, -8] }) +
  `<path d="${SOLE}" fill="${trim}" stroke="#cbbfd9" stroke-width="3"/><path d="M-26,-6 L-10,4 M-18,-12 L-2,-2" stroke="${trim}" stroke-width="5" stroke-linecap="round"/><path d="M-70,16 Q-40,8 10,14" fill="none" stroke="${trim}" stroke-width="6" stroke-linecap="round" opacity="0.8"/>`;
const hightop = (main: string) => (c: Ctx, k: string) =>
  clay(c, k, `M24,-56 L24,26 L-80,26 Q-82,4 -48,-2 Q-24,-4 -20,-56Z`, { fill: main, hl: [6, -30, 6, 16, 0] }) +
  `<path d="${SOLE}" fill="#fff" stroke="#cbbfd9" stroke-width="3"/><circle cx="2" cy="-10" r="12" fill="#fff"/><path d="M-16,-44 L16,-44 M-16,-30 L16,-30 M-16,-16 L12,-16" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
const boot = (main: string, rim: string, h = 70) => (c: Ctx, k: string) =>
  clay(c, k, `M26,-${h} L26,28 Q26,40 12,40 L-60,40 Q-80,40 -78,22 Q-74,4 -40,0 L-28,-2 L-28,-${h}Z`, { fill: main, hl: [12, -h * 0.6, 6, h * 0.3, 0] }) +
  `<rect x="-32" y="-${h + 8}" width="62" height="16" rx="8" fill="${rim}"/>`;

const LIST: LegDef[] = [];
const add = (sec: string, id: string, label: string, limb: Limb, foot: ((c: Ctx, k: string) => string) | null, opts: { col?: string; bonus?: boolean; y?: number } = {}) =>
  LIST.push({ id, label, sec, bonus: opts.bonus, svg: (c, hip) => limbs(c, hip, limb, opts.col) + (foot ? feet(id, c, foot, opts.y) : '') });

// ---------------------------------------------------------------- shoes
add('Shoes', 'sneaker-pink', 'Pink kicks', 'stick', (c, k) => sneaker(u(c, 'hotpinkg'))(c, k));
add('Shoes', 'sneaker-blue', 'Blue kicks', 'stick', (c, k) => sneaker(u(c, 'blue'))(c, k));
add('Shoes', 'sneaker-lime', 'Lime kicks', 'stick', (c, k) => sneaker(u(c, 'green'))(c, k));
add('Shoes', 'sneaker-black', 'Black kicks', 'stick', (c, k) => sneaker(u(c, 'dark'))(c, k));
add('Shoes', 'sneaker-red', 'Red kicks', 'stick', (c, k) => sneaker(u(c, 'red'))(c, k));
add('Shoes', 'sneaker-purple', 'Purple kicks', 'stick', (c, k) => sneaker(u(c, 'purple'))(c, k));
add('Shoes', 'sporty', 'Sporty socks', 'sock', (c, k) => sneaker(u(c, 'blue'))(c, k));
add('Shoes', 'hightop-black', 'High tops', 'stick', (c, k) => hightop(u(c, 'dark'))(c, k));
add('Shoes', 'hightop-red', 'Red high tops', 'stick', (c, k) => hightop(u(c, 'red'))(c, k));
add('Shoes', 'chunky-kicks', 'Chunky legs', 'chunky', (c, k) => sneaker(u(c, 'white'), '#ff4fa3')(c, k));
add('Shoes', 'sneaker-gold', 'Gold kicks', 'stick', (c, k) => sneaker(u(c, 'gold'))(c, k), { bonus: true });

// ---------------------------------------------------------------- boots
add('Boots', 'rainboot-red', 'Red boots', 'stick', (c, k) => boot(u(c, 'red'), '#c00a3c')(c, k));
add('Boots', 'rainboot-yellow', 'Yellow boots', 'stick', (c, k) => boot(u(c, 'gold'), '#d08a00')(c, k));
add('Boots', 'rainboot-green', 'Green boots', 'stick', (c, k) => boot(u(c, 'green'), '#21913a')(c, k));
add('Boots', 'cowboy', 'Cowboy boots', 'stick', (c, k) =>
  boot(u(c, 'brown'), '#5c3014')(c, k) + `<path d="M26,30 L26,44 L6,44 L8,30Z" fill="#3a1f10"/><path d="M-6,-40 l5,10 11,1 -8,7 3,11 -11,-6 -9,6 2,-11 -8,-7 11,-1Z" fill="#ffd23a"/>`);
add('Boots', 'astro', 'Space boots', 'chunky', (c, k) =>
  clay(c, k, `M30,-40 L30,30 Q30,42 16,42 L-62,42 Q-84,42 -82,20 Q-78,0 -40,-4 L-30,-40Z`, { fill: u(c, 'white'), hl: [10, -20, 6, 14, 0] }) + `<rect x="-36" y="-44" width="70" height="14" rx="6" fill="#4fc3ff"/><path d="M-82,30 L30,30" stroke="#a8b0c0" stroke-width="5"/>`);
add('Boots', 'snowboot', 'Snow boots', 'stick', (c, k) => boot(u(c, 'purple'), '#ffffff')(c, k) + `<path d="${E(-2, -70, 36, 14)}" fill="#fff"/>`);

// ---------------------------------------------------------------- fancy
add('Fancy', 'heels-pink', 'Pink heels', 'stick', (c, k) =>
  clay(c, k, `M18,-12 L18,20 L8,20 L8,44 L2,44 L0,22 Q-30,24 -62,40 Q-76,40 -70,30 Q-40,4 -6,-14Z`, { fill: u(c, 'hotpinkg') }));
add('Fancy', 'heels-red', 'Red heels', 'stick', (c, k) =>
  clay(c, k, `M18,-12 L18,20 L8,20 L8,44 L2,44 L0,22 Q-30,24 -62,40 Q-76,40 -70,30 Q-40,4 -6,-14Z`, { fill: u(c, 'red') }));
add('Fancy', 'ballet', 'Ballet', 'stick', (c, k) =>
  `<path d="M-6,-60 L10,-30 M10,-60 L-6,-30" stroke="#ff9cc9" stroke-width="5"/>` + clay(c, k, `M16,-8 Q20,30 4,34 L-60,34 Q-78,30 -64,16 Q-30,-6 -4,-14Z`, { fill: u(c, 'pink') }));
add('Fancy', 'skates-pink', 'Roller skates', 'stick', (c, k) =>
  boot(u(c, 'pink'), '#ffffff', 50)(c, k) + `<rect x="-78" y="42" width="104" height="8" rx="4" fill="#a8b0c0"/>` + [-60, -6].map((x) => `<circle cx="${x}" cy="58" r="13" fill="${u(c, 'purple')}"/><circle cx="${x}" cy="58" r="5" fill="#fff"/>`).join(''), { y: 430 });
add('Fancy', 'skates-blue', 'Blue skates', 'stick', (c, k) =>
  boot(u(c, 'blue'), '#ffffff', 50)(c, k) + `<rect x="-78" y="42" width="104" height="8" rx="4" fill="#a8b0c0"/>` + [-60, -6].map((x) => `<circle cx="${x}" cy="58" r="13" fill="${u(c, 'gold')}"/><circle cx="${x}" cy="58" r="5" fill="#fff"/>`).join(''), { y: 430 });
add('Fancy', 'iceskates', 'Ice skates', 'stick', (c, k) =>
  boot(u(c, 'white'), '#4fc3ff', 50)(c, k) + `<path d="M-86,56 L34,56 M-60,40 L-60,56 M10,40 L10,56" stroke="#8a94a8" stroke-width="6" stroke-linecap="round"/>`, { y: 434 });
add('Fancy', 'clown', 'Clown shoes', 'stick', (c, k) =>
  clay(c, k, E(-46, 20, 72, 28), { fill: u(c, 'red'), hl: [-70, 8, 20, 7, -6] }) + `<path d="${E(8, 6, 22, 16)}" fill="${u(c, 'gold')}"/>`, { col: '#2a1630' });
add('Fancy', 'flipflops', 'Flip flops', 'chunky', (c, k) =>
  `<path d="${E(-30, 36, 60, 12)}" fill="${u(c, 'blue')}"/>` + clay(c, k, `M16,-6 L18,30 L-64,30 Q-72,10 -40,0Z`) + `<path d="M-40,28 L-30,6 L-14,28" fill="none" stroke="#ff4fa3" stroke-width="7" stroke-linecap="round"/>`);
add('Fancy', 'slippers', 'Bunny slippers', 'stick', (c, k) =>
  `<path d="M-50,-8 Q-64,-60 -48,-66 Q-36,-58 -40,-10Z M-30,-8 Q-34,-60 -18,-62 Q-8,-50 -20,-8Z" fill="#fff" stroke="#f0c8dc" stroke-width="3"/>` +
  clay(c, k, `M20,-10 Q26,36 4,38 L-70,38 Q-92,30 -80,8 Q-60,-14 -10,-14Z`, { fill: u(c, 'pink'), hl: [-50, 0, 16, 6, 0] }) + `<circle cx="-66" cy="14" r="5" fill="${INK}"/><circle cx="-80" cy="22" r="6" fill="#ff7ab9"/>`);
add('Fancy', 'glitter', 'Glitter boots', 'stick', (c, k) => boot(u(c, 'purple'), '#ffd23a')(c, k) + `<g fill="#fff">${[[-50, 14], [-20, -10], [4, -40], [10, 16], [-36, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g>`, { bonus: true });

// ---------------------------------------------------------------- feet
add('Feet', 'barefoot', 'Bare feet', 'chunky', (c, k) =>
  clay(c, k, `M18,-8 Q24,30 0,34 L-60,34 Q-84,30 -78,10 Q-70,-8 -30,-10Z`, { hl: [-40, 0, 16, 6, 0] }) + [-74, -60, -46, -33].map((x, i) => `<circle cx="${x}" cy="${-2 + i * 2}" r="${9 - i}" fill="${u(c, 'f')}" stroke="${c.color.stops[2]}" stroke-width="2"/>`).join(''));
add('Feet', 'duck', 'Duck feet', 'stick', (c, k) =>
  clay(c, k, `M6,-4 L-90,4 L-70,22 L-96,30 L-64,40 L8,24Z`, { fill: u(c, 'orange') }), { col: '#e8620c' });
add('Feet', 'flippers', 'Flippers', 'stick', (c, k) =>
  clay(c, k, `M16,-10 L20,24 L-110,44 Q-120,24 -100,6 L-20,-12Z`, { fill: u(c, 'teal') }) + `<path d="M-90,30 L-20,14 M-80,14 L-20,4" stroke="#0a7a6a" stroke-width="4" opacity="0.6"/>`);
add('Feet', 'dino', 'Dino feet', 'chunky', (c, k) =>
  clay(c, k, `M20,-8 Q26,30 0,34 L-62,34 Q-84,28 -76,8 Q-60,-12 -20,-12Z`, { fill: u(c, 'green') }) + [-84, -66, -48].map((x) => `<path d="M${x},18 L${x - 12},26 L${x - 2},32Z" fill="#fff"/>`).join(''));
add('Feet', 'socks', 'Stripy socks', 'stripes', (c, k) => clay(c, k, `M16,-8 Q20,30 0,32 L-56,32 Q-76,28 -68,10 Q-50,-10 -10,-10Z`, { fill: '#fff' }) + `<path d="M-68,20 L-40,20" stroke="#ff4fa3" stroke-width="8"/>`);
add('Feet', 'paws', 'Paws', 'chunky', (c, k) =>
  clay(c, k, E(-24, 16, 48, 28), { hl: [-40, 4, 14, 6, 0] }) + `<g fill="#ff9ec4"><path d="${E(-24, 22, 14, 10)}"/><circle cx="-52" cy="4" r="7"/><circle cx="-34" cy="-4" r="7"/><circle cx="-14" cy="-4" r="7"/></g>`);

// ---------------------------------------------------------------- wild
add('Wild', 'robot', 'Robot legs', 'metal', (c, k) => clay(c, k, rrect(-70, -8, 96, 44, 10), { fill: u(c, 'silver') }) + `<rect x="-60" y="4" width="20" height="8" rx="3" fill="#4fc3ff"/>`);
LIST.push({
  id: 'mermaid', label: 'Mermaid tail', sec: 'Wild',
  svg: (c, hip) => clay(c, 'tail', `M180,${hip - 50} Q170,400 240,452 Q256,462 272,452 Q342,400 332,${hip - 50}Z`, { fill: u(c, 'teal') }) +
    clay(c, 'fin', `M256,446 Q200,440 170,500 Q230,494 256,470 Q282,494 342,500 Q312,440 256,446Z`, { fill: u(c, 'teal'), hl: [210, 480, 18, 6, -20] }) +
    `<g fill="none" stroke="#fff" stroke-width="3" opacity="0.4">${[380, 405, 430].map((y) => `<path d="M${214 + (y - 380) / 4},${y} q14,10 28,0 q14,10 28,0 q14,10 28,0"/>`).join('')}</g>`,
});
LIST.push({
  id: 'mermaid-purple', label: 'Purple tail', sec: 'Wild', bonus: true,
  svg: (c, hip) => clay(c, 'tail', `M180,${hip - 50} Q170,400 240,452 Q256,462 272,452 Q342,400 332,${hip - 50}Z`, { fill: u(c, 'purple') }) +
    clay(c, 'fin', `M256,446 Q200,440 170,500 Q230,494 256,470 Q282,494 342,500 Q312,440 256,446Z`, { fill: u(c, 'pink'), hl: [210, 480, 18, 6, -20] }),
});
LIST.push({
  id: 'ghosty', label: 'Ghost tail', sec: 'Wild',
  svg: (c, hip) => `<path d="M170,${hip - 60} L170,440 Q190,470 210,446 Q232,420 256,452 Q280,484 302,446 Q322,420 342,450 L342,${hip - 60}Z" fill="${u(c, 'white')}" opacity="0.92"/>`,
});
add('Wild', 'springs', 'Springs', 'none', (c, k) => `<path d="M0,-110 l-20,10 40,10 -40,10 40,10 -40,10 40,10 -40,10 40,10 -40,10 20,10" fill="none" stroke="#a8b0c0" stroke-width="7" stroke-linejoin="round"/>` + clay(c, k, rrect(-40, 0, 64, 30, 10), { fill: u(c, 'red') }));
add('Wild', 'unicycle', 'Wheels', 'stick', (c) => `<circle cx="-10" cy="16" r="26" fill="${INK}"/><circle cx="-10" cy="16" r="10" fill="${u(c, 'silver')}"/>`);

export const LEGS: LegDef[] = LIST;
