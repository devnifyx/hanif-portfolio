import { createRoot } from 'react-dom/client';
import { Header } from './Header';
import { Hero, Experience, Contact, Footer } from './Sections';
import { About } from './About';
import { Projects } from './Projects';
import { Skills } from './Skills';
import { CodeXml, ContactRound, Mail } from 'lucide-react';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import './styles.css';

function Portfolio() {
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <Header />
    <aside className="social-rail" aria-label="Professional profiles and email">
      <a aria-label="GitHub" title="GitHub" href="https://github.com/devnifyx"><CodeXml size={18}/></a>
      <a aria-label="LinkedIn" title="LinkedIn" href="https://www.linkedin.com/in/muhammad-hanif04/"><ContactRound size={18}/></a>
      <a aria-label="Email Hanif" title="Email" href="mailto:mhanifnzm168@gmail.com"><Mail size={18}/></a>
    </aside>
    <main id="main"><Hero /><About /><Skills /><Projects /><Experience /><Contact /></main>
    <Footer />
  </>;
}

createRoot(document.getElementById('root')!).render(<Portfolio />);
