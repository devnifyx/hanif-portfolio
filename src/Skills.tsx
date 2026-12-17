import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type WheelEvent } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, CodeXml, FolderGit2, Layers, Wrench } from 'lucide-react';
import { projects, skillDomains } from './data';
import { CountUp, SectionHead, icons, useReveal } from './ui';
import { ToolIcon } from './ToolIcon';

const totalSkills = new Set(skillDomains.flatMap(d => d.tools.map(t => t.name))).size;

export function Skills() {
  const ref = useReveal<HTMLElement>();
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev' | null>(null);
  const d = skillDomains[active];
  const Icon = icons[d.icon];
  const total = skillDomains.length;
  const go = (index: number, dir?: 'next' | 'prev') => {
    const target = (index + total) % total;
    if (target === active) return;
    setDirection(dir ?? (target > active ? 'next' : 'prev'));
    setActive(target);
  };
  const step = (n: number) => go(active + n, n > 0 ? 'next' : 'prev');

  // Swipe the panel sideways (touch and pen), or scroll sideways on a trackpad, to change domain.
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const lastWheel = useRef(0);
  const onPointerDown = (e: PointerEvent) => {
    swipe.current = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
  };
  const onWheel = (e: WheelEvent) => {
    if (Math.abs(e.deltaX) < 30 || Math.abs(e.deltaX) < Math.abs(e.deltaY) * 1.4) return;
    const now = performance.now();
    if (now - lastWheel.current < 650) return; // one domain per gesture
    lastWheel.current = now;
    step(e.deltaX > 0 ? 1 : -1);
  };
  const onTabKey = (e: KeyboardEvent) => {
    const next = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: total - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    go(next);
    requestAnimationFrame(() => trackRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track || track.scrollWidth <= track.clientWidth) return;

    const selected = track.children[active];
    const tabBounds = selected.getBoundingClientRect();
    const trackBounds = track.getBoundingClientRect();
    const tabCenter = tabBounds.left + tabBounds.width / 2;
    const trackCenter = trackBounds.left + trackBounds.width / 2;
    // Scroll only the tabs so the page stays at the same vertical position.
    track.scrollTo({ left: track.scrollLeft + tabCenter - trackCenter });
  }, [active]);

  return (
    <section ref={ref} className="sec" id="skills" aria-labelledby="skills-title">
      <SectionHead id="skills-title" num="03" title="TECHNICAL SKILLS" sub="LANGUAGES · FRAMEWORKS · SECURITY TOOLS" icon={CodeXml} />

      <div className="stack-head reveal">
        <div>
          <p className="mono-xs accent-text">// &lt;/&gt; TECHNICAL STACK</p>
          <p className="stack-title">Stack &amp; <em>Tools</em></p>
          <p className="muted">Technologies, frameworks, security tools and platforms I use to investigate, monitor and build.</p>
        </div>
        <div className="stack-stats">
          <div><Layers size={14} /><strong><CountUp value={String(skillDomains.length).padStart(2, '0')} /></strong><small>DOMAINS</small></div>
          <div><Wrench size={14} /><strong><CountUp value={totalSkills + '+'} /></strong><small>SKILLS</small></div>
          <div><FolderGit2 size={14} /><strong><CountUp value={String(projects.length).padStart(2, '0')} /></strong><small>PROJECTS</small></div>
        </div>
      </div>

      <div className="domain-tabs reveal">
        <button type="button" className="round-btn" aria-label="Previous domain" onClick={() => step(-1)}><ChevronLeft size={16} /></button>
        <div ref={trackRef} className="domain-track" role="tablist" aria-label="Skill domains" onKeyDown={onTabKey}>
          {skillDomains.map((s, i) => {
            const I = icons[s.icon];
            return (
              <button key={s.title} role="tab" type="button" aria-selected={i === active} aria-controls="domain-panel" tabIndex={i === active ? 0 : -1} className="domain-tab" onClick={() => go(i)}>
                <I size={18} /><span>{s.short}</span>
              </button>
            );
          })}
        </div>
        <button type="button" className="round-btn" aria-label="Next domain" onClick={() => step(1)}><ChevronRight size={16} /></button>
      </div>

      <div id="domain-panel" role="tabpanel" className={'domain-panel swap-in' + (direction ? ' slide-' + direction : '')} key={d.title}
        onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { swipe.current = null; }} onWheel={onWheel}>
        <div className="domain-img">
          <img src={d.image} alt="" loading="lazy" />
          <span className="mono-xs dim dm-l">MODULE // {String(active + 1).padStart(2, '0')}</span>
          <span className="mono-xs accent-text dm-r">● ACTIVE</span>
        </div>
        <div className="domain-body">
          <p className="mono-xs accent-text">DOMAIN {String(active + 1).padStart(2, '0')}</p>
          <h3><Icon size={22} className="accent-text" /> {d.title}</h3>
          <p className="muted">{d.detail}</p>
          <div className="domain-cols">
            <div>
              <p className="col-label"><span className="dot" /> Tools &amp; Technologies</p>
              <ul className="tool-grid">
                {d.tools.map(t => (
                  <li key={t.name}><ToolIcon name={t.name} tone={t.tone} />{t.name}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="col-label"><span className="dot" /> Used in Projects</p>
              <ul className="used-list">
                {d.projects.map(p => (
                  <li key={p.name}>
                    <a href="#work"><span className="sq-icon"><FolderGit2 size={13} /></span><span><strong>{p.name}</strong><small>{p.note}</small></span><ArrowUpRight size={13} /></a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <div className="dots" aria-hidden="true">
        {skillDomains.map((_, i) => <span key={i} className={i === active ? 'on' : ''} />)}
      </div>
      <p className="swipe-hint mono-xs dim" aria-hidden="true">← SWIPE TO CHANGE DOMAIN →</p>
    </section>
  );
}
