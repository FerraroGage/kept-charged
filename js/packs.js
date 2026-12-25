// Finds the phones in phones/ and the cases in cases/, and says plainly what is wrong with a broken one.
const got = {}; const text = (u) => (got[u] ||= fetch(u).then((r) => { if (!r.ok) throw new Error(`${u} is missing`); return r.text(); }));
const json = async (u) => { const t = await text(u); try { return JSON.parse(t); } catch (e) { throw new Error(`${u} is not valid JSON: ${e.message}`); } };
export const SKINS = ['kestrel', 'orrin', 'pico', 'vela'];
export const TOOLS = ['pulse', 'match', 'spot', 'num', 'order', 'rings', 'scrub', 'torn', 'tune', 'state'];
export const PLAY = ['moth', 'blackout', 'hunch', 'patience', 'orders', 'jacks', 'worm', 'paddle', 'none'];
export const APPS = ['messages', 'photos', 'calls', 'notes', 'sounds', 'mail', 'calendar', 'maps', 'browser', 'settings', 'camera', 'weather', 'social', 'video', 'blink', 'game', 'attic', 'kudos', 'log'];

/* everything is asked for at once. One after another took a second or more on a phone */
export async function loadPhones() {
  const out = {}, ids = await json('phones/index.json'), all = await Promise.all(ids.map((id) => json(`phones/${id}/phone.json`).catch((e) => console.warn(`Phone "${id}" was skipped. ${e.message}`))));
  await Promise.all(ids.map(async (id, i) => {
    const m = all[i]; if (!m) return; m.id = id; m.dir = `phones/${id}/`; out[id] = m;
    const look = m.css && typeof document !== 'undefined' && new Promise((ok) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = m.dir + m.css; l.onload = l.onerror = ok; document.head.append(l); });
    try { if (m.module) m.make = (await import(`../phones/${id}/${m.module}`)).default; } catch (e) { delete out[id]; console.warn(`Phone "${id}" was skipped. ${e.message}`); } await look;
  }));
  /* a phone that borrows a look also borrows whatever it leaves out */
  for (const m of Object.values(out)) { const b = out[m.skin]; if (b && b !== m) for (const k of ['apps', 'dock']) m[k] ||= b[k]; }
  return out;
}

export async function listCases() {
  let ids = []; try { ids = await json('cases/index.json'); } catch { return []; }
  const all = await Promise.all(ids.map((id) => json(`cases/${id}/case.json`).then((c) => ({ id, title: c.title, label: c.label || '', c }), (e) => console.warn(`Case "${id}" was skipped. ${e.message}`)))); return all.filter(Boolean);
}

export async function loadCase(id, phones) {
  try { const c = await json(`cases/${id}/case.json`); c.id = id; const bad = problems(c, phones); return bad.length ? { id, broken: bad } : c; } catch (e) { return { id, broken: [e.message] }; }
}

/* every id a case makes available as evidence */
export function evidence(c, phones) {
  const ids = new Set();
  for (const p of c.phones || []) {
    if (phones[p.model]?.skin === 'kestrel') { for (const [k, a] of [['in', 'inbox'], ['out', 'sent'], ['dr', 'drafts'], ['cal', 'cal']]) (p[a] || []).forEach((_, i) => ids.add(`${p.id}.${k}.${i}`)); (p.pics || []).forEach((x) => ids.add('p.' + x[0])); (p.notes || []).forEach((x) => ids.add(x[0])); continue; }
    (p.threads || []).forEach((t) => t.msgs.forEach((m, i) => ids.add(m[3]?.img ? 'p.' + m[3].img : `${p.id}.${t.id}.${i}`)));
    [...(p.photos || []), ...(p.deleted || [])].forEach((x) => ids.add('p.' + x[0])); for (const a of ['notes', 'memos', 'mail']) (p[a] || []).forEach((x) => ids.add(x[0]));
    (p.calls || []).forEach((x, i) => ids.add(`${p.id}.call.${i}`)); (p.wifi || []).forEach((x, i) => ids.add(`${p.id}.wifi.${i}`)); (p.live?.steps || []).forEach((s) => [...s.say, ...(s.pick || []).flatMap((k) => k.then || [])].forEach((m) => m.id && ids.add(m.id)));
    [...(p.shots || []), ...(p.attic?.photos || [])].forEach((x) => ids.add('p.' + x[0])); [...(p.attic?.files || []), ...(p.voicemail?.msgs || [])].forEach((x) => ids.add(x[0])); Object.keys(p.pages || {}).forEach((k) => ids.add(`${p.id}.web.${k}`)); (p.log || []).forEach((x) => ids.add(x[0])); (p.songs || []).forEach((x) => ids.add(x[0])); [...(p.pulse || []), ...(p.runs || []), ...(p.nights || []), ...(p.water || [])].forEach((x) => ids.add(x.id));
    [...(p.feed || []), ...(p.more || [])].forEach((f) => ids.add(`${p.id}.post.${f.id}`)); [...(p.feed || []), ...(p.more || [])].forEach((f) => (f.says || []).forEach((x) => ids.add(x[0])));
  }
  (c.papers || []).forEach((p) => ids.add('d.' + p.id)); (c.events || []).forEach((e) => { if (e.fake) ids.add(e.fake.id); });
  return ids;
}

export function problems(c, phones) {
  const out = [], say = (t) => out.push(t), P = c.people || {}, time = /^\d{4}-\d\d-\d\dT\d\d:\d\d$/;
  if (!c.title) say('The case needs a "title".'); if (c.wanted && !(c.wanted.name && c.wanted.photo)) say('"wanted" needs a "name" and a "photo".'); if (!c.goal) say('The case needs a "goal": one line that says what the player has to do, such as "Find out who took the money".'); if (!c.phones?.length) say('The case needs at least one phone in "phones".'); const folders = c.folders || [c]; const all = folders.flatMap((f) => (f.report || [])); folders.forEach((f, i) => { if (!f.report?.length) say(`${c.folders ? `Folder ${i + 1}` : 'The case'} needs a "report", or it can never be solved.`); if (c.folders) { if (!f.goal) say(`Folder ${i + 1} needs a "goal".`); (f.phones || []).forEach((k) => { if (!(c.phones || []).some((p) => p.id === k)) say(`Folder ${i + 1} lists a phone called "${k}", which is not in "phones".`); }); (f.papers || []).forEach((k) => { if (!(c.papers || []).some((p) => p.id === k)) say(`Folder ${i + 1} lists a paper called "${k}", which is not in "papers".`); }); } }); if (c.now && !time.test(c.now)) say('"now" should look like 2026-11-16T19:40.');
  const seen = new Set();
  for (const p of c.phones || []) {
    const n = `Phone "${p.id}"`; if (!/^[a-z0-9]+$/.test(p.id || '')) say(`${n}: "id" must be lower-case letters and numbers.`); if (p.id === 'me') say('"me" is the player\'s own phone. Call it something else.'); if (seen.has(p.id)) say(`${n} is listed twice.`); seen.add(p.id);
    if (!phones[p.model]) say(`${n}: there is no phone model called "${p.model}". Known: ${Object.keys(phones).join(', ')}.`);
    if (!p.called) say(`${n} needs "called", such as "green phone".`); if (p.play && !PLAY.includes(p.play)) say(`${n}: "play" must be one of ${PLAY.join(', ')}.`); if (!P[p.owner_id]) say(`${n}: "owner_id" must be a key in "people".`);
    if (p.live && (!P[p.live.from] || !p.live.name || !p.live.steps?.length)) say(`${n}: "live" needs "name", "from" (a key in "people") and "steps".`); if (p.code && !/^\d{4,8}$/.test(p.code)) say(`${n}: "code" must be 4 to 8 digits.`); if (p.codeOn && !c.phones.some((x) => x.id === p.codeOn)) say(`${n}: "codeOn" is "${p.codeOn}", which is not a phone in this case.`);
    for (const t of p.threads || []) t.msgs.forEach((m, i) => { if (!time.test(m[0])) say(`${n}, thread "${t.id}", message ${i}: time "${m[0]}" should look like 2026-11-16T15:52.`); if (m[1] !== 'me' && !P[m[1]]) say(`${n}, thread "${t.id}", message ${i}: "${m[1]}" is not in "people".`); });
  }
  if ((c.phones || []).filter((p) => phones[p.model]?.skin === 'kestrel').length > 1) say('A case can hold one flip phone at most.');
  const ids = evidence(c, phones);
  (c.given || []).forEach((g) => { if (!ids.has(g)) say(`"given" names "${g}", which is not on any phone.`); });
  const looks = ['stubs', 'form', 'print', 'ledger', 'lined', 'receipt', 'fax', 'bill', 'photo', 'cal'];
  (c.papers || []).forEach((p) => { if (!/^[a-z0-9.]+$/.test(p.id || '')) say(`Paper "${p.name || p.id}": "id" must be lower-case letters, numbers and dots.`); if (!looks.includes(p.look)) say(`Paper "${p.id}": "look" must be one of ${looks.join(', ')}.`); if (!p.name) say(`Paper "${p.id}" needs a "name".`); if (p.look !== 'photo' && !p.lines) say(`Paper "${p.id}" needs "lines".`); });
  const boxes = all.flatMap((s) => (s.parts || []).map((q) => q.slot || q.pick || q.do)); boxes.forEach((k, i) => { if (boxes.indexOf(k) !== i) say(`Two boxes are both called "${k}". Each needs its own name.`); }); for (const k in c.help || {}) if (!boxes.includes(k) && !/^(lock\.|open|back|fill|send)/.test(k)) say(`"help" has hints for "${k}", which is not a box.`);
  all.forEach((s, i) => { if (!s.right) say(`Report block ${i + 1} needs "right", what the detective says when it is accepted.`); (s.parts || []).forEach((q) => { const n = `Report block ${i + 1}, box "${q.slot || q.pick || q.do}"`; if (q.do && !TOOLS.includes(q.tool)) say(`${n}: "tool" must be one of ${TOOLS.join(', ')}.`); if (q.tool === 'pulse' && !(q.nights || []).every((k) => (c.phones || []).some((p) => (p.pulse || []).some((x) => x.id === k)))) say(`${n}: "nights" must be a list of pulse ids from a watch.`); if (q.tool === 'match' && !(q.ok?.length && q.tick && q.ok.every((k) => (q.items || []).some((i) => i.id === k)))) say(`${n}: needs "tick", and "ok" must list ids from "items".`); if (q.tool === 'spot' && !(q.ok?.length === 4 && /viewBox/.test(q.svg || ''))) say(`${n}: needs "svg" with a viewBox, and "ok" as [x, y, width, height].`); if (q.tool === 'order' && q.ok?.length !== q.items?.length) say(`${n}: "ok" must list every card in "items".`); if (q.tool === 'torn' && !(c.papers || []).some((x) => x.id === q.paper && x.torn === q.do)) say(`${n}: the paper "${q.paper}" needs "torn": "${q.do}".`); if (!q.label) say(`${n} needs a "label".`); if (q.slot && !q.ok?.length) say(`${n} needs "ok".`); if (q.slot) (q.ok || []).forEach((g) => { if (!ids.has(g)) say(`${n} accepts "${g}", which is not on any phone or paper.`); }); if (q.pick && !(q.options || []).some((o) => (Array.isArray(o) ? o[0] : o) === q.ok)) say(`${n}: the answer "${q.ok}" is not one of its options.`); }); });
  problemsFair(c.fair || {}, all, ids, say);
  return out;
}

/* "fair": other answers that count, near misses with a reply, and what is worth adding as extra */
export function problemsFair(f, all, ids, say) {
  const parts = all.flatMap((s) => s.parts || []), box = Object.fromEntries(parts.filter((x) => x.slot).map((x) => [x.slot, x])), known = (g, n) => { if (!ids.has(g)) say(`"fair", ${n}: "${g}" is not on any phone or paper.`); };
  for (const k in f.slots || {}) { const x = box[k], w = f.slots[k]; if (!x) { say(`"fair" has a box called "${k}", which is not in any report.`); continue; } (w.also || []).forEach((g) => known(g, k)); for (const g in w.near || {}) { known(g, k); if ((x.ok || []).includes(g) || (w.also || []).includes(g)) say(`"fair", ${k}: "${g}" is both right and a near miss.`); } }
  for (const k in f.picks || {}) if (!parts.some((x) => x.pick === k)) say(`"fair" has a choice called "${k}", which is not in any report.`);
  for (const w of ['more', 'bare']) for (const k in f[w] || {}) { if (!all.some((s) => s.id === k)) say(`"fair", "${w}" names a report block "${k}" that does not exist.`); if (w === 'more') f.more[k].forEach((g) => known(g, k)); }
}
