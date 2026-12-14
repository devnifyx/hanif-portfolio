import { createRoot } from 'react-dom/client';
import { Header } from './Header';
import { Hero, Experience, Contact, Footer } from './Sections';
import { About } from './About';
import { Projects } from './Projects';
import './styles.css';

function Portfolio() {
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <Header />
    <main id="main"><Hero /><About /><Projects /><Experience /><Contact /></main>
    <Footer />
  </>;
}

createRoot(document.getElementById('root')!).render(<Portfolio />);
