"""Puts clean voice recordings on a bad line. Every effect is added here, so the voices themselves stay dry.
python3 tools/calls.py voicemail in.mp3      -> audio/voicemail.mp3   (a phone call from a big hall, in time with the words on screen)
python3 tools/calls.py ride marcus.mp3 [driver.mp3] -> audio/ride.mp3   (a phone in a jacket pocket, on a bike)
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
def save(x, f, rate=32000, kb='56k'): subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-ar', str(rate), '-b:a', kb, '-map_metadata', '-1', f], input=x.astype(np.float32).tobytes(), check=True); print(f, round(len(x) / R, 2), 's', os.path.getsize(f) // 1024, 'KB')
def put(out, x, at): i = int(at * R); n = min(len(x), len(out) - i); out[i:i + n] += x[:n]
def fades(x, a=.02, b=.05): x = x.copy(); n, m = int(a * R), int(b * R); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x

def voicemail(f):
    x = load(f); p = talk(x); print('spoken parts', [(round(float(a / R), 2), round(float(b / R), 2)) for a, b in p]); assert len(p) >= 3, 'expected three separate lines'
    # the last two gaps that are longest are the ones between the lines
    gaps = sorted(sorted(range(len(p) - 1), key=lambda i: p[i][1] - p[i + 1][0])[:2]); lines = [(p[0][0], p[gaps[0]][1]), (p[gaps[0] + 1][0], p[gaps[1]][1]), (p[gaps[1] + 1][0], p[-1][1])]
    out = np.zeros(int(12.9 * R))
    for (a, b), at in zip(lines, (.8, 3.0, 6.4)): put(out, fades(even(x[a:b])), at); print('  line at', at, 'lasts', round((b - a) / R, 2))
    out = hall(out, 1.7, .33, 2600)[:len(out)]; out = band(out, 280, 3400); out += np.random.default_rng(3).normal(size=len(out)) * .0012; out = cell(level(np.tanh(level(out, 0) * 1.5), -4))
    save(level(out[:int(12.9 * R)], -2), 'audio/voicemail.mp3')

def ride(m, d=None):
    out = np.zeros(int(40 * R)); x = load(m); x = x[talk(x)[0][0]:]; p = talk(x, .25); print('marcus', [(round(float(a / R), 2), round(float(b / R), 2)) for a, b in p])
    # he hums until the crash at 22.5. If the take is shorter, he goes round again from the slow part
    cut = int(21.9 * R); need = cut - int(1.2 * R); y = x
    while len(y) < need: s = p[len(p) // 2][0]; y = np.r_[y, np.zeros(int(.5 * R)), x[s:]]
    y = even(y[:need], .7); y = fades(y, .3, .015); wob = 1 + .16 * low(np.random.default_rng(5).normal(size=len(y)), 3) * 60; put(out, band(y * np.clip(wob, .7, 1.3), 160, 5200, 2) * .8, 1.2)
    if not d: return save(level(low(out, 5200), -2)[:int(23 * R)], 'audio/ride.mp3')
    z = load(d); q = talk(z, .4); g = max(range(len(q) - 1), key=lambda i: q[i + 1][0] - q[i][1]); print('driver', [(round(float(a / R), 2), round(float(b / R), 2)) for a, b in q])
    # he is standing over the phone, a few feet away, outside
    for (a, b), at, v in (((q[0][0], q[g][1]), 29.0, .5), ((q[g + 1][0], q[-1][1]), 36.6, .62)): w = band(even(z[a:b], .6), 210, 2700, 2); put(out, hall(fades(level(w, -3)), .35, .16, 1500, 9) * v, at)
    save(level(low(out, 5200), -2), 'audio/ride.mp3')
if __name__ == '__main__': {'voicemail': voicemail, 'ride': ride}[sys.argv[1]](*sys.argv[2:])
