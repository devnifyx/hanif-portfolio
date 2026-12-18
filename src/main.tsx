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
// Manual mode only has to cover the first load. Afterwards the browser must manage scroll again, otherwise Back and
// Forward between in-page links (#about, #skills) change the address but leave the page where it was.
const releaseScroll = () => { history.scrollRestoration = 'auto'; };
// Show the page only once the web fonts are in, so a refresh never shows one font swapping for another.
const fontsReady = (then: () => void) => {
  let done = false;
  const go = () => { if (!done) { done = true; then(); } };
  setTimeout(go, 1200);
  if (document.fonts?.ready) document.fonts.ready.then(go, go); else go();
};
setTimeout(releaseScroll, 3500);
const scrollKey = 'portfolio-scroll';
const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
// Storage can throw (blocked cookies, some private modes); the page must still work without it.
const readSaved = () => { try { return Number(sessionStorage.getItem(scrollKey)); } catch { return 0; } };
const savedScroll = navigation && navigation.type !== 'navigate' ? readSaved() : 0;
let saving = !savedScroll;

if (savedScroll > 0) {
  // give up as soon as the visitor scrolls themselves
  const stop = () => {
    saving = true;
    document.documentElement.classList.remove('restoring');
    releaseScroll();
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
    else fontsReady(() => { restore2(); stop(); });
  };
  // fonts change line heights, so put the position back once more after they have loaded
  const restore2 = () => {
    if (saving) return;
    scrollTo({ top: Math.min(savedScroll, document.documentElement.scrollHeight - innerHeight), behavior: 'instant' });
  };
  setTimeout(restore, 60);
  addEventListener('load', () => setTimeout(restore, 50), { once: true });
} else if (location.hash.length > 1) {
  // Deep links (e.g. from the Cyber Office, or "Back to projects" from a lab page) point at sections that only exist
  // after the first render. The page stays hidden (see public/boot.js) until the jump is done.
  let id = '';
  try {
    id = decodeURIComponent(location.hash.slice(1));
  } catch {
    // malformed escape such as #%E0: nothing to scroll to
  }
  const reveal = () => {
    document.documentElement.classList.remove('restoring');
    releaseScroll();
  };
  const startedAt = performance.now();
  const jump = () => {
    const target = document.getElementById(id);
    if (!target) {
      // keep waiting only while the page is still being drawn; a hash that matches nothing should not blank the page
      const drawn = !!document.getElementById('home');
      if (id && !drawn && performance.now() - startedAt < 1500) setTimeout(jump, 40);
      else reveal();
      return;
    }
    target.scrollIntoView({ behavior: 'instant' });
    // fonts and images can still move the section, so line it up once more after the fonts and when everything has loaded
    let userScrolled = false;
    for (const name of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(name, () => { userScrolled = true; }, { once: true, passive: true });
    fontsReady(() => {
      if (!userScrolled) target.scrollIntoView({ behavior: 'instant' });
      reveal();
    });
    addEventListener('load', () => {
      if (!userScrolled && Math.abs(target.getBoundingClientRect().top) > 150) target.scrollIntoView({ behavior: 'instant' });
    }, { once: true });
  };
  jump();
}

let saveFrame: number | undefined;
const save = () => {
  if (!saving) return;
  try { sessionStorage.setItem(scrollKey, String(Math.round(scrollY))); } catch { /* ignore */ }
};
addEventListener('scroll', () => { saveFrame ??= requestAnimationFrame(() => { saveFrame = undefined; save(); }); }, { passive: true });
addEventListener('pagehide', save);
