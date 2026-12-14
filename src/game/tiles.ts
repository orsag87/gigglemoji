/** Puzzle tiles: Microsoft Fluent Emoji 3D (MIT), picked so every tile has its own colour. */
export const TILES = [
  { id: 'smiling_face_with_sunglasses', name: 'Cool face' },
  { id: 'smiling_face_with_horns', name: 'Devil face' },
  { id: 'alien', name: 'Alien' },
  { id: 'red_heart', name: 'Heart' },
  { id: 'gem_stone', name: 'Gem' },
  { id: 'fire', name: 'Fire' },
] as const;
export const tileUrl = (kind: number) => `${import.meta.env.BASE_URL}fluent/w/${TILES[kind].id}.webp`;
export const TILE_NAMES = TILES.map((t) => t.name);
