import { useEffect, useState } from 'react';
import {
  ArrowUpRight, Award, ChartNoAxesColumnIncreasing, Crosshair, FileText, FolderGit2,
  GraduationCap, Mail, MapPin, Radar, Trophy, User,
} from 'lucide-react';
import { achievements, disciplines, openTo, profile, projects } from './data';
import { CountUp, GithubIcon, LinkedinIcon, icons, useReveal } from './ui';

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

      <address className="identity reveal">
        <span className="id-label"><User size={15} /> IDENTITY & CONTACT</span>
        <div className="id-item"><span className="sq-icon"><MapPin size={14} /></span><div><small>LOCATION</small><strong>{profile.location}</strong></div></div>
        <a className="id-item" href={'mailto:' + profile.email}><span className="sq-icon"><Mail size={14} /></span><div><small>EMAIL</small><strong>{profile.email}</strong></div></a>
        <a className="id-item" href={profile.github} target="_blank" rel="noreferrer"><span className="sq-icon"><GithubIcon size={14} /></span><div><small>GITHUB</small><strong>{profile.githubLabel}</strong></div><ArrowUpRight size={13} className="id-arrow" /></a>
        <a className="id-item" href={profile.linkedin} target="_blank" rel="noreferrer"><span className="sq-icon"><LinkedinIcon size={14} /></span><div><small>LINKEDIN</small><strong>{profile.linkedinLabel}</strong></div><ArrowUpRight size={13} className="id-arrow" /></a>
        <a className="id-item" href={profile.resume} target="_blank" rel="noreferrer"><span className="sq-icon"><FileText size={14} /></span><div><small>RESUME</small><strong>View résumé</strong></div><ArrowUpRight size={13} className="id-arrow" /></a>
      </address>
    </section>
  );
}
