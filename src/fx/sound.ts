/**
 * Tiny sound player. Kenney "Interface Sounds" (CC0), bundled in public/sfx and precached for offline use.
 * Uses Web Audio, so on iPhone the ring/silent switch mutes it. A mute toggle is saved on the device.
 */
export type Sfx = 'tap' | 'pick' | 'match' | 'nope' | 'save' | 'win' | 'open' | 'trash' | 'undo' | 'shuffle';
export const SFX: Sfx[] = ['tap', 'pick', 'match', 'nope', 'save', 'win', 'open', 'trash', 'undo', 'shuffle'];

const KEY = 'gm-muted';
let ctx: AudioContext | null = null;
const buffers = new Map<Sfx, AudioBuffer>();
let loading: Promise<void> | null = null;
const listeners = new Set<(m: boolean) => void>();

export const isMuted = () => {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
};

export function setMuted(m: boolean) {
  try {
    localStorage.setItem(KEY, m ? '1' : '0');
  } catch {
    /* private mode: keep it for this visit only */
  }
  listeners.forEach((f) => f(m));
}
export const onMuteChange = (f: (m: boolean) => void) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};

function load() {
  if (loading || !ctx) return loading;
  const c = ctx;
  const base = `${import.meta.env.BASE_URL}sfx/`;
  loading = Promise.all(
    SFX.map(async (n) => {
      try {
        const r = await fetch(`${base}${n}.mp3`);
        buffers.set(n, await c.decodeAudioData(await r.arrayBuffer()));
      } catch {
        /* a missing sound is never an error for her */
      }
    }),
  ).then(() => undefined);
  return loading;
}

/** Call from a user gesture: iPhone only lets audio start after a tap. */
export function unlockAudio() {
  if (typeof window === 'undefined' || isMuted()) return;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  if (!ctx) ctx = new AC();
  if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
  void load();
}

/** Play a sound. rate > 1 plays it higher (combo chains climb). */
export function play(name: Sfx, opts: { rate?: number; volume?: number } = {}) {
  if (isMuted() || !ctx) return;
  const b = buffers.get(name);
  if (!b) return;
  try {
    const src = ctx.createBufferSource();
    src.buffer = b;
    src.playbackRate.value = opts.rate ?? 1;
    const g = ctx.createGain();
    g.gain.value = opts.volume ?? (name === 'tap' ? 0.45 : 0.8);
    src.connect(g).connect(ctx.destination);
    src.start();
  } catch {
    /* ignore */
  }
}

/** One listener for every button: plays its data-sfx sound, or "tap". data-sfx="none" stays quiet. */
export function installButtonSounds() {
  const onDown = () => unlockAudio();
  const onClick = (e: MouseEvent) => {
    const b = (e.target as HTMLElement | null)?.closest?.('button');
    if (!b || b.disabled) return;
    const s = b.getAttribute('data-sfx');
    if (s === 'none') return;
    play((s as Sfx) || 'tap');
  };
  window.addEventListener('pointerdown', onDown, { capture: true, passive: true });
  window.addEventListener('click', onClick, { capture: true });
  return () => {
    window.removeEventListener('pointerdown', onDown, { capture: true });
    window.removeEventListener('click', onClick, { capture: true });
  };
}
