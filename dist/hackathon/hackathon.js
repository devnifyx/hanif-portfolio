// Every hackathon build lives in this list, oldest first. Add an object here and the page, the count and the
// "at a glance" numbers all pick it up. Images go in /hackathon/<slug>/, the tour in /hackathon/.
const builds = [
  {
    slug: 'lekirrax',
    title: 'LekirraX',
    tagline: 'Scan, enrich, and keep the evidence.',
    event: 'MariaDB Hackathon 2026',
    host: 'Malaysia · 2nd place · Solo build',
    year: 2026,
    tone: '#4fd1e8', wash: 'rgba(60, 200, 230, .14)',
    summary: 'An AI-driven OSINT and cyber threat intelligence sentinel. An operator submits a domain, LekirraX runs a recon pipeline (DNS, SSL, headers, ports, subdomains, firewall signals), enriches it with OSINT modules and an optional AI summary, and stores every scan in MariaDB for history, comparison and export.',
    banner: { ratio: '1.88 / 1', position: '0% 0%', src: '/hackathon/lekirrax/banner.webp', alt: 'LekirraX Cyber Intelligence Center: Web-Check and OSINT Toolkit cards above a threat filter and a world map with live attack arcs.' },
    shotsKind: 'browser',
    shotsColumns: 2,
    shots: [
      { src: '/hackathon/lekirrax/threat-map.webp', full: '/hackathon/lekirrax/threat-map-full.webp', alt: 'Threat map with a live system log feed and node statistics', label: 'Threat map' },
      { src: '/hackathon/lekirrax/osint.webp', alt: 'OSINT Intelligence Gathering with six modules: phishing detection, email, phone, username, credential leak and Google dorking', label: 'OSINT toolkit', position: '0% 0%' },
      { src: '/hackathon/lekirrax/database.webp', alt: 'The LekirraX database in MariaDB with tables for scans, systems, ports, firewalls, OSINT results and audit activity', label: 'MariaDB tables', position: '0% 0%' },
      { src: '/hackathon/lekirrax/login.webp', full: '/hackathon/lekirrax/login-full.webp', alt: 'LekirraX Access: the operator sign-in page', label: 'Operator access', position: '50% 50%' },
    ],
    highlightsLabel: 'Built around MariaDB',
    highlights: [
      ['Searchable history', 'Scan snapshots stored as JSON, with paginated search and one-click re-run.'],
      ['Audit trail', 'Every OSINT run is logged: who, what, target and when, with a SHA-256 checksum.'],
      ['Pretty and Raw JSON', 'Readable results for analysts, raw output for checking and export.'],
    ],
    capabilities: ['Web-Check: DNS, SSL, headers, WAF, ports', 'OSINT modules: phishing, email, phone, leaks', 'Threat map with a WebSocket live feed', 'Optional AI summary and threat score'],
    stack: ['React 18', 'Vite', 'Node.js', 'Express', 'MariaDB', 'WebSockets'],
    links: {
      github: 'https://github.com/MariaDB-Hackathon-MY-2026/lekirrax-osint-intelligence',
    },
  },
  {
    slug: 'semakdulu',
    title: 'SemakDulu',
    tagline: 'Semak dulu sebelum percaya.',
    event: 'ILMUcode: Jom Bina Hackathon',
    host: 'YTL AI Labs · 1–8 Dec 2026',
    year: 2026,
    tone: '#8fb4ff', wash: 'rgba(70, 140, 255, .14)',
    summary: 'A mobile web app that tells older Malaysians whether a WhatsApp message looks like a scam. Paste the message, upload a screenshot or scan a QR code, and get a clear verdict in simple Bahasa Malaysia, with what to do next. The first real users are my own parents.',
    banner: { ratio: '16 / 9', src: '/hackathon/semakdulu/banner.webp', alt: 'SemakDulu: a daughter helps her mother check a WhatsApp message on a phone that shows a red BAHAYA verdict.' },
    shotsKind: 'phone',
    shots: [
      { src: '/hackathon/semakdulu/app-home.webp', full: '/hackathon/semakdulu/app-home-full.webp', alt: 'Welcome screen in Bahasa Malaysia with a large Semak mesej button', label: 'Open the app' },
      { src: '/hackathon/semakdulu/app-verdict.webp', full: '/hackathon/semakdulu/app-verdict-full.webp', alt: 'Result screen with a red BAHAYA banner and buttons to hear the result or ask the family', label: 'Clear verdict' },
      { src: '/hackathon/semakdulu/app-signs.webp', full: '/hackathon/semakdulu/app-signs-full.webp', alt: 'What to do next, a call button for NSRC 997, and the warning words marked in the message', label: 'What to do' },
    ],
    highlightsLabel: 'How it decides',
    highlights: [
      ['Rules decide', '36 red-flag rules and link checks you can test and explain.'],
      ['AI explains', 'ILMU writes the plain-words reason and can only raise a verdict, never lower it.'],
      ['Never “safe”', 'The lowest verdict says nothing was found, and that is not a guarantee.'],
    ],
    verdicts: [['bahaya', 'Bahaya'], ['hati', 'Berhati-hati'], ['tiada', 'Tiada tanda bahaya']],
    capabilities: ['Paste, screenshot or QR scan', 'Look-alike link and fake-site check', 'Read aloud and “ask the family”', 'Message text is never stored'],
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'ILMU API', 'Supabase', 'Vercel'],
    links: {
      tour: '/hackathon/semakdulu-tour.html',
      live: 'https://semak-dulu-iota.vercel.app',
      github: 'https://github.com/devnifyx/semak-dulu-ILMUCode',
    },
  },
  {
    slug: 'rantau',
    title: 'Rantau UK ’26',
    tagline: 'Far from home, close at heart.',
    event: 'WEB ’26 Virtual Hackathon',
    host: 'Malaysian Diaspora Network UK · demo site',
    year: 2026,
    tone: '#e3b85c', wash: 'rgba(227, 184, 92, .15)',
    summary: 'A responsive website for a fictional network of Malaysians living in Britain. It tells the story of merantau, leaving home to find your way, from a KL-to-London hero to a landing page for Festival Rantau 2027.',
    note: 'All statistics, people, schedules and contact details are fictional demo content.',
    banner: { ratio: '16 / 10', src: '/hackathon/rantau/banner.webp', alt: 'Rantau UK ’26 home page: a gold wau kite flies from the Petronas Towers to Westminster over a midnight-navy sky, with the headline Far from home, close at heart.' },
    shotsKind: 'browser',
    shots: [
      { src: '/hackathon/rantau/journey.webp', full: '/hackathon/rantau/journey-full.webp', alt: 'Alternating timeline of eight milestones from 1998 to 2026', label: 'Our journey' },
      { src: '/hackathon/rantau/festival.webp', full: '/hackathon/rantau/festival-full.webp', alt: 'Festival Rantau 2027 with dates, headline numbers and five highlight cards', label: 'Festival' },
      { src: '/hackathon/rantau/join.webp', full: '/hackathon/rantau/join-full.webp', alt: 'Join Rantau UK dialog where the visitor picks the nearest chapter', label: 'Join dialog' },
    ],
    highlightsLabel: 'Design & craft',
    highlights: [
      ['Malaysian heritage', 'Songket, batik and wau bulan motifs in navy, cream and gold.'],
      ['One scrolling page', 'Hero, timeline, people and festival in one React app, copy in JSON.'],
      ['Accessible by default', 'Focus-trapped dialog, keyboard tabs and reduced-motion support.'],
    ],
    capabilities: ['Sticky nav with scroll progress', 'Hover-to-play festival previews', 'Join dialog with a chapter picker', 'Desktop, tablet and mobile layouts'],
    stack: ['React 19', 'TypeScript', 'Vite 8', 'CSS', 'Lucide', 'Vercel'],
    links: {
      live: 'https://rantau-devnifyx.vercel.app',
      github: 'https://github.com/devnifyx/rantau-uk',
    },
  },
];

const icons = {
  play: '<path d="M6 4l14 8-14 8z"/>',
  live: '<path d="M15 3h6v6"/><path d="M10 14L21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
  zoom: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M11 8v6M8 11h6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  prev: '<path d="M15 6l-6 6 6 6"/>',
  next: '<path d="M9 6l6 6-6 6"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/>',
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = icons[name];
  return svg;
}

function action(href, label, iconName, kind, external = true) {
  const link = el('a', 'btn ' + kind);
  link.href = href;
  if (external) { link.target = '_blank'; link.rel = 'noreferrer'; }
  link.append(icon(iconName), label);
  return link;
}

function hint() {
  const badge = el('span', 'zoom-hint');
  badge.setAttribute('aria-hidden', 'true');
  badge.append(icon('zoom'));
  return badge;
}

function zoomButton(build, index, label) {
  const button = el('button', 'zoom-cover');
  button.type = 'button';
  button.setAttribute('aria-label', 'Enlarge image: ' + label);
  button.append(hint());
  button.addEventListener('click', () => openLightbox(build, index, button));
  return button;
}

// ---------- project tour: the tour page runs in an iframe on this same page ----------
const tourBox = el('dialog', 'tour-modal');
const tourBar = el('div', 'tour-bar');
const tourName = el('strong');
const tourKind = el('span', 'lb-label', 'Project tour');
const tourNewTab = el('a', 'lb-btn tour-ext');
tourNewTab.target = '_blank';
tourNewTab.rel = 'noreferrer';
tourNewTab.title = 'Open in a new tab';
tourNewTab.setAttribute('aria-label', 'Open the tour in a new tab');
tourNewTab.append(icon('live'));
const tourClose = lbButton('tour-close', 'Close the tour', 'close');
const tourTitleWrap = el('div', 'tour-title');
tourTitleWrap.append(tourName, tourKind);
tourBar.append(tourTitleWrap, tourNewTab, tourClose);
const tourFrame = el('div', 'tour-frame');
const tourLoading = el('span', 'tour-loading', 'Loading the tour…');
const tourIframe = el('iframe');
tourIframe.setAttribute('allow', 'fullscreen');
tourIframe.setAttribute('allowfullscreen', '');
tourIframe.addEventListener('load', () => {
  if (!tourIframe.getAttribute('src') || tourIframe.getAttribute('src') === 'about:blank') return;
  tourFrame.classList.add('is-ready');
  try {
    const win = tourIframe.contentWindow;
    const doc = tourIframe.contentDocument;
    win.focus(); // so the arrow keys step through the slides straight away
    // Esc closes the viewer, unless the tour's own notes panel is open (Esc closes that first)
    doc.addEventListener('keydown', event => {
      if (event.key === 'Escape' && doc.querySelector('#notes')?.hidden !== false) closeTour();
    }, true);
  } catch { /* cross-origin: the close button still works */ }
});
tourFrame.append(tourLoading, tourIframe);
const tourHint = el('p', 'tour-hint', 'Turn your phone sideways for a bigger view.');
tourBox.append(tourBar, tourFrame, tourHint);
document.body.append(tourBox);

function openTour(build, opener) {
  tourName.textContent = build.title;
  tourIframe.title = build.title + ' project tour';
  tourNewTab.href = build.links.tour;
  tourFrame.classList.remove('is-ready');
  tourBox.style.setProperty('--tone', build.tone);
  tourBox.opener = opener;
  document.documentElement.classList.add('lb-open');
  tourBox.showModal();
  tourIframe.src = build.links.tour;
}

function closeTour() {
  if (tourBox.open) tourBox.close();
}
tourBox.addEventListener('close', () => {
  document.documentElement.classList.remove('lb-open');
  tourIframe.src = 'about:blank'; // stops the slides and any timers
  tourBox.opener?.focus({ preventScroll: true });
});
tourClose.addEventListener('click', closeTour);
tourBox.addEventListener('click', event => { if (event.target === tourBox) closeTour(); });

// ---------- lightbox: one native <dialog>, so focus is trapped and Esc closes it ----------
const box = el('dialog', 'lightbox');
box.setAttribute('aria-label', 'Image viewer');
const stage = el('figure', 'lb-stage');
const lbImg = el('img');
lbImg.decoding = 'async';
const caption = el('figcaption', 'lb-caption');
const lbTitle = el('strong');
const lbLabel = el('span', 'lb-label');
const lbCount = el('span', 'lb-count');
caption.append(lbTitle, lbLabel, lbCount);
stage.append(lbImg, caption);
function lbButton(cls, label, name) {
  const button = el('button', 'lb-btn ' + cls);
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.append(icon(name));
  return button;
}
const lbClose = lbButton('lb-close', 'Close', 'close');
const lbPrev = lbButton('lb-prev', 'Previous image', 'prev');
const lbNext = lbButton('lb-next', 'Next image', 'next');
box.append(lbClose, lbPrev, stage, lbNext);
document.body.append(box);

let gallery = [];
let at = 0;

function showImage(index) {
  at = (index + gallery.length) % gallery.length;
  const item = gallery[at];
  lbImg.classList.remove('is-in');
  lbImg.src = item.src;
  lbImg.alt = item.alt;
  lbLabel.textContent = item.label;
  lbCount.textContent = String(at + 1).padStart(2, '0') + ' / ' + String(gallery.length).padStart(2, '0');
  lbImg.classList.toggle('is-tall', item.tall);
  requestAnimationFrame(() => lbImg.classList.add('is-in'));
  lbPrev.hidden = lbNext.hidden = gallery.length < 2;
  for (const step of [1, -1]) new Image().src = gallery[(at + step + gallery.length) % gallery.length].src; // warm the neighbours
}

function openLightbox(build, index, opener) {
  gallery = [
    { src: build.banner.full ?? build.banner.src, alt: build.banner.alt, label: 'Overview' },
    ...build.shots.map(shot => ({ src: shot.full ?? shot.src, alt: shot.alt, label: shot.label, tall: build.shotsKind === 'phone' })),
  ];
  lbTitle.textContent = build.title;
  box.dataset.tone = build.slug;
  box.style.setProperty('--tone', build.tone);
  box.opener = opener;
  document.documentElement.classList.add('lb-open');
  box.showModal();
  showImage(index);
}

function closeLightbox() {
  if (box.open) box.close();
}
box.addEventListener('close', () => {
  document.documentElement.classList.remove('lb-open');
  lbImg.removeAttribute('src');
  box.opener?.focus({ preventScroll: true });
});
lbClose.addEventListener('click', closeLightbox);
lbPrev.addEventListener('click', () => showImage(at - 1));
lbNext.addEventListener('click', () => showImage(at + 1));
// a click on the dark area around the picture closes it
box.addEventListener('click', event => {
  if (event.target === box || event.target === stage) closeLightbox();
});
box.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') { showImage(at - 1); event.preventDefault(); }
  else if (event.key === 'ArrowRight') { showImage(at + 1); event.preventDefault(); }
});
// swipe on touch screens
let swipeX = null;
stage.addEventListener('touchstart', event => { swipeX = event.touches[0].clientX; }, { passive: true });
stage.addEventListener('touchend', event => {
  if (swipeX === null) return;
  const dx = event.changedTouches[0].clientX - swipeX;
  swipeX = null;
  if (Math.abs(dx) > 50) showImage(at + (dx < 0 ? 1 : -1));
}, { passive: true });

function card(build, index) {
  const article = el('article', 'build');
  article.id = build.slug;
  article.style.setProperty('--tone', build.tone);
  article.style.setProperty('--wash', build.wash);
  article.setAttribute('aria-labelledby', build.slug + '-title');

  // media column: banner + phone screenshots
  const media = el('div', 'build-media');
  const banner = el('figure', 'banner');
  const img = el('img');
  Object.assign(img, { src: build.banner.src, alt: build.banner.alt, width: 1600, height: 900, loading: 'eager' });
  banner.style.setProperty('--ratio', build.banner.ratio);
  if (build.banner.position) img.style.objectPosition = build.banner.position;
  banner.append(img);
  banner.append(zoomButton(build, 0, 'Overview'));
  media.append(banner);
  const shots = el('ul', 'shots shots-' + build.shotsKind + (build.shotsColumns === 2 ? ' shots-2' : ''));
  shots.setAttribute('aria-label', 'App screens');
  for (const shot of build.shots) {
    const item = el('li');
    const frame = el('button', (build.shotsKind === 'browser' ? 'frame' : 'phone') + ' zoomable');
    frame.type = 'button';
    frame.setAttribute('aria-label', 'Enlarge image: ' + shot.label);
    frame.addEventListener('click', () => openLightbox(build, build.shots.indexOf(shot) + 1, frame));
    const pic = el('img');
    Object.assign(pic, { src: shot.src, alt: shot.alt, loading: 'lazy', width: 480, height: build.shotsKind === 'browser' ? 300 : 1040 });
    if (shot.position) pic.style.objectPosition = shot.position;
    frame.append(pic, hint());
    item.append(frame, el('span', null, shot.label));
    shots.append(item);
  }
  media.append(shots);

  // copy column
  const body = el('div', 'build-body');
  const meta = el('div', 'meta');
  meta.append(el('span', 'num', String(index + 1).padStart(2, '0')));
  const badge = el('span', 'badge');
  badge.append(icon('trophy'), build.event);
  meta.append(badge);
  body.append(meta);
  body.append(el('p', 'host', build.host));
  const title = el('h2', null, build.title);
  title.id = build.slug + '-title';
  body.append(title, el('p', 'tagline', build.tagline), el('p', 'summary', build.summary));

  if (build.note) body.append(el('p', 'note', build.note));

  body.append(el('p', 'label', build.highlightsLabel));
  const highlights = el('ul', 'principles');
  for (const [name, text] of build.highlights) {
    const item = el('li');
    item.append(el('strong', null, name), el('span', null, text));
    highlights.append(item);
  }
  body.append(highlights);

  if (build.verdicts) {
    const verdicts = el('ul', 'verdicts');
    verdicts.setAttribute('aria-label', 'Three possible verdicts');
    for (const [tone, label] of build.verdicts) verdicts.append(el('li', 'v-' + tone, label));
    body.append(verdicts);
  }

  const caps = el('ul', 'caps');
  for (const text of build.capabilities) {
    const item = el('li');
    item.append(icon('check'), text);
    caps.append(item);
  }
  body.append(caps);

  const stack = el('ul', 'stack');
  stack.setAttribute('aria-label', 'Technology');
  for (const tool of build.stack) stack.append(el('li', null, tool));
  body.append(stack);

  const actions = el('div', 'actions');
  if (build.links.tour) {
    const tour = action(build.links.tour, 'Watch project tour', 'play', 'solid', false);
    tour.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return; // let "open in new tab" work
      event.preventDefault();
      openTour(build, tour);
    });
    actions.append(tour);
  }
  if (build.links.live) actions.append(action(build.links.live, 'Open live app', 'live', 'outline'));
  if (build.links.github) actions.append(action(build.links.github, 'View on GitHub', 'github', 'outline'));
  body.append(actions);

  article.append(media, body);
  return article;
}

const list = document.querySelector('#builds');
builds.forEach((build, index) => list.append(card(build, index)));

document.querySelector('#count').textContent = builds.length + (builds.length === 1 ? ' build' : ' builds');
const years = builds.map(build => build.year);
const span = Math.min(...years) === Math.max(...years) ? String(years[0]) : Math.min(...years) + '–' + Math.max(...years);
const glance = document.querySelector('#glance');
for (const [label, value] of [['Builds', String(builds.length)], ['Events', String(new Set(builds.map(build => build.event)).size)], ['Year', span]]) {
  const cell = el('div');
  cell.append(el('dt', null, label), el('dd', null, value));
  glance.append(cell);
}
