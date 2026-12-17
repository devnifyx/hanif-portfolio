import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Box, ChevronDown, Download, Eye, ScanFace } from 'lucide-react';
import { heroRoles, profile } from './data';
import { Scramble } from './ui';

function RoleCycler({ klasik = false }: { klasik?: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI(n => (n + 1) % heroRoles.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="hero-role" aria-live="off">
      <span className="sr-only">{heroRoles.join(', ')}</span>
      <span aria-hidden="true">{klasik
        ? <span key={i} className="swap-in">{heroRoles[i]}</span>
        : <Scramble key={i} text={heroRoles[i]} duration={650} />}</span>
    </span>
  );
}

export function Hero({ klasik }: { klasik: boolean }) {
  const [avatar, setAvatar] = useState(false);
  const glow = useRef<HTMLDivElement>(null);
  const [first, last] = profile.name.split(' ');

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
          {klasik ? <>
            <p className="hero-kicker" lang="ms"><span className="kicker-line" />Salam perkenalan</p>
            <h1 id="hero-heading" className="hero-title">
              {first} <em>{last}<img src="/assets/klasik/keris.webp" width="756" height="252" alt="" /></em>
            </h1>
            <RoleCycler klasik />
          </> : <>
            <p className="hero-kicker"><span className="kicker-line" />I'M {profile.name.toUpperCase()}</p>
            <h1 id="hero-heading" className="hero-title">
              <span className="ht-line glitch" data-text="CYBERSECURITY">CYBERSECURITY</span>
              <span className="ht-line glitch" data-text="GRADUATE.">GRADUATE.</span>
              <RoleCycler />
              <span className="ht-line glitch" data-text="BUILDER.">BUILDER.</span>
              <span className="hud-tag t1" aria-hidden="true">&gt; threat_intel<br />&gt; osint</span>
              <span className="hud-tag t2" aria-hidden="true">&gt; status: online<br />&gt; region: MY</span>
            </h1>
          </>}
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
            if (klasik || e.pointerType !== 'mouse') return;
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
            onPointerEnter={e => { if (!klasik && e.pointerType === 'mouse') setAvatar(true); }}
            onPointerLeave={e => { if (!klasik && e.pointerType === 'mouse') setAvatar(false); }}
            onPointerUp={e => { if (!klasik && e.pointerType !== 'mouse') setAvatar(a => !a); }}
          >
            {klasik
              ? <img className="p-photo" src="/assets/klasik/pendekar.webp" srcSet="/assets/klasik/pendekar-640.webp 640w, /assets/klasik/pendekar.webp 960w" sizes="(min-width: 1880px) 800px, min(90vw, 470px)" alt={avatar ? '' : 'Masked Malay warrior wearing a songket tanjak and holding a keris'} width="960" height="1200" fetchPriority="high" />
              : <img className="p-photo" src="/assets/hanif-analyst.webp" srcSet="/assets/hanif-analyst-640.webp 640w, /assets/hanif-analyst.webp 800w" sizes="(min-width: 1880px) 800px, min(90vw, 470px)" alt={profile.name} width="800" height="1000" fetchPriority="high" />}
            <img className="p-avatar" src="/assets/hanif-opensoc.webp" srcSet="/assets/hanif-opensoc-640.webp 640w, /assets/hanif-opensoc.webp 960w" sizes="(min-width: 1880px) 960px, min(90vw, 470px)" alt={klasik && avatar ? profile.name : ''} width="960" height="1200" decoding="async" fetchPriority="low" />
            {klasik ? (
              <button className="portrait-toggle" type="button" onClick={() => setAvatar(a => !a)}>
                <span><Eye size={15} />{avatar ? 'View illustration' : 'View photo'}</span>
              </button>
            ) : <>
              <span className="p-wipe" aria-hidden="true" />
              <span className="p-scan" aria-hidden="true" />
              <span className="p-switch" aria-hidden="true">
                <ScanFace size={14} /> {avatar ? 'IDENTITY REVEALED' : 'HOVER TO SCAN'}
              </span>
              <figcaption>
                <span>{profile.short} · 2026</span>
                <span className="accent">// ANALYST</span>
              </figcaption>
            </>}
          </div>
        </figure>
      </div>
      <a className="scroll-cue" href="#about">SCROLL <ChevronDown size={14} /></a>
    </section>
  );
}
