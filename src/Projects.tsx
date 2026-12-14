import { useState } from 'react';
import { ChevronLeft, ChevronRight, Flag } from 'lucide-react';
import { projects } from './projectData';

const filters = { all: 'All projects', intelligence: 'Threat intelligence', osint: 'OSINT', defense: 'Defensive security', education: 'Education' };
const artFiles: Record<string, string> = { radar: 'project-radar.webp', evidence: 'project-search.webp', telemetry: 'project-spider.webp' };

function ProjectArt({ art }: { art: string }) {
  const file = artFiles[art];
  return file ? <img src={'/assets/' + file} alt="" loading="lazy" /> : <Flag aria-hidden="true" strokeWidth={1} />;
}

export function Projects() {
  const [category, setCategory] = useState('all');
  const [selected, setSelected] = useState(projects[0].title);
  const visible = projects.filter(project => category === 'all' || project.categories.includes(category));
  const current = Math.max(0, visible.findIndex(item => item.title === selected));
  const project = visible[current];

  const step = (direction: number) => {
    setSelected(visible[(current + direction + visible.length) % visible.length].title);
  };

  return (
    <section id="work" className="section shell work" aria-labelledby="work-heading">
      <div className="section-head">
        <h2 id="work-heading">Selected work<span>.</span></h2>
        <p>Tools and labs for threat analysis, open-source investigations, and cybersecurity education.</p>
      </div>
      <div className="filters" role="group" aria-label="Filter projects">
        {Object.entries(filters).map(([key, label]) => (
          <button key={key} type="button" aria-pressed={category === key} onClick={() => setCategory(key)}>{label}</button>
        ))}
      </div>
      <p className="sr-only" role="status">{visible.length} {visible.length === 1 ? 'project' : 'projects'} shown</p>
      <div className="project-selector" role="group" aria-label="Select a project">
        {visible.map(item => (
          <button key={item.title} type="button" aria-controls="project-view" aria-pressed={project.title === item.title} onClick={() => setSelected(item.title)}>
            <span className={'project-thumb ' + item.art}><ProjectArt art={item.art} /></span>
            <span>{item.title}</span>
          </button>
        ))}
      </div>
      <article id="project-view" className="project-view">
        <div className={'case-art ' + project.art}><ProjectArt art={project.art} /></div>
        <div className="case-copy">
          <div className="case-top">
            <p className="meta">{project.label}</p>
            <div className="case-controls" hidden={visible.length < 2}>
              <button type="button" className="icon-button" aria-label="Previous project" onClick={() => step(-1)}><ChevronLeft size={18} aria-hidden="true" /></button>
              <button type="button" className="icon-button" aria-label="Next project" onClick={() => step(1)}><ChevronRight size={18} aria-hidden="true" /></button>
            </div>
          </div>
          <div>
            <h3 aria-live="polite">{project.title}</h3>
            <p>{project.summary}</p>
            <ul className="tags" aria-label="Technologies">{project.tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
            <details key={project.title}><summary>Project details</summary><p>{project.details}</p></details>
          </div>
        </div>
      </article>
    </section>
  );
}
