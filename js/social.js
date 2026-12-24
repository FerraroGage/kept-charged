// What people posted. A post is written down once, on the phone of somebody in it, and shows up on every other phone that follows that account:
// same words, same likes, same comments. A phone only knows about things from before it was last used.
const maxT = (...L) => L.flat().filter((t) => typeof t === 'string' && /^\d{4}-/.test(t)).sort().at(-1) || '';
/* the last thing that happened on a phone before it came to the lab */
export const lastUsed = (p) => p.last || maxT((p.threads || []).flatMap((t) => t.msgs.map((m) => m[0])), (p.lock || []).map((x) => x[2]), (p.calls || []).map((x) => x[0]), (p.photos || []).map((x) => x[1]), (p.feed || []).map((x) => x.t), (p.more || []).map((x) => x.t));
export function share(phones, blinks = []) {
  const P = Object.entries(phones), people = Object.assign({}, ...P.map(([, p]) => p.people || {})), posts = P.flatMap(([k, p]) => [...(p.feed || []), ...(p.more || [])].map((x) => ({ ...x, on: k })));
  for (const [k, p] of P) {
    const follows = Object.keys(p.people || {}); if (follows.length) {
      const end = lastUsed(p), own = new Set([...(p.feed || []), ...(p.more || [])].map((x) => x.id)), main = new Set((p.feed || []).map((x) => x.id)); p.at = follows.find((a) => people[a].who === (p.signed || p.owner_id));
      const L = posts.filter((x) => own.has(x.id) && x.on === k || (follows.includes(x.at) && x.t <= end)).map((x) => ({ ...x, says: (x.says || []).filter((c) => x.on === k || c[4] <= end) })).sort((a, b) => (a.t < b.t ? 1 : -1));
      /* everybody who commented can be looked up as well */
      p.known = { ...Object.fromEntries(L.flatMap((x) => [x.at, ...x.says.map((c) => c[2])]).filter((a) => people[a]).map((a) => [a, people[a]])), ...p.people }; p.wallAll = L; p.wall1 = L.filter((x) => main.has(x.id) || x.on !== k); p.feed ||= [];
    }
    const mine = blinks.filter((b) => b.a === p.owner_id || b.b === p.owner_id); if (mine.length && p.blink !== 0) { const end = lastUsed(p); p.blinks = mine.map((b) => ({ ...b, who: b.a === p.owner_id ? b.b : b.a, log: (b.log || []).filter((m) => m[0] <= end) })).sort((x, y) => ((x.log.at(-1)?.[0] || '') < (y.log.at(-1)?.[0] || '') ? 1 : -1)); }
  }
}
