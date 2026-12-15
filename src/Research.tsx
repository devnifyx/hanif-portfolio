import { ArrowUpRight, Building2, Calendar, FlaskConical, Microscope, Play, Route, Trophy } from 'lucide-react';
import { journey, journeyStats, research } from './data';
import { CountUp, SectionHead, useReveal } from './ui';
import { openTour } from './TourDialog';

const factIcons = [Building2, Route, Trophy];

export function Research() {
  const ref = useReveal<HTMLElement>();
  const f = research.featured;
  return (
    <section ref={ref} className="sec" id="research" aria-labelledby="research-title">
      <SectionHead id="research-title" num="07" title="RESEARCH & PUBLICATIONS" sub="PAPERS · PROJECTS · RESEARCH WORK" icon={Microscope} />

      <article className="paper reveal">
        <div className="paper-art">
          <span className="paper-tag l">THREAT</span>
          <span className="paper-tag r">OSINT // CTI</span>
          <img src={f.image} alt="" loading="lazy" />
        </div>
        <div className="paper-body">
          <div className="paper-meta">
            <span className="tag-chip">{f.meta}</span>
            <span className="mono-xs dim"><Calendar size={12} /> {f.date}</span>
          </div>
          <h3>{f.title}</h3>
          <p className="muted">{f.summary}</p>
          <dl className="paper-facts">
            {f.facts.map((x, i) => {
              const I = factIcons[i];
              return <div key={x.label}><dt><I size={13} /> {x.label}</dt><dd>{x.value}</dd></div>;
            })}
          </dl>
          {f.tour && <a className="btn-solid" href={f.tour} onClick={e => openTour(e, 'LekirraX', f.tour!)}><Play size={14} /> WATCH THE LEKIRRAX TOUR</a>}
        </div>
      </article>

      <SectionHead num="" title="ONGOING RESEARCH SYSTEMS" sub="ACTIVE RESEARCH · PROTOTYPES · DEVELOPMENT" icon={FlaskConical} />
      <div className="ongoing">
        {research.ongoing.map(o => (
          <article key={o.title} className="ongoing-card reveal">
            <div className="og-img"><img src={o.image} alt="" loading="lazy" /></div>
            <div className="og-body">
              <div className="og-top"><span className="pill live">ACTIVE RESEARCH</span><span className="mono-xs dim">{o.num}</span></div>
              <h3>{o.title}</h3>
              <p className="accent-text small">{o.sub}</p>
              <p className="muted small">{o.detail}</p>
              <a
                className="og-link"
                href="#work"
                title={'Open ' + o.project + ' in Projects'}
                aria-label={'Open the related project: ' + o.project}
                onClick={() => dispatchEvent(new CustomEvent('portfolio:project', { detail: o.project }))}
              ><ArrowUpRight size={14} /></a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Journey() {
  const ref = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="sec" id="journey" aria-labelledby="journey-title">
      <SectionHead id="journey-title" num="08" title="THE JOURNEY" sub="ACADEMIC & ENGINEERING MILESTONES" icon={Route} />
      <div className="journey">
        <span className="journey-rail" aria-hidden="true" />
        {journey.map(j => (
          <div key={j.year} className="j-year reveal">
            <span className="j-dot" aria-hidden="true" />
            <h3 className="j-big">{j.year}</h3>
            <ul>
              {j.items.map(item => (
                <li key={item}><span>{item}</span><ArrowUpRight size={14} /></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="j-stats reveal">
        {journeyStats.map(s => (
          <div key={s.label}><strong><CountUp value={s.value} /></strong><small>{s.label}</small></div>
        ))}
      </div>
    </section>
  );
}
