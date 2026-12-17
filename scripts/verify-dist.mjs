// Checks that what gets deployed is exactly what the source produces.
//   1. Every hand-copied vendor file in public/ still has the SHA-256 recorded in vendor-checksums.json.
//   2. A fresh `vite build` into a temporary folder is byte-identical to the committed dist/.
// Run with `npm run verify` before committing a change to src/, public/ or dist/.
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const problems = [];
const sha256 = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');

// 1. Vendored files
const { files: vendored } = JSON.parse(readFileSync(join(root, 'scripts/vendor-checksums.json'), 'utf8'));
for (const [file, { sha256: expected }] of Object.entries(vendored)) {
  let actual;
  try {
    actual = sha256(join(root, file));
  } catch {
    problems.push(`missing vendored file: ${file}`);
    continue;
  }
  if (actual !== expected) problems.push(`vendored file changed: ${file} (expected ${expected.slice(0, 12)}…, got ${actual.slice(0, 12)}…)`);
}

// 2. Rebuild and compare with dist/
function list(dir) {
  const out = new Map();
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (name !== '.DS_Store') out.set(relative(dir, p).split(sep).join('/'), p);
    }
  };
  walk(dir);
  return out;
}

const fresh = mkdtempSync(join(tmpdir(), 'hanif-dist-'));
try {
  await build({ root, logLevel: 'error', build: { outDir: fresh, emptyOutDir: true } });
  const built = list(fresh);
  const committed = list(join(root, 'dist'));
  for (const [path, file] of built) {
    if (!committed.has(path)) problems.push(`dist/ is missing ${path} (rebuild with npm run build)`);
    else if (!readFileSync(file).equals(readFileSync(committed.get(path)))) problems.push(`dist/${path} differs from a fresh build`);
  }
  for (const path of committed.keys()) if (!built.has(path)) problems.push(`dist/${path} is stale: a fresh build no longer produces it`);
} finally {
  rmSync(fresh, { recursive: true, force: true });
}

if (problems.length) {
  console.error(`verify: ${problems.length} problem(s)\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`verify: ok (${Object.keys(vendored).length} vendored files match, dist/ matches a fresh build)`);
