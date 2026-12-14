export type FaceSlot = 'base' | 'color' | 'eyes' | 'brows' | 'mouth' | 'legs';
export type AccSlot = 'hair' | 'glasses' | 'hat' | 'effect' | 'hand' | 'extra';
export type Slot = FaceSlot | AccSlot;

/** Face parts every emoji must have. Legs are optional (older saves have none). */
export const FACE_SLOTS: Exclude<FaceSlot, 'legs'>[] = ['base', 'color', 'eyes', 'brows', 'mouth'];
export const ACC_SLOTS: AccSlot[] = ['hair', 'glasses', 'hat', 'effect', 'hand', 'extra'];

export interface Transform {
  x: number;
  y: number;
  scale: number;
  rotate: number;
  flip: boolean;
}

export interface Placed {
  id: string;
  t: Transform;
}

export interface Stroke {
  color: string;
  size: number;
  erase: boolean;
  /** flat list x0,y0,x1,y1,... on the 512 grid */
  points: number[];
}

/** The whole emoji as plain JSON. */
export interface EmojiModel {
  v: 1;
  base: string;
  color: string;
  eyes: string;
  brows: string;
  mouth: string;
  /** legs and shoes under the body ('none' or missing = no legs) */
  legs?: string;
  /** id of one of her own photos (kept on the phone), used as the face instead of the base */
  photo?: string;
  acc: Partial<Record<AccSlot, Placed>>;
  /** accessory layers, bottom to top */
  order: AccSlot[];
  strokes: Stroke[];
}

export interface SavedEmoji {
  id: string;
  name: string;
  model: EmojiModel;
  created: number;
  updated: number;
}
