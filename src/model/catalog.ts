import { BASES, type BaseDef } from '../art/bases';
import { COLORS, type ColorDef } from '../art/colors';
import { BROWS, EYES, MOUTHS, type FeatureDef } from '../art/face';
import { BROW_SEC, BROWS2, EYE_SEC, EYES2, MOUTH_SEC, MOUTHS2 } from '../art/face_more';
import { GLASSES, GLASSES2, SVG_EFFECTS, SVG_EXTRAS, SVG_HATS, SVG_HATS2, type SvgAcc } from '../art/accessories';
import { HAIR } from '../art/hair';
import { LEGS, type LegDef } from '../art/legs';
import type { Ctx } from '../art/defs';
import type { AccSlot, Slot, Transform } from './types';

/** An accessory is either hand-drawn SVG or a Fluent Emoji 3D picture. */
export interface AccPart {
  slot: AccSlot;
  id: string;
  label: string;
  sec: string;
  bonus?: boolean;
  box: [number, number];
  t: Transform;
  svg?: SvgAcc['svg'];
  /** drawn behind the head (long hair) */
  back?: (ctx: Ctx) => string;
  /** file name in /fluent/w (Microsoft Fluent Emoji 3D, MIT) */
  img?: string;
}

export interface Option {
  id: string;
  label: string;
  sec: string;
  bonus?: boolean;
}

const T = (x: number, y: number, rotate = 0, scale = 1): Transform => ({ x, y, rotate, scale, flip: false });

function fromSvg(slot: AccSlot, a: SvgAcc & { back?: (ctx: Ctx) => string }, sec: string): AccPart {
  return { slot, id: a.id, label: a.label, sec, bonus: a.bonus, box: a.box, svg: a.svg, back: a.back, t: T(a.at.x, a.at.y, a.at.rotate ?? 0, a.at.scale ?? 1) };
}
function img(slot: AccSlot, sec: string, id: string, label: string, size: number, x: number, y: number, rotate = 0, bonus = false): AccPart {
  return { slot, id, label, sec, img: id, box: [size, size], t: T(x, y, rotate), bonus: bonus || undefined };
}
const svgSec = (slot: AccSlot, list: SvgAcc[], sec: (id: string) => string) => list.map((a) => fromSvg(slot, a, sec(a.id)));

// ---------------------------------------------------------------- hats & bows
const HAT_Y = 88;
const HOLIDAY = ['santa', 'elfhat', 'antlers', 'pumpkinhat', 'witch'];
const BANDS = ['bunnyband', 'catband', 'devilband', 'unicornband', 'antenna', 'sweatband', 'ninja', 'flowercrown', 'tiara', 'heartcrown', 'halo'];
const BOWS = ['bow-pink', 'bow-polka', 'bow-blue', 'bow-gold', 'flowerclip'];
const hatSec = (id: string) => (HOLIDAY.includes(id) ? 'Holiday' : BANDS.includes(id) ? 'Bands & crowns' : BOWS.includes(id) ? 'Bows' : 'Hats');
const HATS: AccPart[] = [
  img('hat', 'Bands & crowns', 'crown', 'Crown', 190, 256, HAT_Y + 2),
  img('hat', 'Hats', 'top_hat', 'Top hat', 190, 256, HAT_Y + 10),
  img('hat', 'Hats', 'billed_cap', 'Cap', 250, 256, HAT_Y + 4),
  img('hat', 'Hats', 'graduation_cap', 'Smart cap', 240, 256, HAT_Y - 6),
  img('hat', 'Hats', 'womans_hat', 'Sun hat', 260, 256, HAT_Y + 4),
  img('hat', 'Hats', 'rescue_workers_helmet', 'Helmet', 210, 256, HAT_Y + 16),
  img('hat', 'Hats', 'military_helmet', 'Army helmet', 230, 256, HAT_Y + 14),
  img('hat', 'Bows', 'ribbon', 'Bow', 170, 340, 110, 20),
  img('hat', 'Bows', 'tulip', 'Tulip', 130, 360, 120, 20),
  ...svgSec('hat', SVG_HATS, hatSec),
  ...svgSec('hat', SVG_HATS2, hatSec),
  img('hat', 'Hats', 'mushroom', 'Mushroom', 200, 256, HAT_Y + 8, 0, true),
  img('hat', 'Hats', 'headphone', 'Headphones', 330, 256, 200, 0, true),
];

// ---------------------------------------------------------------- hearts & effects
const E = (sec: string, id: string, label: string, size = 130, bonus = false, x = 410, y = 110, rot = 0) => img('effect', sec, id, label, size, x, y, rot, bonus);
const EFFECTS: AccPart[] = [
  E('Hearts', 'red_heart', 'Heart', 120, false, 410, 110, 15), E('Hearts', 'pink_heart', 'Pink heart', 120, false, 410, 110, 15),
  E('Hearts', 'orange_heart', 'Orange heart', 120, false, 410, 110, 15), E('Hearts', 'yellow_heart', 'Yellow heart', 120, false, 410, 110, 15),
  E('Hearts', 'green_heart', 'Green heart', 120, false, 410, 110, 15), E('Hearts', 'light_blue_heart', 'Sky heart', 120, false, 410, 110, 15),
  E('Hearts', 'blue_heart', 'Blue heart', 120, false, 410, 110, 15), E('Hearts', 'purple_heart', 'Purple heart', 120, false, 410, 110, 15),
  E('Hearts', 'black_heart', 'Black heart', 120, false, 410, 110, 15), E('Hearts', 'white_heart', 'White heart', 120, false, 410, 110, 15),
  E('Hearts', 'brown_heart', 'Brown heart', 120, false, 410, 110, 15), E('Hearts', 'sparkling_heart', 'Sparkle heart'),
  E('Hearts', 'two_hearts', 'Two hearts', 150, false, 400), E('Hearts', 'heart_with_arrow', 'Cupid', 140, false, 400),
  E('Hearts', 'revolving_hearts', 'Heart swirl', 150, false, 400), E('Hearts', 'broken_heart', 'Broken heart'),
  E('Hearts', 'heart_on_fire', 'Heart on fire'), E('Hearts', 'mending_heart', 'Healing heart'), E('Hearts', 'heart_with_ribbon', 'Heart gift'),
  E('Hearts', 'growing_heart', 'Growing heart'), E('Hearts', 'beating_heart', 'Beating heart'), E('Hearts', 'heart_exclamation', 'Heart!'),
  E('Sparkle', 'sparkles', 'Sparkles', 140, false, 408), E('Sparkle', 'glowing_star', 'Glow star', 120), E('Sparkle', 'star', 'Star', 110, false, 410, 110, 15),
  E('Sparkle', 'sparkle', 'Twinkle', 110), E('Sparkle', 'dizzy', 'Dizzy', 120), E('Sparkle', 'high_voltage', 'Zap', 120), E('Sparkle', 'fire', 'Fire', 140),
  E('Sparkle', 'collision', 'Boom', 140), E('Sparkle', 'musical_notes', 'Music', 130, false, 410, 120), E('Sparkle', 'bubbles', 'Bubbles', 130, false, 410, 120),
  E('Sparkle', 'firecracker', 'Firecracker', 130),
  img('effect', 'Feelings', 'droplet', 'Tear', 70, 150, 320, 0), E('Feelings', 'sweat_droplets', 'Sweat', 110, false, 400, 150),
  ...svgSec('effect', SVG_EFFECTS, () => 'Feelings'),
  E('Feelings', 'zzz', 'Zzz', 120), E('Feelings', 'anger_symbol', 'Grr', 110, false, 400, 130), E('Feelings', 'speech_balloon', 'Chat', 150, false, 400, 100),
  E('Feelings', 'thought_balloon', 'Thinking', 150, false, 400, 100), E('Feelings', 'exclamation_question_mark', 'What?!', 120), E('Feelings', 'red_question_mark', 'Huh?', 120),
  E('Feelings', 'dashing_away', 'Zoom', 130, false, 120, 380), E('Feelings', 'bomb', 'Bomb', 130),
  E('Weather', 'rainbow', 'Rainbow', 200, false, 110, 110, -15), E('Weather', 'cloud', 'Cloud', 160, false, 400), E('Weather', 'cloud_with_lightning_and_rain', 'Storm', 160, false, 400),
  E('Weather', 'cloud_with_snow', 'Snow cloud', 160, false, 400), E('Weather', 'umbrella_with_rain_drops', 'Rainy', 150, false, 400), E('Weather', 'tornado', 'Tornado', 150, false, 400),
  E('Weather', 'water_wave', 'Wave', 160, false, 400, 120), E('Weather', 'cherry_blossom', 'Blossom', 110),
  E('Spooky', 'bat', 'Bat', 140), E('Spooky', 'spider', 'Spider', 120), E('Spooky', 'spider_web', 'Web', 160, false, 400, 120), E('Spooky', 'ghost', 'Ghosty', 140, true),
  E('Holiday', 'christmas_tree', 'Xmas tree', 150, false, 410, 120), E('Holiday', 'snowflake', 'Snowflake', 130, true),
  E('Sparkle', 'comet', 'Comet', 160, true, 400), E('Sparkle', 'sun', 'Sunshine', 150, true, 404), E('Sparkle', 'confetti_ball', 'Confetti', 150, true),
  E('Sparkle', 'party_popper', 'Popper', 150, true), E('Sparkle', 'crescent_moon', 'Moon', 140, true), E('Weather', 'four_leaf_clover', 'Lucky', 120, true),
];

// ---------------------------------------------------------------- hands
const H = (sec: string, id: string, label: string, bonus = false) => img('hand', sec, id, label, 170, 392, 412, 0, bonus);
const HANDS: AccPart[] = [
  H('Gestures', 'waving_hand', 'Hi!'), H('Gestures', 'thumbs_up', 'Thumbs up'), H('Gestures', 'thumbs_down', 'Thumbs down'), H('Gestures', 'ok_hand', 'OK'),
  H('Gestures', 'victory_hand', 'Peace'), H('Gestures', 'love-you_gesture', 'Love you'), H('Gestures', 'hand_with_index_finger_and_thumb_crossed', 'Finger heart'),
  H('Gestures', 'heart_hands', 'Heart hands'), H('Gestures', 'call_me_hand', 'Call me'), H('Gestures', 'crossed_fingers', 'Fingers crossed'),
  H('Gestures', 'sign_of_the_horns', 'Rock on'), H('Gestures', 'vulcan_salute', 'Live long'), H('Gestures', 'pinched_fingers', 'Chef kiss'), H('Gestures', 'pinching_hand', 'Tiny bit'),
  H('Gestures', 'raised_hand', 'High five'), H('Gestures', 'hand_with_fingers_splayed', 'Jazz hand'), H('Gestures', 'raised_back_of_hand', 'Talk to the hand'),
  H('Gestures', 'clapping_hands', 'Clap'), H('Gestures', 'raising_hands', 'Hooray'), H('Gestures', 'open_hands', 'Ta-da'), H('Gestures', 'palms_up_together', 'Hug'),
  H('Gestures', 'folded_hands', 'Please'), H('Gestures', 'handshake', 'Deal'),
  H('Point & punch', 'index_pointing_up', 'Idea'), H('Point & punch', 'backhand_index_pointing_up', 'Up'), H('Point & punch', 'backhand_index_pointing_down', 'Down'),
  H('Point & punch', 'backhand_index_pointing_left', 'Left'), H('Point & punch', 'backhand_index_pointing_right', 'Right'),
  H('Point & punch', 'oncoming_fist', 'Fist bump'), H('Point & punch', 'raised_fist', 'Power'), H('Point & punch', 'left-facing_fist', 'Bump left'),
  H('Point & punch', 'right-facing_fist', 'Bump right'), H('Point & punch', 'flexed_biceps', 'Strong'), H('Point & punch', 'leftwards_pushing_hand', 'Stop'),
  H('Point & punch', 'palm_down_hand', 'Palm down'), H('Point & punch', 'palm_up_hand', 'Palm up'),
  H('Doing stuff', 'selfie', 'Selfie'), H('Doing stuff', 'writing_hand', 'Writing'), H('Doing stuff', 'nail_polish', 'Nails', true),
];

// ---------------------------------------------------------------- extras
const X = (sec: string, id: string, label: string, bonus = false) => img('extra', sec, id, label, 170, 120, 412, 0, bonus);
const EXTRAS: AccPart[] = [
  ...svgSec('extra', SVG_EXTRAS, () => 'On your face'),
  X('Food', 'lollipop', 'Lollipop'), X('Food', 'soft_ice_cream', 'Ice cream'), X('Food', 'doughnut', 'Donut'), X('Food', 'cupcake', 'Cupcake'),
  X('Food', 'birthday_cake', 'Cake'), X('Food', 'bubble_tea', 'Bubble tea'), X('Food', 'strawberry', 'Strawberry'), X('Food', 'pizza', 'Pizza'),
  X('Food', 'hamburger', 'Burger'), X('Food', 'french_fries', 'Fries'), X('Food', 'popcorn', 'Popcorn'), X('Food', 'taco', 'Taco'), X('Food', 'sushi', 'Sushi'),
  X('Food', 'avocado', 'Avocado'), X('Food', 'cherries', 'Cherries'), X('Food', 'banana', 'Banana'), X('Food', 'pineapple', 'Pineapple'),
  X('Food', 'watermelon', 'Watermelon'), X('Food', 'candy', 'Candy'), X('Food', 'chocolate_bar', 'Chocolate'), X('Food', 'shaved_ice', 'Slushy'), X('Food', 'custard', 'Pudding'),
  X('Animals', 'cat', 'Cat'), X('Animals', 'dog', 'Dog'), X('Animals', 'black_cat', 'Black cat'), X('Animals', 'butterfly', 'Butterfly'), X('Animals', 'teddy_bear', 'Teddy'),
  X('Animals', 'turtle', 'Turtle'), X('Animals', 'octopus', 'Octopus'), X('Animals', 'shark', 'Shark'), X('Animals', 'dolphin', 'Dolphin'), X('Animals', 'whale', 'Whale'),
  X('Animals', 'tropical_fish', 'Fish'), X('Animals', 'blowfish', 'Puffer'), X('Animals', 'crab', 'Crab'), X('Animals', 'flamingo', 'Flamingo'), X('Animals', 'snail', 'Snail'),
  X('Animals', 'honeybee', 'Bee'), X('Animals', 'sloth', 'Sloth'), X('Animals', 'otter', 'Otter'), X('Animals', 'hedgehog', 'Hedgehog'), X('Animals', 't-rex', 'T-rex'),
  X('Animals', 'sauropod', 'Long neck'), X('Animals', 'dragon', 'Dragon'),
  X('Games & music', 'video_game', 'Gamepad'), X('Games & music', 'joystick', 'Joystick'), X('Games & music', 'game_die', 'Dice'), X('Games & music', 'puzzle_piece', 'Puzzle'),
  X('Games & music', 'yo-yo', 'Yo-yo'), X('Games & music', 'kite', 'Kite'), X('Games & music', 'soccer_ball', 'Ball'), X('Games & music', 'bowling', 'Bowling'),
  X('Games & music', 'boxing_glove', 'Boxing'), X('Games & music', 'skateboard', 'Skateboard'), X('Games & music', 'roller_skate', 'Skate'), X('Games & music', 'ice_skate', 'Ice skate'),
  X('Games & music', 'microphone', 'Mic'), X('Games & music', 'guitar', 'Guitar'), X('Games & music', 'drum', 'Drum'), X('Games & music', 'saxophone', 'Sax'),
  X('Games & music', 'trumpet', 'Trumpet'), X('Games & music', 'artist_palette', 'Paints'),
  X('Cool stuff', 'skull', 'Skull'), X('Cool stuff', 'alien', 'Alien'), X('Cool stuff', 'alien_monster', 'Space bug'), X('Cool stuff', 'robot', 'Robot'),
  X('Cool stuff', 'hundred_points', '100'), X('Cool stuff', 'rocket', 'Rocket'), X('Cool stuff', 'flying_saucer', 'UFO'), X('Cool stuff', 'balloon', 'Balloon'),
  X('Cool stuff', 'wrapped_gift', 'Gift'), X('Cool stuff', 'rose', 'Rose'), X('Cool stuff', 'hibiscus', 'Flower'), X('Cool stuff', 'cactus', 'Cactus'),
  X('Cool stuff', 'potted_plant', 'Plant'), X('Cool stuff', 'mobile_phone', 'Phone'), X('Cool stuff', 'laptop', 'Laptop'), X('Cool stuff', 'camera_with_flash', 'Camera'),
  X('Cool stuff', 'lipstick', 'Lipstick'), X('Cool stuff', 'trophy', 'Trophy'), X('Cool stuff', '1st_place_medal', 'Gold medal'), X('Cool stuff', 'sports_medal', 'Medal'),
  X('Cool stuff', 'money_bag', 'Money bag'),
  X('Cool stuff', 'crystal_ball', 'Magic ball', true), X('Cool stuff', 'magic_wand', 'Wand', true), X('Cool stuff', 'gem_stone', 'Gem', true), X('Cool stuff', 'ring', 'Ring', true),
  X('Animals', 'unicorn', 'Unicorn', true), X('Cool stuff', 'sunflower', 'Sunflower', true), X('Animals', 'lady_beetle', 'Ladybug', true),
];

const GLASS_SEC = (id: string) => (['shades', 'heartshades', 'pixel', 'clout', 'catshades', 'aviator'].includes(id) ? 'Shades' : ['vr', 'ski', 'snorkel', 'goggles', 'sleepmask', 'hero', 'visor', '3d'].includes(id) ? 'Masks & goggles' : 'Glasses');

export const ACC: Record<AccSlot, AccPart[]> = {
  hair: HAIR.map((h) => fromSvg('hair', h, h.sec)),
  glasses: [...svgSec('glasses', GLASSES, GLASS_SEC), ...svgSec('glasses', GLASSES2, GLASS_SEC)],
  hat: HATS,
  effect: EFFECTS,
  hand: HANDS,
  extra: EXTRAS,
};

const withSec = <T extends { id: string }>(list: T[], sec: (x: T) => string): (T & { sec: string })[] => list.map((x) => Object.assign(x, { sec: sec(x) }));
const EYES_ALL: FeatureDef[] = [...withSec(EYES, (e) => EYE_SEC[e.id] ?? 'Basic'), ...EYES2.map(([sec, f]) => Object.assign(f, { sec }))];
const BROWS_ALL: FeatureDef[] = [...withSec(BROWS, (b) => BROW_SEC(b.id)), ...BROWS2.map(([sec, f]) => Object.assign(f, { sec }))];
const MOUTHS_ALL: FeatureDef[] = [...withSec(MOUTHS, (m) => MOUTH_SEC[m.id] ?? 'Happy'), ...MOUTHS2.map(([sec, f]) => Object.assign(f, { sec }))];
/** Keep each section together, in the order the sections first appear. */
function grouped<T extends { sec?: string }>(list: T[]): T[] {
  const order: string[] = [];
  for (const x of list) if (!order.includes(x.sec!)) order.push(x.sec!);
  return [...list].sort((a, b) => order.indexOf(a.sec!) - order.indexOf(b.sec!));
}

export type AnyPart =
  | { slot: 'base'; id: string; label: string; bonus?: boolean; def: BaseDef }
  | { slot: 'color'; id: string; label: string; bonus?: boolean; def: ColorDef }
  | { slot: 'eyes' | 'brows' | 'mouth'; id: string; label: string; bonus?: boolean; def: FeatureDef }
  | AccPart;

export const OPTIONS: Record<Slot, Option[]> = {
  base: grouped(BASES),
  color: COLORS as Option[],
  eyes: grouped(EYES_ALL) as Option[],
  brows: grouped(BROWS_ALL) as Option[],
  mouth: grouped(MOUTHS_ALL) as Option[],
  legs: LEGS,
  hair: grouped(ACC.hair),
  glasses: grouped(ACC.glasses),
  hat: grouped(ACC.hat),
  effect: grouped(ACC.effect),
  hand: ACC.hand,
  extra: grouped(ACC.extra),
};

const index = new Map<string, unknown>();
for (const [slot, list] of Object.entries(OPTIONS)) for (const o of list) {
  if (index.has(`${slot}:${o.id}`)) throw new Error(`duplicate part ${slot}:${o.id}`);
  index.set(`${slot}:${o.id}`, o);
}

export const key = (slot: Slot, id: string) => `${slot}:${id}`;
export const has = (slot: Slot, id: string) => index.has(key(slot, id));
export const getBase = (id: string) => (index.get(key('base', id)) as BaseDef) ?? BASES[0];
export const getColor = (id: string) => (index.get(key('color', id)) as ColorDef) ?? COLORS[0];
export const getFeature = (slot: 'eyes' | 'brows' | 'mouth', id: string) => index.get(key(slot, id)) as FeatureDef | undefined;
export const getLegs = (id: string) => index.get(key('legs', id)) as LegDef | undefined;
export const getAcc = (slot: AccSlot, id: string) => index.get(key(slot, id)) as AccPart | undefined;

/** Every part counted once (the "none" choices are not parts). */
export const PART_COUNT = Object.values(OPTIONS).reduce((n, list) => n + list.filter((o) => o.id !== 'none').length, 0);

/** Every puzzle-reward part, in a fixed order. */
export const BONUS_KEYS: string[] = Object.entries(OPTIONS).flatMap(([slot, list]) => list.filter((o) => o.bonus).map((o) => `${slot}:${o.id}`));
