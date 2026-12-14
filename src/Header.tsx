import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { profile } from './data';

const sections = [
  ['home', 'Home'], ['about', 'About'], ['education', 'Education'], ['skills', 'Skills'],
  ['experience', 'Experience'], ['work', 'Projects'], ['achievements', 'Achievements'],
  ['research', 'Research'], ['contact', 'Contact'],
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('home');
  const [progress, setProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => {
      const edge = 140;
      let active = 'home';
      for (const [id] of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= edge) active = id;
      }
      const max = document.documentElement.scrollHeight - innerHeight;
      if (scrollY >= max - 4) active = 'contact';
      setCurrent(active);
      setProgress(max > 0 ? scrollY / max : 0);
      setScrolled(scrollY > 10);
    };
    update();
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    return () => { removeEventListener('scroll', update); removeEventListener('resize', update); };
  }, []);

  return (
    <header className={'site-header' + (scrolled ? ' is-scrolled' : '')} onKeyDown={e => e.key === 'Escape' && setOpen(false)}>
      <span className="scroll-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <div className="header-inner">
        <a href="#home" className="brand" aria-label={profile.name + ' — Home'} onClick={() => setOpen(false)}>
          <img className="brand-logo" src="/assets/kubus-zamrud.svg" width="40" height="40" alt="" />
          <span className="brand-name">{profile.name.toUpperCase()}</span>
        </a>
        <nav id="site-menu" className={'site-menu' + (open ? ' open' : '')} aria-label="Main navigation">
          {sections.map(([id, label]) => (
            <a key={id} href={'#' + id} aria-current={current === id ? 'location' : undefined} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </nav>
        <button className="menu-toggle" type="button" aria-expanded={open} aria-controls="site-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}
