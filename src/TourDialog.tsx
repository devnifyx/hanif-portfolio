import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { ExternalLink, X } from 'lucide-react';

type Tour = { title: string; url: string; opener: HTMLElement | null };

/** Only this site's own tour decks may be framed: a same-origin path ending in -tour.html. */
const isTourUrl = (url: string) => /^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+-tour\.html$/.test(url);

/**
 * Click handler for a "watch the tour" link. A plain click opens the tour in a window on this page;
 * a ctrl/⌘/shift/middle click keeps the browser's normal "open in a new tab".
 */
export function openTour(event: MouseEvent<HTMLAnchorElement>, title: string, url: string) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  dispatchEvent(new CustomEvent<Tour>('portfolio:tour', { detail: { title, url, opener: event.currentTarget } }));
}

/** One native <dialog> for every tour: focus stays inside it and Esc closes it. Mounted once. */
export function TourDialog() {
  const [tour, setTour] = useState<Tour | null>(null);
  const [ready, setReady] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const on = (event: Event) => {
      const next = (event as CustomEvent<Tour>).detail;
      if (!next || !isTourUrl(next.url)) return;
      opener.current = next.opener;
      setReady(false);
      setTour(next);
    };
    addEventListener('portfolio:tour', on);
    return () => removeEventListener('portfolio:tour', on);
  }, []);

  useEffect(() => {
    const node = dialog.current;
    if (tour && node && !node.open) node.showModal();
    document.documentElement.classList.toggle('modal-open', !!tour);
    return () => document.documentElement.classList.remove('modal-open');
  }, [tour]);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className="tour-modal"
      aria-label={tour ? tour.title + ' project tour' : 'Project tour'}
      onClose={() => {
        setTour(null); // drops the iframe, which stops the slides and any timers
        opener.current?.focus({ preventScroll: true });
      }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}
    >
      {tour && (
        <>
          <div className="tour-bar">
            <div className="tour-title"><strong>{tour.title}</strong><span>Project tour</span></div>
            <a className="tour-btn" href={tour.url} target="_blank" rel="noreferrer" title="Open in a new tab" aria-label="Open the tour in a new tab"><ExternalLink size={18} aria-hidden="true" /></a>
            <button className="tour-btn" type="button" onClick={close} aria-label="Close the tour"><X size={18} aria-hidden="true" /></button>
          </div>
          <div className={'tour-frame' + (ready ? ' is-ready' : '')}>
            <span className="tour-loading">Loading the tour…</span>
            <iframe
              key={tour.url}
              src={tour.url}
              title={tour.title + ' project tour'}
              allow="fullscreen"
              allowFullScreen
              onLoad={event => {
                setReady(true);
                try {
                  const win = event.currentTarget.contentWindow;
                  const doc = event.currentTarget.contentDocument;
                  win?.focus(); // so the arrow keys step through the slides straight away
                  // Esc closes the viewer, unless the tour's own notes panel is open (Esc closes that first)
                  doc?.addEventListener('keydown', e => {
                    if (e.key === 'Escape' && doc.querySelector<HTMLElement>('#notes')?.hidden !== false) close();
                  }, true);
                } catch { /* cross-origin: the close button still works */ }
              }}
            />
          </div>
          <p className="tour-hint">Turn your phone sideways for a bigger view.</p>
        </>
      )}
    </dialog>
  );
}
