import { useEffect, useRef } from 'react';
import { ArrowUpRight, FileText, Mail, MessageCircle } from 'lucide-react';
import { profile } from './data';
import { GithubIcon, LinkedinIcon, SectionHead, useReveal } from './ui';

// Rough continent blobs: [lat, lon, radius in degrees]
const land: [number, number, number][] = [
  [48, -100, 22], [62, -120, 14], [20, -100, 10], [-12, -58, 16], [-32, -64, 10],
  [50, 12, 11], [62, 30, 12], [8, 20, 20], [-18, 26, 13], [48, 80, 26], [60, 110, 18],
  [30, 105, 16], [22, 78, 11], [4, 108, 7], [-2, 118, 6], [-25, 134, 13], [64, -42, 8],
];

function Globe() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext('2d')!;
    const N = 3000;
    const pts: { x: number; y: number; z: number; land: boolean; home: boolean }[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      const x = Math.cos(th) * r, z = Math.sin(th) * r;
      const lat = Math.asin(y) * 180 / Math.PI;
      const lon = Math.atan2(z, x) * 180 / Math.PI;
      const isLand = land.some(([la, lo, rad]) => {
        const dLat = lat - la; let dLon = lon - lo;
        if (dLon > 180) dLon -= 360; if (dLon < -180) dLon += 360;
        return dLat * dLat + (dLon * Math.cos(la * Math.PI / 180)) ** 2 < rad * rad;
      });
      const home = Math.abs(lat - 3.5) < 4 && Math.abs(lon - 102) < 6;
      pts.push({ x, y, z, land: isLand, home });
    }

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rot = -0.5, raf = 0, visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); });
    io.observe(c);

    function draw() {
      const dpr = Math.min(devicePixelRatio, 2);
      const w = c.clientWidth, h = c.clientHeight;
      if (c.width !== w * dpr) { c.width = w * dpr; c.height = h * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.42, cx = w / 2, cy = h / 2;
      const tilt = 0.32, cosR = Math.cos(rot), sinR = Math.sin(rot), cosT = Math.cos(tilt), sinT = Math.sin(tilt);

      const g = ctx.createRadialGradient(cx - R * .3, cy - R * .35, R * .1, cx, cy, R * 1.05);
      g.addColorStop(0, 'rgba(57,231,95,.28)');
      g.addColorStop(.7, 'rgba(10,40,20,.55)');
      g.addColorStop(1, 'rgba(57,231,95,.05)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(57,231,95,.55)'; ctx.lineWidth = 1.2;
      ctx.shadowColor = '#39e75f'; ctx.shadowBlur = 24; ctx.stroke(); ctx.shadowBlur = 0;

      let homeXY: [number, number] | null = null;
      for (const p of pts) {
        const x1 = p.x * cosR - p.z * sinR;
        const z1 = p.x * sinR + p.z * cosR;
        const y1 = p.y * cosT - z1 * sinT;
        const z2 = p.y * sinT + z1 * cosT;
        if (z2 < -0.05) continue;
        const sx = cx + x1 * R, sy = cy - y1 * R;
        const a = 0.25 + z2 * 0.75;
        if (p.home) { homeXY = homeXY ?? [sx, sy]; }
        if (p.land) {
          ctx.fillStyle = `rgba(125,255,155,${a})`;
          ctx.fillRect(sx - 1.1, sy - 1.1, 2.2, 2.2);
        } else {
          ctx.fillStyle = `rgba(57,231,95,${a * 0.38})`;
          ctx.fillRect(sx - .7, sy - .7, 1.4, 1.4);
        }
      }
      if (homeXY) {
        const t = (performance.now() / 1000) % 1.6 / 1.6;
        ctx.strokeStyle = `rgba(57,255,20,${1 - t})`;
        ctx.beginPath(); ctx.arc(homeXY[0], homeXY[1], 4 + t * 16, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#b6ffc6';
        ctx.beginPath(); ctx.arc(homeXY[0], homeXY[1], 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    function loop() {
      cancelAnimationFrame(raf);
      const frame = () => {
        draw();
        if (!reduce) rot += 0.0025;
        if (visible && !reduce) raf = requestAnimationFrame(frame);
      };
      frame();
    }
    loop();
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  return <canvas ref={canvas} className="globe-canvas" aria-hidden="true" />;
}

export function Contact() {
  const ref = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="sec contact" id="contact" aria-labelledby="contact-title">
      <SectionHead id="contact-title" num="09" title="LET'S CONNECT" sub="DIRECT CHANNELS · COLLABORATION" icon={MessageCircle} />
      <div className="contact-grid">
        <div className="contact-copy reveal">
          <p className="contact-big">LET’S BUILD<br />THE NEXT<br />GENERATION<br />OF <em>security.</em></p>
          <p className="muted">
            Open to security analyst roles, cybersecurity research, and project collaborations. Reach me at <a className="accent-text" href={'mailto:' + profile.email}>{profile.email}</a>.
          </p>
        </div>
        <div className="globe-wrap reveal">
          <span className="orbit o1" /><span className="orbit o2" /><span className="orbit o3" />
          <Globe />
          <span className="globe-base" aria-hidden="true" />
          <a className="float-chip c1" href={profile.github} target="_blank" rel="noreferrer"><span className="sq-icon"><GithubIcon size={13} /></span><span>GITHUB //<br /><b>CONNECTED</b></span></a>
          <a className="float-chip c2" href={profile.linkedin} target="_blank" rel="noreferrer"><span className="sq-icon"><LinkedinIcon size={13} /></span><span>LINKEDIN //<br /><b>ACTIVE</b></span></a>
          <a className="float-chip c3" href={'mailto:' + profile.email}><span className="sq-icon"><Mail size={13} /></span><span>EMAIL //<br /><b>OPEN</b></span></a>
        </div>
      </div>
      <div className="contact-links reveal">
        <a href={'mailto:' + profile.email}><Mail size={14} /> EMAIL</a>
        <a href={profile.github} target="_blank" rel="noreferrer"><GithubIcon size={14} /> GITHUB</a>
        <a href={profile.linkedin} target="_blank" rel="noreferrer"><LinkedinIcon size={14} /> LINKEDIN</a>
        <a href={profile.resume} target="_blank" rel="noreferrer"><FileText size={14} /> RESUME <ArrowUpRight size={12} /></a>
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
