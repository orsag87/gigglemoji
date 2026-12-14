import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useApp } from '../App';
import { animUrl, confettiBurst } from '../fx/fx';
import { isMuted, onMuteChange, play, setMuted, unlockAudio } from '../fx/sound';
import { NoodleArt } from './Cat';

/** Simple dialog with a backdrop. */
export function Modal({ children, onClose, label, testId }: { children: ReactNode; onClose?: () => void; label: string; testId?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('[data-autofocus], button')?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('keydown', key);
      prev?.focus?.();
    };
  }, [onClose]);
  return (
    <div className="backdrop" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="modal pop-in" role="dialog" aria-modal="true" aria-label={label} ref={ref} data-testid={testId}>
        {children}
      </div>
    </div>
  );
}

/** Save / win celebration: animated sparkling heart, flying hearts and neon confetti. */
export function HeartBurst({ onDone, kind = 'save' }: { onDone?: () => void; kind?: 'save' | 'win' | 'pack' }) {
  useEffect(() => {
    confettiBurst(kind);
    const t = setTimeout(() => onDone?.(), 1500);
    return () => clearTimeout(t);
  }, [onDone, kind]);
  const hearts = Array.from({ length: 14 }, (_, i) => i);
  const heart = `${import.meta.env.BASE_URL}fluent/w/`;
  const pics = ['red_heart', 'pink_heart', 'sparkling_heart', 'sparkles', 'fire', 'glowing_star', 'hundred_points'];
  return (
    <div className="burst" data-testid="heart-burst" aria-hidden="true">
      <img className="burst-big" src={animUrl(kind === 'save' ? 'sparkling_heart' : 'party_popper')} alt="" />
      {hearts.map((i) => {
        const a = (i / hearts.length) * Math.PI * 2;
        const d = 120 + (i % 3) * 50;
        return (
          <img
            key={i}
            className="burst-heart"
            src={`${heart}${pics[i % pics.length]}.webp`}
            alt=""
            style={{ '--dx': `${Math.cos(a) * d}px`, '--dy': `${Math.sin(a) * d}px`, animationDelay: `${(i % 4) * 40}ms` } as React.CSSProperties}
          />
        );
      })}
    </div>
  );
}

/** Sound on / off, saved on the device. */
export function MuteButton({ className = 'mini-btn' }: { className?: string }) {
  const [m, setM] = useState(isMuted);
  useEffect(() => onMuteChange(setM), []);
  return (
    <button
      className={className}
      data-sfx="none"
      aria-label="Sound"
      aria-pressed={!m}
      data-testid="mute"
      onClick={() => {
        setMuted(!m);
        if (m) {
          unlockAudio();
          setTimeout(() => play('pick'), 60);
        }
      }}
    >
      {m ? (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h5l7-6v20l-7-6H5z" fill="currentColor" /><path d="M22 12l7 8M29 12l-7 8" /></svg>
      ) : (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h5l7-6v20l-7-6H5z" fill="currentColor" /><path d="M21 11a7 7 0 010 10M25 7a12 12 0 010 18" /></svg>
      )}
    </button>
  );
}

/** Day / night look, saved on the device. */
export function ThemeButton() {
  const { theme, toggleTheme } = useApp();
  const dark = theme === 'dark';
  return (
    <button className="mini-btn" aria-label="Night mode" aria-pressed={dark} onClick={toggleTheme} data-testid="theme">
      {dark ? (
        <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="6" fill="#ffd23a" /><g stroke="#ffd23a" strokeWidth="3" strokeLinecap="round"><path d="M16 3v4M16 25v4M3 16h4M25 16h4M7 7l3 3M22 22l3 3M7 25l3-3M22 10l3-3" /></g></svg>
      ) : (
        <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><path d="M21 4a12 12 0 1 0 7 17A10 10 0 0 1 21 4z" fill="#6a2fe0" /></svg>
      )}
    </button>
  );
}

/** A small speech toast from Noodle. */
export function Toast({ text }: { text: string }) {
  return (
    <div className="toast pop-in" role="status">
      <NoodleArt size={48} wave={false} />
      <span>{text}</span>
    </div>
  );
}

export function TopBar({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <header className="topbar">
      {onBack ? (
        <button className="round-btn" onClick={onBack} aria-label="Back">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 6L9 16l10 10" /></svg>
        </button>
      ) : (
        <span className="round-spacer" />
      )}
      <h1 className="topbar-title">{title}</h1>
      {right ?? <span className="round-spacer" />}
    </header>
  );
}
