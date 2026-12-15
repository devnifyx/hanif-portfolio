import { useEffect, useRef, useState } from 'react';
import { Box, ChevronDown, FolderGit2, Menu, Trophy, X } from 'lucide-react';
import { profile } from './data';

const sections = [
  ['home', 'Home'], ['about', 'About'], ['education', 'Education'], ['skills', 'Skills'],
  ['experience', 'Experience'], ['work', 'Projects'], ['achievements', 'Achievements'],
  ['research', 'Research'], ['contact', 'Contact'],
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef<HTMLSpanElement>(null);
  const projectsMenu = useRef<HTMLDetailsElement>(null);

  function closeMenus() {
    if (projectsMenu.current) projectsMenu.current.open = false;
    setOpen(false);
  }

  useEffect(() => {
    const closeOutside = (event: Event) => {
      const menu = projectsMenu.current;
      if (menu?.open && !menu.contains(event.target as Node)) menu.open = false;
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, []);

  useEffect(() => {
    const scrollRoot = document.scrollingElement ?? document.documentElement;
    let frame: number | undefined;

    const update = () => {
      frame = undefined;
      const position = scrollRoot.scrollTop;
      const max = scrollRoot.scrollHeight - scrollRoot.clientHeight;
      const edge = 140;
      let active = 'home';
      for (const [id] of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= edge) active = id;
      }
      if (max > 0 && position >= max - 4) active = 'contact';

      const progress = max > 0 ? Math.min(1, Math.max(0, position / max)) : 0;
      progressRef.current?.style.setProperty('--scroll-progress', String(progress));
      setCurrent(active);
      setScrolled(position > 10);
    };
    const scheduleUpdate = () => {
      frame ??= requestAnimationFrame(update);
    };

    update();
    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(document.body);
    addEventListener('scroll', scheduleUpdate, { passive: true });
    addEventListener('resize', scheduleUpdate);
    return () => {
      resizeObserver.disconnect();
      removeEventListener('scroll', scheduleUpdate);
      removeEventListener('resize', scheduleUpdate);
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header className={'site-header' + (scrolled ? ' is-scrolled' : '')} onKeyDown={e => {
      if (e.key !== 'Escape') return;
      const menu = projectsMenu.current;
      if (menu?.open) {
        menu.open = false;
        menu.querySelector('summary')?.focus();
      } else setOpen(false);
    }}>
      <span ref={progressRef} className="scroll-progress" aria-hidden="true" />
      <div className="header-inner">
        <a href="#home" className="brand" aria-label={profile.name + ' — Home'} onClick={closeMenus}>
          <img className="brand-logo" src="/assets/kubus-zamrud.svg" width="40" height="40" alt="" />
          <span className="brand-name">{profile.name.toUpperCase()}</span>
        </a>
        <nav id="site-menu" className={'site-menu' + (open ? ' open' : '')} aria-label="Main navigation">
          {sections.map(([id, label]) => id === 'work' ? (
            <details key={id} ref={projectsMenu} className="projects-menu">
              <summary aria-current={current === id ? 'location' : undefined}>
                {label}<ChevronDown size={13} aria-hidden="true" />
              </summary>
              <div className="projects-links">
                <a href="#work" onClick={closeMenus}><FolderGit2 size={16} />All projects</a>
                <a href="/soc-lab/index.html" onClick={closeMenus}><Box size={16} />3D SOC Setup</a>
                <a href="/hackathon/index.html" onClick={closeMenus}><Trophy size={16} />Hackathon</a>
              </div>
            </details>
          ) : (
            <a key={id} href={'#' + id} aria-current={current === id ? 'location' : undefined} onClick={closeMenus}>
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
