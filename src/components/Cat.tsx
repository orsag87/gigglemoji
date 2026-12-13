import { useEffect, useState } from 'react';

/** Noodle: an original striped cat guide with a lime bandana. */
export function NoodleArt({ size = 120, wave = true }: { size?: number; wave?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden="true" className="noodle-art">
      <defs>
        <radialGradient id="nd-fur" cx="0.38" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#fff1d6" />
          <stop offset="0.55" stopColor="#ffc06b" />
          <stop offset="1" stopColor="#e8862a" />
        </radialGradient>
        <radialGradient id="nd-eye" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#4a7dff" />
          <stop offset="1" stopColor="#1a2a6b" />
        </radialGradient>
        <linearGradient id="nd-band" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d4ff7a" />
          <stop offset="1" stopColor="#6fbf12" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="190" rx="60" ry="8" fill="#3b0a2a" opacity="0.15" />
      {/* body */}
      <path d="M50,190 Q46,130 100,128 Q154,130 150,190Z" fill="url(#nd-fur)" />
      <path d="M78,190 Q78,150 100,148 Q122,150 122,190Z" fill="#fff6e6" />
      {/* tail */}
      <path d="M150,178 Q190,170 184,128 Q182,112 172,116 Q178,150 146,160Z" fill="url(#nd-fur)" />
      {/* ears */}
      <path d="M44,74 Q40,22 62,14 Q82,30 96,52Z" fill="url(#nd-fur)" />
      <path d="M156,74 Q160,22 138,14 Q118,30 104,52Z" fill="url(#nd-fur)" />
      <path d="M56,60 Q56,34 66,28 Q78,38 86,52Z" fill="#ff9ec4" />
      <path d="M144,60 Q144,34 134,28 Q122,38 114,52Z" fill="#ff9ec4" />
      {/* head */}
      <ellipse cx="100" cy="88" rx="66" ry="58" fill="url(#nd-fur)" />
      <path d="M86,34 Q90,48 88,58 M100,30 L100,56 M114,34 Q110,48 112,58" stroke="#e07a1e" strokeWidth="6" strokeLinecap="round" fill="none" />
      <ellipse cx="72" cy="58" rx="18" ry="9" fill="#fff" opacity="0.55" transform="rotate(-25 72 58)" />
      {/* eyes */}
      <ellipse cx="76" cy="88" rx="14" ry="17" fill="url(#nd-eye)" />
      <ellipse cx="124" cy="88" rx="14" ry="17" fill="url(#nd-eye)" />
      <circle cx="71" cy="81" r="6" fill="#fff" /><circle cx="119" cy="81" r="6" fill="#fff" />
      <circle cx="81" cy="95" r="2.6" fill="#fff" /><circle cx="129" cy="95" r="2.6" fill="#fff" />
      {/* cheeks, nose, mouth, whiskers */}
      <ellipse cx="56" cy="108" rx="11" ry="7" fill="#ff7ab9" opacity="0.5" />
      <ellipse cx="144" cy="108" rx="11" ry="7" fill="#ff7ab9" opacity="0.5" />
      <path d="M94,104 L106,104 L100,111Z" fill="#ff5f9e" />
      <path d="M100,111 q-6,10 -13,4 M100,111 q6,10 13,4" stroke="#7a2a3a" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <path d="M38,100 L60,104 M36,112 L60,110 M162,100 L140,104 M164,112 L140,110" stroke="#c8692a" strokeWidth="2.6" strokeLinecap="round" />
      {/* bandana */}
      <path d="M52,130 Q100,150 148,130 L144,146 Q100,162 56,146Z" fill="url(#nd-band)" />
      <path d="M96,148 L104,148 L112,172 L88,172Z" fill="url(#nd-band)" />
      <circle cx="80" cy="144" r="3" fill="#fff" opacity="0.8" /><circle cx="122" cy="144" r="3" fill="#fff" opacity="0.8" />
      {/* waving paw */}
      <g className={wave ? 'noodle-paw' : undefined} style={{ transformOrigin: '150px 150px' }}>
        <path d="M140,160 Q150,120 168,112 Q186,110 182,128 Q176,146 156,170Z" fill="url(#nd-fur)" />
        <circle cx="172" cy="120" r="4" fill="#ff9ec4" />
      </g>
    </svg>
  );
}

/** Noodle with a speech bubble. Tap Noodle for the next tip. */
export function Noodle({ tips, size = 110, testId }: { tips: string[]; size?: number; testId?: string }) {
  const [i, setI] = useState(0);
  const [pop, setPop] = useState(0);
  useEffect(() => setI(0), [tips]);
  const next = () => {
    setI((v) => (v + 1) % tips.length);
    setPop((p) => p + 1);
  };
  return (
    <div className="noodle" data-testid={testId}>
      <button className="noodle-btn" onClick={next} aria-label="Noodle the cat. Tap for a tip">
        <NoodleArt size={size} />
      </button>
      <div className="bubble" key={pop} aria-live="polite">
        {tips[i]}
      </div>
    </div>
  );
}
