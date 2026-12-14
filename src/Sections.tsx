import { Fingerprint, Layers, Mail, MapPin, SquareTerminal } from 'lucide-react';
import { useState } from 'react';

export function Hero() {
  const [mono, setMono] = useState(false);
  return (
    <section className="hero" id="home" aria-labelledby="hero-heading">
      <div className="shell hero-inner">
        <div className="hero-copy">
          <p className="eyebrow hero-byline"><Fingerprint size={20}/> MUHAMMAD HANIF</p>
          <h1 id="hero-heading">Cybersecurity<br /><em>graduate</em><span>.</span></h1>
          <p className="hero-specialty"><SquareTerminal aria-hidden="true" size={21} /> Threat intelligence &amp; OSINT</p>
          <p className="hero-intro">I build tools to investigate threats, connect clues across public sources, and help security teams understand what they’re seeing.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#work">Explore projects</a>
            <a className="button button-outline" href="https://www.mhanif.my/Resume.pdf">View résumé</a>
          </div>
        </div>
        <figure className="hero-figure">
          <div className={mono ? "hero-frame mono" : "hero-frame"}>
            <img src="assets/hanif-opensoc.webp" alt="Muhammad Hanif at the OpenSOC SEA-NREN Initiative" width="960" height="1200" fetchPriority="high" />
            <button className="portrait-mode" type="button" onClick={() => setMono(!mono)} aria-pressed={mono} aria-label="Monochrome portrait" title="Monochrome portrait"><Layers size={17}/></button>
            <span className="geometry geometry-top" aria-hidden="true"></span>
            <span className="geometry geometry-bottom" aria-hidden="true"></span>
          </div>
          <figcaption><span><i aria-hidden="true"></i> OPENSOC SEA-NREN</span><span><MapPin size={13}/> MALAYSIA</span></figcaption>
        </figure>
      </div>
      <div className="shell hero-footer">
        <div className="socials" aria-label="Social links">
          <a href="https://github.com/devnifyx">GitHub</a>
          <a href="https://www.linkedin.com/in/muhammad-hanif04/">LinkedIn</a>
        </div>
        <a className="scroll-link" href="#work">Selected work <span aria-hidden="true"></span></a>
      </div>
    </section>
  );
}

export function Experience() {
  return (
    <section className="section shell" id="experience" aria-labelledby="experience-heading">
      <div className="section-head">
        <div><p className="eyebrow">BACKGROUND</p><h2 id="experience-heading">Experience<span>.</span></h2></div>
        <p>My background spans threat intelligence, software development, and infrastructure support.</p>
      </div>
      <ol className="timeline">
        <li><p className="meta">JUL 2026 – PRESENT</p><div><h3>OSINT &amp; Cyber Threat Intelligence Intern</h3><p className="organization">BitRanger Sdn. Bhd. · Penang</p><p>Monitored for leaked corporate data, coordinated phishing and impersonation takedowns, and reviewed external digital assets for security gaps.</p></div></li>
        <li><p className="meta">JUN 2026 – PRESENT</p><div><h3>Freelance AI Engineer &amp; Software Developer</h3><p className="organization">Self-employed</p><p>Builds custom web applications, dashboards, and AI-assisted workflows for clients.</p></div></li>
        <li><p className="meta">JUL – NOV 2024</p><div><h3>IT Intern</h3><p className="organization">Kilang Beras Seri Merbok Sdn. Bhd. · Alor Setar</p><p>Supported workstation maintenance, troubleshooting, and day-to-day networking and server room operations.</p></div></li>
      </ol>

      <div className="credentials" id="education">
        <div>
          <h3>Education</h3>
          <ul className="credential-list">
            <li><strong>Bachelor of Information Technology (Honours) in Cyber Security</strong><span>Universiti Poly-Tech Malaysia · 2024–2026</span></li>
            <li><strong>Diploma in Computer System and Networking</strong><span>Kolej Poly-Tech MARA Alor Setar · 2022–2024</span></li>
          </ul>
        </div>
        <div>
          <h3>Credentials &amp; recognition</h3>
          <ul className="credential-list">
            <li><a href="https://www.coursera.org/account/accomplishments/professional-cert/Z48C00YN499Y">Google Cybersecurity Professional Certificate</a><span>Google · Coursera · 2026</span></li>
            <li><strong>Second place, MariaDB Hackathon</strong><span>LekirraX · 2026</span></li>
            <li><strong>Best Student Award</strong><span>Diploma in Computer System and Networking · July 2023 session</span></li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-heading">
      <div className="shell section contact-inner">
        <div>
          <p className="eyebrow">CONTACT</p>
          <h2 id="contact-heading">Let’s talk security<span>.</span></h2>
          <p>Open to security analyst roles, cybersecurity research, and project collaborations.</p>
        </div>
        <div className="contact-links">
          <a className="button button-primary" href="mailto:mhanifnzm168@gmail.com"><Mail size={17}/> Email me</a>
          <a className="button button-outline" href="https://www.linkedin.com/in/muhammad-hanif04/">LinkedIn</a>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
  <footer className="site-footer">
    <div className="shell footer-inner">
      <p>© 2026 Muhammad Hanif</p>
      <a href="https://github.com/devnifyx">GitHub</a>
      <a href="#home">Back to top</a>
    </div>
  </footer>
  );
}
