// Runs synchronously in <head> before first paint (see index.html).
(function () {
  // Pick the theme before first paint and preload only its portrait.
  try {
    if (localStorage.getItem('portfolio-theme') === 'klasik') document.documentElement.dataset.theme = 'klasik';
  } catch {}
  const klasik = document.documentElement.dataset.theme === 'klasik';
  const portrait = klasik ? '/assets/klasik/pendekar' : '/assets/hanif-analyst';
  const preload = document.createElement('link');
  preload.rel = 'preload';
  preload.as = 'image';
  preload.fetchPriority = 'high';
  preload.href = portrait + '.webp';
  preload.imageSrcset = portrait + '-640.webp 640w, ' + portrait + (klasik ? '.webp 960w' : '.webp 800w');
  preload.imageSizes = '(min-width: 1880px) 800px, min(90vw, 470px)';
  document.head.append(preload);

  // On a refresh the page is hidden until the saved scroll position is restored (see src/main.tsx).
  try {
    var nav = performance.getEntriesByType('navigation')[0];
    if (nav && nav.type !== 'navigate' && Number(sessionStorage.getItem('portfolio-scroll')) > 0) {
      document.documentElement.classList.add('restoring');
      setTimeout(function () { document.documentElement.classList.remove('restoring'); }, 3500);
    }
  } catch (e) {}
})();
