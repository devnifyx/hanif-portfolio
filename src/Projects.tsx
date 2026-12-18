import { useEffect, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, CircleCheck, FolderGit2, Layers, Play, Tag, Trophy, Wrench } from 'lucide-react';
import { profile, projectFilters, projects } from './data';
import { GithubIcon, SectionHead, useReveal } from './ui';
import { openTour } from './TourDialog';

export function Projects() {
  const ref = useReveal<HTMLElement>();
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(() => {
    const wanted = new URLSearchParams(location.search).get('project');
    return projects.find(p => p.title === wanted)?.title ?? projects[0].title;
  });
  // The terminal's "open <project>" command selects a project from outside this component.
  useEffect(() => {
    const pick = (e: Event) => {
      setFilter('all');
      setSelected((e as CustomEvent<string>).detail);
    };
    addEventListener('portfolio:project', pick);
    return () => removeEventListener('portfolio:project', pick);
  }, []);
  const visible = projects.filter(p => filter === 'all' || p.categories.includes(filter));
  const project = visible.find(p => p.title === selected) ?? visible[0];
  const index = projects.indexOf(project);
  const pos = visible.indexOf(project);
  const step = (d: number) => setSelected(visible[(pos + d + visible.length) % visible.length].title);
  const categoryLabel = project.categories
    .map(c => projectFilters.find(f => f.key === c)?.label ?? c)
    .join(' · ');

  return (
    <section ref={ref} className="sec" id="work" aria-labelledby="work-title">
      <SectionHead id="work-title" num="05" title="PROJECTS" sub="INTELLIGENCE · SECURITY SYSTEMS · BUILDS" icon={FolderGit2} />

      <div className="proj-shell reveal">
        <div className="proj-top">
          <div className="proj-archive">
            <span className="sq-icon"><FolderGit2 size={15} /></span>
            <div>
              <small>PROJECT ARCHIVE</small>
              <strong>{projects.length} builds · {visible.length} shown</strong>
            </div>
          </div>
        <div className="proj-filters" role="group" aria-label="Filter projects">
          {projectFilters.map(f => (
            <button key={f.key} type="button" aria-pressed={filter === f.key} onClick={() => {
              setFilter(f.key);
              const first = projects.find(p => f.key === 'all' || p.categories.includes(f.key));
              if (first) setSelected(first.title);
            }}>{f.label}</button>
          ))}
        </div>
        </div>

        <div className="proj-grid">
          <div className="proj-left">
          <div className="proj-deck" role="group" aria-label="Choose a project">
            <div className="deck-main swap-in" key={project.title}>
              <img src={project.image} alt="" loading="lazy" />
              <span className="deck-name">{project.title}</span>
            </div>
            <div className="deck-cards">
              {visible.map(p => {
                const n = projects.indexOf(p) + 1;
                return (
                  <button key={p.title} type="button" aria-pressed={p.title === project.title} onClick={() => setSelected(p.title)} aria-label={p.title}>
                    <img src={p.image} alt="" loading="lazy" />
                    <span className="deck-num">{String(n).padStart(2, '0')}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="deck-meta">
            <div className="deck-nav">
              <button type="button" className="round-btn" aria-label="Previous project" onClick={() => step(-1)} disabled={visible.length < 2}><ChevronLeft size={16} /></button>
              <div className="deck-count">
                <small>PROJECT</small>
                <strong><span className="accent-text">{String(pos + 1).padStart(2, '0')}</span> / {String(visible.length).padStart(2, '0')}</strong>
              </div>
              <div className="deck-progress" aria-hidden="true">
                {visible.map((p, i) => <span key={p.title} className={i === pos ? 'on' : i < pos ? 'past' : ''} />)}
              </div>
              <button type="button" className="round-btn" aria-label="Next project" onClick={() => step(1)} disabled={visible.length < 2}><ChevronRight size={16} /></button>
            </div>
            <div className="deck-stats swap-in" key={project.title + '-meta'}>
              <div><Tag size={13} /><small>CATEGORY</small><strong>{categoryLabel}</strong></div>
              <div><Wrench size={13} /><small>STACK</small><strong>{project.tools.length} technologies</strong></div>
              <div><Layers size={13} /><small>CAPABILITIES</small><strong>{project.capabilities.length} core features</strong></div>
            </div>
          </div>
          </div>

          <div className="proj-body swap-in" key={project.title + '-body'}>
            <p className="mono-xs accent-text">{String(index + 1).padStart(2, '0')} — {project.full}</p>
            <span className="tag-chip"><Trophy size={11} /> {project.badge}</span>
            <h3 className="proj-title">{project.title}</h3>
            <p className="muted">{project.summary}</p>
            <p className="col-label mono-xs">ARCHITECTURE &amp; CAPABILITIES</p>
            <ul className="cap-list">
              {project.capabilities.map(c => <li key={c}><CircleCheck size={13} /> {c}</li>)}
            </ul>
            <ul className="tool-tags">
              {project.tools.map(t => <li key={t}>{t}</li>)}
            </ul>
            <div className="proj-actions">
              {project.tour && <a className="btn-solid" href={project.tour} onClick={e => openTour(e, project.title, project.tour!)}><Play size={14} /> WATCH PROJECT TOUR</a>}
              {project.guide && <a className="btn-solid" href={project.guide}><BookOpen size={14} /> HONEYPOT SETUP</a>}
              <a className={project.tour || project.guide ? 'btn-outline' : 'btn-solid'} href={profile.github} target="_blank" rel="noreferrer"><GithubIcon size={15} /> VIEW ON GITHUB</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
