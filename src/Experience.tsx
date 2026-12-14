import { useState } from 'react';
import { Briefcase, Calendar, CircleCheck, MapPin, Radio, Terminal } from 'lucide-react';
import { experiences } from './data';
import { SectionHead, useReveal } from './ui';

export function Experience() {
  const ref = useReveal<HTMLElement>();
  const [active, setActive] = useState(0);
  const x = experiences[active];
  const done = x.status === 'COMPLETED';

  return (
    <section ref={ref} className="sec" id="experience" aria-labelledby="experience-title">
      <SectionHead id="experience-title" num="04" title="EXPERIENCE" sub="THREAT INTEL · ENGINEERING · IT OPERATIONS" icon={Briefcase} />

      <div className="xp-shell reveal">
        <div className="xp-banner">
          <span className="mono-xs"><Terminal size={13} className="accent-text" /> {x.banner}</span>
          <span className="mono-xs dim"><MapPin size={12} /> {x.mode} <span className="sep">|</span> <Calendar size={12} /> {x.period}</span>
        </div>

        <div className="xp-grid swap-in" key={x.key}>
          <div className="xp-photo">
            <span className="tag-chip"><Radio size={11} /> {x.imageLabel}</span>
            <img src={x.image} alt="" loading="lazy" />
            <div className="xp-photo-foot">
              <div><small>ORGANIZATION</small><strong>{x.org}</strong></div>
              <span className={'pill ' + (done ? '' : 'live')}>{done ? <CircleCheck size={11} /> : '●'} {x.status}</span>
            </div>
          </div>

          <div className="xp-main">
            <div className="xp-chips">
              <span className="tag-chip">{x.program}</span>
              <span className="tag-chip">{x.shortPeriod}</span>
            </div>
            <h3 className="xp-role">{x.roleA} <span className="accent">{x.roleB}</span></h3>
            <p className="mono-xs dim">{x.sub}</p>
            <p className="muted">{x.summary}</p>
            <div className="xp-pipe-head">
              <span className="mono-xs"><span className="dot" /> OPERATIONS PIPELINE</span>
              <span className="mono-xs dim">0{x.pipeline.length} CORE DOMAINS</span>
            </div>
            <ol className="xp-pipe">
              {x.pipeline.map((p, i) => (
                <li key={p.title}><span className="pipe-num">0{i + 1}</span><div><strong>{p.title}</strong><small>{p.note}</small></div></li>
              ))}
            </ol>
          </div>

          <div className="xp-side">
            <div className="xp-pipe-head">
              <span className="mono-xs"><span className="dot" /> ROLES</span>
              <span className="mono-xs dim">0{experiences.length} TOTAL</span>
            </div>
            <div className="xp-roles" role="tablist" aria-label="Choose a role">
              {experiences.map((e, i) => (
                <button key={e.key} type="button" role="tab" aria-selected={i === active} onClick={() => setActive(i)}>
                  <span className="sq-icon">{String(i + 1).padStart(2, '0')}</span>
                  <span><strong>{e.roleA} {e.roleB}</strong><small>{e.org}</small></span>
                </button>
              ))}
            </div>
            <p className="mono-xs dim xp-verified"><CircleCheck size={12} className="accent-text" /> Select a role to view its log</p>
          </div>
        </div>

        <div className="xp-log">
          <div className="xp-pipe-head">
            <span className="mono-xs"><span className="dot" /> ACTIVITY LOG</span>
            <span className={'pill ' + (done ? '' : 'live')}>{done ? 'PROGRAM COMPLETED' : 'IN PROGRESS'}</span>
          </div>
          <ol className="log-steps" key={x.key}>
            {x.log.map((l, i) => (
              <li key={l.title} className={l.last ? 'last' : ''} style={{ animationDelay: `${i * 140}ms` }}>
                <span className="log-dot">{l.last ? <CircleCheck size={12} /> : String(i + 1).padStart(2, '0')}</span>
                <strong>{l.title}</strong>
                <small>{l.note}</small>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
