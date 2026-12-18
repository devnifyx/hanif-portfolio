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

  // Fonts of the chosen theme, requested at once instead of when the first text needs them (that late request was
  // the visible font swap on refresh). Inter is preloaded in index.html because both themes use it.
  const fonts = klasik
    ? ['cormorant-garamond-latin-600-normal', 'cormorant-garamond-latin-600-italic']
    : ['space-grotesk-latin-wght-normal', 'jetbrains-mono-latin-wght-normal'];
  for (const name of fonts) {
    const font = document.createElement('link');
    font.rel = 'preload';
    font.as = 'font';
    font.type = 'font/woff2';
    font.crossOrigin = 'anonymous';
    font.href = '/fonts/' + name + '.woff2';
    document.head.append(font);
  }

  // On a refresh, or when arriving at a section link such as "Back to projects" (/#work), the page is hidden until
  // the scroll position is in place (see src/main.tsx), so the top of the page never flashes.
  try {
    var nav = performance.getEntriesByType('navigation')[0];
    var refreshed = nav && nav.type !== 'navigate' && Number(sessionStorage.getItem('portfolio-scroll')) > 0;
    var deepLink = nav && nav.type === 'navigate' && location.hash.length > 1;
    if (refreshed || deepLink) {
      document.documentElement.classList.add('restoring');
      setTimeout(function () { document.documentElement.classList.remove('restoring'); }, 3500);
    }
  } catch (e) {}
})();
