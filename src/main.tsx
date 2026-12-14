import { createRoot } from 'react-dom/client';
import { Header } from './Header';
import { Hero, Education, Experience, Achievements, Research, Contact, Footer } from './Sections';
import { About } from './About';
import { Projects } from './Projects';
import { Skills } from './Skills';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import './styles.css';

function Portfolio() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <About />
        <Education />
        <Skills />
        <Experience />
        <Projects />
        <Achievements />
        <Research />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

createRoot(document.getElementById('root')!).render(<Portfolio />);
