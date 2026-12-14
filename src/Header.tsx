import { useEffect, useRef, useState } from 'react';
import { Menu, Palette, X } from 'lucide-react';

const sections = {
  home: 'Home',
  about: 'About',
  education: 'Education',
  skills: 'Skills',
  experience: 'Experience',
  work: 'Projects',
  achievements: 'Achievements',
  research: 'Research',
  contact: 'Contact',
};

export function Header() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('home');
  const [violet, setViolet] = useState(() => {
    try {
      return localStorage.getItem('portfolio-accent') === 'violet';
    } catch {
      return false;
    }
  });
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const screen = window.matchMedia('(max-width: 980px)');
    const close = () => setOpen(false);
    const update = () => {
      const edge = (header.current?.offsetHeight ?? 64) + 48;
      const active = Object.keys(sections).findLast(id => {
        return (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= edge;
      });
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
      setCurrent(atBottom ? 'contact' : active ?? 'home');
    };

    update();
    screen.addEventListener('change', close);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      screen.removeEventListener('change', close);
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.accent = violet ? 'violet' : 'lime';
    try {
      localStorage.setItem('portfolio-accent', violet ? 'violet' : 'lime');
    } catch {
      // The current theme still works when storage is disabled.
    }
  }, [violet]);

  return (
    <header ref={header} className="site-header" onKeyDown={event => {
      if (open && event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    }}>
      <div className="header-inner">
        <a href="#home" className="brand" onClick={() => setOpen(false)}>
          <span className="monogram" aria-hidden="true">MH</span>
          <span>Muhammad Hanif</span>
        </a>
        <nav id="site-menu" className={open ? 'site-menu open' : 'site-menu'} aria-label="Main navigation">
          {Object.entries(sections).map(([id, label]) => (
            <a key={id} href={'#' + id} aria-current={current === id ? 'location' : undefined} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button type="button" className="icon-button theme-toggle" aria-label="Violet accent" title="Toggle violet accent" aria-pressed={violet} onClick={() => setViolet(!violet)}>
            <Palette size={18} aria-hidden="true" />
          </button>
          <button className="icon-button menu-toggle" ref={toggle} type="button" aria-expanded={open} aria-controls="site-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
