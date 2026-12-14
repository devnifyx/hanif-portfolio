import { Award, BookOpen, GraduationCap, MapPin, School } from 'lucide-react';
import { education } from './data';
import { SectionHead, useReveal } from './ui';

export function Education() {
  const ref = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="sec" id="education" aria-labelledby="education-title">
      <SectionHead id="education-title" num="02" title="EDUCATION" sub="ACADEMIC BACKGROUND · QUALIFICATIONS" icon={GraduationCap} />
      <ol className="edu-list">
        {education.map((e, i) => (
          <li key={e.title} className="edu-item reveal" style={{ transitionDelay: `${i * 120}ms` }}>
            <span className="edu-year">{e.period}</span>
            <span className="edu-dot" aria-hidden="true" />
            <article className="edu-card">
              <div className="edu-main">
                <span className="tag-chip">{i === 0 ? <School size={12} /> : <BookOpen size={12} />} {e.kind}</span>
                <h3>{e.title}</h3>
                <p className="accent-text">{e.school}</p>
                <p className="muted small"><MapPin size={12} /> {e.place}</p>
              </div>
              <div className="edu-stats">
                {e.stats.map((s, k) => (
                  <div key={s.label}>
                    <span className="stat-ic">{k === 0 ? <GraduationCap size={14} /> : <Award size={14} />}</span>
                    <small>{s.label}</small>
                    <strong>{s.value}</strong>
                  </div>
                ))}
              </div>
              <div className="edu-img">
                <img src={e.image} alt="" loading="lazy" onError={ev => { (ev.currentTarget.parentElement as HTMLElement).classList.add('no-img'); }} />
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
