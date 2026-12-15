import type { LucideIcon } from 'lucide-react';
import { Bug, DatabaseZap, Globe, Radar, ScanSearch, Share2, Waypoints } from 'lucide-react';
import {
  siDocker, siElectron, siFlask, siGit, siLinux, siMariadb, siNodedotjs, siPython, siReact, siSqlite,
  siSupabase, siTypescript, siWireshark,
} from 'simple-icons';

// Brand marks: { path, hex } from simple-icons (24×24 viewBox). Filled in for tools that have an official logo.
export type BrandMark = { path: string; hex: string };
const brands: Record<string, BrandMark> = {
  Docker: siDocker, Electron: siElectron, Flask: siFlask, Git: siGit, Linux: siLinux, MariaDB: siMariadb,
  'Node.js': siNodedotjs, Python: siPython, React: siReact, SQLite: siSqlite, Supabase: siSupabase,
  TypeScript: siTypescript, Wireshark: siWireshark,
};

// Some brand colours (MariaDB, SQLite) are near-black; lift them so they read on the dark tiles.
function readable(hex: string) {
  const [r, g, b] = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (lum >= 0.5) return `rgb(${r}, ${g}, ${b})`;
  const k = (0.62 - lum) / (1 - lum);
  const mix = (c: number) => Math.round(c + (255 - c) * k);
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}

// Tools without a published logo get a symbolic icon that says what they do.
const symbols: Record<string, LucideIcon> = {
  OSINT: ScanSearch,
  MISP: Share2,
  OpenCTI: Radar,
  Cowrie: Bug,
  Zeek: Waypoints,
  SQLCipher: DatabaseZap,
  Pyodide: Globe,
};

export function ToolIcon({ name, tone }: { name: string; tone: string }) {
  const brand = brands[name];
  const Symbol = symbols[name];
  return (
    <span
      className={'tool-logo tone-' + tone}
      aria-hidden="true"
      style={brand ? { color: readable(brand.hex), background: `color-mix(in srgb, ${readable(brand.hex)} 16%, transparent)` } : undefined}
    >
      {brand ? (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d={brand.path} /></svg>
      ) : Symbol ? (
        <Symbol size={14} strokeWidth={2} />
      ) : (
        name.slice(0, 2)
      )}
    </span>
  );
}
