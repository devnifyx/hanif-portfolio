import { useState } from 'react';
import { ArrowUpRight, Calendar, ChevronLeft, ChevronRight, Tag, Trophy } from 'lucide-react';
import { achievements } from './data';
import { SectionHead, icons, useReveal } from './ui';

export function Achievements() {
  const ref = useReveal<HTMLElement>();
  const [active, setActive] = useState(0);
  const n = achievements.length;
  const step = (d: number) => setActive((active + d + n) % n);

  return (
    <section ref={ref} className="sec" id="achievements" aria-labelledby="ach-title">
      <SectionHead id="ach-title" num="06" title="ACHIEVEMENTS" sub="RECOGNITIONS · AWARDS · CERTIFICATES" icon={Trophy} />
      <div className="ach-wrap reveal">
        <button type="button" className="round-btn" aria-label="Previous achievement" onClick={() => step(-1)}><ChevronLeft size={16} /></button>
        <div className="ach-track">
          {achievements.map((a, i) => {
            const Icon = icons[a.icon];
            const pos = (i - active + n) % n;
            const slot = pos === 0 ? 'center' : pos === 1 ? 'right' : 'left';
            return (
              <article key={a.title} className={'ach-card ' + slot} onClick={() => setActive(i)}>
                <div className="ach-top">
                  <span className="ach-icon"><Icon size={18} /></span>
                  <span className="ach-num">{a.num}</span>
                </div>
                <span className="tag-chip"><Calendar size={11} /> {a.year}</span>
                <h3>{a.title}</h3>
                <p className="mono-xs accent-text">{a.event} <span className="dim">·</span> {a.host}</p>
                <p className="muted small">{a.detail}</p>
                <div className="ach-foot">
                  {a.href
                    ? <a className="tag-chip" href={a.href} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}><ArrowUpRight size={11} /> {a.tag}</a>
                    : <span className="tag-chip"><Tag size={11} /> {a.tag}</span>}
                  <span className="ach-mark" aria-hidden="true"><Icon size={13} /></span>
                </div>
              </article>
            );
          })}
        </div>
        <button type="button" className="round-btn" aria-label="Next achievement" onClick={() => step(1)}><ChevronRight size={16} /></button>
      </div>
      <div className="dots">
        {achievements.map((a, i) => <button key={a.title} type="button" aria-label={'Show ' + a.title} className={i === active ? 'on' : ''} onClick={() => setActive(i)} />)}
      </div>
    </section>
  );
}
