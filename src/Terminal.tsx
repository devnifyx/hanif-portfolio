import { useEffect, useRef, useState, type ReactNode } from 'react';
import { achievements, education, experiences, openTo, profile, projects, skillDomains } from './data';

type Line = { id: number; kind: 'cmd' | 'out' | 'err' | 'ok' | 'dim'; text: ReactNode };

const PROMPT = 'hanif@soc:~$';
const sections: Record<string, string> = {
  home: 'home', about: 'about', education: 'education', skills: 'skills', experience: 'experience',
  projects: 'work', work: 'work', achievements: 'achievements', research: 'research', journey: 'journey', contact: 'contact',
};
const tours: Record<string, string> = { lekirrax: '/lekirrax-tour.html', phantom: '/phantom-tour.html' };
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
// Own keys only, so typed words like "constructor" don't resolve to Object.prototype members.
const lookup = (map: Record<string, string>, key: string) => (Object.hasOwn(map, key) ? map[key] : undefined);
const findProject = (q: string) => projects.find(p => slug(p.title) === slug(q) || slug(p.title).startsWith(slug(q)));

const commands: Record<string, string> = {
  help: 'list available commands',
  whoami: 'who is Hanif?',
  'ls [projects|skills]': 'list projects or skill domains',
  'open <project>': 'jump to a project, e.g. open phantom',
  'tour <lekirrax|phantom>': 'watch a project walkthrough',
  'goto <section>': 'scroll to a section, e.g. goto experience',
  experience: 'work history',
  education: 'academic background',
  achievements: 'awards and certificates',
  contact: 'ways to reach Hanif',
  'copy email': 'copy the email address',
  'github · linkedin · cv': 'open profiles and résumé',
  office: 'enter the 3D Cyber Office',
  clear: 'clear the screen',
  exit: 'close the terminal (or press Esc)',
};
const completions = [
  'help', 'whoami', 'ls projects', 'ls skills', 'experience', 'education', 'achievements', 'contact', 'copy email',
  'github', 'linkedin', 'cv', 'office', 'clear', 'exit', 'sudo hire-me', 'date',
  ...projects.map(p => 'open ' + slug(p.title)),
  ...Object.keys(tours).map(t => 'tour ' + t),
  ...Object.keys(sections).map(s => 'goto ' + s),
];

let nextId = 0;
const line = (kind: Line['kind'], text: ReactNode): Line => ({ id: nextId++, kind, text });

const banner = (): Line[] => [
  line('ok', '┌─ HANIF-SOC terminal v1.0 ─────────────────────────'),
  line('dim', '│ session authorised · read-only access to portfolio'),
  line('ok', '└───────────────────────────────────────────────────'),
  line('out', <>Type <b>help</b> to see commands, or try <b>whoami</b>. Tab completes.</>),
];

export function Terminal() {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>(banner);
  const [input, setInput] = useState('');
  const history = useRef<string[]>([]);
  const cursor = useRef(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(o => {
          if (!o) opener.current = document.activeElement;
          return !o;
        });
      }
    };
    const onOpen = () => {
      opener.current = document.activeElement;
      setOpen(true);
    };
    addEventListener('keydown', onKey);
    addEventListener('portfolio:terminal', onOpen);
    return () => { removeEventListener('keydown', onKey); removeEventListener('portfolio:terminal', onOpen); };
  }, []);

  useEffect(() => {
    if (!open && opener.current instanceof HTMLElement) opener.current.focus();
  }, [open]);

  useEffect(() => { bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight }); }, [lines]);

  const go = (id: string, after?: () => void) => {
    setOpen(false);
    after?.();
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 80);
  };
  const visit = (url: string, blank = true) => (blank ? window.open(url, '_blank', 'noopener') : location.assign(url));

  function run(raw: string): Line[] {
    const cmd = raw.trim();
    const [name = '', ...rest] = cmd.split(/\s+/);
    const arg = rest.join(' ');
    switch (name.toLowerCase()) {
      case '': return [];
      case 'help':
        return [line('ok', 'AVAILABLE COMMANDS'), ...Object.entries(commands).map(([c, d]) => line('out', <><span className="t-col">{c}</span>{d}</>))];
      case 'whoami':
        return [
          line('ok', profile.name + ' · ' + profile.location),
          line('out', 'Cybersecurity graduate who completed an OSINT & CTI internship at BitRanger.'),
          line('out', 'Builds tools to investigate threats, connect clues across public sources,'),
          line('out', 'and help security teams understand what they are seeing.'),
          line('dim', `→ ${projects.length} projects · ${achievements.length} achievements · run "ls projects"`),
        ];
      case 'ls':
      case 'dir': {
        if (/^skills?$/i.test(arg))
          return skillDomains.map(d => line('out', <><span className="t-col">{d.title}</span>{d.tools.map(t => t.name).join(', ')}</>));
        if (arg && !/^projects?$/i.test(arg)) return [line('err', `ls: ${arg}: no such directory (try "ls projects" or "ls skills")`)];
        return [
          ...projects.map((p, i) => line('out', <><span className="t-col">{String(i + 1).padStart(2, '0')} {p.title}</span>{p.full.toLowerCase()}</>)),
          line('dim', '→ open <name> to view one, e.g. open ' + slug(projects[1]?.title ?? projects[0].title)),
        ];
      }
      case 'open':
      case 'cat': {
        if (!arg) return [line('err', `${name}: missing project name (try "ls projects")`)];
        if (name === 'cat' && /^skills?$/i.test(arg)) return run('ls skills');
        const p = findProject(arg);
        if (!p) return [line('err', `${name}: ${arg}: project not found`)];
        go('work', () => dispatchEvent(new CustomEvent('portfolio:project', { detail: p.title })));
        return [line('ok', `opening ${p.title}…`)];
      }
      case 'tour': {
        const t = lookup(tours, slug(arg));
        if (!t) return [line('err', `tour: available tours: ${Object.keys(tours).join(', ')}`)];
        visit(t);
        return [line('ok', `launching ${arg} tour in a new tab…`)];
      }
      case 'goto':
      case 'cd': {
        const id = lookup(sections, slug(arg));
        if (!id) return [line('err', `${name}: ${arg || '(none)'}: unknown section. Sections: ${Object.keys(sections).join(', ')}`)];
        go(id);
        return [line('ok', `navigating to ${arg}…`)];
      }
      case 'experience':
        return experiences.map(x => line('out', <><span className="t-col">{x.shortPeriod}</span>{x.roleA} {x.roleB} — {x.org}</>));
      case 'education':
        return education.map(e => line('out', <><span className="t-col">{e.period}</span>{e.title} — {e.school}</>));
      case 'achievements':
        return achievements.map(a => line('out', <><span className="t-col">{a.year}</span>{a.title} — {a.event}</>));
      case 'contact':
        return [
          line('out', <><span className="t-col">email</span>{profile.email}</>),
          line('out', <><span className="t-col">github</span>{profile.githubLabel}</>),
          line('out', <><span className="t-col">linkedin</span>{profile.linkedinLabel}</>),
          line('dim', '→ "copy email", "github", "linkedin" or "cv"'),
        ];
      case 'copy':
      case 'email':
        navigator.clipboard?.writeText(profile.email).catch(() => {});
        return [line('ok', `copied ${profile.email} to clipboard ✓`)];
      case 'github': visit(profile.github); return [line('ok', 'opening GitHub…')];
      case 'linkedin': visit(profile.linkedin); return [line('ok', 'opening LinkedIn…')];
      case 'cv':
      case 'resume': visit(profile.resume); return [line('ok', 'opening résumé…')];
      case 'office': visit('/cyber-office/index.html', false); return [line('ok', 'entering the Cyber Office…')];
      case 'date': return [line('out', new Date().toString())];
      case 'echo': return [line('out', arg)];
      case 'sudo':
        if (/hire/i.test(arg))
          return [
            line('dim', '[sudo] verifying credentials… ✓ authorised'),
            line('ok', 'Great choice. Hanif is open to opportunities:'),
            line('out', openTo.join(' · ')),
            line('out', `Reach him at ${profile.email} — or run "copy email".`),
          ];
        return [line('err', `${profile.short.toLowerCase()} is not in the sudoers file. This incident will be reported. 🙂`)];
      case 'rm':
        return [line('err', 'rm: permission denied — nice try, red team.')];
      case 'exit':
      case 'quit':
        setOpen(false);
        return [];
      default:
        return [line('err', `${name}: command not found. Type "help".`)];
    }
  }

  function submit() {
    const cmd = input;
    setInput('');
    if (cmd.trim()) history.current.unshift(cmd.trim());
    cursor.current = -1;
    if (cmd.trim().toLowerCase() === 'clear') return setLines([]);
    const out = run(cmd);
    setLines(ls => [...ls, line('cmd', cmd), ...out]);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') submit();
    else if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const h = history.current;
      cursor.current = Math.max(-1, Math.min(h.length - 1, cursor.current + (e.key === 'ArrowUp' ? 1 : -1)));
      setInput(cursor.current < 0 ? '' : h[cursor.current]);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const q = input.toLowerCase();
      const hits = completions.filter(c => c.startsWith(q));
      if (hits.length === 1) setInput(hits[0]);
      else if (hits.length > 1) setLines(ls => [...ls, line('cmd', input), line('dim', hits.join('   '))]);
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  }

  return (
    <>
      <button type="button" className="term-fab" onClick={e => { opener.current = e.currentTarget; setOpen(true); }} aria-label="Open terminal" aria-haspopup="dialog">
        <span aria-hidden="true">&gt;_</span><kbd>⌘K</kbd>
      </button>
      {open && (
        <div className="term-backdrop" onMouseDown={e => e.target === e.currentTarget && setOpen(false)}>
          <div className="term" role="dialog" aria-modal="true" aria-label="Portfolio terminal" onClick={() => inputRef.current?.focus()}>
            <div className="term-bar">
              <span className="term-dots" aria-hidden="true"><i /><i /><i /></span>
              <span className="term-title">hanif@soc: ~ — portfolio shell</span>
              <button type="button" className="term-close" onClick={() => setOpen(false)} aria-label="Close terminal">esc</button>
            </div>
            <div className="term-body" ref={bodyRef} aria-live="polite">
              {lines.map(l => (
                <div key={l.id} className={'t-line t-' + l.kind}>
                  {l.kind === 'cmd' && <span className="t-prompt">{PROMPT} </span>}
                  {l.text}
                </div>
              ))}
              <label className="t-input">
                <span className="t-prompt">{PROMPT}</span>
                <input
                  ref={inputRef}
                  autoFocus
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  spellCheck={false}
                  autoComplete="off"
                  autoCapitalize="off"
                  aria-label="Terminal command"
                />
              </label>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
