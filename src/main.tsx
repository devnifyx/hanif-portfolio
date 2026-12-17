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
import { SocialRail } from './Robot';
import { TourDialog } from './TourDialog';
import { useTheme } from './theme';
import './styles.css';
import './klasik.css';

function Portfolio() {
  const { theme, selectTheme } = useTheme();
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="page-grid" aria-hidden="true" />
      <Header theme={theme} selectTheme={selectTheme} />
      <SocialRail />
      <main id="main" tabIndex={-1}>
        <Hero key={theme} klasik={theme === 'klasik'} />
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
      <TourDialog />
    </>
  );
}

createRoot(document.getElementById('root')!).render(<Portfolio />);

// The page is drawn by React after the browser has already tried to restore the scroll position, when the document
// is still short, so a refresh used to land at the top. Remember the position and put it back once the content exists.
history.scrollRestoration = 'manual';
const scrollKey = 'portfolio-scroll';
const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
const savedScroll = navigation && navigation.type !== 'navigate' ? Number(sessionStorage.getItem(scrollKey)) : 0;
let saving = !savedScroll;

if (savedScroll > 0) {
  // give up as soon as the visitor scrolls themselves
  const stop = () => {
    saving = true;
    document.documentElement.classList.remove('restoring');
    for (const name of ['wheel', 'touchstart', 'keydown', 'pointerdown']) removeEventListener(name, stop);
  };
  for (const name of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(name, stop, { passive: true });
  const startedAt = performance.now();
  const restore = () => {
    if (saving) return;
    const max = document.documentElement.scrollHeight - innerHeight;
    scrollTo({ top: Math.min(savedScroll, max), behavior: 'instant' });
    // images and fonts can still change the height, so keep trying for a moment
    if (Math.abs(scrollY - savedScroll) > 2 && performance.now() - startedAt < 3000) setTimeout(restore, 150);
    else stop();
  };
  setTimeout(restore, 60);
  addEventListener('load', () => setTimeout(restore, 50), { once: true });
} else if (location.hash.length > 1) {
  // Deep links (e.g. from the Cyber Office) point at sections that only exist after the first render.
  setTimeout(() => {
    let id: string;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return; // malformed escape such as #%E0: nothing to scroll to
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  }, 120);
}

let saveFrame: number | undefined;
const save = () => {
  if (saving) sessionStorage.setItem(scrollKey, String(Math.round(scrollY)));
};
addEventListener('scroll', () => { saveFrame ??= requestAnimationFrame(() => { saveFrame = undefined; save(); }); }, { passive: true });
addEventListener('pagehide', save);
