import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Activity, Award, Code, Database, Radar, Search, Server, Shield, Trophy,
  type LucideIcon,
} from 'lucide-react';

export const icons: Record<string, LucideIcon> = {
  radar: Radar, search: Search, activity: Activity, code: Code, database: Database,
  server: Server, trophy: Trophy, award: Award, shield: Shield,
};

export function GithubIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export function LinkedinIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

/** Adds `is-in` to the element the first time it scrolls into view. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    node.querySelectorAll('.reveal').forEach(el => io.observe(el));
    if (node.classList.contains('reveal')) io.observe(node);
    return () => io.disconnect();
  }, []);
  return ref;
}

export function SectionHead({ id, num, title, sub, icon: Icon, right }: {
  id?: string; num: string; title: string; sub: string; icon: LucideIcon; right?: ReactNode;
}) {
  return (
    <div className="sec-head reveal">
      <div className="sec-head-left">
        <span className="sec-icon"><Icon size={18} aria-hidden="true" /></span>
        <span className="sec-num">{num}</span>
        <div>
          <h2 id={id}>{title}</h2>
          <p className="mono-xs">{sub}</p>
        </div>
      </div>
      {right ?? <span className="sec-stripes" aria-hidden="true"><i /><i /><i /><i /><i /></span>}
      <span className="sec-line" aria-hidden="true" />
    </div>
  );
}

const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#$%&*+=';

/** Decodes text from random glyphs to its final form. */
export function Scramble({ text, duration = 700, className }: { text: string; duration?: number; className?: string }) {
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setOut(text); return; }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const shown = Math.floor(p * text.length);
      setOut(Array.from(text, (c, i) => (i < shown || c === ' ' ? c : glyphs[(Math.random() * glyphs.length) | 0])).join(''));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, duration]);
  return <span className={className}>{out}</span>;
}

/** Small count-up for stat numbers. */
export function CountUp({ value }: { value: string }) {
  const num = parseFloat(value);
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(Number.isNaN(num) ? value : '0');
  useEffect(() => {
    if (Number.isNaN(num) || !ref.current) return;
    const suffix = value.replace(/^[\d.]+/, '');
    const decimals = (value.split('.')[1] ?? '').replace(/\D/g, '').length;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / 1200);
        const eased = 1 - Math.pow(1 - p, 3);
        setShown((num * eased).toFixed(decimals) + suffix);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [num, value]);
  return <span ref={ref}>{shown}</span>;
}
