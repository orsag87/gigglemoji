import { BASES, type BaseDef } from '../art/bases';
import { COLORS, type ColorDef } from '../art/colors';
import { BROWS, EYES, MOUTHS, type FeatureDef } from '../art/face';
import { GLASSES, SVG_EFFECTS, SVG_EXTRAS, SVG_HATS, type SvgAcc } from '../art/accessories';
import type { AccSlot, Slot, Transform } from './types';

/** An accessory is either hand-drawn SVG or a Fluent Emoji 3D picture. */
export interface AccPart {
  slot: AccSlot;
  id: string;
  label: string;
  bonus?: boolean;
  box: [number, number];
  t: Transform;
  svg?: SvgAcc['svg'];
  /** file name in /fluent (Microsoft Fluent Emoji 3D, MIT) */
  img?: string;
}

const T = (x: number, y: number, rotate = 0, scale = 1): Transform => ({ x, y, rotate, scale, flip: false });

function fromSvg(slot: AccSlot, a: SvgAcc): AccPart {
  return { slot, id: a.id, label: a.label, bonus: a.bonus, box: a.box, svg: a.svg, t: T(a.at.x, a.at.y, a.at.rotate ?? 0, a.at.scale ?? 1) };
}
function img(slot: AccSlot, id: string, label: string, size: number, x: number, y: number, rotate = 0, bonus = false): AccPart {
  return { slot, id, label, img: id, box: [size, size], t: T(x, y, rotate), bonus: bonus || undefined };
}

const HAT_Y = 88;
const HATS: AccPart[] = [
  img('hat', 'crown', 'Crown', 190, 256, HAT_Y + 2),
  img('hat', 'top_hat', 'Top hat', 190, 256, HAT_Y + 10),
  img('hat', 'billed_cap', 'Cap', 250, 256, HAT_Y + 4),
  img('hat', 'graduation_cap', 'Smart cap', 240, 256, HAT_Y - 6),
  img('hat', 'womans_hat', 'Sun hat', 260, 256, HAT_Y + 4),
  img('hat', 'rescue_workers_helmet', 'Helmet', 210, 256, HAT_Y + 16),
  img('hat', 'ribbon', 'Bow', 170, 340, 110, 20),
  ...SVG_HATS.map((a) => fromSvg('hat', a)),
  img('hat', 'mushroom', 'Mushroom', 200, 256, HAT_Y + 8, 0, true),
  img('hat', 'headphone', 'Headphones', 330, 256, 200, 0, true),
];

const EFFECTS: AccPart[] = [
  img('effect', 'red_heart', 'Heart', 120, 410, 110, 15),
  img('effect', 'pink_heart', 'Pink heart', 120, 410, 110, 15),
  img('effect', 'sparkling_heart', 'Sparkle heart', 130, 410, 110, 15),
  img('effect', 'two_hearts', 'Two hearts', 150, 400, 110),
  img('effect', 'heart_with_arrow', 'Cupid', 140, 400, 110),
  img('effect', 'revolving_hearts', 'Heart swirl', 150, 400, 110),
  img('effect', 'sparkles', 'Sparkles', 140, 408, 110),
  img('effect', 'glowing_star', 'Glow star', 120, 410, 110),
  img('effect', 'star', 'Star', 110, 410, 110, 15),
  img('effect', 'rainbow', 'Rainbow', 200, 110, 110, -15),
  img('effect', 'droplet', 'Tear', 70, 150, 320, 0),
  img('effect', 'sweat_droplets', 'Sweat', 110, 400, 150),
  img('effect', 'fire', 'Fire', 140, 410, 110),
  img('effect', 'collision', 'Boom', 140, 410, 110),
  img('effect', 'dizzy', 'Dizzy', 120, 410, 110),
  img('effect', 'zzz', 'Zzz', 120, 410, 110),
  img('effect', 'musical_notes', 'Music', 130, 410, 120),
  img('effect', 'cloud', 'Cloud', 160, 400, 110),
  img('effect', 'high_voltage', 'Zap', 120, 410, 110),
  img('effect', 'bubbles', 'Bubbles', 130, 410, 120),
  img('effect', 'cherry_blossom', 'Blossom', 110, 410, 110),
  ...SVG_EFFECTS.map((a) => fromSvg('effect', a)),
  img('effect', 'comet', 'Comet', 160, 400, 110, 0, true),
  img('effect', 'sun', 'Sunshine', 150, 404, 110, 0, true),
  img('effect', 'confetti_ball', 'Confetti', 150, 410, 110, 0, true),
  img('effect', 'party_popper', 'Popper', 150, 410, 110, 0, true),
  img('effect', 'crescent_moon', 'Moon', 140, 410, 110, 0, true),
  img('effect', 'snowflake', 'Snowflake', 130, 410, 110, 0, true),
  img('effect', 'ghost', 'Ghosty', 140, 410, 110, 0, true),
  img('effect', 'four_leaf_clover', 'Lucky', 120, 410, 110, 0, true),
];

const H = (id: string, label: string) => img('hand', id, label, 170, 392, 412, 0);
const HANDS: AccPart[] = [
  H('waving_hand', 'Hi!'), H('thumbs_up', 'Thumbs up'), H('ok_hand', 'OK'), H('victory_hand', 'Peace'),
  H('love-you_gesture', 'Love you'), H('raised_hand', 'High five'), H('clapping_hands', 'Clap'), H('folded_hands', 'Please'),
  H('heart_hands', 'Heart hands'), H('call_me_hand', 'Call me'), H('crossed_fingers', 'Fingers crossed'), H('flexed_biceps', 'Strong'),
  H('raising_hands', 'Hooray'), H('palms_up_together', 'Hug'), H('index_pointing_up', 'Idea'), H('pinched_fingers', 'Chef kiss'),
  H('sign_of_the_horns', 'Rock on'),
];

const X = (id: string, label: string, bonus = false) => img('extra', id, label, 170, 120, 412, 0, bonus);
const EXTRAS: AccPart[] = [
  ...SVG_EXTRAS.map((a) => fromSvg('extra', a)),
  X('lollipop', 'Lollipop'), X('soft_ice_cream', 'Ice cream'), X('doughnut', 'Donut'), X('cupcake', 'Cupcake'),
  X('balloon', 'Balloon'), X('wrapped_gift', 'Gift'), X('birthday_cake', 'Cake'), X('butterfly', 'Butterfly'),
  X('rose', 'Rose'), X('teddy_bear', 'Teddy'), X('bubble_tea', 'Bubble tea'), X('microphone', 'Mic'),
  X('soccer_ball', 'Ball'), X('strawberry', 'Strawberry'), X('hibiscus', 'Flower'),
  X('skull', 'Skull'), X('alien', 'Alien'), X('alien_monster', 'Space bug'), X('robot', 'Robot'),
  X('hundred_points', '100'), X('rocket', 'Rocket'), X('video_game', 'Gamepad'), X('joystick', 'Joystick'),
  X('skateboard', 'Skateboard'), X('guitar', 'Guitar'), X('flying_saucer', 'UFO'), X('game_die', 'Dice'), X('dragon', 'Dragon'),
  X('crystal_ball', 'Magic ball', true), X('magic_wand', 'Wand', true), X('gem_stone', 'Gem', true),
  X('unicorn', 'Unicorn', true), X('sunflower', 'Sunflower', true), X('lady_beetle', 'Ladybug', true),
];

export const ACC: Record<AccSlot, AccPart[]> = {
  glasses: GLASSES.map((a) => fromSvg('glasses', a)),
  hat: HATS,
  effect: EFFECTS,
  hand: HANDS,
  extra: EXTRAS,
};

export type AnyPart =
  | { slot: 'base'; id: string; label: string; bonus?: boolean; def: BaseDef }
  | { slot: 'color'; id: string; label: string; bonus?: boolean; def: ColorDef }
  | { slot: 'eyes' | 'brows' | 'mouth'; id: string; label: string; bonus?: boolean; def: FeatureDef }
  | AccPart;

export const OPTIONS: Record<Slot, { id: string; label: string; bonus?: boolean }[]> = {
  base: BASES,
  color: COLORS,
  eyes: EYES,
  brows: BROWS,
  mouth: MOUTHS,
  glasses: ACC.glasses,
  hat: ACC.hat,
  effect: ACC.effect,
  hand: ACC.hand,
  extra: ACC.extra,
};

const index = new Map<string, unknown>();
for (const [slot, list] of Object.entries(OPTIONS)) for (const o of list) index.set(`${slot}:${o.id}`, o);

export const key = (slot: Slot, id: string) => `${slot}:${id}`;
export const has = (slot: Slot, id: string) => index.has(key(slot, id));
export const getBase = (id: string) => (index.get(key('base', id)) as BaseDef) ?? BASES[0];
export const getColor = (id: string) => (index.get(key('color', id)) as ColorDef) ?? COLORS[0];
export const getFeature = (slot: 'eyes' | 'brows' | 'mouth', id: string) => index.get(key(slot, id)) as FeatureDef | undefined;
export const getAcc = (slot: AccSlot, id: string) => index.get(key(slot, id)) as AccPart | undefined;

/** Every puzzle-reward part, in a fixed order. */
export const BONUS_KEYS: string[] = Object.entries(OPTIONS).flatMap(([slot, list]) => list.filter((o) => o.bonus).map((o) => `${slot}:${o.id}`));
