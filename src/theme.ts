import { useLayoutEffect, useRef, useState } from 'react';

export const themes = {
  cyber: { label: 'Cyber', icon: '/assets/kubus-zamrud.svg' },
  klasik: { label: 'Melayu Klasik', icon: '/assets/klasik/bunga.png' },
};

export type Theme = keyof typeof themes;

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === 'klasik' ? 'klasik' : 'cyber'
  );
  const anchor = useRef<{ section: Element; top: number } | null>(null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')!;
    favicon.type = theme === 'klasik' ? 'image/png' : 'image/svg+xml';
    favicon.sizes.value = theme === 'klasik' ? '128x128' : 'any';
    favicon.href = themes[theme].icon;
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content =
      getComputedStyle(root).getPropertyValue('--bg').trim();
    if (anchor.current) {
      const { section, top } = anchor.current;
      anchor.current = null;
      window.scrollBy({ top: section.getBoundingClientRect().top - top, behavior: 'instant' });
    }
  }, [theme]);

  function selectTheme(next: Theme) {
    if (next === theme) return;
    // Font and hero height changes should not move the section being read.
    for (const section of document.querySelectorAll('main > .sec')) {
      const { top, bottom } = section.getBoundingClientRect();
      if (top <= 140 && bottom > 140) {
        anchor.current = { section, top };
        break;
      }
    }
    setTheme(next);
    try {
      localStorage.setItem('portfolio-theme', next);
    } catch { /* The theme still works when storage is disabled. */ }
  }

  return { theme, selectTheme };
}
