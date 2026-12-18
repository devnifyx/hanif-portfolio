import { useEffect, useRef, useState } from 'react';
import { Box, Check, ChevronDown, FolderGit2, Hexagon, Menu, Orbit, Palette, Trophy, X } from 'lucide-react';
import { honeypotGuide, profile } from './data';
import { Robot } from './Robot';
import { Terminal } from './Terminal';
import { themes, type Theme } from './theme';

const sections = [
  ['home', 'Home'], ['about', 'About'], ['education', 'Education'], ['skills', 'Skills'],
  ['experience', 'Experience'], ['work', 'Projects'], ['achievements', 'Achievements'],
  ['research', 'Research'], ['contact', 'Contact'],
] as const;

export function Header({ theme, selectTheme }: { theme: Theme; selectTheme: (next: Theme) => void }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef<HTMLSpanElement>(null);
  const projectsMenu = useRef<HTMLDetailsElement>(null);
  const themeMenu = useRef<HTMLDetailsElement>(null);

  function closeMenus() {
    if (projectsMenu.current) projectsMenu.current.open = false;
    if (themeMenu.current) themeMenu.current.open = false;
    setOpen(false);
  }

  useEffect(() => {
    const closeOutside = (event: Event) => {
      for (const menu of [projectsMenu.current, themeMenu.current]) {
        if (menu?.open && !menu.contains(event.target as Node)) menu.open = false;
      }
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
      const menu = themeMenu.current?.open ? themeMenu.current : projectsMenu.current;
      if (menu?.open) {
        menu.open = false;
        menu.querySelector('summary')?.focus();
      } else setOpen(false);
    }}>
      <span ref={progressRef} className="scroll-progress" aria-hidden="true" />
      <div className="header-inner">
        <a href="#home" className="brand" aria-label={profile.name + ' — Home'} onClick={closeMenus}>
          <img className="brand-logo" src={themes[theme].icon} width="40" height="40" alt="" />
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
                <a href={honeypotGuide} onClick={closeMenus}><Hexagon size={16} />Honeypot Setup</a>
                <a href="/network-holoscope/index.html" onClick={closeMenus}><Orbit size={16} />Network Holoscope</a>
                <a href="/hackathon/index.html" onClick={closeMenus}><Trophy size={16} />Hackathon</a>
              </div>
            </details>
          ) : (
            <a key={id} href={'#' + id} aria-current={current === id ? 'location' : undefined} onClick={closeMenus}>
              {label}
            </a>
          ))}
        </nav>
        <Robot klasik={theme === 'klasik'} />
        <Terminal />
        <details ref={themeMenu} className="theme-menu" onToggle={e => {
          if (e.currentTarget.open) setOpen(false);
        }}>
          <summary>
            <Palette size={16} aria-hidden="true" />Theme
            <span className="sr-only">, current theme {themes[theme].label}</span>
            <ChevronDown size={13} aria-hidden="true" />
          </summary>
          <div className="theme-options" role="group" aria-label="Choose theme">
            {(Object.keys(themes) as Theme[]).map(id => (
              <button key={id} type="button" aria-pressed={id === theme} onClick={() => {
                selectTheme(id);
                closeMenus();
                themeMenu.current?.querySelector('summary')?.focus();
              }}>
                <img src={themes[id].icon} width="24" height="24" alt="" />
                <span lang={id === 'klasik' ? 'ms' : undefined}>{themes[id].label}</span>
                {id === theme && <Check size={16} aria-hidden="true" />}
              </button>
            ))}
          </div>
        </details>
        <button className="menu-toggle" type="button" aria-expanded={open} aria-controls="site-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}
