export interface ColorDef {
  id: string;
  label: string;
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
];
