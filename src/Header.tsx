import { useEffect, useRef, useState } from 'react';

const sections = { home: 'Home', about: 'About', skills: 'Skills', work: 'Projects', experience: 'Experience', education: 'Education', contact: 'Contact' };

export function Header() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('home');
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const screen = window.matchMedia('(max-width: 760px)');
    const close = () => setOpen(false);
    const update = () => {
      const active = Object.keys(sections).findLast(id => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= 110);
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      setCurrent(atBottom ? 'contact' : active ?? 'home');
    };
    update();
    screen.addEventListener('change', close);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      screen.removeEventListener('change', close);
      window.removeEventListener('scroll', update);
    };
  }, []);
  return <header className="site-header menu-ready" onKeyDown={event => {
    if (open && event.key === 'Escape') { setOpen(false); toggle.current?.focus(); }
  }}>
    <div className="shell header-inner">
      <a href="#home" className="brand" onClick={() => setOpen(false)} aria-label="Muhammad Hanif, home"><span className="monogram" aria-hidden="true">MH</span> MUHAMMAD HANIF</a>
      <button className="menu-toggle" ref={toggle} type="button" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <div className={'site-menu' + (open ? ' open' : '')} id="site-menu">
        <nav aria-label="Main navigation">{Object.entries(sections).map(([id, label]) =>
          <a key={id} href={'#' + id} aria-current={current === id ? 'location' : undefined} onClick={() => setOpen(false)}>{label}</a>
        )}</nav>
        <a className="button button-small button-outline" href="https://www.mhanif.my/Resume.pdf">View résumé</a>
      </div>
    </div>
  </header>;
}
