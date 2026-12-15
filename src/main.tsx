import { createRoot } from 'react-dom/client';
import { Header } from './Header';
import { Hero } from './Hero';
import { About } from './About';
import { Education } from './Education';
import { Skills } from './Skills';
import { Experience } from './Experience';
import { Projects } from './Projects';
import { Achievements } from './Achievements';
import { Journey, Research } from './Research';
import { Contact, Footer } from './Contact';
import { Robot, SocialRail } from './Robot';
import { Terminal } from './Terminal';
import { TourDialog } from './TourDialog';
import './styles.css';

function Portfolio() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="page-grid" aria-hidden="true" />
      <Header />
      <SocialRail />
      <main id="main" tabIndex={-1}>
        <Hero />
        <About />
        <Education />
        <Skills />
        <Experience />
        <Projects />
        <Achievements />
        <Research />
        <Journey />
        <Contact />
      </main>
      <Footer />
      <Robot />
      <Terminal />
      <TourDialog />
    </>
  );
}

createRoot(document.getElementById('root')!).render(<Portfolio />);

// Deep links (e.g. from the Cyber Office) point at sections that only exist after the first render.
if (location.hash.length > 1) {
  setTimeout(() => {
    document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' });
  }, 120);
}
