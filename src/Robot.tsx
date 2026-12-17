import { useEffect, useRef, useState } from 'react';
import { FileText, Mail } from 'lucide-react';
import { profile } from './data';
import { GithubIcon, LinkedinIcon } from './ui';

const lines = [
  'Hi! I’m Byte, Hanif’s security sidekick.',
  'Scanning… 0 threats found. Enjoy the site!',
  'Try the project filters below ↓',
  'Want to talk? Scroll to Contact.',
];

export function Robot({ klasik }: { klasik: boolean }) {
  const eyes = useRef<SVGGElement>(null);
  const [say, setSay] = useState<number | null>(null);
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (!eyes.current) return;
      const b = eyes.current.ownerSVGElement!.getBoundingClientRect();
      const dx = e.clientX - (b.left + b.width / 2);
      const dy = e.clientY - (b.top + b.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 300);
      eyes.current.style.transform = `translate(${(dx / d) * 3.2 * k}px, ${(dy / d) * 2.4 * k}px)`;
    };
    addEventListener('pointermove', move);
    const t = setInterval(() => { setBlink(true); setTimeout(() => setBlink(false), 140); }, 3800);
    return () => { removeEventListener('pointermove', move); clearInterval(t); };
  }, []);

  useEffect(() => {
    setSay(null);
    if (klasik) return;
    const hello = setTimeout(() => setSay(0), 1800);
    return () => clearTimeout(hello);
  }, [klasik]);

  useEffect(() => {
    if (say === null) return;
    const t = setTimeout(() => setSay(null), 4200);
    return () => clearTimeout(t);
  }, [say]);

  return (
    <div className="robot">
      {say !== null && <p className="robot-bubble" role="status">{lines[say]}</p>}
      <button type="button" className="robot-btn" aria-label="Talk to the site mascot" onClick={() => setSay(s => ((s ?? -1) + 1) % lines.length)}>
        <svg viewBox={klasik ? '0 -24 120 134' : '0 0 120 110'} width="96" height="88" aria-hidden="true">
          <defs>
            <linearGradient id="rb-head" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={klasik ? '#692321' : '#2a3136'} /><stop offset="1" stopColor={klasik ? '#211112' : '#14181b'} />
            </linearGradient>
            <filter id="rb-glow"><feGaussianBlur stdDeviation="2.2" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          </defs>
          <line x1="60" y1="22" x2="60" y2="10" stroke="var(--accent)" strokeWidth="2" />
          <circle className="rb-antenna" cx="60" cy="8" r="4" fill="var(--bright)" filter="url(#rb-glow)" />
          <rect x="6" y="44" width="12" height="26" rx="6" fill="#1b2023" stroke="var(--accent)" strokeOpacity=".5" />
          <rect x="102" y="44" width="12" height="26" rx="6" fill="#1b2023" stroke="var(--accent)" strokeOpacity=".5" />
          <rect x="16" y="22" width="88" height="70" rx="30" fill="url(#rb-head)" stroke="var(--accent)" strokeOpacity=".55" strokeWidth="1.5" />
          <rect x="26" y="36" width="68" height="40" rx="18" fill="#05090a" stroke="var(--accent)" strokeOpacity=".3" />
          <g ref={eyes} className="rb-eyes">
            <ellipse cx="46" cy="56" rx="7.5" ry={blink ? 1 : 9} fill="var(--accent)" filter="url(#rb-glow)" />
            <ellipse cx="74" cy="56" rx="7.5" ry={blink ? 1 : 9} fill="var(--accent)" filter="url(#rb-glow)" />
            {!blink && <><circle cx="48" cy="52" r="2.2" fill="#eafff0" /><circle cx="76" cy="52" r="2.2" fill="#eafff0" /></>}
          </g>
          <ellipse cx="34" cy="70" rx="4.5" ry="2.5" fill="#ff5d7a" opacity=".55" />
          <ellipse cx="86" cy="70" rx="4.5" ry="2.5" fill="#ff5d7a" opacity=".55" />
          <rect x="44" y="94" width="32" height="10" rx="5" fill="#1b2023" stroke="var(--accent)" strokeOpacity=".4" />
          {klasik && (
            <g stroke="var(--accent)" strokeWidth="1.8" strokeLinejoin="round">
              <path fill="#360d14" d="M19 40 15 9 45 15 80-22 94 9 103 14 99 36Q55 21 19 40Z" />
              <path fill="#922d24" d="M19 39Q32 16 80-22L75 0 94 9Q57 14 19 39Z" />
              <path fill="#49121b" d="M19 40Q53 6 103 14L99 36Q55 21 19 40Z" />
              <path strokeWidth="3" d="M22 36Q63 12 102 20M42 16 75 0" />
              <path fill="var(--bright)" stroke="none" d="m68 18 4 5-5 5-4-5Zm14 1 3 4-4 4-3-4Zm12 2 2 3-3 3-2-3ZM57 21l4 4-5 5-4-4Z" />
            </g>
          )}
        </svg>
      </button>
    </div>
  );
}

export function SocialRail() {
  return (
    <nav className="social-rail" aria-label="Profiles">
      <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub"><GithubIcon size={16} /></a>
      <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn"><LinkedinIcon size={16} /></a>
      <a href={'mailto:' + profile.email} aria-label="Email" title="Email"><Mail size={16} /></a>
      <a href={profile.resume} target="_blank" rel="noreferrer" aria-label="Résumé" title="Résumé"><FileText size={16} /></a>
      <span className="rail-line" aria-hidden="true" />
    </nav>
  );
}
