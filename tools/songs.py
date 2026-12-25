"""Four short tunes for the music player, played by code: plucked strings, a piano, a bass, brushes and an organ. Written for the game.
python3 songs.py   writes audio/warbler/*.mp3"""
import os, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
SR = 32000; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../audio/warbler/"); os.makedirs(OUT, exist_ok=True); R = np.random.default_rng(11)
N = {n: i for i, n in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"])}
def hz(n): return 440 * 2 ** ((N[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)
def filt(x, f, k="low", o=2): return sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
def pluck(f, d, bright=.5, body=.4):
    """a string: a burst of noise going round a loop that loses its treble"""
    n = int(d * SR); p = SR / f - .5; L = int(p); fr = p - L; b = filt(R.uniform(-1, 1, L), 1200 + 5200 * bright); b -= b.mean(); x = np.zeros(n); x[:L] = b; g = .5 ** (1 / (f * (1.1 + 180 / f)))
    y = lfilter([1.], np.concatenate([[1], np.zeros(L - 1), [-g * .5 * (1 - fr), -g * .5, -g * .5 * fr]]), x); t = np.arange(n) / SR; y *= np.clip((d - t) / .05, 0, 1); return y + body * filt(y, [90, 260], "band")
def piano(f, d, v=1.):
    n = int((d + .8) * SR); t = np.arange(n) / SR; y = np.zeros(n); B = .0004
    for k in range(1, 14):
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > 9000: break
        a = np.exp(-k * .42 / (.55 + .45 * v)) * (1 if k % 7 else .3); dec = 1.1 + f / 420 + k * .32; y += a * np.sin(2 * np.pi * fk * (1 + .0006 * (k % 2)) * t + k) * (.8 * np.exp(-t * dec) + .2 * np.exp(-t * dec * .3))
    y *= np.clip(t / .003, 0, 1) * np.where(t > d, np.exp(-(t - d) * 9), 1); h = filt(R.normal(0, 1, n), 900) * np.exp(-t * 70) * .25; return (y + h) * v
def bass(f, d): n = int(d * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 4) + .1 * np.sin(6 * np.pi * f * t) * np.exp(-t * 9)) * np.exp(-t * 1.7) * np.clip(t / .006, 0, 1) * np.clip((d - t) / .04, 0, 1)
def fiddle(f, d, v=1.):
    n = int(d * SR); t = np.arange(n) / SR; vib = 1 + .0055 * np.sin(2 * np.pi * 5.3 * t) * np.clip((t - .14) / .25, 0, 1); ph = np.cumsum(2 * np.pi * f * vib / SR); y = sum(np.sin(k * ph) / k ** 1.15 * (1.5 if 800 < f * k < 1400 else 1) for k in range(1, 12) if f * k < 9000); y += filt(R.normal(0, 1, n), [1800, 5200], "band") * .10; return y * np.clip(t / .07, 0, 1) * np.clip((d - t) / .09, 0, 1) * v * .5
def organ(f, d): n = int(d * SR); t = np.arange(n) / SR; tr = 1 + .10 * np.sin(2 * np.pi * 6.1 * t); return sum(a * np.sin(2 * np.pi * f * k * t) for k, a in ((.5, .5), (1, 1), (1.5, .35), (2, .6), (3, .25), (4, .22))) * tr * np.clip(t / .012, 0, 1) * np.clip((d - t) / .03, 0, 1) * .3
def brush(d=.16, f=(2200, 7800), k=26): n = int(d * SR); t = np.arange(n) / SR; return filt(R.normal(0, 1, n), f, "band") * np.exp(-t * k) * np.clip(t / .006, 0, 1)
def kick(): n = int(.22 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (48 * t + 5 * (1 - np.exp(-t * 30)) / 1)) * np.exp(-t * 17)
class Song:
    def __init__(s, bpm, secs): s.b = 60 / bpm; s.x = np.zeros((int((secs + 3) * SR), 2)); s.secs = secs
    def put(s, y, beat, v=1., pan=0., late=.008):
        i = int((beat * s.b + max(0, R.normal(0, late))) * SR); y = y[:max(0, len(s.x) - i)] * v * R.uniform(.9, 1.06); s.x[i:i + len(y), 0] += y * np.cos((pan + 1) * np.pi / 4); s.x[i:i + len(y), 1] += y * np.sin((pan + 1) * np.pi / 4)
    def save(s, name, room=.16, tone=9000):
        n = int(1.3 * SR); t = np.arange(n) / SR; ir = filt(R.normal(0, 1, n) * np.exp(-t * 5.2), 3800); ir /= np.sqrt((ir ** 2).sum()); y = np.stack([filt(filt(s.x[:, c] + room * fftconvolve(s.x[:, c], np.roll(ir, c * 90))[:len(s.x)], tone), 60, "high") for c in (0, 1)], 1); y = y[:int(s.secs * SR)]; y *= .13 / np.sqrt((y ** 2).mean()); y = np.tanh(y * 1.3) / 1.3; f = int(1.6 * SR); y[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5; print(name, round(s.secs, 1), "peak", round(abs(y).max(), 2))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "libmp3lame", "-b:a", "56k", "-joint_stereo", "1", OUT + name + ".mp3"], input=y.astype(np.float32).tobytes(), check=True)
C = {"G": "G2 B2 D3 G3 B3 G4", "C": "C3 E3 G3 C4 E4", "D": "D3 A3 D4 F#4", "D7": "D3 A3 C4 F#4", "Em": "E2 B2 E3 G3 B3 E4", "Am": "A2 E3 A3 C4 E4", "F": "F2 C3 F3 A3 C4", "A": "A2 E3 A3 C#4 E4", "E": "E2 B2 E3 G#3 B3 E4", "Bm": "B2 F#3 B3 D4", "F#m": "F#2 C#3 F#3 A3"}
def strum(s, ch, beat, d, v=.22, up=False, br=.35, pan=-.3): q = C[ch].split(" ")[1:]; q = q[::-1] if up else q; [s.put(pluck(hz(n), d * s.b, br), beat + i * .022, v * (1 - i * .06), pan, .002) for i, n in enumerate(q)]
def line(s, notes, beat, f, v, pan):
    for n, d in notes: (n != "-" and s.put(f(hz(n), d * s.b * .97), beat, v, pan)); beat += d
# a waltz, the one they danced to
s = Song(92, 41); seq = ["G", "G", "C", "G", "Em", "C", "D", "D7", "G", "G", "C", "G", "C", "D7", "G", "G", "C", "C", "G", "Em"]
for i, c in enumerate(seq): b = i * 3; s.put(bass(hz(C[c].split(" ")[0].replace("3", "2")), 1.4 * s.b), b, .55); [strum(s, c, b + k, .8, .15, br=.25) for k in (1, 2)]; [s.put(brush(.14), b + k, .05, .3) for k in (1, 2)]; s.put(brush(.3, (900, 4000), 11), b, .035, .2)
line(s, [("D4", 2), ("E4", 1), ("G4", 3), ("E4", 2), ("G4", 1), ("D4", 3), ("B4", 2), ("A4", 1), ("G4", 2), ("E4", 1), ("A4", 3), ("F#4", 2), ("A4", 1), ("B4", 2), ("A4", 1), ("G4", 3), ("C5", 2), ("B4", 1), ("G4", 2), ("D4", 1), ("E4", 2), ("G4", 1), ("F#4", 2), ("E4", 1), ("G4", 6), ("C5", 2), ("D5", 1), ("E5", 2), ("C5", 1), ("D5", 3), ("B4", 3)], 0, fiddle, .30, .25); s.save("grange", .22, 7600)
# a slow song at a piano
s = Song(66, 38); prog = [("C3", "E4 G4 C5"), ("A2", "E4 A4 C5"), ("F2", "F4 A4 C5"), ("G2", "D4 G4 B4"), ("E2", "E4 G4 B4"), ("A2", "E4 A4 C5"), ("D3", "F4 A4 D5"), ("G2", "F4 G4 B4"), ("C3", "E4 G4 C5"), ("F2", "F4 A4 C5")]
for i, (lo, hi) in enumerate(prog): b = i * 4; s.put(piano(hz(lo), 3.6 * s.b, .8), b, .34, -.3); s.put(piano(hz(lo[0] + str(int(lo[1]) + 1)), 2 * s.b, .5), b + 2, .20, -.25); q = hi.split(" "); [s.put(piano(hz(q[k % 3]), 1.2 * s.b, .45), b + .5 + k * .5, .16, .05) for k in range(7)]
line(s, [("-", 2), ("G5", 1), ("E5", 1), ("C5", 3), ("D5", 1), ("C5", 2), ("A4", 2), ("B4", 3), ("D5", 1), ("E5", 2), ("G5", 1), ("B5", 1), ("A5", 3), ("G5", 1), ("F5", 2), ("E5", 1), ("D5", 1), ("D5", 3), ("G4", 1), ("E5", 3), ("D5", 1), ("C5", 5)], 0, lambda f, d: piano(f, d, .95), .33, .3); s.save("porch", .30, 6800)
# a train beat and two guitars
s = Song(176, 30); seq = ["E", "E", "A", "E", "E", "E", "Bm", "Bm", "A", "A", "E", "E", "A", "Bm", "E", "E", "E", "E", "A", "E", "E", "E"]; seq = ["G" if c == "E" else "C" if c == "A" else "D" for c in seq]
for i, c in enumerate(seq):
    b = i * 4; r = C[c].split(" "); lo = r[0].replace("3", "2"); [s.put(bass(hz(lo if k == 0 else r[2 if c == "G" else 1].replace("3", "2")), .9 * s.b), b + k, .5) for k in (0, 2)]; [strum(s, c, b + k, .5, .15, k % 2 == 1 and False, .7) for k in (1, 3)]; [s.put(brush(.07, (2600, 9000), 60), b + k * .5, .11 if k in (2, 6) else .045, .25, .003) for k in range(8)]; [s.put(kick(), b + k, .35) for k in (0, 2)]
lick = [("G4", .5), ("A4", .5), ("B4", 1), ("D5", 1), ("B4", 1), ("A4", .5), ("G4", .5), ("E4", 1), ("G4", 2), ("C5", .5), ("B4", .5), ("A4", 1), ("G4", 1), ("E4", 1), ("D4", 1), ("G4", 3)]; line(s, lick + lick + [("F#4", 1), ("A4", 1), ("D5", 2), ("C5", 1), ("A4", 1), ("F#4", 2)] + lick + lick, 0, lambda f, d: pluck(f, d + .25, .95, .2), .42, .35); s.save("road", .10)
# something the radio played in 1964
s = Song(116, 33); prog = ["C", "Am", "F", "G"] * 4
for i, c in enumerate(prog):
    b = i * 4; r = C[c].split(" "); lo = r[0].replace("3", "2"); [s.put(bass(hz(n), .85 * s.b), b + k, .5) for k, n in enumerate([lo, lo, r[1].replace("3", "2"), lo])]; [s.put(organ(hz(n), 1.9 * s.b), b + k, .10, -.35) for k in (0, 2) for n in r[-3:]]; [s.put(piano(hz(n.replace("3", "4") if n[-1] == "3" else n), .22 * s.b, .8), b + k + j * .333, .085, .2) for k in range(4) for j in range(3) for n in r[-3:]]; [s.put(brush(.12, (1400, 6500), 30), b + k, .20, .1) for k in (1, 3)]; s.put(kick(), b, .5); s.put(kick(), b + 2, .4)
line(s, [("E5", 1.5), ("D5", .5), ("C5", 2), ("A4", 1), ("C5", 3), ("F5", 1.5), ("E5", .5), ("D5", 1), ("C5", 1), ("D5", 4), ("E5", 1), ("G5", 1), ("E5", 2), ("C5", 1), ("A4", 3), ("A4", 1), ("C5", 1), ("F5", 2), ("E5", 1), ("D5", 3)] * 2, 0, lambda f, d: fiddle(f, d, .8) * .6 + organ(f, d), .30, .3); s.save("shoes", .2, 7000)
