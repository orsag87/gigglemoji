import confetti from 'canvas-confetti';

/** Neon confetti in the app's own colours. canvas-confetti (ISC) skips itself when reduced motion is on. */
const COLORS = ['#ff2d95', '#22b8ff', '#8cf03c', '#ffd23a', '#b46bff', '#ffffff'];

export function confettiBurst(kind: 'save' | 'win' | 'pack' = 'save') {
  const base = { colors: COLORS, disableForReducedMotion: true, zIndex: 80, ticks: 220 };
  if (kind === 'win') {
    void confetti({ ...base, particleCount: 90, spread: 70, angle: 60, origin: { x: 0, y: 0.75 }, startVelocity: 55 });
    void confetti({ ...base, particleCount: 90, spread: 70, angle: 120, origin: { x: 1, y: 0.75 }, startVelocity: 55 });
  } else if (kind === 'pack') {
    void confetti({ ...base, particleCount: 140, spread: 360, startVelocity: 32, origin: { x: 0.5, y: 0.45 }, shapes: ['star', 'circle'], scalar: 1.1 });
  } else {
    void confetti({ ...base, particleCount: 110, spread: 100, startVelocity: 42, origin: { x: 0.5, y: 0.55 } });
  }
}

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Microsoft Fluent Emoji animated (MIT), shrunk to 128px animated WebP. Still pictures when motion is reduced. */
export type AnimName =
  | 'fire' | 'glowing_star' | 'high_voltage' | 'party_popper' | 'partying_face' | 'rocket'
  | 'smiling_face_with_sunglasses' | 'sparkling_heart' | 'star-struck';
const STILL: Record<AnimName, string> = {
  fire: 'fire', glowing_star: 'glowing_star', high_voltage: 'high_voltage', party_popper: 'party_popper',
  partying_face: 'party_popper', rocket: 'rocket', smiling_face_with_sunglasses: 'smiling_face_with_sunglasses',
  sparkling_heart: 'sparkling_heart', 'star-struck': 'glowing_star',
};
export const animUrl = (n: AnimName) =>
  reduced() ? `${import.meta.env.BASE_URL}fluent/w/${STILL[n]}.webp` : `${import.meta.env.BASE_URL}fluent/anim/${n}.webp`;
