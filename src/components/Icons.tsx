import type { ReactNode } from 'react';

const S = ({ children, size = 28 }: { children: ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

export const Icon = {
  check: (s?: number) => <S size={s}><path d="M6 17l7 7L26 9" /></S>,
  back: (s?: number) => <S size={s}><path d="M19 6L9 16l10 10" /></S>,
  home: (s?: number) => <S size={s}><path d="M5 15L16 5l11 10" /><path d="M8 13v13h16V13" /></S>,
  dice: (s?: number) => (
    <S size={s}>
      <rect x="5" y="5" width="22" height="22" rx="6" />
      <circle cx="11" cy="11" r="1.6" fill="currentColor" /><circle cx="21" cy="21" r="1.6" fill="currentColor" /><circle cx="16" cy="16" r="1.6" fill="currentColor" />
      <circle cx="21" cy="11" r="1.6" fill="currentColor" /><circle cx="11" cy="21" r="1.6" fill="currentColor" />
    </S>
  ),
  undo: (s?: number) => <S size={s}><path d="M11 9L5 15l6 6" /><path d="M5 15h13a8 8 0 010 16h-3" transform="translate(0 -6)" /></S>,
  redo: (s?: number) => <S size={s}><path d="M21 9l6 6-6 6" /><path d="M27 15H14a8 8 0 000 16h3" transform="translate(0 -6)" /></S>,
  reset: (s?: number) => <S size={s}><path d="M7 16a9 9 0 109-9H11" /><path d="M14 3l-4 4 4 4" /></S>,
  flip: (s?: number) => <S size={s}><path d="M16 4v24" strokeDasharray="3 4" /><path d="M12 9L5 23h7z" /><path d="M20 9l7 14h-7z" /></S>,
  rotL: (s?: number) => <S size={s}><path d="M9 12a9 9 0 11-1 9" /><path d="M5 6v7h7" /></S>,
  rotR: (s?: number) => <S size={s}><path d="M23 12a9 9 0 101 9" /><path d="M27 6v7h-7" /></S>,
  minus: (s?: number) => <S size={s}><circle cx="16" cy="16" r="11" /><path d="M11 16h10" /></S>,
  plus: (s?: number) => <S size={s}><circle cx="16" cy="16" r="11" /><path d="M11 16h10M16 11v10" /></S>,
  up: (s?: number) => <S size={s}><rect x="9" y="14" width="14" height="12" rx="3" /><path d="M11 9l5-5 5 5" /></S>,
  down: (s?: number) => <S size={s}><rect x="9" y="5" width="14" height="12" rx="3" /><path d="M11 23l5 5 5-5" /></S>,
  trash: (s?: number) => <S size={s}><path d="M6 9h20M13 9V5h6v4M8 9l1.5 17h13L24 9" /></S>,
  share: (s?: number) => <S size={s}><path d="M16 4v16M10 10l6-6 6 6" /><path d="M8 16v10h16V16" /></S>,
  download: (s?: number) => <S size={s}><path d="M16 4v16M10 14l6 6 6-6" /><path d="M6 27h20" /></S>,
  copy: (s?: number) => <S size={s}><rect x="10" y="10" width="16" height="16" rx="4" /><path d="M6 21V8a2 2 0 012-2h13" /></S>,
  edit: (s?: number) => <S size={s}><path d="M6 26l2-7L21 6l5 5-13 13z" /><path d="M18 9l5 5" /></S>,
  brush: (s?: number) => <S size={s}><path d="M26 5L14 17" /><path d="M14 17c-4-1-7 2-7 5s-2 4-3 4c5 1 11 0 12-4 .5-2-.5-4-2-5z" /></S>,
  eraser: (s?: number) => <S size={s}><path d="M5 22l11-11 9 9-6 6H11z" /><path d="M11 26h16" /></S>,
  lock: (s?: number) => <S size={s}><rect x="7" y="14" width="18" height="13" rx="4" fill="currentColor" stroke="none" /><path d="M11 14v-3a5 5 0 0110 0v3" /></S>,
  shuffle: (s?: number) => <S size={s}><path d="M5 9h5c6 0 6 14 12 14h5M23 19l4 4-4 4" /><path d="M5 23h5c2 0 3-1 4-3M18 12c1-2 2-3 4-3h5M23 5l4 4-4 4" /></S>,
  info: (s?: number) => <S size={s}><circle cx="16" cy="16" r="12" /><path d="M16 15v7" /><circle cx="16" cy="10" r="1.4" fill="currentColor" /></S>,
  camera: (s?: number) => <S size={s}><path d="M4 11a3 3 0 013-3h3l2-3h8l2 3h3a3 3 0 013 3v12a3 3 0 01-3 3H7a3 3 0 01-3-3z" /><circle cx="16" cy="17" r="5" /></S>,
  star: (s?: number) => <S size={s}><path d="M16 4l3.6 7.6 8.4 1-6.2 5.8 1.6 8.3L16 22.6 8.6 26.7l1.6-8.3L4 12.6l8.4-1z" fill="currentColor" /></S>,
};

/** Little picture icons for the editor tabs. */
export function TabArt({ tab }: { tab: string }) {
  const fl = (n: string) => <img src={`${import.meta.env.BASE_URL}fluent/w/${n}.webp`} alt="" width={30} height={30} />;
  switch (tab) {
    case 'base':
      return (
        <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
          <ellipse cx="10" cy="7" rx="3" ry="6" fill="#ffd02b" /><ellipse cx="22" cy="7" rx="3" ry="6" fill="#ffd02b" />
          <circle cx="16" cy="18" r="11" fill="#ffd02b" /><circle cx="12" cy="13" r="3" fill="#fff6b0" />
        </svg>
      );
    case 'color':
      return (
        <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="11" cy="11" r="7" fill="#ff4fa3" /><circle cx="21" cy="11" r="7" fill="#4fc3ff" /><circle cx="16" cy="20" r="7" fill="#9be15d" />
        </svg>
      );
    case 'eyes':
      return (
        <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
          <ellipse cx="10" cy="16" rx="5" ry="7" fill="#2e1836" /><ellipse cx="22" cy="16" rx="5" ry="7" fill="#2e1836" />
          <circle cx="8.5" cy="13" r="2" fill="#fff" /><circle cx="20.5" cy="13" r="2" fill="#fff" />
        </svg>
      );
    case 'brows':
      return (
        <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="#2e1836" strokeWidth="3.4" strokeLinecap="round">
          <path d="M4 16q5-6 10 0M18 16q5-6 10 0" /><circle cx="9" cy="23" r="2.5" fill="#2e1836" stroke="none" /><circle cx="23" cy="23" r="2.5" fill="#2e1836" stroke="none" />
        </svg>
      );
    case 'mouth':
      return (
        <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M5 11h22q-1 13-11 13T5 11z" fill="#6b1530" /><path d="M7 11h18v4H7z" fill="#fff" /><ellipse cx="16" cy="22" rx="6" ry="3" fill="#ff6f93" />
        </svg>
      );
    case 'hair':
      return (
        <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M5 20C3 9 9 4 16 4s13 5 11 16c-2-5-5-8-9-8-3 2-7 3-13 8z" fill="#8a4a24" /><path d="M9 9q4-3 9-2" stroke="#c98a55" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M5 20q-1 6 2 9M27 20q1 6-2 9" stroke="#8a4a24" strokeWidth="4" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'legs':
      return (
        <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M11 3v18M21 3v18" stroke="#2e1836" strokeWidth="3" strokeLinecap="round" />
          <path d="M3 27q0-6 8-6h2v8H4q-1 0-1-2zM29 27q0-6-8-6h-2v8h9q1 0 1-2z" fill="#ff4fa3" /><path d="M3 28h10M19 28h10" stroke="#fff" strokeWidth="2" />
        </svg>
      );
    case 'glasses':
      return (
        <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="#2848cc" strokeWidth="3">
          <circle cx="9" cy="17" r="6" fill="#b9e3ff" /><circle cx="23" cy="17" r="6" fill="#b9e3ff" /><path d="M15 16q1-2 2 0" />
        </svg>
      );
    case 'hat':
      return fl('crown');
    case 'effect':
      return fl('sparkles');
    case 'hand':
      return fl('waving_hand');
    case 'extra':
      return fl('lollipop');
    case 'draw':
      return <span style={{ color: '#ff4fa3' }}>{Icon.brush(30)}</span>;
    default:
      return null;
  }
}
