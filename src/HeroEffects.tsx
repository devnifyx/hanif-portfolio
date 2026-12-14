import { useEffect, useRef, useState, type RefObject } from 'react';

type HeroEffectProps = { hero: RefObject<HTMLElement | null> };
type TrailPoint = { x: number; y: number; time: number };

const trailLifetime = 420;

export function CursorTrail({ hero }: HeroEffectProps) {
  const surface = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hero.current;
    const canvas = surface.current;
    const context = canvas?.getContext('2d');
    if (!host || !canvas || !context) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let trail: TrailPoint[] = [];
    let cursor: TrailPoint | null = null;
    let frame = 0;
    let color = '#70f6a0';

    const render = (time: number) => {
      frame = 0;
      context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      trail = trail.filter(point => time - point.time < trailLifetime);
      context.strokeStyle = color;
      context.shadowColor = color;
      context.lineCap = 'round';

      for (let index = 1; index < trail.length; index++) {
        const point = trail[index];
        const previous = trail[index - 1];
        const strength = 1 - Math.max(0, time - point.time) / trailLifetime;
        context.globalAlpha = strength * .64;
        context.shadowBlur = 12;
        context.lineWidth = 1 + strength * 2;
        context.beginPath();
        context.moveTo(previous.x, previous.y);
        context.lineTo(point.x, point.y);
        context.stroke();
      }

      if (cursor) {
        context.globalAlpha = .9;
        context.shadowBlur = 9;
        context.lineWidth = 1.2;
        context.beginPath();
        context.arc(cursor.x, cursor.y, 7, .12, Math.PI / 2 - .12);
        context.moveTo(cursor.x - 7, cursor.y);
        context.arc(cursor.x, cursor.y, 7, Math.PI + .12, Math.PI * 1.5 - .12);
        context.stroke();
      }

      if (trail.length) frame = requestAnimationFrame(render);
    };

    const drawSoon = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || reducedMotion.matches) return;

      if (!cursor) color = getComputedStyle(canvas).color;
      const bounds = canvas.getBoundingClientRect();
      cursor = { x: event.clientX - bounds.left, y: event.clientY - bounds.top, time: performance.now() };
      trail.push(cursor);
      if (trail.length > 40) trail.shift();
      drawSoon();
    };

    const leave = () => {
      cursor = null;
      drawSoon();
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      context.scale(ratio, ratio);
      drawSoon();
    };

    const reset = () => {
      trail = [];
      leave();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(host);
    reducedMotion.addEventListener('change', reset);
    host.addEventListener('pointermove', move, { passive: true });
    host.addEventListener('pointerleave', leave);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      reducedMotion.removeEventListener('change', reset);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
    };
  }, [hero]);

  return <canvas ref={surface} className="hero-trail" aria-hidden="true" />;
}

export function RadarCompanion({ hero }: HeroEffectProps) {
  const control = useRef<HTMLButtonElement>(null);
  const reactionTimer = useRef<number | undefined>(undefined);
  const [receiving, setReceiving] = useState(false);

  useEffect(() => {
    const host = hero.current;
    const button = control.current;
    if (!host || !button) return;

    const follow = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const bounds = button.getBoundingClientRect();
      const x = (event.clientX - bounds.left - bounds.width / 2) / 50;
      const y = (event.clientY - bounds.top - bounds.height / 2) / 50;
      button.style.setProperty('--radar-look-x', Math.max(-4, Math.min(4, x)) + 'px');
      button.style.setProperty('--radar-look-y', Math.max(-3, Math.min(3, y)) + 'px');
    };

    const reset = () => {
      button.style.removeProperty('--radar-look-x');
      button.style.removeProperty('--radar-look-y');
    };

    host.addEventListener('pointermove', follow, { passive: true });
    host.addEventListener('pointerleave', reset);
    return () => {
      host.removeEventListener('pointermove', follow);
      host.removeEventListener('pointerleave', reset);
      window.clearTimeout(reactionTimer.current);
    };
  }, [hero]);

  const acknowledge = () => {
    setReceiving(true);
    window.clearTimeout(reactionTimer.current);
    reactionTimer.current = window.setTimeout(() => setReceiving(false), 950);
  };

  return (
    <>
      <button className="radar-companion" ref={control} type="button" onClick={acknowledge} data-receiving={receiving} aria-label="Radar companion" title="Send a signal">
        <span className="radar-body" aria-hidden="true">
          <span className="radar-screen"><span className="radar-eyes" /></span>
        </span>
      </button>
      <span className="sr-only" role="status">{receiving ? 'Signal received.' : ''}</span>
    </>
  );
}
