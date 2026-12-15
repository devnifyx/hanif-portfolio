import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Clock, Copy, FileText, Mail, MapPin, MessageCircle, Radio } from 'lucide-react';
import { profile } from './data';
import { GithubIcon, LinkedinIcon, SectionHead, useReveal } from './ui';

// Rough continent blobs: [lat, lon, radius in degrees]
const land: [number, number, number][] = [
  [48, -100, 22], [62, -120, 14], [56, -75, 12], [20, -100, 10], [12, -85, 5], [-10, -58, 16], [-30, -64, 10], [-45, -70, 5],
  [50, 12, 11], [62, 25, 12], [42, 0, 6], [40, 25, 6], [8, 20, 20], [22, 10, 14], [-18, 26, 13], [-30, 24, 7], [5, 40, 7],
  [48, 80, 26], [62, 110, 20], [66, 150, 12], [30, 105, 16], [22, 78, 11], [28, 48, 9], [15, 102, 6], [4, 102, 4],
  [0, 112, 5], [-3, 120, 5], [-5, 140, 5], [36, 138, 4], [-25, 134, 13], [-35, 145, 6], [72, -40, 9], [64, -18, 3],
];

const deg = Math.PI / 180;
const vec = (lat: number, lon: number): [number, number, number] =>
  [Math.cos(lat * deg) * Math.cos(lon * deg), Math.sin(lat * deg), Math.cos(lat * deg) * Math.sin(lon * deg)];

const home = vec(3.14, 101.69);
const cities = [vec(51.5, -0.1), vec(35.7, 139.7), vec(-33.9, 151.2), vec(25.2, 55.3), vec(1.35, 103.8), vec(37.8, -122.4)];

function arcPoints(a: number[], b: number[], n = 48) {
  const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const om = Math.acos(Math.min(1, Math.max(-1, dot)));
  const s = Math.sin(om) || 1;
  const lift = 0.06 + om * 0.12;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const k1 = Math.sin((1 - t) * om) / s, k2 = Math.sin(t * om) / s;
    const h = 1 + lift * Math.sin(Math.PI * t);
    return [(a[0] * k1 + b[0] * k2) * h, (a[1] * k1 + b[1] * k2) * h, (a[2] * k1 + b[2] * k2) * h];
  });
}
const arcs = cities.map(c => arcPoints(home, c));

function Globe() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext('2d')!;
    // Large monitors zoom the page (see --z in styles.css); draw the canvas at that density so it stays sharp.
    let pageZoom = 1;
    const readZoom = () => { pageZoom = parseFloat(getComputedStyle(document.documentElement).zoom) || 1; };
    readZoom();
    addEventListener('resize', readZoom);
    const N = 3200;
    const pts: { v: [number, number, number]; land: boolean }[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      const x = Math.cos(th) * r, z = Math.sin(th) * r;
      const lat = Math.asin(y) / deg;
      const lon = Math.atan2(z, x) / deg;
      const isLand = land.some(([la, lo, rad]) => {
        let dLon = lon - lo;
        if (dLon > 180) dLon -= 360; if (dLon < -180) dLon += 360;
        return (lat - la) ** 2 + (dLon * Math.cos(la * deg)) ** 2 < rad * rad;
      });
      pts.push({ v: [x, y, z], land: isLand });
    }
    const grid: [number, number, number][][] = [];
    for (let la = -60; la <= 60; la += 30) grid.push(Array.from({ length: 73 }, (_, i) => vec(la, i * 5 - 180)));
    for (let lo = -180; lo < 180; lo += 30) grid.push(Array.from({ length: 37 }, (_, i) => vec(i * 5 - 90, lo)));

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, visible = true, drag = 0, dragging = false, lastX = 0;
    const start = performance.now();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); });
    io.observe(c);

    const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; c.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (!dragging) return; drag += (e.clientX - lastX) * 0.008; lastX = e.clientX; if (reduce) draw(performance.now()); };
    const up = () => { dragging = false; };
    c.addEventListener('pointerdown', down);
    c.addEventListener('pointermove', move);
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);

    function draw(now: number) {
      const dpr = Math.min(devicePixelRatio * pageZoom, 3);
      const w = c.clientWidth, h = c.clientHeight;
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.4, cx = w / 2, cy = h / 2;
      const t = (now - start) / 1000;
      const rot = -0.15 + (reduce ? 0 : Math.sin(t * 0.12) * 0.75) - drag;
      const tilt = 0.28;
      const cosR = Math.cos(rot), sinR = Math.sin(rot), cosT = Math.cos(tilt), sinT = Math.sin(tilt);
      const P = (v: number[]): [number, number, number] => {
        const x1 = v[0] * cosR - v[2] * sinR;
        const z1 = v[0] * sinR + v[2] * cosR;
        const y1 = v[1] * cosT - z1 * sinT;
        const z2 = v[1] * sinT + z1 * cosT;
        return [cx + x1 * R, cy - y1 * R, z2];
      };

      // body (the outer glow is CSS, so it is never clipped by the canvas edge)
      const body = ctx.createRadialGradient(cx - R * .32, cy - R * .38, 0, cx - R * .1, cy - R * .1, R * 1.12);
      body.addColorStop(0, 'rgba(46,140,70,.62)');
      body.addColorStop(.18, 'rgba(34,110,56,.6)');
      body.addColorStop(.38, 'rgba(20,72,38,.72)');
      body.addColorStop(.58, 'rgba(12,44,24,.84)');
      body.addColorStop(.78, 'rgba(7,26,14,.92)');
      body.addColorStop(1, 'rgba(4,14,8,.97)');
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      // soft limb light along the edge
      const limb = ctx.createRadialGradient(cx, cy, R * .78, cx, cy, R);
      limb.addColorStop(0, 'rgba(57,231,95,0)');
      limb.addColorStop(.7, 'rgba(57,231,95,.05)');
      limb.addColorStop(1, 'rgba(57,231,95,.16)');
      ctx.fillStyle = limb;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

      // graticule
      ctx.lineWidth = 0.6;
      for (const line of grid) {
        let prev: [number, number, number] | null = null;
        for (const v of line) {
          const p = P(v);
          if (prev && prev[2] > 0 && p[2] > 0) {
            ctx.strokeStyle = `rgba(57,231,95,${0.05 + p[2] * 0.09})`;
            ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
          }
          prev = p;
        }
      }

      // dots
      for (const pt of pts) {
        const [sx, sy, z] = P(pt.v);
        if (z < 0) continue;
        if (pt.land) {
          ctx.fillStyle = `rgba(125,255,155,${0.3 + z * 0.7})`;
          ctx.beginPath(); ctx.arc(sx, sy, 0.9 + z * 0.7, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = `rgba(57,231,95,${0.05 + z * 0.12})`;
          ctx.fillRect(sx - .5, sy - .5, 1, 1);
        }
      }

      // rim
      ctx.strokeStyle = 'rgba(57,231,95,.45)'; ctx.lineWidth = 1;
      ctx.shadowColor = 'rgba(57,231,95,.8)'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;

      // connection arcs
      arcs.forEach((arc, i) => {
        const proj = arc.map(P);
        ctx.lineWidth = 1;
        for (let k = 1; k < proj.length; k++) {
          const a = proj[k - 1], b = proj[k];
          if (a[2] < -0.05 || b[2] < -0.05) continue;
          ctx.strokeStyle = `rgba(57,231,95,${0.18 + Math.max(0, b[2]) * 0.3})`;
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        }
        const head = ((t * 0.35 + i * 0.19) % 1);
        const hi = Math.floor(head * (proj.length - 1));
        ctx.lineWidth = 2;
        ctx.shadowColor = '#39ff14'; ctx.shadowBlur = 10;
        for (let k = Math.max(1, hi - 8); k <= hi; k++) {
          const a = proj[k - 1], b = proj[k];
          if (a[2] < -0.05 || b[2] < -0.05) continue;
          ctx.strokeStyle = `rgba(160,255,180,${(1 - (hi - k) / 8) * 0.9})`;
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        }
        ctx.shadowBlur = 0;
        const end = proj[proj.length - 1];
        if (end[2] > 0) {
          ctx.fillStyle = 'rgba(160,255,180,.9)';
          ctx.beginPath(); ctx.arc(end[0], end[1], 2.2, 0, Math.PI * 2); ctx.fill();
        }
      });

      // home marker
      const hp = P(home);
      if (hp[2] > 0) {
        const pulse = (t % 1.8) / 1.8;
        ctx.strokeStyle = `rgba(57,255,20,${1 - pulse})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(hp[0], hp[1], 4 + pulse * 20, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#d9ffe2';
        ctx.shadowColor = '#39ff14'; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(hp[0], hp[1], 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(57,231,95,.7)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(hp[0] + 6, hp[1] - 6); ctx.lineTo(hp[0] + 26, hp[1] - 26); ctx.stroke();
        ctx.fillStyle = 'rgba(5,10,7,.82)';
        ctx.beginPath(); ctx.roundRect(hp[0] + 26, hp[1] - 46, 112, 38, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(217,255,226,.95)';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText('KUALA LUMPUR', hp[0] + 34, hp[1] - 31);
        ctx.fillStyle = 'rgba(57,231,95,.85)';
        ctx.font = '500 9px "JetBrains Mono", monospace';
        ctx.fillText('3.14°N 101.69°E', hp[0] + 34, hp[1] - 16);
      }
    }
    function loop() {
      cancelAnimationFrame(raf);
      const frame = (now: number) => {
        draw(now);
        if (visible && !reduce) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    }
    loop();
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move);
      c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up);
      removeEventListener('resize', readZoom);
    };
  }, []);

  return <canvas ref={canvas} className="globe-canvas" aria-hidden="true" />;
}

function LocalTime() {
  const fmt = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date());
  const [now, setNow] = useState(fmt);
  useEffect(() => { const t = setInterval(() => setNow(fmt()), 1000); return () => clearInterval(t); }, []);
  return <>{now}</>;
}

export function Contact() {
  const ref = useReveal<HTMLElement>();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard blocked: the mailto link still works */ }
  };

  const channels = [
    { label: 'GITHUB', value: profile.githubLabel, href: profile.github, icon: <GithubIcon size={16} /> },
    { label: 'LINKEDIN', value: 'in/muhammad-hanif04', href: profile.linkedin, icon: <LinkedinIcon size={16} /> },
    { label: 'RÉSUMÉ', value: 'View / download CV', href: profile.resume, icon: <FileText size={16} /> },
  ];

  return (
    <section ref={ref} className="sec contact" id="contact" aria-labelledby="contact-title">
      <SectionHead id="contact-title" num="09" title="LET'S CONNECT" sub="DIRECT CHANNELS · COLLABORATION" icon={MessageCircle} />
      <div className="contact-grid">
        <div className="contact-copy reveal">
          <div className="contact-kicker">
            <span className="chip">&gt; GET IN TOUCH</span>
            <span className="pill live">● OPEN TO OPPORTUNITIES</span>
          </div>
          <p className="contact-big">Let’s build<br />the next<br />generation<br />of <em>security.</em></p>
          <p className="muted contact-lead">
            Open to security analyst roles, cybersecurity research, and project collaborations. The fastest way to reach me is email.
          </p>

          <div className="email-card">
            <span className="sq-icon lg"><Mail size={18} /></span>
            <div className="email-text">
              <small>EMAIL // PRIMARY CHANNEL</small>
              <a href={'mailto:' + profile.email}>{profile.email}</a>
            </div>
            <button type="button" className="copy-btn" onClick={copy} aria-label="Copy email address">
              {copied ? <><Check size={14} /> COPIED</> : <><Copy size={14} /> COPY</>}
            </button>
            <a className="send-btn" href={'mailto:' + profile.email}>SEND <ArrowUpRight size={14} /></a>
          </div>

          <div className="channel-grid">
            {channels.map(ch => (
              <a key={ch.label} className="channel" href={ch.href} target="_blank" rel="noreferrer">
                <span className="sq-icon">{ch.icon}</span>
                <span className="channel-text"><small>{ch.label}</small><strong>{ch.value}</strong></span>
                <ArrowUpRight size={14} className="channel-arrow" />
              </a>
            ))}
          </div>
        </div>

        <div className="globe-col reveal">
          <div className="globe-wrap">
            <span className="orbit o1" /><span className="orbit o2" />
            <Globe />
            <span className="globe-base" aria-hidden="true" />
            <a className="float-chip c1" href={profile.github} target="_blank" rel="noreferrer"><span className="sq-icon"><GithubIcon size={13} /></span><span>GITHUB //<br /><b>CONNECTED</b></span></a>
            <a className="float-chip c2" href={profile.linkedin} target="_blank" rel="noreferrer"><span className="sq-icon"><LinkedinIcon size={13} /></span><span>LINKEDIN //<br /><b>ACTIVE</b></span></a>
            <a className="float-chip c3" href={'mailto:' + profile.email}><span className="sq-icon"><Mail size={13} /></span><span>EMAIL //<br /><b>OPEN</b></span></a>
          </div>
          <div className="globe-hud">
            <div><MapPin size={13} /><small>BASE</small><strong>{profile.location}</strong></div>
            <div><Clock size={13} /><small>LOCAL TIME</small><strong><LocalTime /></strong></div>
            <div><Radio size={13} /><small>STATUS</small><strong className="accent-text">Online</strong></div>
          </div>
          <p className="globe-hint mono-xs dim">DRAG TO ROTATE</p>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <span>© 2026 {profile.name.toUpperCase()} — ALL RIGHTS RESERVED</span>
      <span>BUILT WITH INTENT · MALAYSIA</span>
    </footer>
  );
}
