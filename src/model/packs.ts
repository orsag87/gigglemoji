import { applyOption, defaultModel, setTransform } from './model';
import type { AccSlot, EmojiModel, Transform } from './types';

type AccSpec = [AccSlot, string, Partial<Transform>?];
function M(base: string, color: string, eyes: string, brows: string, mouth: string, acc: AccSpec[] = []): EmojiModel {
  let m: EmojiModel = { ...defaultModel(), base, color, eyes, brows, mouth };
  for (const [slot, id, t] of acc) {
    m = applyOption(m, slot, id);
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
];

