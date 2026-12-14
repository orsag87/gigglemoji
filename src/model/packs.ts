import { applyOption, defaultModel, setTransform } from './model';
import type { AccSlot, EmojiModel, Transform } from './types';

type AccSpec = [AccSlot, string, Partial<Transform>?];
function M(base: string, color: string, eyes: string, brows: string, mouth: string, acc: AccSpec[] = [], legs?: string): EmojiModel {
  let m: EmojiModel = { ...defaultModel(), base, color, eyes, brows, mouth };
  if (legs) {
    m = applyOption(m, 'legs', legs);
    if (m.legs !== legs) throw new Error(`unknown legs ${legs}`);
  }
  for (const [slot, id, t] of acc) {
    m = applyOption(m, slot, id);
    if (m.acc[slot]?.id !== id) throw new Error(`unknown ${slot} ${id}`);
    if (t) m = setTransform(m, slot, t);
  }
  return m;
}

export interface Pack {
  id: string;
  name: string;
  bg: string;
  items: { name: string; model: EmojiModel }[];
}

export const PACKS: Pack[] = [
  {
    id: 'love', name: 'Love', bg: 'linear-gradient(135deg,#ffd6ea,#ff8ac2)',
    items: [
      { name: 'Smitten', model: M('round', 'yellow', 'hearts', 'arch', 'grin', [['effect', 'two_hearts']]) },
      { name: 'Kissy', model: M('heart', 'hotpink', 'happy', 'none', 'kiss', [['extra', 'blush']]) },
      { name: 'Love bunny', model: M('bunny', 'pink', 'sparkly', 'none', 'uwu', [['effect', 'sparkling_heart'], ['extra', 'blush']]) },
      { name: 'Hug me', model: M('bear', 'peach', 'smiley', 'arch', 'smile', [['hand', 'heart_hands']]) },
      { name: 'Rose', model: M('round', 'red', 'lashes', 'thin', 'smile', [['extra', 'rose']]) },
      { name: 'Cupid', model: M('angel', 'cream', 'hearts', 'none', 'bigsmile', [['effect', 'heart_with_arrow']]) },
    ],
  },
  {
    id: 'animals', name: 'Animals', bg: 'linear-gradient(135deg,#e2ffd0,#8ef0c8)',
    items: [
      { name: 'Kitty', model: M('cat', 'orange', 'catseye', 'none', 'cat', [['extra', 'blush']]) },
      { name: 'Bunny', model: M('bunny', 'cream', 'dots', 'none', 'buck', [['extra', 'blush']]) },
      { name: 'Bear', model: M('bear', 'brown', 'dots', 'arch', 'smile', [['extra', 'teddy_bear']]) },
      { name: 'Froggy', model: M('frog', 'green', 'happy', 'none', 'bigsmile', [['effect', 'bubbles']]) },
      { name: 'Panda', model: M('panda', 'cream', 'dots', 'none', 'uwu', [['extra', 'bubble_tea']]) },
      { name: 'Fox', model: M('fox', 'orange', 'smiley', 'none', 'smirk') },
      { name: 'Mouse', model: M('mouse', 'gray', 'tiny', 'none', 'cat', [['extra', 'strawberry']]) },
      { name: 'Puppy', model: M('puppy', 'peach', 'sparkly', 'none', 'tongue') },
    ],
  },
  {
    id: 'party', name: 'Party', bg: 'linear-gradient(135deg,#fff3a8,#ffb04a)',
    items: [
      { name: 'Party time', model: M('round', 'yellow', 'happy', 'raised', 'laugh', [['hat', 'party'], ['extra', 'balloon']]) },
      { name: 'Birthday', model: M('round', 'pink', 'stars', 'none', 'grin', [['hat', 'crown'], ['extra', 'birthday_cake']]) },
      { name: 'Pop star', model: M('chick', 'lime', 'sparkly', 'none', 'bigsmile', [['glasses', 'star'], ['extra', 'microphone']]) },
      { name: 'Hooray', model: M('round', 'sky', 'laugh', 'none', 'laugh', [['hand', 'raising_hands'], ['effect', 'sparkles']]) },
      { name: 'Gift', model: M('squircle', 'purple', 'smiley', 'arch', 'smile', [['extra', 'wrapped_gift'], ['glasses', 'shutter']]) },
      { name: 'Dance', model: M('round', 'hotpink', 'wink', 'none', 'tongue', [['effect', 'musical_notes'], ['glasses', 'heart']]) },
    ],
  },
  {
    id: 'silly', name: 'Silly', bg: 'linear-gradient(135deg,#dcf6ff,#7fd6ff)',
    items: [
      { name: 'Goofy', model: M('round', 'yellow', 'googly', 'wavy', 'tongue') },
      { name: 'Dizzy', model: M('round', 'lime', 'dizzy', 'worried', 'wavy', [['effect', 'dizzy']]) },
      { name: 'Smarty', model: M('round', 'sky', 'dots', 'onebrow', 'smirk', [['glasses', 'nerd'], ['hand', 'index_pointing_up']]) },
      { name: 'Mustache', model: M('round', 'peach', 'surprised', 'thick', 'o', [['extra', 'mustache'], ['hat', 'top_hat']]) },
      { name: 'Yummy', model: M('round', 'orange', 'happy', 'none', 'yum', [['extra', 'doughnut']]) },
      { name: 'Alien', model: M('alien', 'green', 'surprised', 'none', 'o', [['glasses', 'visor']]) },
      { name: 'Eye roll', model: M('round', 'lavender', 'rolling', 'flat', 'flat') },
    ],
  },
  {
    id: 'spooky', name: 'Spooky', bg: 'linear-gradient(135deg,#e2d0ff,#8a6bf0)',
    items: [
      { name: 'Boo', model: M('ghost', 'cream', 'surprised', 'none', 'scream') },
      { name: 'Vampire', model: M('round', 'gray', 'angry', 'angry', 'vampire') },
      { name: 'Little devil', model: M('devil', 'red', 'smiley', 'angry', 'smirk', [['effect', 'fire']]) },
      { name: 'Witchy', model: M('round', 'green', 'catseye', 'none', 'cat', [['hat', 'witch']]) },
      { name: 'Zombie', model: M('round', 'mint', 'xx', 'none', 'teeth', [['extra', 'bandaid']]) },
      { name: 'Night owl', model: M('round', 'charcoal', 'sparkly', 'none', 'uwu', [['effect', 'zzz']]) },
    ],
  },
  {
    id: 'cool', name: 'Cool', bg: 'linear-gradient(135deg,#f0ffb0,#5fd66a)',
    items: [
      { name: 'Too cool', model: M('round', 'yellow', 'dots', 'none', 'smirk', [['glasses', 'shades'], ['hand', 'thumbs_up']]) },
      { name: 'Rock on', model: M('cat', 'purple', 'angry', 'angry', 'tongue', [['hand', 'sign_of_the_horns'], ['effect', 'high_voltage']]) },
      { name: 'Pilot', model: M('round', 'sky', 'dots', 'arch', 'smile', [['glasses', 'aviator'], ['hat', 'billed_cap']]) },
      { name: 'Champion', model: M('squircle', 'orange', 'happy', 'raised', 'bigsmile', [['extra', 'soccer_ball'], ['hand', 'flexed_biceps']]) },
      { name: 'Unicorn', model: M('unicorn', 'cream', 'lashes', 'none', 'smile', [['effect', 'rainbow']]) },
      { name: 'Star', model: M('star', 'yellow', 'sparkly', 'none', 'bigsmile', [['effect', 'sparkles']]) },
    ],
  },
  {
    id: 'legs', name: 'Animals on legs', bg: 'linear-gradient(135deg,#fff0c2,#ffb3d9)',
    items: [
      { name: 'Walkies', model: M('puppy', 'peach', 'sparkly', 'none', 'tongue', [], 'paws') },
      { name: 'Hop hop', model: M('frog', 'green', 'happy', 'none', 'bigsmile', [], 'duck') },
      { name: 'Stompy', model: M('dino', 'lime', 'dots', 'none', 'grin', [], 'dino') },
      { name: 'Cosy kitty', model: M('cat', 'orange', 'catseye', 'none', 'cat', [['extra', 'blush']], 'socks') },
      { name: 'Roller bunny', model: M('bunny', 'pink', 'sparkly', 'none', 'uwu', [], 'skates-pink') },
      { name: 'Cowpoke', model: M('p-cow', 'white', 'dots', 'none', 'smile', [], 'cowboy') },
      { name: 'Tiger kicks', model: M('p-tiger', 'orange', 'angry', 'angry', 'snarl', [], 'sneaker-black') },
      { name: 'Waddle', model: M('penguin', 'charcoal', 'dots', 'none', 'smile', [], 'flippers') },
    ],
  },
  {
    id: 'halloween', name: 'Halloween', bg: 'linear-gradient(135deg,#ffd29a,#8a4bd6)',
    items: [
      { name: 'Pumpkin', model: M('pumpkin', 'orange', 'angry', 'none', 'jacko') },
      { name: 'Mummy', model: M('mummy', 'cream', 'dots', 'none', 'frown') },
      { name: 'Count Bite', model: M('vampire', 'gray', 'angry', 'evil', 'vampdrip') },
      { name: 'Slimy', model: M('slime', 'toxic', 'googly', 'none', 'puke-green') },
      { name: 'Zombie walk', model: M('zombie', 'zombie', 'xx', 'none', 'stitched', [], 'barefoot') },
      { name: 'Spooky ghost', model: M('ghost', 'white', 'surprised', 'none', 'scream', [['effect', 'bat']], 'ghosty') },
      { name: 'Howl', model: M('werewolf', 'brown', 'angry', 'furrow', 'monster', [['effect', 'spider_web']]) },
    ],
  },
  {
    id: 'christmas', name: 'Christmas', bg: 'linear-gradient(135deg,#d6ffe0,#ff8a8a)',
    items: [
      { name: 'Ho ho ho', model: M('round', 'peach', 'happy', 'none', 'beard-smile', [['hat', 'santa']]) },
      { name: 'Reindeer', model: M('reindeer', 'brown', 'dots', 'none', 'smile', [], 'snowboot') },
      { name: 'Snowy', model: M('snowman', 'white', 'dots', 'none', 'smile') },
      { name: 'Gingerbread', model: M('gingerbread', 'tangerine', 'dots', 'none', 'grin') },
      { name: 'Little elf', model: M('elf', 'mint', 'sparkly', 'none', 'bigsmile', [['hat', 'elfhat']], 'slippers') },
      { name: 'Surprise', model: M('present', 'blue', 'happy', 'none', 'opensmile') },
      { name: 'Ice skater', model: M('penguin', 'charcoal', 'dots', 'none', 'smile', [['hat', 'santa']], 'iceskates') },
    ],
  },
  {
    id: 'sports', name: 'Sports', bg: 'linear-gradient(135deg,#c9f2ff,#7be08a)',
    items: [
      { name: 'Goal!', model: M('i-soccer_ball', 'yellow', 'dots', 'arch', 'grin', [], 'sporty') },
      { name: 'Hoops', model: M('i-basketball', 'yellow', 'happy', 'none', 'bigsmile', [], 'hightop-red') },
      { name: 'Home run', model: M('i-baseball', 'yellow', 'wink', 'none', 'smile', [['hat', 'billed_cap']], 'sneaker-blue') },
      { name: 'Spike', model: M('i-volleyball', 'yellow', 'surprised', 'raised', 'o') },
      { name: 'Champion', model: M('round', 'yellow', 'happy', 'raised', 'bigsmile', [['extra', '1st_place_medal'], ['hand', 'flexed_biceps']], 'sporty') },
      { name: 'Skater', model: M('round', 'sky', 'wink', 'none', 'tongue', [['extra', 'skateboard']], 'chunky-kicks') },
      { name: 'Eight ball', model: M('i-pool_8_ball', 'yellow', 'dots', 'none', 'smirk', [['glasses', 'shades']]) },
    ],
  },
  {
    id: 'food', name: 'Food', bg: 'linear-gradient(135deg,#fff6b8,#ffa3a3)',
    items: [
      { name: 'Orangey', model: M('i-tangerine', 'orange', 'happy', 'none', 'smile') },
      { name: 'Sour lemon', model: M('i-lemon', 'yellow', 'squint', 'none', 'pout') },
      { name: 'Apple', model: M('i-red_apple', 'red', 'sparkly', 'none', 'bigsmile') },
      { name: 'Donut worry', model: M('i-doughnut', 'yellow', 'hearts', 'none', 'yum') },
      { name: 'Cookie', model: M('i-cookie', 'yellow', 'happy', 'none', 'cheese') },
      { name: 'Peachy', model: M('i-peach', 'peach', 'lashes', 'none', 'kiss') },
      { name: 'Pizza fan', model: M('round', 'yellow', 'hearts', 'none', 'drool', [['extra', 'pizza']]) },
      { name: 'Brain freeze', model: M('round', 'bubblegum', 'happy', 'none', 'lick', [['extra', 'soft_ice_cream']]) },
    ],
  },
];

