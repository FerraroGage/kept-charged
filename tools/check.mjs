// Checks every phone and case folder. Run: node tools/check.mjs
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { problems, SKINS, APPS } from '../js/packs.js';
process.chdir(new URL('..', import.meta.url).pathname);
const read = (f) => JSON.parse(readFileSync(f, 'utf8')); let bad = 0; const no = (t) => { bad++; console.log('  ' + t); };
const phones = {};
for (const id of read('phones/index.json')) {
  console.log(`phone ${id}`); const f = `phones/${id}/phone.json`; if (!existsSync(f)) { no('phone.json is missing'); continue; } const m = phones[id] = read(f);
  if (!m.module && !SKINS.includes(m.skin)) no(`"skin" must be one of: ${SKINS.join(', ')}`);
  for (const k of ['body', 'css', 'module']) if (m[k] && !existsSync(`phones/${id}/${m[k]}`)) no(`${m[k]} is missing`);
  for (const a of [...(m.apps || []), ...(m.dock || [])]) if (!APPS.includes(a[0].split(':')[0])) no(`there is no app called "${a[0]}". Known: ${APPS.join(', ')}`);
}
for (const f of readdirSync('img/photos')) if (f.endsWith('.webp') && f !== 'cctv.webp' && !existsSync(`img/photos/s/${f}`)) no(`img/photos/${f} has no small copy. Run tools/thumbs.sh`);
const listed = read('cases/index.json');
for (const id of readdirSync('cases', { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).filter((d) => d !== 'memorial')) {
  console.log(`case ${id}${listed.includes(id) ? '' : ' (not in the cabinet, open it with #case-' + id + ')'}`); let c; try { c = read(`cases/${id}/case.json`); } catch (e) { no(e.message); continue; } problems(c, phones).forEach(no);
  for (const p of c.phones || []) for (const n of [...(p.photos || []).map((x) => x[0]), ...(p.deleted || []).map((x) => x[0]), ...(p.pics || []).map((x) => x[0]), ...(p.threads || []).flatMap((t) => t.msgs.map((m) => m[3]?.img)), p.wall].filter(Boolean).concat([...(c.papers || []).flatMap((x) => [x.photo, x.img, x.face, ...(x.lines || []).map((l) => l.face)]), ...(c.folders || []).map((f) => f.photo), ...(p.live?.steps || []).flatMap((s) => s.say.map((m) => m.img))].filter(Boolean), [...(p.feed || []), ...(p.videos || [])].map((x) => x.img).filter(Boolean))) { if (!/\.\w+$/.test(n)) { if (!existsSync(`img/photos/${n}.webp`)) no(`there is no built-in photo called ${n}`); } else if (!existsSync(`cases/${id}/${n}`)) no(`photo ${n} is missing`); else if (c.small && !existsSync(`cases/${id}/s/${n}`)) no(`photo ${n} has no small copy in s/`); }
}
for (const id of listed) if (!existsSync(`cases/${id}/case.json`)) no(`cases/index.json lists "${id}", which does not exist`);
console.log(bad ? `${bad} problem(s)` : 'All good.'); process.exit(bad ? 1 : 0);
