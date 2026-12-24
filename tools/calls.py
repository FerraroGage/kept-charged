"""Puts clean voice recordings on a bad line. Every effect is added here, so the voices themselves stay dry.
python3 tools/calls.py voicemail in.mp3             -> audio/voicemail.mp3  (a bad cell call from a big hall, saved by a cheap voicemail box)
python3 tools/calls.py ride marcus.mp3 driver.mp3   -> audio/ride.mp3       (a voice memo from a jacket pocket, on a bike)
python3 tools/calls.py foley steps.mp3 knock.mp3 handle.mp3 stamp.mp3 drawer.mp3 -> audio/foley.mp3   (one file, cut up by js/sound.js)
Needs numpy, scipy and ffmpeg with libgsm."""
import subprocess, sys, tempfile, os, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
R = 44100
def load(f, r=R): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(r), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def band(x, lo, hi, n=4): return sosfilt(butter(n, [lo, hi], 'band', fs=R, output='sos'), x)
def low(x, hz, n=2): return sosfilt(butter(n, hz, fs=R, output='sos'), x)
def level(x, db=-3): return x / (np.abs(x).max() + 1e-9) * 10 ** (db / 20)
def even(x, k=.55, win=.03):
    """a phone turns quiet speech up and loud speech down"""
    n = int(win * R); e = np.sqrt(np.convolve(x * x, np.ones(n) / n, 'same')) + 1e-4; g = np.minimum((e / e.max()) ** (k - 1), 6); return x * low(g, 12)
def talk(x, gap=.45, floor=.028):
    """the stretches where somebody is speaking, as (start, end) in samples"""
    n = int(.02 * R); e = np.sqrt(np.convolve(x * x, np.ones(n) / n, 'same')); on = np.flatnonzero(e > e.max() * floor); cut = np.flatnonzero(np.diff(on) > gap * R)
    s = np.r_[on[0], on[cut + 1]]; t = np.r_[on[cut], on[-1]]; return [(max(0, a - int(.05 * R)), min(len(x), b + int(.12 * R))) for a, b in zip(s, t) if b - a > .09 * R]
def hall(x, secs, wet, bright, seed=1, first=.018):
    n = int(secs * R); t = np.arange(n) / R; h = np.random.default_rng(seed).normal(size=n) * np.exp(-6.2 * t / secs); h = low(h, bright); h[:int(first * R)] = 0
    for d, a in ((.021, .7), (.034, .55), (.052, .5), (.079, .35)): h[int(d * R)] += a * np.abs(h).max() * 9
    w = fftconvolve(x, h)[:len(x) + n]; d = np.r_[x, np.zeros(len(w) - len(x))]; return d + w / (np.abs(w).max() + 1e-9) * np.abs(x).max() * wet
def cell(x):
    """through a real GSM phone call: 8 kHz, 13 kbit/s, there and back"""
    with tempfile.TemporaryDirectory() as d:
        a, b, c = (os.path.join(d, n) for n in ('a.f32', 'b.gsm', 'c.f32')); x.astype(np.float32).tofile(a)
        subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', a, '-ar', '8000', '-c:a', 'libgsm', '-f', 'gsm', b], check=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-f', 'gsm', '-i', b, '-ar', str(R), '-f', 'f32le', c], check=True); return np.fromfile(c, np.float32).astype(np.float64)
def gate(x, open_db=-24, shut_db=-31, hold=.09, close=.012, left=.0, attack=.004):
    """the cheap noise gate in a phone. It opens late, so first letters go missing, and slams shut on the ends of words"""
    n = int(.012 * R); e = np.sqrt(np.convolve(x * x, np.ones(n) / n, 'full')[:len(x)]); pk = np.percentile(e, 99.5); hi, lo = pk * 10 ** (open_db / 20), pk * 10 ** (shut_db / 20); st = 0; w = 0; g = np.zeros(len(x) // 64 + 1)
    for k in range(len(g)):
        v = e[min(len(e) - 1, k * 64)]
        if v > hi: st, w = 1, hold
        elif st and v < lo: w -= 64 / R; st = 1 if w > 0 else 0
        g[k] = 1. if st else left
    out = np.zeros(len(g)); q = left; up, dn = 1 - np.exp(-64 / R / attack), 1 - np.exp(-64 / R / close)
    for k, v in enumerate(g): q += (v - q) * (up if v > q else dn); out[k] = q
    return x * np.interp(np.arange(len(x)), np.arange(len(out)) * 64, out)
def drops(x, at, seed=2):
    """lost packets: the last bit of sound is repeated, quieter, or there is nothing at all"""
    x = x.copy(); r = np.random.default_rng(seed); f = int(.02 * R)
    for t in at:
        i = int(t * R); src = x[i - f:i].copy(); n = int(r.integers(2, 6))
        for k in range(n): x[i + k * f:i + (k + 1) * f] = src * (.62 ** (k + 1)) * (0 if k > 2 else 1)
    return x
def ulaw(x, bits=7):
    """few steps of loudness, the way old voice boxes saved space"""
    m = 255; y = np.sign(x) * np.log1p(m * np.abs(x)) / np.log1p(m); q = 2 ** (bits - 1); y = np.round(y * q) / q; return np.sign(y) * (np.expm1(np.abs(y) * np.log1p(m)) / m)
def peak(x, hz, db, q=1.2):
    """a bump, for the honk of a small mouthpiece or speaker"""
    from scipy.signal import lfilter
    A = 10 ** (db / 40); w = 2 * np.pi * hz / R; a = np.sin(w) / (2 * q); return lfilter([1 + a * A, -2 * np.cos(w), 1 - a * A], [1 + a / A, -2 * np.cos(w), 1 - a / A], x) / 1.
def save(x, f, rate=32000, kb='56k'): subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-ar', str(rate), '-b:a', kb, '-map_metadata', '-1', f], input=x.astype(np.float32).tobytes(), check=True); print(f, round(len(x) / R, 2), 's', os.path.getsize(f) // 1024, 'KB')
def put(out, x, at): i = int(at * R); n = min(len(x), len(out) - i); out[i:i + n] += x[:n]
def fades(x, a=.02, b=.05): x = x.copy(); n, m = int(a * R), int(b * R); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x

def voicemail(f):
    x = load(f); p = talk(x); assert len(p) >= 3, 'expected three separate lines'
    # the two longest gaps are the ones between the lines
    gaps = sorted(sorted(range(len(p) - 1), key=lambda i: p[i][1] - p[i + 1][0])[:2]); lines = [(p[0][0], p[gaps[0]][1]), (p[gaps[0] + 1][0], p[gaps[1]][1]), (p[gaps[1] + 1][0], p[-1][1])]
    N = int(12.9 * R); out = np.zeros(N); r = np.random.default_rng(3); t = np.arange(N) / R
    for (a, b), at in zip(lines, (.8, 3.0, 6.4)): l = even(x[a:b], .35); l = np.tanh(l / (np.sqrt(np.mean(l * l)) + 1e-9) * .5); put(out, fades(level(l, -4)), at); print('line at', at, 'lasts', round((b - a) / R, 2))
    out = hall(out, 1.5, .3, 2400)[:N]
    # the blower motor is in the room with him, so the phone picks it up too, and the gate lets it in and out with his voice
    motor = low(r.normal(size=N), 700) * .5 + .02 * np.sign(np.sin(2 * np.pi * 116 * t)) + .012 * np.sin(2 * np.pi * 232 * t); motor = level(motor, -33) * (1 + .3 * np.sin(2 * np.pi * .7 * t))
    y = out + motor; y = band(y, 300, 3300, 6); y = peak(peak(y, 1150, 6), 2300, 4); y = np.tanh(level(y, 0) * 2.2 + .12) - np.tanh(.12)   # too close to a cheap microphone
    y = gate(y, -19, -25, .06); y += band(r.normal(size=N), 300, 2600) * .0035; y = cell(level(y, -3)); y = drops(y, (1.13, 3.62, 4.21, 7.05, 7.9, 8.62)); y = cell(level(y, -4))                          # there, and into the voice box
    y = np.r_[y, np.zeros(max(0, N - len(y)))][:N]; y = band(ulaw(level(y, -1), 6), 280, 3300, 4); y += low(r.normal(size=N), 3000) * .002
    save(level(y, -2), 'audio/voicemail.mp3', 16000, '24k')

def ride(m, d):
    out = np.zeros(int(40 * R)); r = np.random.default_rng(5); x = load(m); p = talk(x, .25); x = x[p[0][0]:]; off = p[0][0]; p = [(a - off, b - off) for a, b in p]; print('marcus', [(round(float(a / R), 2), round(float(b / R), 2)) for a, b in p])
    # he hums until the crash at 22.5. If the take is shorter, he goes round again from the slow part
    at0 = 2.2; need = int((21.9 - at0) * R); y = x; back = next((a for a, b in p if a > 7 * R), p[len(p) // 2][0])
    while len(y) < need: y = np.r_[y, np.zeros(int(.4 * R)), x[back:]]
    y = fades(even(y[:need], .65), .3, .015); wob = np.clip(1 + .22 * low(r.normal(size=len(y)), 3) * 60, .55, 1.3)     # it swings about in the pocket
    y = level(low(band(y * wob, 170, 6000, 2), 1900, 1), -7); put(out, y, at0)
    # wind over the microphone and the jacket rubbing on it. Both are closer than he is
    n = int(22.4 * R); w = low(r.normal(size=n), 260, 2); gust = np.clip(1 + 2.2 * low(r.normal(size=n), .9) * 130, .15, 3.2); out[:n] += level(w * gust, -11) * np.minimum(1, np.arange(n) / R)
    for k in range(34): a = .6 + 21 * (k + r.random()) / 34; q = int((.05 + .16 * r.random()) * R); b = band(r.normal(size=q), 300, 1500 + 2200 * r.random(), 2) * np.hanning(q); put(out, level(b, -19 - 9 * r.random()), a)
    z = load(d); q = talk(z, .4, .02); g = max(range(len(q) - 1), key=lambda i: q[i + 1][0] - q[i][1]); print('driver', [(round(float(a / R), 2), round(float(b / R), 2)) for a, b in q])
    # he is standing a few feet away, outside, and the phone is under a jacket
    for (a, b), at, v in (((q[0][0], q[g][1]), 29.0, -9), ((q[g + 1][0], q[-1][1]), 36.2, -8)): w = low(band(even(z[a:b], .5), 190, 3000, 2), 1300, 1); put(out, hall(fades(level(w, v)), .22, .1, 1500, 9), at)
    out[int(22.6 * R):] += level(low(r.normal(size=len(out) - int(22.6 * R)), 500), -34)
    y = np.tanh(level(out, 0) * 1.7); y = gate(y, -27, -33, .16, .05, .22, .012)                                        # the phone tries to clean up the wind, badly
    save(level(ulaw(low(y, 5000), 9), -2), 'audio/ride.mp3', 16000, '32k')

def hits(x, n, gap=.18, th=.22):
    """where each separate hit starts, loudest first, back in order"""
    k = int(.004 * R); e = np.sqrt(np.convolve(x * x, np.ones(k) / k, 'same')); L = []; e = e.copy()
    while len(L) < n and e.max() > 0: i = int(e.argmax()); L.append(i); e[max(0, i - int(gap * R)):i + int(gap * R)] = 0
    return sorted(L)
def foley(st, kn, ha, sm, dr):
    """a real room, but on the other side of a door. Slots are one second long: 0-7 steps, 8-11 knocks, 12-14 the handle, 15 the stamp, 16-19 the drawer"""
    out = np.zeros(20 * R)
    def slot(i, x, db): put(out, fades(level(x, db), .003, .06), i + .02)
    door = lambda x: low(x, 1500, 2) + .16 * low(x, 4200)
    x = load(st); x = x - low(x, 30)
    for i, a in enumerate(hits(x, 8, .3)): c = max(0, a - int(.02 * R)); slot(i, door(x[c:c + int(.5 * R)]), -5 + [0, -1.5, .5, -1, 0, -2, -.5, -1][i])
    x = load(kn)
    for i, a in enumerate([hits(x, 5, .12)[j] for j in (0, 2, 3, 4)]): c = max(0, a - int(.012 * R)); slot(8 + i, door(x[c:c + int((.21 if i < 3 else .6) * R)]) + .35 * low(x[c:c + int((.21 if i < 3 else .6) * R)], 300), -3)
    x = load(ha)
    for i, (a, b) in enumerate(((.7, 1.35), (1.58, 2.3), (3.2, 4.1))): c = x[int(a * R):int(b * R)]; slot(12 + i, low(c, 5200), [-7, -5, -2][i])
    x = load(sm); a = hits(x, 1)[0] - int(.03 * R); slot(15, x[a:a + int(.5 * R)], -1); x = load(dr); y = x[int(.3 * R):int(3.3 * R)] * np.interp(np.arange(3 * R), [0, 2.1 * R, 2.15 * R, 3 * R], [3.2, 3.2, 1, 1]); slot(16, y, -2)
    save(out, 'audio/foley.mp3', 32000, '64k')
if __name__ == '__main__': {'voicemail': voicemail, 'ride': ride, 'foley': foley}[sys.argv[1]](*sys.argv[2:])
