import { useState } from 'react';
import { projects } from './projectData';

const filters = { all: 'All projects', intelligence: 'Threat intelligence', osint: 'OSINT', defense: 'Defensive security', education: 'Education' };

function ProjectArt({ art }: { art: string }) {
  const marks = Array.from({ length: art === 'telemetry' ? 16 : 3 }, (_, index) => <i key={index} />);
  const frames: Record<string, string> = { radar: 'scope', telemetry: 'signal-bars', evidence: 'evidence-window', scoreboard: 'flag-window' };
  return <div className={'project-art ' + art} aria-hidden="true"><div className={frames[art]}>
    {art === 'evidence' && <div className="evidence-search" />}
    {art === 'scoreboard' && <span>&gt;_</span>}
    {marks}
  </div></div>;
}

function ProjectCard({ project }: { project: typeof projects[number] }) {
  return <article className="project">
    <ProjectArt art={project.art} />
    <div className="project-body">
      <p className="meta">{project.label}</p>
      <h3>{project.title}</h3>
      <p>{project.summary}</p>
      <ul className="tags" aria-label="Technologies">{project.tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
      <details><summary aria-label={'Project details for ' + project.title}>Project details</summary><p>{project.details}</p></details>
    </div>
  </article>;
}

export function Projects() {
  const [category, setCategory] = useState('all');
  const visible = projects.filter(project => category === 'all' || project.categories.includes(category));
  return <section id="work" className="section work shell" aria-labelledby="work-heading">
    <div className="section-head"><div><p className="eyebrow">PORTFOLIO</p><h2 id="work-heading">Selected work<span>.</span></h2></div>
      <p>Tools and labs I’ve built for threat analysis, open-source investigations, and cybersecurity education.</p>
    </div>
    <div className="filters" role="group" aria-label="Filter projects">
      {Object.entries(filters).map(([key, label]) => <button key={key} type="button" aria-pressed={category === key} onClick={() => setCategory(key)}>{label}</button>)}
    </div>
    <p className="sr-only" role="status">{visible.length} {visible.length === 1 ? 'project' : 'projects'} shown</p>
    <div className="project-grid">{visible.map(project => <ProjectCard key={project.title} project={project} />)}</div>
  </section>;
}
