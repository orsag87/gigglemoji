export interface ColorDef {
  id: string;
  label: string;
  /** section name shown in the editor */
  sec?: string;
  /** light, mid, dark for the clay radial gradient */
  stops: [string, string, string];
  /** optional multi-stop linear gradient (rainbow etc.) */
  multi?: [number, string][];
  /** inner-ear colour */
  ear: string;
  /** scatter little sparkles inside the face */
  sparkle?: boolean;
  bonus?: boolean;
}

const EAR = '#ff9ec4';

export const COLORS: ColorDef[] = [
  { id: 'yellow', label: 'Sunny', stops: ['#fff27a', '#ffd02b', '#f29a0e'], ear: EAR },
  { id: 'orange', label: 'Orange', stops: ['#ffd9a0', '#ff9a3c', '#e8620c'], ear: EAR },
  { id: 'peach', label: 'Peach', stops: ['#ffeadb', '#ffc29e', '#e58a64'], ear: EAR },
  { id: 'pink', label: 'Pink', stops: ['#ffe0f0', '#ff9cc9', '#ee5b9b'], ear: '#ffe3f1' },
  { id: 'hotpink', label: 'Hot pink', stops: ['#ffa8d6', '#ff4fa3', '#c8136f'], ear: '#ffd0e8' },
  { id: 'red', label: 'Red', stops: ['#ffa3a3', '#ff5a5f', '#c41f39'], ear: '#ffd0d6' },
  { id: 'lavender', label: 'Lilac', stops: ['#f4e8ff', '#d3b0ff', '#9a6aee'], ear: EAR },
  { id: 'purple', label: 'Purple', stops: ['#dcb0ff', '#a45cff', '#6420cc'], ear: '#ffc4e6' },
  { id: 'sky', label: 'Sky', stops: ['#dcf6ff', '#7fd6ff', '#2a9cec'], ear: EAR },
  { id: 'blue', label: 'Blue', stops: ['#b3ceff', '#5a8dff', '#2848cc'], ear: EAR },
  { id: 'mint', label: 'Mint', stops: ['#e0fff3', '#8ef0c8', '#25b88a'], ear: EAR },
  { id: 'lime', label: 'Lime', stops: ['#f0ffb0', '#b6f03c', '#64b20c'], ear: EAR },
  { id: 'green', label: 'Green', stops: ['#c4f7b6', '#5fd66a', '#1e9142'], ear: EAR },
  { id: 'brown', label: 'Cocoa', stops: ['#efc49c', '#b87a4b', '#6e3e20'], ear: '#f7b9a4' },
  { id: 'cream', label: 'Snow', stops: ['#ffffff', '#f4eff8', '#c9bdd8'], ear: EAR },
  { id: 'gray', label: 'Cloud', stops: ['#f4f5f8', '#bcc2ce', '#787f91'], ear: EAR },
  { id: 'charcoal', label: 'Night', stops: ['#8a8496', '#4a4458', '#221d2c'], ear: '#ff9ec4' },
  // v2
  { id: 'skin1', label: 'Skin 1', stops: ['#fff1e6', '#ffd7bc', '#e8a888'], ear: '#ffb3b3' },
  { id: 'skin2', label: 'Skin 2', stops: ['#ffe0c4', '#f1b98c', '#c98450'], ear: '#ffb3a0' },
  { id: 'skin3', label: 'Skin 3', stops: ['#f0c49a', '#d4955f', '#9a5a2e'], ear: '#f7a98c' },
  { id: 'skin4', label: 'Skin 4', stops: ['#d9a070', '#a8683c', '#6a3a18'], ear: '#e88a7a' },
  { id: 'skin5', label: 'Skin 5', stops: ['#a8714a', '#6e4126', '#3a1f10'], ear: '#c86a6a' },
  { id: 'butter', label: 'Butter', stops: ['#fffbe0', '#fff1a0', '#f2cf4a'], ear: EAR },
  { id: 'coral', label: 'Coral', stops: ['#ffd6cc', '#ff8a70', '#e0483a'], ear: '#ffe0d6' },
  { id: 'bubblegum', label: 'Bubblegum', stops: ['#fff0f8', '#ffc2e0', '#ff7ab9'], ear: '#ffffff' },
  { id: 'magenta', label: 'Magenta', stops: ['#ffb3f0', '#e040c8', '#9a0a88'], ear: '#ffd6f4' },
  { id: 'berry', label: 'Berry', stops: ['#e8a0c0', '#a8285e', '#5c0a30'], ear: '#ffb3d0' },
  { id: 'babyblue', label: 'Baby blue', stops: ['#f0fbff', '#c4ecff', '#7cc8f0'], ear: EAR },
  { id: 'teal', label: 'Teal', stops: ['#b8fff0', '#2ad2b8', '#0a8a78'], ear: '#c8fff4' },
  { id: 'navy', label: 'Navy', stops: ['#8aa0e8', '#2a3a9a', '#0e1450'], ear: '#ff9ec4' },
  { id: 'olive', label: 'Olive', stops: ['#e8f0a8', '#a8b048', '#5c6a18'], ear: EAR },
  { id: 'zombie', label: 'Zombie', stops: ['#d8f0c8', '#94b886', '#56784a'], ear: '#c8a0a0' },
  { id: 'toxic', label: 'Toxic', stops: ['#f4ffa0', '#9cff2e', '#2ab80a'], ear: '#f8ffd0' },
  { id: 'tangerine', label: 'Tangerine', stops: ['#ffe0a0', '#ffb020', '#e86a00'], ear: EAR },
  { id: 'white', label: 'White', stops: ['#ffffff', '#ffffff', '#dcd6e4'], ear: '#ffc4dc' },
  { id: 'black', label: 'Black', stops: ['#5a5466', '#26222e', '#0a080e'], ear: '#ff9ec4' },
  {
    id: 'sunset', label: 'Sunset', stops: ['#ffe08a', '#ff7a5a', '#a83aa8'], ear: '#ffe0d0',
    multi: [[0, '#ffe08a'], [0.45, '#ff8a5a'], [1, '#b03ab0']],
  },
  // bonus (puzzle rewards)
  { id: 'gold', label: 'Gold', stops: ['#fff6b8', '#ffd23a', '#c28400'], ear: '#fff1a6', sparkle: true, bonus: true },
  {
    id: 'rainbow', label: 'Rainbow', stops: ['#ff8ac2', '#ffd23a', '#5fd66a'], ear: '#ffffff', bonus: true,
    multi: [[0, '#ff6fae'], [0.2, '#ffb04a'], [0.4, '#ffe74a'], [0.6, '#7ee05a'], [0.8, '#4fc3ff'], [1, '#a45cff']],
  },
  { id: 'galaxy', label: 'Galaxy', stops: ['#8a6bf0', '#3a2496', '#140a3a'], ear: '#ff9ee8', sparkle: true, bonus: true },
  {
    id: 'holo', label: 'Shimmer', stops: ['#ffe6f6', '#d8e8ff', '#b8f0e0'], ear: '#ffc4e6', sparkle: true, bonus: true,
    multi: [[0, '#ffd6f0'], [0.35, '#e0d6ff'], [0.65, '#cdeeff'], [1, '#c8fbe6']],
  },
  { id: 'lava', label: 'Lava', stops: ['#ffe58a', '#ff6a2b', '#a8102a'], ear: '#ffd08a', bonus: true },
  {
    id: 'ocean', label: 'Ocean', stops: ['#b8fff4', '#2ad2d9', '#1a5fd6'], ear: '#c8fff8', bonus: true,
    multi: [[0, '#b8fff4'], [0.5, '#2ad2d9'], [1, '#2048c8']],
  },
  {
    id: 'candy', label: 'Candy', stops: ['#ffd6ea', '#ff9cc9', '#7fd6ff'], ear: '#ffffff', bonus: true,
    multi: [[0, '#ffb3d9'], [0.5, '#ffe0f0'], [1, '#8fdcff']],
  },
  { id: 'neon', label: 'Glow', stops: ['#f6ffc0', '#c6ff3a', '#3ec40a'], ear: '#fffbd0', sparkle: true, bonus: true },
  { id: 'chrome', label: 'Chrome', stops: ['#ffffff', '#c8ccd8', '#5c6070'], ear: '#e0e4f0', sparkle: true, bonus: true },
  {
    id: 'aurora', label: 'Aurora', stops: ['#b8ffe0', '#7a8aff', '#c040ff'], ear: '#e0d0ff', sparkle: true, bonus: true,
    multi: [[0, '#9cffd0'], [0.5, '#7aa0ff'], [1, '#d050ff']],
  },
  {
    id: 'fire', label: 'Blaze', stops: ['#fff27a', '#ff7a1e', '#c8102e'], ear: '#ffe08a', bonus: true,
    multi: [[0, '#fff27a'], [0.5, '#ff8a1e'], [1, '#d0103a']],
  },
  { id: 'pearl', label: 'Pearl', stops: ['#ffffff', '#fdf0fa', '#d8c8e8'], ear: '#ffd6ee', sparkle: true, bonus: true },
];

const SECTION = (c: ColorDef) =>
  c.bonus ? 'Special' : c.id.startsWith('skin') ? 'Skin' : ['white', 'black', 'gray', 'charcoal', 'cream', 'brown', 'zombie', 'olive', 'navy'].includes(c.id) ? 'Cool & calm' : 'Bright';
for (const c of COLORS) c.sec = SECTION(c);
const ORDER = ['Bright', 'Skin', 'Cool & calm', 'Special'];
COLORS.sort((a, b) => ORDER.indexOf(a.sec!) - ORDER.indexOf(b.sec!));
