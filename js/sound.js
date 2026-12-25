// The things you touch are recordings (audio/real.mp3 and audio/foley.mp3). Beeps, buzzes and ringtones are made here, in the browser, the way a phone makes them.
import { OPT } from './state.js';
let ac, out, room, all, bed;
/* the echo of the room and a stretch of hiss are only random numbers, but a lot of them. They are made while nothing is going on, not when the first finger lands */
const SR = 48000, spare = {}; const echo = (n) => { const d = new Float32Array(n); for (let i = 0; i < n; i++) { const q = 1 - i / n; d[i] = (Math.random() * 2 - 1) * q * q * q; } return d; }, hissy = (n) => { const d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return d; };
const idle = self.requestIdleCallback || ((f) => setTimeout(f, 60)); if (typeof document !== 'undefined') setTimeout(() => [['a', echo, 1.9], ['b', echo, 1.9], ['n', hissy, 2]].forEach(([k, f, t]) => idle(() => { spare[k] ||= f(Math.floor(SR * t)); })), 1200);
const ready1 = (k, f, n) => (spare[k]?.length === n ? spare[k] : f(n));
export function wake() { try { rouse(); } catch (e) { console.warn('No sound.', e); } }
function rouse() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    /* two lines into one volume knob. Sound effects have their own, turned well up. Music, the room and recordings stay as they were, and a loud drawer does not push them down */
    all = ac.createGain(); const stop = ac.createDynamicsCompressor(); stop.threshold.value = -4; stop.knee.value = 3; stop.ratio.value = 20; stop.attack.value = .002; stop.release.value = .12; all.connect(stop); stop.connect(ac.destination);
    const line = (v, k) => { const g = ac.createGain(), c = ac.createDynamicsCompressor(); g.gain.value = v; c.threshold.value = -16; c.ratio.value = k; g.connect(c); c.connect(all); return g; }; out = line(LOUD, 4); bed = line(.8, 5);
    room = ac.createConvolver(); /* the echo is ready a blink after the first touch, so that touch does not have to wait for it */
    setTimeout(() => { const n = Math.floor(ac.sampleRate * 1.9), b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) b.copyToChannel(ready1('ab'[c], echo, n), c); room.buffer = b; }, 40); const w = ac.createGain(); w.gain.value = 0.5; room.connect(w); w.connect(out);
  }
  foley(); if (ac.state !== 'running') ac.resume();
  level();
}
const LOUD = 1.75; export const level = () => { if (all) all.gain.value = OPT.sound; };
const G = (v, to = out) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
function osc(f, type, g, t0, t1) { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.connect(g); o.start(t0); o.stop(t1); return o; }
let nb;
function noise(g, t0, t1, f = 800, type = 'lowpass', q = 0.7) {
  if (!nb) { nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); nb.copyToChannel(ready1('n', hissy, nb.length), 0); }
  const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; const l = ac.createBiquadFilter(); l.type = type; l.frequency.value = f; l.Q.value = q; s.connect(l); l.connect(g); s.start(t0, Math.random()); s.stop(t1); return l;
}
const env = (g, t, pts) => { g.gain.setValueAtTime(0.0001, t); pts.forEach(([dt, v]) => g.gain.linearRampToValueAtTime(v, t + dt)); };
const safe = (f) => (...a) => { if (ac && OPT.sound > 0) try { return f(...a); } catch {} };
/* where each recording sits in audio/real.mp3: when it starts, how long it is. tools/real.py packs the file and prints this. They are all equally loud, so v can be compared */
const AT = {fizz:[0.05,0.68],fizz2:[0.79,0.3],tape:[1.15,0.42],climb:[1.63,0.5],marker:[2.19,0.62],pen:[2.87,0.24],feed:[3.17,0.545],rip:[3.775,0.16],page:[3.995,0.385],page2:[4.44,0.51],tug:[5.01,0.5],give:[5.57,0.32],pop:[5.95,0.42],drop:[6.43,1.274],latch:[7.765,0.205],click:[8.03,0.15],click2:[8.24,0.15],key:[8.45,0.17],key2:[8.68,0.17],bag:[8.91,0.35],peel:[9.32,0.24],slide:[9.62,0.33],land:[10.01,0.25],put:[10.32,0.25],put2:[10.63,0.22],mote:[10.91,0.197],mote2:[11.167,0.317],bulb:[11.544,0.33],bat:[11.934,0.3],wings:[12.294,0.8],smack:[13.154,0.2],thunk:[13.414,0.5],lid:[13.974,0.22]};
/* late runs it later, rate is speed and pitch, wet is how much of the room you hear, cut takes the top off */
function rec1(name, v, { late = 0, rate = 1, wet = .1, cut = 0, len = 9 } = {}) { const [a, n] = AT[name], q = ac.createBufferSource(), t = ac.currentTime + late; q.buffer = pack; q.playbackRate.value = rate; let to = G(v); if (wet) to.connect(G(wet, room)); if (cut) { const l = ac.createBiquadFilter(); l.frequency.value = cut; l.connect(to); to = l; } q.connect(to); q.start(t, a, Math.min(n, len)); }
const near1 = (k = .05) => 1 - k + Math.random() * k * 2, either = (...a) => a[Math.floor(Math.random() * a.length)];
/* the recording if it is here, and the made-up one if it never came */
const real = (f, old) => safe((...a) => (pack ? f(...a) : old(...a)));

export const click = real((p = 1) => rec1(either('click', 'click2'), .28, { rate: Math.max(.85, Math.min(1.35, .8 + p * .22)) * near1(.03), wet: .04 }), (p = 1) => { const t = ac.currentTime, g = G(0); env(g, t, [[0.001, 0.12], [0.02, 0]]); noise(g, t, t + 0.03, 2600 * p, 'bandpass', 2); });
/* the click wheel ticks from a tiny speaker inside it. While its own music plays, the game's keeps quiet */
export const tick = safe(() => { const t = ac.currentTime, g = G(0); env(g, t, [[.0006, .10], [.006, 0]]); noise(g, t, t + .009, 4200, 'bandpass', 1.6); }); export const hold1 = (on) => { try { dim(on ? 0 : 1, .25); } catch {} }; export const volume = () => Math.min(1, OPT.sound);
/* a padlock landing on a hard floor and rolling over */
export const clank = real(() => { rec1('drop', 1.5, { rate: .86, wet: .4 }); rec1('thunk', 1, { rate: .8, wet: .3 }); }, () => { const t = ac.currentTime; for (const [d, v, p] of [[0, .5, 1], [.17, .26, 1.07], [.27, .13, .96], [.34, .07, 1.1]]) { const to = G(.55, room); for (const [f, k] of [[1870, 1], [2930, .7], [4410, .5], [6120, .25]]) { const g = G(0); g.connect(to); env(g, t + d, [[.001, v * .15 * k], [.05, v * .05 * k], [.24, 0]]); osc(f * p, 'sine', g, t + d, t + d + .26); } const n = G(0); env(n, t + d, [[.001, v * .4], [.03, 0]]); noise(n, t + d, t + d + .05, 900 * p, 'bandpass', 1.2); } });
export const key = real(() => rec1(either('key', 'key2'), .32, { rate: near1(), wet: .04 }), () => { const t = ac.currentTime, g = G(0); env(g, t, [[0.002, 0.1], [0.035, 0.02], [0.05, 0]]); noise(g, t, t + 0.06, 1700, 'bandpass', 3); const b = G(0); env(b, t, [[0.002, 0.014], [0.05, 0.01], [0.07, 0]]); osc(1320, 'triangle', b, t, t + 0.09); });
export const flip = real(() => { rec1('click2', .8); rec1('lid', 1.3, { late: .09, rate: .85 }); }, () => { const t = ac.currentTime; for (const d of [0, 0.09]) { const g = G(0); env(g, t + d, [[0.002, d ? 0.35 : 0.14], [0.05, 0]]); noise(g, t + d, t + d + 0.07, d ? 900 : 2200, 'bandpass', 1.4); } });
export const bagged = real(() => rec1('bag', .8, { rate: near1() }), () => { const t = ac.currentTime, g = G(0); env(g, t, [[0.01, 0.1], [0.06, 0.03], [0.09, 0.13], [0.2, 0]]); noise(g, t, t + 0.22, 5200, 'highpass', 0.5); });
export const buzz = safe((n = 2) => { const t = ac.currentTime; for (let i = 0; i < n; i++) { const g = G(0); env(g, t + i * 0.42, [[0.015, 0.19], [0.24, 0.19], [0.28, 0]]); const l = ac.createBiquadFilter(); l.frequency.value = 520; l.connect(g); osc(152, 'square', l, t + i * 0.42, t + i * 0.42 + 0.3); } });
export const bad = safe(() => { const t = ac.currentTime, g = G(0); env(g, t, [[0.01, 0.12], [0.18, 0.1], [0.24, 0]]); osc(180, 'square', g, t, t + 0.25); });
/* recorded footsteps, knocks, a door handle, the stamp and the drawer, in one-second slots. Until the file is there, or if it never comes, the made-up ones below are used */
let fol = null, folT = 0, pack = null, railB = null; const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
/* fetched and unpacked before the first tap, so the first drawer you pull already sounds right */
const unpack = (u, f) => fetch(u).then((r) => r.arrayBuffer()).then((d) => new Promise((ok, no) => { const c = new Off(1, 1, 44100); c.decodeAudioData(d, (b) => ok(f(b, c)), no); }));
const foley = () => { if (folT || !Off) return; folT = 1; Promise.all([unpack('audio/foley.mp3', (b, c) => { railB = rolling(c, b); fol = b; }), unpack('audio/real.mp3', (b) => { pack = b; })]).catch(() => { folT = 0; }); };
setTimeout(foley, 300);
/* the drawer between its two ends, made into a loop with no seam */
function rolling(c, f) { const R = f.sampleRate, s = f.getChannelData(0), a = Math.floor(16.72 * R), n = Math.floor(1.38 * R), x = Math.floor(.2 * R), b = c.createBuffer(1, n - x, R), d = b.getChannelData(0); for (let i = 0; i < n - x; i++) { const k = i / x; d[i] = i < x ? s[a + i] * Math.sqrt(k) + s[a + n - x + i] * Math.sqrt(1 - k) : s[a + i]; } return b; }
function hit(slot, t, v, { len = 1, rate = 1, wet = .25, cut = 0, skip = 0 } = {}) { const q = ac.createBufferSource(); q.buffer = fol; q.playbackRate.value = rate; let to = G(v); if (wet) to.connect(G(wet, room)); if (cut) { const l = ac.createBiquadFilter(); l.frequency.value = cut; l.connect(to); to = l; } q.connect(to); q.start(t, slot + skip, len - .03); }
/* near runs from 0, the far end of the corridor, to 1, right outside */
export const steps = safe((n = 6, near = 0.5) => { let t = ac.currentTime + .02; const gap = near > .8 ? .46 : .68; for (let i = 0; i < n; i++) { const k = near * (.6 + i / n); if (fol) { hit((i * 3 + 1) % 8, t, Math.min(1.5, k * 1.5), { rate: .97 + Math.random() * .06, wet: .5 - near * .3, cut: 700 + 2600 * Math.min(1, k) }); t += gap * (.95 + Math.random() * .1); } else step(t + i * 0.72, k, room); } });
function step(t, v, to = room) { const g = G(0, to); env(g, t, [[0.004, v], [0.05, v * 0.25], [0.16, 0]]); noise(g, t, t + 0.18, 210, 'lowpass', 1); const c = G(0, to); env(c, t + 0.09, [[0.004, v * 0.35], [0.05, 0]]); noise(c, t + 0.09, t + 0.16, 900, 'bandpass', 1.5); }
export const knock = safe((n = 3, v = 1) => { const t = ac.currentTime; if (fol) { for (let i = 0; i < n; i++) hit(8 + (i === n - 1 ? 3 : i % 3), t + i * (n > 3 ? .24 : .5) / Math.max(.4, v), (n > 3 ? 1.3 : 1.05) * v, { wet: v < 1 ? .5 : .16, cut: v < 1 ? 420 : 0 }); return; } for (let i = 0; i < n; i++) { const s = t + i * 0.42, g = G(0, room), d = G(0); env(g, s, [[0.003, 0.9], [0.12, 0]]); env(d, s, [[0.003, 0.7], [0.09, 0]]); noise(g, s, s + 0.14, 260); osc(94, 'sine', d, s, s + 0.1); } });
/* somebody trying the door */
export const handle = safe(() => { const t = ac.currentTime; if (!fol) return knock(6); [[12, 0, 1], [13, .75, 1.1], [14, 1.5, 1.35], [13, 2.3, 1]].forEach(([k, d, v]) => hit(k, t + d, v, { wet: .14 })); });
/* how late the speaker is. Bluetooth can be a fifth of a second behind */
export const lag = () => (ac && OPT.sound > 0 ? Math.min(.24, ac.outputLatency || ac.baseLatency || 0) : 0);
/* the first tap on a page also has to wake the speaker up. Wait for it, but not for long */
export const ready = () => { wake(); return !ac || ac.state === 'running' ? Promise.resolve() : Promise.race([ac.resume(), new Promise((r) => setTimeout(r, 260))]).catch(() => {}); };
/* a drawer on its rails. at() takes how fast it is going right now, stop() is the end of the rail. Nothing here has a length of its own, so it can not run past the drawer */
export function rail() {
  const none = { at() {}, stop() {}, end() {} }; if (!ac || !(OPT.sound > 0)) return none;
  try {
    const g = G(0), t = ac.currentTime; g.connect(G(.1, room)); let q, l = null; if (railB) { q = ac.createBufferSource(); q.buffer = railB; q.loop = true; l = ac.createBiquadFilter(); l.frequency.value = 2400; q.connect(l); l.connect(g); q.start(t, Math.random() * .8); } else { q = noise(g, t, t + 20, 420, 'bandpass', 1.2); q = null; }
    return {
      at(v) { const k = ac.currentTime; g.gain.setTargetAtTime(v < .02 ? 0 : (railB ? 1.25 : .16) * Math.min(1.15, (v / 2) ** .7), k, v < .02 ? .025 : .018); if (l) { q.playbackRate.setTargetAtTime(.72 + .22 * Math.min(2.4, v), k, .03); l.frequency.setTargetAtTime(1100 + 2300 * Math.min(1.6, v / 1.6), k, .03); } },
      stop(v = 1) { const k = ac.currentTime; g.gain.cancelScheduledValues(k); g.gain.setTargetAtTime(0, k, .012); if (fol) hit(18, k, 1.05 * v, { skip: .165, len: .8, wet: .16 }); const o = G(0); env(o, k, [[.003, .42 * v], [.13, 0]]); osc(74, 'sine', o, k, k + .15); if (!fol) thump(); },
      end() { const k = ac.currentTime; g.gain.setTargetAtTime(0, k, .02); setTimeout(() => { try { q?.stop(); } catch {} g.disconnect(); }, 200); },
    };
  } catch { return none; }
}
const boom = (() => { const t = ac.currentTime, g = G(0); env(g, t, [[0.004, 0.8], [0.5, 0]]); osc(48, 'sine', g, t, t + 0.6); });
export const thud = real(() => { rec1('thunk', 1.6, { rate: .62, wet: .6, cut: 1400 }); boom(); }, () => { const t = ac.currentTime, g = G(0); env(g, t, [[0.004, 0.8], [0.5, 0]]); osc(48, 'sine', g, t, t + 0.6); const n = G(0, room); env(n, t, [[0.004, 0.6], [0.2, 0]]); noise(n, t, t + 0.25, 300); });

export const latch = real(() => rec1('latch', .6, { rate: .9 * near1() }), () => { const t = ac.currentTime; for (const [d, f, v] of [[0, 900, 0.3], [0.05, 340, 0.35]]) { const g = G(0); env(g, t + d, [[0.002, v], [0.06, 0]]); noise(g, t + d, t + d + 0.08, f, 'bandpass', 3); } });
export const thump = real(() => rec1('thunk', 1.5, { rate: .85, wet: .4 }), () => { const t = ac.currentTime, g = G(0), r = G(0, room); env(g, t, [[0.003, 0.5], [0.14, 0]]); env(r, t, [[0.003, 0.4], [0.1, 0]]); noise(g, t, t + 0.16, 240); noise(r, t, t + 0.12, 700); });
export const buzzFar = safe(() => { const t = ac.currentTime; for (let i = 0; i < 2; i++) { const l = ac.createBiquadFilter(); l.frequency.value = 260; const g = G(0); l.connect(g); env(g, t + i * 0.34, [[0.02, 0.09], [0.2, 0.09], [0.24, 0]]); osc(148, 'square', l, t + i * 0.34, t + i * 0.34 + 0.25); } });
export const ping = safe(() => { const t = ac.currentTime; for (const [d, f] of [[0, 988], [0.11, 1319]]) { const g = G(0); env(g, t + d, [[0.005, 0.12], [0.22, 0]]); osc(f, 'sine', g, t + d, t + d + 0.24); } });
export const peel = real(() => rec1('peel', .45, { rate: near1(.08) }), () => { const t = ac.currentTime, g = G(0); env(g, t, [[0.01, 0.05], [0.1, 0.12], [0.15, 0]]); const f = noise(g, t, t + 0.17, 1800, 'bandpass', 1.4); f.frequency.linearRampToValueAtTime(5200, t + 0.15); });
export const scratch = real(() => rec1('pen', .42, { rate: near1(.08) }), () => { const t = ac.currentTime; for (const d of [0, 0.09]) { const g = G(0); env(g, t + d, [[0.01, 0.07], [0.06, 0]]); noise(g, t + d, t + d + 0.08, 3600, 'bandpass', 2.5); } });
export const put = real(() => rec1(either('put', 'put2'), .8, { rate: near1() }), () => { const t = ac.currentTime, g = G(0); env(g, t, [[0.003, 0.5], [0.07, 0]]); noise(g, t, t + 0.09, 380); const o = G(0); env(o, t, [[0.003, 0.25], [0.08, 0]]); osc(88, 'sine', o, t, t + 0.1); });

/* beating 404: the picture tears, a name climbs, a cheap printer pushes a ticket out, it is torn off, and a padlock falls open */
export const fizz = real((k = 1) => { rec1('fizz', 1.1 * k, { wet: 0 }); rec1('tape', .8 * k, { late: .05, wet: 0 }); }, (k = 1) => { const t = ac.currentTime; for (let i = 0; i < 9 * k; i++) { const d = i * .06 + Math.random() * .03, g = G(0); env(g, t + d, [[.002, .1 + Math.random() * .13], [.02 + Math.random() * .04, 0]]); noise(g, t + d, t + d + .07, 1400 + Math.random() * 5200, 'bandpass', .5); } const o = G(0); env(o, t, [[.01, .07], [.5 * k, .05], [.55 * k, 0]]); osc(59, 'sawtooth', o, t, t + .6 * k); });
export const climb = real(() => { rec1('climb', .9, { rate: 1.1 }); rec1('mote2', .9, { late: .42, rate: 1.3 }); }, () => { const t = ac.currentTime; [392, 494, 587, 784].forEach((f, i) => { const g = G(0), d = i * .13; env(g, t + d, [[.004, .09], [.1, .03], [i === 3 ? .5 : .13, 0]]); osc(f, 'square', g, t + d, t + d + (i === 3 ? .52 : .14)); }); });
export const printer = real(() => rec1('feed', .75, { rate: 1.05 }), () => { const t = ac.currentTime; for (let i = 0; i < 17; i++) { const d = i * .072, g = G(0), m = G(0); env(g, t + d, [[.004, .13], [.04, 0]]); noise(g, t + d, t + d + .05, 2100 + (i % 3) * 260, 'bandpass', 3); env(m, t + d, [[.006, .06], [.05, 0]]); osc(118, 'square', m, t + d, t + d + .055); } });
export const rip = real(() => rec1('rip', 1.5), () => { const t = ac.currentTime, g = G(0); env(g, t, [[.004, .24], [.05, .13], [.1, .26], [.17, 0]]); const f = noise(g, t, t + .19, 2600, 'bandpass', .7); f.frequency.linearRampToValueAtTime(5600, t + .17); });
export const unlock = real(() => { rec1('give', 1.5, { wet: .25 }); rec1('pop', 1.4, { late: .1, rate: .82, wet: .3 }); }, () => { const t = ac.currentTime; for (const [d, f, v, q] of [[0, 3300, .26, 6], [.035, 1500, .3, 4], [.34, 2700, .22, 7], [.41, 2100, .16, 7], [.5, 2900, .09, 7]]) { const g = G(0); env(g, t + d, [[.0015, v], [.07, 0]]); noise(g, t + d, t + d + .09, f, 'bandpass', q); const o = G(0); env(o, t + d, [[.001, v * .3], [.12, 0]]); osc(f * .92, 'sine', o, t + d, t + d + .13); } });
/* the top drawer letting go */
export const pull = safe(() => { if (!fol) return latch(); hit(16, ac.currentTime, 1.1, { wet: .3 }); hit(17, ac.currentTime + .4, .8, { wet: .3 }); });
/* somebody pulling at a padlock, a name crossed out with a marker, and the short tear of static between one picture and the next */
export const tug = real(() => rec1('tug', 1.2, { rate: .92, wet: .2 }), () => latch());
export const marker = real((k = 1) => rec1('marker', .8 * k, { rate: 1.06, len: .5 }), () => scratch());
export const tear = real((k = 1) => { rec1('fizz2', 1.1 * k, { wet: 0 }); rec1('tape', .9 * k, { rate: 1.15, wet: 0 }); }, () => fizz(.35));
/* Moth: wings, a light caught, the hot bulb, a bat going past, a bat not going past, and the end */
export const wings = real(() => rec1('wings', .5, { rate: 1.25, len: .5 }), () => page());
export const mote = real((p = 1) => rec1(p > 1.45 ? 'mote2' : 'mote', .4, { rate: .9 + p * .22 }), () => click(1.6 * p));
export const bulb = real(() => { rec1('bulb', 1.2, { rate: .95 }); rec1('wings', .5, { rate: 1.5, len: .25 }); }, () => bad());
export const bat = real(() => rec1('bat', .55, { rate: .8 }), () => slide());
export const smack = real(() => { rec1('smack', 1.2, { rate: .9 }); rec1('wings', .6, { rate: 1.4, len: .3 }); }, () => bad());
export const fell = real(() => { rec1('wings', .8, { rate: .9 }); rec1('put2', 1.1, { late: .34, rate: .7, wet: .3 }); }, () => bad());
/* a folder pulled out past the others, and the same folder dropped flat on a wooden desk */
export const slide = real(() => rec1('slide', .7, { rate: near1() }), () => { const t = ac.currentTime, g = G(0); env(g, t, [[0.03, 0.07], [0.2, 0.16], [0.34, 0.1], [0.58, 0]]); const f = noise(g, t, t + 0.6, 1100, 'bandpass', 0.7); f.frequency.linearRampToValueAtTime(3400, t + 0.3); f.frequency.linearRampToValueAtTime(1500, t + 0.58); });
export const land = real(() => { rec1('land', 1.2, { rate: .9, wet: .3 }); rec1('put2', .8, { rate: .8 }); }, () => { const t = ac.currentTime, a = G(0), b = G(0), c = G(0); env(a, t, [[0.002, 0.42], [0.05, 0.1], [0.13, 0]]); noise(a, t, t + 0.15, 900, 'lowpass', 0.6); env(b, t, [[0.003, 0.38], [0.12, 0]]); osc(92, 'sine', b, t, t + 0.14); env(c, t + 0.012, [[0.004, 0.12], [0.16, 0]]); noise(c, t + 0.012, t + 0.2, 2600, 'bandpass', 0.6); b.connect(G(.3, room)); });
export const page = real(() => rec1(either('page', 'page2'), .7, { rate: near1() }), () => { const t = ac.currentTime, g = G(0); env(g, t, [[0.05, 0.05], [0.16, 0.1], [0.34, 0]]); const f = noise(g, t, t + 0.36, 900, 'bandpass', 0.8); f.frequency.linearRampToValueAtTime(2600, t + 0.2); f.frequency.linearRampToValueAtTime(700, t + 0.35); });

/* the room: air moving in a big old building, very quiet. It stops when the power does, and that is worse */
let air;
export const lights = safe((on) => {
  if (on && !air) {
    const n = ac.sampleRate * 9, x = ac.sampleRate, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let q = 0; for (let i = 0; i < n; i++) { q = q * 0.985 + (Math.random() * 2 - 1) * 0.06; d[i] = q; } for (let i = 0; i < x; i++) { const k = i / x; d[i] = d[i] * Math.sqrt(k) + d[n - x + i] * Math.sqrt(1 - k); }
    const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = (n - x) / ac.sampleRate; const l = ac.createBiquadFilter(); l.frequency.value = 420; const g = G(0, bed); s.connect(l); l.connect(g); s.start(); g.gain.linearRampToValueAtTime(0.05, ac.currentTime + 4);
    const w = ac.createOscillator(), wg = ac.createGain(); w.frequency.value = 0.07; wg.gain.value = 0.018; w.connect(wg); wg.connect(g.gain); w.start(); air = { g, s, w };
  }
  if (!on && air) { const o = air; air = null; o.g.gain.cancelScheduledValues(0); o.g.gain.setTargetAtTime(0, ac.currentTime, 0.02); setTimeout(() => { o.s.stop(); o.w.stop(); }, 400); }
  dim(on ? 1 : 0, on ? 3 : 0.12);
});

/* the music: one quiet piano piece, then a rest, then again. It drops out for phone calls, recordings and the dark */
let tuneBuf, mg, duck, src, gapT, low = 1;
const MUS = 0.34;
export const musicLevel = () => { if (mg) mg.gain.setTargetAtTime(OPT.music * OPT.music * MUS, ac.currentTime, 0.1); if (OPT.music > 0) music(); };
let hush = 0; function dim(v, t = 1) { if (hush) v = 0; low = v; if (duck) { duck.gain.cancelScheduledValues(0); duck.gain.setTargetAtTime(v, ac.currentTime, t); } }
export async function music() {
  if (!ac || tuneBuf || !(OPT.music > 0) || !(OPT.sound > 0)) return; tuneBuf = 1;
  try { tuneBuf = await ac.decodeAudioData(await (await fetch('audio/night.mp3')).arrayBuffer()); } catch { tuneBuf = null; return; }
  duck = ac.createGain(); duck.gain.value = low; duck.connect(bed); mg = ac.createGain(); mg.gain.value = 0; mg.connect(duck); musicLevel();
  const once = () => { src = ac.createBufferSource(); src.buffer = tuneBuf; src.connect(mg); src.start(); src.onended = () => { gapT = setTimeout(once, 38000 + Math.random() * 25000); }; }; once();
}
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume(); });

/* the 2008 alarm tune, tinny and far too cheerful */
let tune;
export const alarm = safe(() => { stopAlarm(); const l = ac.createBiquadFilter(); l.type = 'bandpass'; l.frequency.value = 2100; l.Q.value = 0.6; const g = G(0.22); l.connect(g); dim(0, 0.05); const play = () => { let t = ac.currentTime + 0.02; for (const [n, d] of [[76, 1], [79, 1], [84, 2], [83, 1], [79, 1], [81, 2], [76, 1], [77, 1], [79, 3]]) { const e = G(0, l), len = d * 0.13; env(e, t, [[0.004, 0.5], [len * 0.7, 0.3], [len, 0]]); osc(440 * 2 ** ((n - 69) / 12), 'square', e, t, t + len); t += len; } }; play(); tune = { i: setInterval(play, 1950), g }; });
export const stopAlarm = () => { if (tune) { clearInterval(tune.i); tune.g.gain.value = 0; tune = null; if (air) dim(1, 3); } };

/* recordings found on the phones, played through a small bad speaker */
let rec, recT;
export const stopRec = () => { if (rec) { rec.gain.cancelScheduledValues(0); rec.gain.value = 0; rec.disconnect(); rec = null; if (air) dim(1, 2); } };
export const play = safe((name, secs) => {
  stopRec(); const t = ac.currentTime + 0.05, end = t + secs; rec = G(1, bed); dim(0, 0.2); clearTimeout(recT); recT = setTimeout(() => { if (air) dim(1, 2); }, secs * 1000 + 600);
  /* a real recording, already the way a phone heard it */
  if (name.startsWith('f:')) { const me = rec; file(`audio/${name.slice(2)}.mp3`).then((b) => { if (rec !== me) return; const q = ac.createBufferSource(); q.buffer = b; q.connect(me); q.start(); }).catch(() => {}); return; }
  const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = name === 'organ3' || name === 'room' ? 110 : 190; const lp = ac.createBiquadFilter(); lp.frequency.value = name === 'organ3' ? 5200 : 2900; hp.connect(lp);
  /* a cheap recorder: few steps of loudness, and anything very quiet is thrown away. The recorded voices already went through that */
  if (name === 'ride' || name === 'vm') lp.connect(rec); else { const ws = ac.createWaveShaper(), old = /^organ2?$|^last$/.test(name), n = old ? 22 : 40, dead = old ? .024 : .012, c = new Float32Array(4097); for (let i = 0; i < 4097; i++) { const x = i / 2048 - 1, m = Math.abs(x); c[i] = m < dead ? 0 : Math.sign(x) * Math.round(Math.sqrt(m) * n) ** 2 / n / n; } ws.curve = c; const l2 = ac.createBiquadFilter(); l2.frequency.value = old ? 3100 : 4600; lp.connect(ws); ws.connect(l2); l2.connect(rec); }
  const verb = ac.createConvolver(); verb.buffer = room.buffer; const vg = G(0.55, hp); verb.connect(vg);
  const hiss = G(0.02, hp); noise(hiss, t, end, 3000);
  const motor = (a) => { const g = G(0, hp); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 1); noise(g, t, end, 320, 'bandpass', 3); const o = G(a * 0.35, hp); osc(116, 'sawtooth', o, t, end); };
  const pipe = (f, a, b, v) => { const g = G(0, verb), d = G(0, hp); for (const x of [g, d]) { x.gain.setValueAtTime(0, t + a); x.gain.linearRampToValueAtTime(v, t + a + 0.25); x.gain.setValueAtTime(v, t + b); x.gain.linearRampToValueAtTime(0, t + b + 0.12); } [[1, 0.5], [2, 0.34], [3, 0.2], [4, 0.13], [6, 0.07]].forEach(([m, k]) => { const q = G(k); q.disconnect(); q.connect(g); q.connect(d); osc(f * m * (1 + (Math.random() - 0.5) * 0.002), 'sine', q, t + a, t + b + 0.2); }); };
  const walk = (a, n, gap, v) => { for (let i = 0; i < n; i++) { step(t + a + i * gap, v * (0.4 + 0.6 * i / n), verb); step(t + a + i * gap, v * 0.7 * (0.4 + 0.6 * i / n), hp); } };
  const breath = (a, n) => { for (let i = 0; i < n; i++) { const g = G(0, hp); env(g, t + a + i * 1.6, [[0.5, 0.2], [0.8, 0.05], [1.3, 0]]); noise(g, t + a + i * 1.6, t + a + i * 1.6 + 1.4, 1500, 'bandpass', 0.9); } };
  if (name === 'organ') { motor(0.12); pipe(65.4, 5, 27, 0.28); pipe(98, 5.1, 27, 0.13); walk(17, 11, 0.86, 0.8); breath(30, 4); const g = G(0, verb); env(g, t + 37.4, [[0.004, 1], [0.3, 0]]); noise(g, t + 37.4, t + 37.8, 180); }
  if (name === 'organ2') { motor(0.16); pipe(65.4, 6, 21, 0.26); pipe(98, 6.1, 21, 0.13); walk(14, 9, 0.84, 0.9); }
  if (name === 'organ3') { [[261.6, 329.6, 392], [246.9, 329.6, 392], [220, 329.6, 440], [220, 261.6, 349.2], [196, 261.6, 329.6], [196, 246.9, 293.7]].forEach((c, i) => c.forEach((f) => pipe(f, 4 + i * 2, 5.9 + i * 2, 0.06))); pipe(130.8, 4, 16, 0.07); walk(20, 16, 0.8, 1); }
  if (name === 'ride') {
    const w = G(0, hp); env(w, t, [[1, 0.12], [22, 0.16], [22.6, 0.05], [secs - 1, 0.05], [secs, 0]]); noise(w, t, end, 700, 'bandpass', 0.6);
    for (let i = 0; i < 58; i++) { const c = G(0, hp); env(c, t + 1 + i * 0.37, [[0.002, 0.05], [0.03, 0]]); noise(c, t + 1 + i * 0.37, t + 1.05 + i * 0.37, 3200, 'bandpass', 6); }
    file('audio/ride.mp3').then((b) => { if (!rec) return; const q = ac.createBufferSource(); q.buffer = b; q.connect(G(.75, hp)); const late = ac.currentTime - t; if (late < b.duration) q.start(Math.max(t, ac.currentTime), Math.max(0, late)); }).catch(() => {});
    const e = G(0, hp), l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(140, t + 13); l.frequency.linearRampToValueAtTime(900, t + 22.4); l.frequency.setValueAtTime(260, t + 23); l.connect(e); env(e, t + 13, [[0.1, 0.01], [6, 0.14], [9.4, 0.55], [9.9, 0.1], [secs - 14, 0.09], [secs - 13, 0]]); const m = ac.createOscillator(); m.type = 'sawtooth'; m.frequency.setValueAtTime(62, t + 13); m.frequency.linearRampToValueAtTime(96, t + 22.4); m.frequency.setValueAtTime(41, t + 23.2); m.connect(l); m.start(t + 13); m.stop(end); noise(l, t + 13, end, 500);
    const k = G(0, hp); env(k, t + 22.4, [[0.004, 0.9], [0.25, 0.1], [0.6, 0]]); noise(k, t + 22.4, t + 23.1, 420); for (let i = 0; i < 9; i++) { const s = t + 22.45 + Math.random() * 0.9, g = G(0, hp); env(g, s, [[0.002, 0.22], [0.07, 0]]); noise(g, s, s + 0.09, 3600 + Math.random() * 2400, 'bandpass', 9); }
    { const s = t + 26, g = G(0, hp); env(g, s, [[0.004, 0.4], [0.12, 0]]); noise(g, s, s + 0.15, 380); } walk(28, 4, 0.62, 0.7);
    for (const s of [34.2, 34.38, 34.56, 34.74, 34.92, 35.1, 35.28]) { const g = G(0, hp); env(g, t + s, [[0.005, 0.07], [0.11, 0.07], [0.13, 0]]); osc(700 + (s * 97 % 5) * 70, 'sine', g, t + s, t + s + 0.14); osc(1209, 'sine', g, t + s, t + s + 0.14); }
    for (const s of [36.2, 38.4]) { const g = G(0, hp); env(g, t + s, [[0.02, 0.05], [1.1, 0.05], [1.2, 0]]); osc(440, 'sine', g, t + s, t + s + 1.2); osc(480, 'sine', g, t + s, t + s + 1.2); }
  }
  if (name === 'vm') { motor(.2); noise(G(.06, hp), t, end, 1600, 'bandpass', .5); pipe(65.4, 0, secs - .6, .2); file('audio/voicemail.mp3').then((b) => { if (!rec) return; const q = ac.createBufferSource(), f = ac.createBiquadFilter(), g = G(.4, hp); q.buffer = b; f.frequency.value = 420; q.connect(f); f.connect(g); q.start(); }).catch(() => {}); }
  if (name === 'last') { pipe(65.4, 0.3, 3.2, 0.3); pipe(98, 0.4, 3.2, 0.14); }
  if (name === 'rattle') { motor(0.16); for (let i = 0; i < 26; i++) { const s = t + 4 + i * 0.3 + Math.random() * 0.1, g = G(0, hp); env(g, s, [[0.002, 0.24], [0.05, 0]]); noise(g, s, s + 0.06, 3400, 'bandpass', 7); } }
  if (name === 'hum') { const g = G(0, hp); env(g, t, [[1, 0.06], [secs - 1, 0.12], [secs, 0]]); noise(g, t, end, 2600, 'bandpass', 8); }
  if (name === 'room') { const g = G(0.04, verb); noise(g, t, end, 240); }
});
/* a voice under a bad line. set(0) is all noise, set(1) is all voice */
const files = {}; const file = async (u) => (files[u] ||= await ac.decodeAudioData(await (await fetch(u)).arrayBuffer()));
/* something going on underneath. Call what it gives back with a loudness, or -1 to end it */
export function tape(url, v) { if (!ac || !(OPT.sound > 0)) return null; dim(0, 1); hush = 1; const g = G(0, bed); let q = null, end = 0; file(url).then((b) => { if (end) return; q = ac.createBufferSource(); q.buffer = b; q.loop = true; q.connect(g); q.start(); g.gain.setTargetAtTime(v, ac.currentTime, 1.5); }).catch(() => {}); return (k) => { const t = ac.currentTime; g.gain.setTargetAtTime(k < 0 ? 0 : v * k, t, .3); if (k < 0) { end = 1; hush = 0; dim(1, 3); setTimeout(() => { try { q?.stop(); } catch {} g.disconnect(); }, 1500); } }; }
/* loud, and at once. It does not go through the quieter lines */
export const fetch1 = (u) => { if (ac) file(u).catch(() => {}); };
export const blast = safe((n) => { file(`audio/low_${n}.mp3`).then((b) => { const q = ac.createBufferSource(); q.buffer = b; q.connect(G(1.5, all)); q.start(); }).catch(() => {}); });
export function dial(url) {
  if (!ac || !(OPT.sound > 0)) return null; dim(0, .2); const t = ac.currentTime, all = G(1), n = G(.2, all), v = G(0, all), end = t + 900, l = noise(n, t, end, 1100, 'bandpass', .5), hum = G(.1, all), o = osc(116, 'sawtooth', hum, t, end), lp = ac.createBiquadFilter(); lp.frequency.value = 500; lp.connect(v); let src;
  file(url).then((b) => { if (all.dead) return; src = ac.createBufferSource(); src.buffer = b; src.loop = true; src.connect(lp); src.start(); }).catch(() => {});
  return { set(c) { const k = ac.currentTime; n.gain.setTargetAtTime(.2 * (1 - c) ** 1.3 + .006, k, .05); hum.gain.setTargetAtTime(.1 * (1 - c) ** 1.5, k, .05); v.gain.setTargetAtTime(.1 + 1.1 * c, k, .05); lp.frequency.setTargetAtTime(380 + 2600 * c * c, k, .05); l.frequency.setTargetAtTime(700 + 1500 * (1 - c), k, .05); }, stop() { all.dead = 1; all.gain.setTargetAtTime(0, ac.currentTime, .05); setTimeout(() => { try { src?.stop(); o.stop(); } catch {} all.disconnect(); }, 400); if (air) dim(1, 2); } };
}
/* the rubber stamp */
export const stamp = safe(() => { const t = ac.currentTime; if (fol) hit(15, t, 1.1, { wet: .35 }); for (const [f, v, d] of [[150, 1, .16], [70, .9, .3]]) { const g = G(0); env(g, t, [[.002, v], [d, 0]]); osc(f, 'sine', g, t, t + d + .05).frequency.exponentialRampToValueAtTime(f * .45, t + d); } const n = G(0), r = G(0, room); env(n, t, [[.002, .8], [.06, .1], [.14, 0]]); env(r, t, [[.002, .7], [.12, 0]]); noise(n, t, t + .16, 900); noise(r, t, t + .16, 500); });
export const inkup = safe(() => { const t = ac.currentTime, g = G(0); env(g, t, [[.03, .1], [.12, .03], [.2, 0]]); noise(g, t, t + .22, 1400, 'bandpass', 1.2); });
/* two short falling notes when a battery is low, and the little song a phone sings when it gives up */
export const lowbatt = safe(() => { const t = ac.currentTime; for (const [d, f] of [[0, 740], [.16, 587]]) { const g = G(0); env(g, t + d, [[.005, .09], [.13, 0]]); osc(f, 'triangle', g, t + d, t + d + .15); } });
export const died = safe(() => { const t = ac.currentTime; for (const [d, f] of [[0, 880], [.15, 698], [.3, 523], [.48, 349]]) { const g = G(0); env(g, t + d, [[.006, .1], [.24, 0]]); osc(f, 'triangle', g, t + d, t + d + .26); } });
export const woke = safe(() => { const t = ac.currentTime; for (const [d, f] of [[0, 523], [.12, 784]]) { const g = G(0); env(g, t + d, [[.006, .08], [.26, 0]]); osc(f, 'triangle', g, t + d, t + d + .28); } });
export const kudos = safe(() => { const t = ac.currentTime; for (const [d, f] of [[0, 784], [.09, 988], [.18, 1175], [.27, 1568]]) { const g = G(0); env(g, t + d, [[.006, .09], [.3, 0]]); osc(f, 'triangle', g, t + d, t + d + .32); } });
export function hap(p) { if (OPT.buzz && navigator.vibrate && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate(p); } catch {} }
