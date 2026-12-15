import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Box, ChevronDown, Download, ScanFace } from 'lucide-react';
import { heroRoles, profile } from './data';
import { Scramble } from './ui';

function RoleCycler() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI(n => (n + 1) % heroRoles.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="hero-role" aria-live="off">
      <span className="sr-only">{heroRoles.join(', ')}</span>
      <span aria-hidden="true"><Scramble key={i} text={heroRoles[i]} duration={650} /></span>
    </span>
  );
}

export function Hero() {
  const [avatar, setAvatar] = useState(false);
  const glow = useRef<HTMLDivElement>(null);

  return (
    <section
      className="hero"
      id="home"
      aria-labelledby="hero-heading"
      onPointerMove={e => {
        const r = e.currentTarget.getBoundingClientRect();
        glow.current?.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
        glow.current?.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
      }}
    >
      <div className="hero-bg" ref={glow} aria-hidden="true">
        <span className="hero-ring" />
        <span className="hero-ring two" />
      </div>
      <div className="hero-inner">
        <div className="hero-copy">
          <p className="hero-kicker"><span className="kicker-line" />I'M {profile.name.toUpperCase()}</p>
          <h1 id="hero-heading" className="hero-title">
            <span className="ht-line glitch" data-text="CYBERSECURITY">CYBERSECURITY</span>
            <span className="ht-line glitch" data-text="GRADUATE.">GRADUATE.</span>
            <RoleCycler />
            <span className="ht-line glitch" data-text="BUILDER.">BUILDER.</span>
            <span className="hud-tag t1" aria-hidden="true">&gt; threat_intel<br />&gt; osint</span>
            <span className="hud-tag t2" aria-hidden="true">&gt; status: online<br />&gt; region: MY</span>
          </h1>
          <p className="hero-intro">
            Cybersecurity graduate based in Malaysia. I build tools to investigate threats, connect clues across public sources, and help security teams understand what they’re seeing.
          </p>
          <div className="hero-actions">
            <a className="btn-glow" href="#work">EXPLORE MY WORK <ArrowRight size={15} /></a>
            <a className="btn-outline office-link" href="/cyber-office/index.html"><Box size={16} /> CYBER OFFICE 3D</a>
            <a className="btn-line" href={profile.resume} target="_blank" rel="noreferrer">DOWNLOAD CV <Download size={15} /></a>
          </div>
        </div>

        <figure
          className="hero-figure"
          onPointerMove={e => {
            if (e.pointerType !== 'mouse') return;
            const b = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty('--rx', `${(0.5 - (e.clientY - b.top) / b.height) * 6}deg`);
            e.currentTarget.style.setProperty('--ry', `${((e.clientX - b.left) / b.width - 0.5) * 8}deg`);
          }}
          onPointerLeave={e => { e.currentTarget.style.removeProperty('--rx'); e.currentTarget.style.removeProperty('--ry'); }}
        >
          <span className="corner tl" /><span className="corner tr" /><span className="corner bl" /><span className="corner br" />
          <div
            className="portrait"
            data-avatar={avatar}
            onPointerEnter={e => { if (e.pointerType === 'mouse') setAvatar(true); }}
            onPointerLeave={e => { if (e.pointerType === 'mouse') setAvatar(false); }}
            onPointerUp={e => { if (e.pointerType !== 'mouse') setAvatar(a => !a); }}
          >
            <img className="p-photo" src="/assets/hanif-analyst.webp" srcSet="/assets/hanif-analyst-640.webp 640w, /assets/hanif-analyst.webp 800w" sizes="(min-width: 1880px) 800px, min(90vw, 470px)" alt="Muhammad Hanif" width="800" height="1000" fetchPriority="high" />
            <img className="p-avatar" src="/assets/hanif-opensoc.webp" srcSet="/assets/hanif-opensoc-640.webp 640w, /assets/hanif-opensoc.webp 960w" sizes="(min-width: 1880px) 960px, min(90vw, 470px)" alt="" width="960" height="1200" decoding="async" fetchPriority="low" />
            <span className="p-wipe" aria-hidden="true" />
            <span className="p-scan" aria-hidden="true" />
            <span className="p-switch" aria-hidden="true">
              <ScanFace size={14} /> {avatar ? 'IDENTITY REVEALED' : 'HOVER TO SCAN'}
            </span>
            <figcaption>
              <span>{profile.short} · 2026</span>
              <span className="accent">// ANALYST</span>
            </figcaption>
          </div>
        </figure>
      </div>
      <a className="scroll-cue" href="#about">SCROLL <ChevronDown size={14} /></a>
    </section>
  );
}
