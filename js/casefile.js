// The county report form: what you have bagged, and what you are willing to sign.
import { S, save, h, on, emit, when, ITEMS, DEV, nameOf, bag, PACK, photo as src } from './state.js';
import { MT, SUSPECTS, PLACES } from './case.js';
import { icon } from './icons.js';
import * as snd from './sound.js';

export const author = (it) => (it.author === 'you' ? 'You' : it.draft ? 'Unsigned draft' : it.live ? 'Unknown number' : nameOf(it.author));
const label = (it) => (it.kind === 'photo' ? `Photo. ${it.text || ''}` : it.kind === 'sound' ? `Recording: ${it.text}` : it.text);

export function card(it, onclick, extra) {
  const d = when(it.when);
  return h('button.ev', { onclick }, it.img && h('img', { src: src(it.img), alt: '', class: it.img === 'jo_dark' ? 'dk' : null }), h('span.et', null, h('span.eq', null, label(it)), it.body && h('span.eb', null, it.body), h('small', null, [author(it), `${d.mon} ${d.d}, ${d.y}`, it.kind === 'note' && !it.body ? '' : `${d.time} ${d.ap}`].filter(Boolean).join(', '))), extra);
}

const F = {
  jo: { t: 'Pick a message', f: (i) => i.dev === 'jo' && i.kind === 'text', none: 'Nothing bagged from the red flip phone yet.' },
  cb: { t: 'Pick a message', f: (i) => i.dev === 'cb' && i.kind === 'text', none: 'Nothing bagged from the taped phone yet.' },
  wh: { t: 'Pick a message', f: (i) => i.dev === 'wh' && i.kind === 'text', none: 'Nothing bagged from the orange phone yet.' },
  s1: { t: 'Pick a sample of their writing', f: (i) => ['text', 'mail'].includes(i.kind), none: 'No writing bagged yet.' },
  r1: { t: 'Pick a photo', f: (i) => i.kind === 'photo', none: 'No photos bagged yet.' },
};
F.t1 = { t: 'Pick a message', f: (i) => i.dev === 'mt' && i.kind === 'text', none: 'Nothing bagged yet. Hold your thumb on a text on the blue phone.' }; F.t2 = F.t1;
F.s2 = F.s1; F.r2 = F.r1;

let root, body;
const chosen = (k) => ITEMS[S.form[k]];
const boxes = () => (PACK?.report || []).flatMap((q) => q.parts).filter((q) => q.slot);
function choose(k) {
  const o = F[k] || { t: 'Pick something', f: () => true, none: 'Nothing bagged yet.' }, list = S.bag.map((id) => ITEMS[id]).filter(Boolean).filter(o.f);
  const sh = h('div.chooser', { role: 'dialog', 'aria-label': o.t }, h('header', null, h('b', null, o.t), h('button.x', { onclick: () => sh.remove(), 'aria-label': 'Close', html: icon('x') })), h('div.cl', null, list.length ? list.map((it) => card(it, () => { S.form[k] = it.id; save(); sh.remove(); snd.click(1.4); draw(); })) : h('p.none', null, o.none)));
  root.append(sh);
}
const slot = (k, hint, done) => { const it = chosen(k); return it ? card(it, done ? null : () => choose(k)) : h('button.slot', { onclick: () => choose(k) }, hint); };
const pick = (k, opts, ph, done) => { const s = h('select', { onchange: (e) => { S.form[k] = e.target.value; save(); snd.click(1.4); draw(); }, disabled: !!done, 'aria-label': ph }, h('option', { value: '' }, ph), opts.map(([v, t]) => h('option', { value: v, selected: S.form[k] === v }, t))); return h('span.sel', null, s, h('i', { html: icon('caret-right') })); };
const send = (id, keys) => { const ok = keys.every((k) => S.form[k]); return S.solved[id] ? h('p.stamp', null, 'Accepted') : h('button.send', { disabled: !ok, onclick: () => emit('submit', id) }, 'Send to Okafor'); };

// A form for a case from the cases/ folder, drawn from its "report".
function packForm(d) {
  body.replaceChildren(
    h('div.head', null, h('div', null, h('b', null, 'Harrow County Evidence Lab'), h('p', null, PACK.title)), h('div.no', null, PACK.date || '')),
    ...PACK.report.map((q, i) => { const id = 'r' + i, ok = d[id], keys = q.parts.filter((x) => x.slot || x.pick).map((x) => x.slot || x.pick);
      return h('section.q' + (ok ? '.ok' : ''), null, q.parts.map((x) => (x.text ? h('h2', null, x.text) : x.given ? card(ITEMS[x.given]) : x.pick ? pick(x.pick, x.options.map((o) => (Array.isArray(o) ? o : [o, nameOf(o)])), x.hint || 'choose', ok) : slot(x.slot, x.hint || '', ok))), send(id, keys)); }),
    h('section.bagd-list', null, h('h2', null, S.bag.length ? 'Bagged' : 'Nothing bagged yet'), S.bag.map((id) => ITEMS[id]).filter(Boolean).map((it) => card(it, null, h('button.un', { onclick: (e) => { e.stopPropagation(); bag(it.id); }, 'aria-label': 'Take out of the bag', html: icon('x') })))),
    S.log.length ? h('section.desk', null, h('h2', null, 'Desk line'), S.log.slice(-30).map((l) => h('p', null, h('b', null, l[0] + ' '), l[1]))) : '',
  );
}
// The first form. The day shift already filled in a line of it.
function firstForm(d) {
  const spare = S.bag.map((id) => ITEMS[id]).filter((i) => i && i.id !== 'mt.gina.3');
  body.replaceChildren(
    h('div.head', null, h('div', null, h('b', null, 'Harrow County Evidence Lab'), h('p', null, 'Found property, item 88')), h('div.no', null, 'Nov 17, 2026')),
    h('section.q', null, h('p.own', null, 'Owner ', h('b', null, MT.owner[0])), h('p.own', null, 'Phone ', h('b', null, MT.owner[1])), h('p.own', null, 'Waiting in ', h('b', null, 'lobby. has eaten 2 vending machine pies'))),
    h('section.q.ok', null, h('h2', null, 'This is how Marcus writes:'), card(ITEMS['mt.gina.3']), h('p.ini', null, 'done. rest is yours. T., day shift')),
    h('section.q' + (d.first ? '.ok' : ''), null, h('h2', null, 'Marcus did not write this:'), slot('t1', 'tap to add a text you bagged', d.first), h('h2', null, 'It was ', pick('tw', MT.suspects.map((k) => [k, nameOf(k)]), 'who?', d.first)), h('h2', null, 'because they write like this:'), slot('t2', 'tap to add a text you bagged', d.first), send('first', ['t1', 'tw', 't2'])),
    spare.length ? h('section.bagd-list', null, h('h2', null, 'Bagged'), spare.map((it) => card(it, null, h('button.un', { onclick: (e) => { e.stopPropagation(); bag(it.id); }, 'aria-label': 'Take out of the bag', html: icon('x') })))) : '',
  );
}
function draw() {
  if (!body?.isConnected && !body) return; const y = body.scrollTop, d = S.solved;
  if (PACK) { packForm(d); body.scrollTop = y; return; }
  if (S.stage === 'first') { firstForm(d); body.scrollTop = y; return; }
  const people = SUSPECTS.map((k) => [k, nameOf(k)]);
  const groups = Object.entries(DEV).filter(([k]) => k !== 'mt').map(([k, n]) => [n, S.bag.map((id) => ITEMS[id]).filter((i) => i && i.dev === k).sort((a, b) => a.when.localeCompare(b.when))]).filter((g) => g[1].length);
  body.replaceChildren(
    h('div.head', null, h('div', null, h('b', null, 'Harrow County Evidence Lab'), h('p', null, 'Night bench report')), h('div.no', null, 'Nov 17, 2026')),
    h('section.q' + (d.msgs ? '.ok' : ''), null, h('h2', null, 'These were not written by the people who owned the phones:'), slot('jo', 'A message from the red flip phone', d.msgs), slot('cb', 'A message from the taped phone', d.msgs), slot('wh', 'A message from the orange phone', d.msgs), send('msgs', ['jo', 'cb', 'wh'])),
    h('section.q' + (d.who ? '.ok' : ''), null, h('h2', null, 'One person wrote all three. It was ', pick('who', people, 'choose a name', d.who)), h('p.l', null, 'They write the same way here, as themselves:'), slot('s1', 'A sample of their writing', d.who), slot('s2', 'Another sample', d.who), send('who', ['who', 's1', 's2'])),
    h('section.q' + (d.place ? '.ok' : ''), null, h('h2', null, 'Wren Halloway is being held at ', pick('place', PLACES, 'choose a place', d.place)), h('p.l', null, 'These two photos were taken in the same room:'), slot('r1', 'A photo', d.place), slot('r2', 'Another photo', d.place), send('place', ['place', 'r1', 'r2'])),
    h('section.q' + (d.keeper ? '.ok' : ''), null, h('h2', null, 'The phones were kept charged by ', pick('keeper', people, 'choose a name', d.keeper)), send('keeper', ['keeper'])),
    h('section.bagd-list', null, h('h2', null, S.bag.length ? 'Bagged' : 'Nothing bagged yet'), !S.bag.length && h('p.l', null, 'The yellow corners go here.'), groups.map(([n, a]) => [h('h3', null, n[0].toUpperCase() + n.slice(1)), a.map((it) => card(it, null, h('button.un', { onclick: (e) => { e.stopPropagation(); bag(it.id); }, 'aria-label': 'Take out of the bag', html: icon('x') })))])),
    h('section.desk', null, h('h2', null, 'Desk line'), S.log.slice(-30).map((l) => h('p', null, h('b', null, l[0] ? l[0] + ' ' : ''), l[1]))),
  );
  body.scrollTop = y;
}
export function build(close) {
  body = h('div.paper'); root = h('div.casefile', null, h('header.ch', null, h('b', null, 'Report'), h('button.x.strip', { onclick: close }, 'bench')), body); draw(); return root;
}
on('bag', () => { for (const k in S.form) if ((F[k] || boxes().some((b) => b.slot === k)) && S.form[k] && !S.bag.includes(S.form[k]) && k !== 't0') delete S.form[k]; if (root?.isConnected) draw(); });
on('drawform', () => root?.isConnected && draw());

/* what Okafor makes of it. Returns [accepted, what she says] */
export function judge(id) {
  const c = chosen, f = S.form;
  if (PACK) {
    const q = PACK.report[+id.slice(1)];
    for (const x of q.parts) {
      if (x.pick && f[x.pick] !== x.ok) return [0, x.wrong?.[f[x.pick]] || x.wrong?.['*'] || 'No. Look again.'];
      if (x.slot && !x.ok.includes(f[x.slot])) return [0, (typeof x.wrong === 'string' ? x.wrong : x.wrong?.[f[x.slot]] || x.wrong?.['*']) || 'That does not show it.'];
    }
    const used = q.parts.filter((x) => x.slot).map((x) => f[x.slot]); if (new Set(used).size < used.length) return [0, 'You gave me the same thing twice.'];
    return [1, q.right];
  }
  if (id === 'first') {
    if (!c('t1').forged) return [0, c('t1').author === 'marcus' ? 'He says he did write that one. He\u2019s a little proud of it.' : 'That one didn\u2019t come from his phone at all.'];
    if (f.tw === 'cole') return [0, 'I called the roommate. He spelled it for me. Out loud. Twice.'];
    if (f.tw === 'gina') return [0, 'You think his boss insulted her own chili?'];
    if (!(c('t2').author === 'dev' && c('t2').tic)) return [0, 'The brother, sure. Which one of his gives it away?'];
    return [1, 'One extra L. That\u2019s all it takes. He laughed for about a minute, and then he asked for the brother\u2019s phone.'];
  }
  if (id === 'msgs') {
    const w = ['jo', 'cb', 'wh'].filter((k) => !c(k)?.forged);
    if (!w.length) return [1, 'Three phones, three people, one voice. That\u2019s one person typing for eighteen years. Who?'];
    return [0, w.length === 3 ? 'No. As far as I can tell those are really them. Learn how each of them talks first.' : 'Not all three. At least one of those is really the owner.'];
  }
  if (id === 'who') {
    if (f.who === 'ruth') return [0, 'She spells it the same way, I\u2019ll give you that. But look at how she writes a time. It\u2019s not her.'];
    if (f.who === 'teddy') return [0, 'He writes his times like that, sure. But he has never once spelled it that way. Not Teddy.'];
    if (f.who === 'martin') return [0, 'Sayle is hiding something, but he\u2019s only hiding that he signs things without reading them. Not his typing.'];
    if (f.who !== 'pryce') return [0, 'No. Why would the family get it wrong? Look at who else is on all three phones.'];
    const a = c('s1'), b = c('s2');
    if (a === b || ![a, b].every((x) => x.author === 'pryce' && x.tic && !x.forged)) return [0, 'I would need two things he wrote as himself, with the same slips in them. A lawyer has to see it in one look.'];
    return [1, 'Pryce. He ran the search party. He sat with her mother. Oh, that\u2019s cold.'];
  }
  if (id === 'place') {
    const p = [c('r1')?.img, c('r2')?.img], A = ['cb_piano_room', 'cb_piano_door'], B = ['wr_floor', 'wr_sconce'];
    const room = (A.includes(p[0]) && B.includes(p[1])) || (A.includes(p[1]) && B.includes(p[0]));
    if (f.place === 'alder' && room) return [1, 'Same lamps, same window. That\u2019s his mother\u2019s house. I have units moving now.'];
    if (f.place === 'alder') return [0, 'Maybe. I can\u2019t kick a door in on maybe. Show me it\u2019s the same room.'];
    return [0, room ? 'It\u2019s the same room, I\u2019ll give you that. But it\u2019s not there. Whose room is it?' : 'I pulled a car off the road to look. Nobody there. We don\u2019t have many cars.', !room];
  }
  if (id === 'keeper') return f.keeper === 'ruth' ? [1, 'Every Sunday for eighteen years. I\u2019ll go and see her in the morning. Gently.'] : [0, 'I don\u2019t think so. Whoever it was wanted these found.'];
}
