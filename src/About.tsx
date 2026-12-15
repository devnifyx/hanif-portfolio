import { useEffect, useState } from 'react';
import {
  ArrowUpRight, Award, ChartNoAxesColumnIncreasing, Crosshair, FileText, FolderGit2,
  GraduationCap, Mail, MapPin, Radar, Trophy, User,
} from 'lucide-react';
import { achievements, disciplines, openTo, profile, projects } from './data';
import { CountUp, GithubIcon, LinkedinIcon, icons, useReveal } from './ui';

const identityLinks = [
  { label: 'GitHub', href: profile.github, Icon: GithubIcon },
  { label: 'LinkedIn', href: profile.linkedin, Icon: LinkedinIcon },
  { label: 'Résumé', href: profile.resume, Icon: FileText },
];

function Typed({ text }: { text: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= text.length) return;
    const t = setTimeout(() => setN(n + 1), 70);
    return () => clearTimeout(t);
  }, [n, text]);
  return <span className="accent">{text.slice(0, n)}<span className="caret" aria-hidden="true">|</span></span>;
}

export function About() {
  const ref = useReveal<HTMLElement>();
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setTyping(true); io.disconnect(); } }, { threshold: .3 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);

  return (
    <section ref={ref} className="sec" id="about" aria-labelledby="about-heading">
      <div className="about-top reveal">
        <span className="sec-num big">01</span>
        <span className="mono-sm">ABOUT</span>
        <span className="about-top-line" />
        <span className="mono-xs dim">// GET TO KNOW ME</span>
      </div>
      <div className="about-grid">
        <div className="about-copy reveal">
          <span className="chip">&gt; WHO AM I?</span>
          <h2 id="about-heading" className="about-title">
            I don’t just watch.<br />I trace <span className="sr-only">threats.</span>
            <span aria-hidden="true">{typing ? <Typed text="threats." /> : <span className="caret">|</span>}</span>
          </h2>
          <p className="lead">
            Cybersecurity graduate based in Malaysia, interested in the clues that connect a suspicious domain, a network event, or a public report to a wider threat. I built LekirraX to bring those clues together, and a honeypot lab to study what actually reaches an exposed service.
          </p>
          <ul className="discipline-grid">
            {disciplines.map(d => {
              const Icon = icons[d.icon];
              return <li key={d.title}><span className="d-icon"><Icon size={18} /></span>{d.title}</li>;
            })}
          </ul>
        </div>

        <div className="about-photo reveal">
          <img src="/assets/security-workstation.webp" alt="" width="960" height="1200" loading="lazy" />
          <span className="photo-glow" />
        </div>

        <aside className="glance reveal" aria-label="Profile at a glance">
          <div className="glance-head">
            <span className="sq-icon"><ChartNoAxesColumnIncreasing size={15} /></span>
            <span className="mono-sm">AT A GLANCE</span>
            <span className="pill live">● AVAILABLE</span>
          </div>
          <div className="glance-card wide">
            <span className="sq-icon"><GraduationCap size={15} /></span>
            <div><small>BACHELOR OF IT (HONS)</small><strong>Cyber Security (2024–2026)</strong></div>
          </div>
          <div className="glance-row">
            <div className="glance-card stat"><span className="sq-icon"><FolderGit2 size={15} /></span><strong><CountUp value={String(projects.length)} /></strong><small>PROJECTS</small></div>
            <div className="glance-card stat"><span className="sq-icon"><Trophy size={15} /></span><strong><CountUp value={String(achievements.length)} /></strong><small>AWARDS & CERTS</small></div>
          </div>
          <div className="glance-row">
            <div className="glance-card stat"><span className="sq-icon"><Award size={15} /></span><strong><CountUp value="16" /></strong><small>CTF CHALLENGES</small></div>
            <div className="glance-card stat"><span className="sq-icon"><Radar size={15} /></span><strong className="sm">Threat Intel</strong><small>DOMAIN</small></div>
          </div>
          <div className="glance-card list">
            <div><span><Crosshair size={13} /> FOCUS</span><span className="pill">OSINT & CTI</span></div>
            <div className="open-to">
              <span><User size={13} /> OPEN TO ROLES</span>
              <ul>{openTo.map(r => <li key={r} className="pill">{r}</li>)}</ul>
            </div>
          </div>
        </aside>
      </div>

      <section className="identity reveal" aria-labelledby="identity-heading">
        <div className="identity-head">
          <h3 id="identity-heading"><User size={15} aria-hidden="true" /> Identity &amp; Contact</h3>
          <span className="id-location"><MapPin size={13} aria-hidden="true" /> {profile.location}</span>
        </div>
        <address className="identity-links">
          <a className="id-link id-email" href={'mailto:' + profile.email}>
            <span className="sq-icon" aria-hidden="true"><Mail size={15} /></span>
            <span className="id-email-text"><small>Email</small><strong>{profile.email}</strong></span>
            <ArrowUpRight size={14} className="id-arrow" aria-hidden="true" />
          </a>
          {identityLinks.map(({ label, href, Icon }) => (
            <a key={label} className="id-link id-profile" href={href} target="_blank" rel="noreferrer">
              <span className="sq-icon" aria-hidden="true"><Icon size={15} /></span>
              <span>{label}</span>
            </a>
          ))}
        </address>
      </section>
    </section>
  );
}
