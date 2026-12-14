import { useEffect, useRef, useState } from 'react';
import { Award, CodeXml, ContactRound, Download, GraduationCap, Mail, MapPin, Pause, Play, Radar, ScanFace, ShieldCheck } from 'lucide-react';
import { CursorTrail, RadarCompanion } from './HeroEffects';

export const profiles = {
  github: 'https://github.com/devnifyx',
  linkedin: 'https://www.linkedin.com/in/muhammad-hanif04/',
  email: 'mhanifnzm168@gmail.com',
  resume: 'https://www.mhanif.my/Resume.pdf',
};

const specialties = ['Threat intelligence', 'OSINT', 'Defensive security', 'Software development'];
const scrambleGlyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+?';

function SpecialtyText({ text, paused }: { text: string; paused: boolean }) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const started = performance.now();
    const interval = window.setInterval(() => {
      const progress = Math.min(1, (performance.now() - started) / 380);
      const revealed = Math.floor(progress * text.length);
      setDisplay(Array.from(text, (letter, index) => {
        return index < revealed || letter === ' ' ? letter : scrambleGlyphs[Math.floor(Math.random() * scrambleGlyphs.length)];
      }).join(''));
      if (progress === 1) window.clearInterval(interval);
    }, 45);

    return () => window.clearInterval(interval);
  }, [text, paused]);

  return <span className="specialty-animated">{paused ? text : display}</span>;
}

function HeroSpecialty() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number | undefined;
    const schedule = () => {
      window.clearInterval(timer);
      if (!reducedMotion.matches) {
        timer = window.setInterval(() => setCurrent(index => (index + 1) % specialties.length), 2800);
      }
    };

    schedule();
    reducedMotion.addEventListener('change', schedule);
    return () => {
      window.clearInterval(timer);
      reducedMotion.removeEventListener('change', schedule);
    };
  }, [paused]);

  return (
    <div className="hero-specialty">
      <span className="sr-only">Focus areas: {specialties.join(', ')}.</span>
      <div className="specialty-display" aria-hidden="true" data-width-reference={specialties.at(-1)}>
        <span className="specialty-static">Threat intelligence / OSINT</span>
        <SpecialtyText key={current} text={specialties[current]} paused={paused} />
      </div>
      <button className="icon-button specialty-toggle" type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Resume specialty animation' : 'Pause specialty animation'} title={paused ? 'Resume animation' : 'Pause animation'}>
        {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
      </button>
    </div>
  );
}

export function Hero() {
  const [avatar, setAvatar] = useState(false);
  const hero = useRef<HTMLElement>(null);
  return (
    <section ref={hero} className="hero" id="home" aria-labelledby="hero-heading">
      <CursorTrail hero={hero} />
      <div className="shell">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow hero-byline">Muhammad Hanif</p>
            <h1 id="hero-heading">Cybersecurity <span>graduate.</span></h1>
            <HeroSpecialty />
            <p className="hero-builder">Tool builder.</p>
            <p className="hero-intro">I build tools to investigate threats, connect clues across public sources, and help security teams understand what they’re seeing.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#work">Explore projects</a>
              <a className="button button-outline" href={profiles.resume}>View résumé <Download size={16} aria-hidden="true" /></a>
            </div>
          </div>
          <figure className="hero-figure" onPointerMove={event => {
            if (event.pointerType !== 'mouse') return;
            const figure = event.currentTarget;
            const bounds = figure.getBoundingClientRect();
            figure.style.setProperty('--portrait-turn-x', ((.5 - (event.clientY - bounds.top) / bounds.height) * 7) + 'deg');
            figure.style.setProperty('--portrait-turn-y', (((event.clientX - bounds.left) / bounds.width - .5) * 8) + 'deg');
          }} onPointerLeave={event => {
            event.currentTarget.style.removeProperty('--portrait-turn-x');
            event.currentTarget.style.removeProperty('--portrait-turn-y');
          }}>
            <div className="hero-frame" data-avatar={avatar}>
              <img className="portrait-photo" src="/assets/hanif-opensoc.webp" alt="Muhammad Hanif at the OpenSOC SEA-NREN Initiative" width="960" height="1200" fetchPriority="high" />
              <img className="portrait-avatar" src="/assets/hanif-analyst.webp" alt="" width="800" height="1000" decoding="async" fetchPriority="low" />
              <span className="portrait-scan" aria-hidden="true" />
              <span className="portrait-sweep" aria-hidden="true" />
              <button className="portrait-mode" type="button" onClick={() => setAvatar(!avatar)} aria-pressed={avatar} aria-label="Analyst avatar" title="Switch between photo and analyst avatar">
                <span><ScanFace size={18} aria-hidden="true" /> Switch view</span>
              </button>
            </div>
            <figcaption><span>OpenSOC SEA-NREN</span><span><MapPin size={14} aria-hidden="true" /> Malaysia</span></figcaption>
          </figure>
        </div>
        <div className="hero-footer">
          <div className="socials" aria-label="Professional profiles and email">
            <a href={profiles.github} aria-label="GitHub" title="GitHub"><CodeXml size={17} aria-hidden="true" /></a>
            <a href={profiles.linkedin} aria-label="LinkedIn" title="LinkedIn"><ContactRound size={17} aria-hidden="true" /></a>
            <a href={'mailto:' + profiles.email} aria-label="Email" title="Email"><Mail size={17} aria-hidden="true" /></a>
          </div>
          <RadarCompanion hero={hero} />
          <a className="section-jump" href="#about">About me</a>
        </div>
      </div>
    </section>
  );
}

export function Education() {
  return (
    <section className="shell section" id="education" aria-labelledby="education-heading">
      <div className="section-head"><h2 id="education-heading">Education<span>.</span></h2></div>
      <div className="education-grid">
        <article className="record-card">
          <div className="record-top"><GraduationCap size={24} aria-hidden="true" /><p className="meta">2024–2026</p></div>
          <h3>Bachelor of Information Technology (Honours) in Cyber Security</h3>
          <p>Universiti Poly-Tech Malaysia</p>
        </article>
        <article className="record-card">
          <div className="record-top"><GraduationCap size={24} aria-hidden="true" /><p className="meta">2022–2024</p></div>
          <h3>Diploma in Computer System and Networking</h3>
          <p>Kolej Poly-Tech MARA Alor Setar</p>
        </article>
      </div>
    </section>
  );
}

export function Experience() {
  return (
    <section className="section-band" id="experience" aria-labelledby="experience-heading">
      <div className="shell section">
        <div className="section-head"><h2 id="experience-heading">Experience<span>.</span></h2><p>Threat intelligence, software development, and infrastructure support.</p></div>
        <div className="experience-layout">
          <ol className="timeline">
            <li><p className="meta">Jul 2026 – Present</p><div><h3>OSINT &amp; Cyber Threat Intelligence Intern</h3><p className="organization">BitRanger Sdn. Bhd. · Penang</p><p>Monitored for leaked corporate data, coordinated phishing and impersonation takedowns, and reviewed external digital assets for security gaps.</p></div></li>
            <li><p className="meta">Jun 2026 – Present</p><div><h3>Freelance AI Engineer &amp; Software Developer</h3><p className="organization">Self-employed</p><p>Builds custom web applications, dashboards, and AI-assisted workflows for clients.</p></div></li>
            <li><p className="meta">Jul – Nov 2024</p><div><h3>IT Intern</h3><p className="organization">Kilang Beras Seri Merbok Sdn. Bhd. · Alor Setar</p><p>Supported workstation maintenance, troubleshooting, and day-to-day networking and server room operations.</p></div></li>
          </ol>
          <img className="experience-image" src="/assets/server-room.webp" alt="" width="960" height="1200" loading="lazy" />
        </div>
      </div>
    </section>
  );
}

export function Achievements() {
  return (
    <section className="shell section" id="achievements" aria-labelledby="achievements-heading">
      <div className="section-head"><h2 id="achievements-heading">Achievements<span>.</span></h2></div>
      <div className="achievement-grid">
        <article className="record-card">
          <div className="record-top"><Award size={24} aria-hidden="true" /><p className="meta">2026</p></div>
          <h3>Second place, MariaDB Hackathon</h3>
          <p>LekirraX</p>
        </article>
        <article className="record-card">
          <div className="record-top"><Award size={24} aria-hidden="true" /><p className="meta">Jul 2023</p></div>
          <h3>Best Student Award</h3>
          <p>Diploma in Computer System and Networking</p>
        </article>
        <article className="record-card">
          <div className="record-top"><ShieldCheck size={24} aria-hidden="true" /><p className="meta">2026</p></div>
          <h3>Google Cybersecurity Professional Certificate</h3>
          <p><a href="https://www.coursera.org/account/accomplishments/professional-cert/Z48C00YN499Y">View certificate on Coursera</a></p>
        </article>
      </div>
    </section>
  );
}

export function Research() {
  return (
    <section className="section-band" id="research" aria-labelledby="research-heading">
      <div className="shell section">
        <div className="section-head"><h2 id="research-heading">Research focus<span>.</span></h2></div>
        <div className="research-grid">
          <article className="research-card">
            <Radar size={26} aria-hidden="true" />
            <div><h3>Open-source threat intelligence</h3><p>Using public indicators to piece together a wider threat picture. My final-year project, LekirraX, brings collection, classification, and visualization into one workflow.</p></div>
          </article>
          <article className="research-card">
            <ShieldCheck size={26} aria-hidden="true" />
            <div><h3>Honeypots and defensive monitoring</h3><p>Studying the activity that reaches an exposed service. I use a controlled Cowrie lab to collect telemetry and explore how it can inform defensive monitoring.</p></div>
          </article>
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-heading">
      <div className="shell section contact-inner">
        <div>
          <p className="eyebrow">Contact</p>
          <h2 id="contact-heading">Let’s talk security<span>.</span></h2>
          <p>Open to security analyst roles, cybersecurity research, and project collaborations.</p>
        </div>
        <div className="contact-links">
          <a className="button button-primary" href={'mailto:' + profiles.email}><Mail size={17} aria-hidden="true" /> Email me</a>
          <a className="button button-outline" href={profiles.linkedin}>LinkedIn</a>
          <a className="button button-outline" href={profiles.github}>GitHub</a>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <p>© 2026 Muhammad Hanif</p>
        <a href={profiles.resume}>Résumé</a>
        <a href="#home">Back to top</a>
      </div>
    </footer>
  );
}
