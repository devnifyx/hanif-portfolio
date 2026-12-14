import { projects } from './projectData';

const disciplines = [
  { title: 'Threat intelligence', tools: 'OSINT · MISP', icon: '◎' },
  { title: 'Security monitoring', tools: 'Wireshark · Zeek', icon: '∿' },
  { title: 'Development', tools: 'Python · Flask · SQL', icon: '</>' },
  { title: 'Infrastructure', tools: 'Linux · Docker · Git', icon: '▤' },
];

export function About() {
  return <section className="about" id="about" aria-labelledby="about-heading">
    <div className="shell section">
      <div className="about-rule"><p className="eyebrow">ABOUT ME</p><span>Muhammad Hanif</span></div>
      <div className="profile-layout">
        <div className="profile-bio">
          <h2 id="about-heading">I investigate<br /><span>cyber threats.</span></h2>
          <p>I’m a cybersecurity graduate based in Malaysia. I’m interested in the clues that connect a suspicious domain, a network event, or a public report to a wider threat.</p>
          <p>I built LekirraX to bring those clues together, and a honeypot lab to study what actually reaches an exposed service.</p>
          <ul className="disciplines" aria-label="Skills and tools">{disciplines.map(item =>
            <li key={item.title}><span className="discipline-icon" aria-hidden="true">{item.icon}</span><strong>{item.title}</strong><small>{item.tools}</small></li>
          )}</ul>
        </div>
        <div className="about-image"><img src="/assets/server-room.webp" width="960" height="1200" alt="" loading="lazy" /></div>
        <aside className="profile-facts" aria-label="Profile at a glance">
          <h3>At a glance</h3>
          <dl>
            <div className="fact-wide"><dt>Education</dt><dd>Bachelor of IT (Honours) in Cyber Security</dd><dd className="fact-note">Universiti Poly-Tech Malaysia · 2024–2026</dd></div>
            <div className="stat"><dt>Featured projects</dt><dd>{projects.length}</dd></div>
            <div className="stat"><dt>CTF challenges authored</dt><dd>16</dd></div>
            <div className="fact-wide"><dt>Research focus</dt><dd>Threat intelligence &amp; OSINT</dd></div>
            <div className="fact-wide"><dt>Recognition</dt><dd>Second place, MariaDB Hackathon 2026</dd></div>
          </dl>
        </aside>
      </div>
      <address className="profile-contact">
        <div><small>Based in</small><strong>Malaysia</strong></div>
        <a href="mailto:mhanifnzm168@gmail.com"><small>Email</small><strong>mhanifnzm168@gmail.com</strong></a>
        <a href="https://github.com/devnifyx"><small>GitHub</small><strong>devnifyx</strong></a>
        <a href="https://www.linkedin.com/in/muhammad-hanif04/"><small>LinkedIn</small><strong>Muhammad Hanif</strong></a>
      </address>
    </div>
  </section>;
}
