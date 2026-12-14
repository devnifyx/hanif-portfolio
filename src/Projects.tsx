import { useState } from 'react';
import { CircleDot, FolderOpen, Flag, Plus } from 'lucide-react';
import { projects } from './projectData';

const filters = { all: 'All projects', intelligence: 'Threat intelligence', osint: 'OSINT', defense: 'Defensive security', education: 'Education' };
const artFiles: Record<string,string> = { radar: 'project-radar.webp', evidence: 'project-search.webp', telemetry: 'project-spider.webp' };

export function Projects() {
  const [category, setCategory] = useState('all');
  const [selected, setSelected] = useState(projects[0].title);
  const visible = projects.filter(project => category === 'all' || project.categories.includes(category));
  const project = visible.find(item => item.title === selected) ?? visible[0];
  const art = artFiles[project.art];
  return <section id="work" className="section work shell" aria-labelledby="work-heading">
    <div className="section-head"><div><p className="eyebrow">PROJECTS</p><h2 id="work-heading">Selected <span>work.</span></h2></div>
      <p>Tools and labs I’ve built for threat analysis, open-source investigations, and cybersecurity education.</p>
    </div>
    <div className="filters" role="group" aria-label="Filter projects">
      {Object.entries(filters).map(([key,label]) => <button key={key} type="button" aria-pressed={category === key} onClick={() => setCategory(key)}>{label}</button>)}
    </div>
    <p className="sr-only" role="status">{visible.length} {visible.length === 1 ? 'project' : 'projects'} shown</p>
    <div className="project-showcase">
      <div className="project-selector" role="group" aria-label="Select a project">{visible.map(item =>
        <button key={item.title} type="button" aria-controls="project-view" aria-pressed={project.title === item.title} onClick={() => setSelected(item.title)}>
          <FolderOpen aria-hidden="true" size={19}/><strong>{item.title}</strong><Plus aria-hidden="true" size={16}/>
        </button>)}</div>
      <article id="project-view" className="project-view" aria-live="polite" key={project.title}>
        <div className={'case-art ' + project.art}>{art ? <img src={'/assets/' + art} alt="" loading="lazy" /> : <Flag size={90} strokeWidth={1} aria-hidden="true"/>}</div>
        <div className="case-copy"><p className="meta"><CircleDot size={15}/> {project.label}</p><h3>{project.title}</h3>
          <p>{project.summary}</p><ul className="tags" aria-label="Technologies">{project.tools.map(t => <li key={t}>{t}</li>)}</ul>
          <details><summary>Project details</summary><p>{project.details}</p></details>
        </div>
      </article>
    </div>
  </section>;
}
