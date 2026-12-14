import { useState } from 'react';
import { Radar, Activity, Braces, Server, ScanLine } from 'lucide-react';

export const disciplines = [
  { title: 'Threat intelligence', icon: Radar, tools: ['OSINT', 'MISP', 'OpenCTI'], project: 'LekirraX', detail: 'I bring public threat indicators together so an analyst can compare sources, classify findings, and investigate connections.' },
  { title: 'Security monitoring', icon: Activity, tools: ['Cowrie', 'Wireshark', 'Zeek'], project: 'Cybersecurity Honeypot Lab', detail: 'I use decoy services, packet captures, and network logs to examine activity and reconstruct what happened.' },
  { title: 'Development', icon: Braces, tools: ['Python', 'Flask', 'SQLite'], project: 'BaeSpy OSINT Toolkit', detail: 'I turn repeated investigation steps into small Python modules and give them a shared interface for collecting and reviewing evidence.' },
  { title: 'Infrastructure', icon: Server, tools: ['Linux', 'Docker', 'Git'], project: 'Cybersecurity Honeypot Lab', detail: 'I use containers and Linux to run lab services and keep experiments reproducible.' }
];

export function Skills() {
  const [active, setActive] = useState(0);
  const item = disciplines[active];
  return <section id="skills" className="section shell skills" aria-labelledby="skills-heading">
    <p className="eyebrow">TECHNICAL SKILLS</p><h2 id="skills-heading">Inside my <span>toolkit.</span></h2>
    <div className="skills-console">
      <div className="skill-switch" role="group" aria-label="Skill domain">{disciplines.map(({title, icon: Icon}, index) =>
        <button key={title} type="button" aria-pressed={index === active} aria-controls="skill-panel" onClick={() => setActive(index)}><Icon size={21}/>{title}</button>)}</div>
      <div id="skill-panel" className="skill-panel" aria-live="polite">
        <ScanLine aria-hidden="true" size={32}/><h3>{item.title}</h3><p>{item.detail}</p>
        <ul className="tags">{item.tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
        <p className="skill-example">Applied in <strong>{item.project}</strong></p>
      </div>
    </div>
  </section>;
}
