import { useState } from 'react';
import { CircleCheck, FolderGit2, Play, Trophy } from 'lucide-react';
import { profile, projectFilters, projects } from './data';
import { GithubIcon, SectionHead, useReveal } from './ui';

export function Projects() {
  const ref = useReveal<HTMLElement>();
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(projects[0].title);
  const visible = projects.filter(p => filter === 'all' || p.categories.includes(filter));
  const project = visible.find(p => p.title === selected) ?? visible[0];
  const index = projects.indexOf(project);

  return (
    <section ref={ref} className="sec" id="work" aria-labelledby="work-title">
      <SectionHead id="work-title" num="05" title="PROJECTS" sub="INTELLIGENCE · SECURITY SYSTEMS · BUILDS" icon={FolderGit2} />

      <div className="proj-shell reveal">
        <div className="proj-filters" role="group" aria-label="Filter projects">
          {projectFilters.map(f => (
            <button key={f.key} type="button" aria-pressed={filter === f.key} onClick={() => {
              setFilter(f.key);
              const first = projects.find(p => f.key === 'all' || p.categories.includes(f.key));
              if (first) setSelected(first.title);
            }}>{f.label}</button>
          ))}
        </div>

        <div className="proj-grid">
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
              {project.tour && <a className="btn-solid" href={project.tour} target="_blank" rel="noreferrer"><Play size={14} /> WATCH PROJECT TOUR</a>}
              <a className={project.tour ? 'btn-outline' : 'btn-solid'} href={profile.github} target="_blank" rel="noreferrer"><GithubIcon size={15} /> VIEW ON GITHUB</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
