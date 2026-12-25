// Lists every file the game is made of, with a fingerprint of each, so players' devices know what to fetch.
// Run it last, after any change: node tools/files.mjs     Only look: node tools/files.mjs check
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
process.chdir(new URL('..', import.meta.url).pathname);
const sha = (b, n) => createHash('sha256').update(b).digest('hex').slice(0, n), walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name.startsWith('.') || /\.md$/i.test(e.name) ? [] : e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
const f = {}; for (const p of ['index.html', 'manifest.webmanifest', ...['js', 'css', 'fonts', 'phones', 'cases', 'img', 'audio'].flatMap(walk)].sort()) { const b = readFileSync(p); f[p] = [sha(b, 16), b.length]; }
const out = JSON.stringify({ v: sha(JSON.stringify(f), 12), f }), same = existsSync('files.json') && readFileSync('files.json', 'utf8') === out;
if (process.argv[2] === 'check') { if (!same) { console.log('  files.json is out of date. Run: node tools/files.mjs'); process.exitCode = 1; } }
else { writeFileSync('files.json', out); console.log(`files.json, ${Object.keys(f).length} files, ${(Object.values(f).reduce((n, x) => n + x[1], 0) / 1e6).toFixed(1)} MB`); }
