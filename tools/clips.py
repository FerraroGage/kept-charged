"""Short phone videos, filmed inside the same CC0 360-degree photos as the still pictures.
Nothing here is generated: a virtual phone is held in the middle of a real place and moved the way a hand moves it. Steps, breathing, slow exposure, focus that hunts,
a flashlight that lags behind the hand, sensor noise and a stingy encoder do the rest.     PANO_DIR=... python3 tools/clips.py [name ...]"""
import os, sys, subprocess, cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import camera as C
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); UP = C.SRC + 'up/'; os.makedirs(UP, exist_ok=True); FPS = 24
def white(im):
    """what is too bright goes white, the way it does on a phone, and not green"""
    m = im.max(2, keepdims=True); k = np.clip((m - .55) / 1.3, 0, 1); k = k * k * (3 - 2 * k); g = im @ np.array([.12, .5, .38], im.dtype); return im * (1 - k) + g[..., None] * k
def big(name):
    """the whole panorama, developed once and enlarged once"""
    f = UP + name + '.png'
    if not os.path.exists(f):
        P = C.pano(name); P = cv2.resize(P, (1024, 512), interpolation=cv2.INTER_AREA) if P.shape[1] > 1024 else P; k = .2 / np.exp(np.log(P.mean(2) + 1e-4).mean()); im = white(P * k); im = im / (1 + im * .7) * 1.24; im = (im.clip(0, 1) ** (1 / 2.2) * 255).astype(np.uint8); pad = 32
        im = np.hstack([im[:, -pad:], im, im[:, :pad]]); L = [C.enlarge(im[max(0, y - 16):y + 144])[(64 if y else 0):(64 if y else 0) + 512] for y in range(0, 512, 128)]; cv2.imwrite(f, np.vstack(L)[:, pad * 4:-pad * 4])
    return cv2.imread(f)
def drift(n, seed, slow=1.):
    """a hand is never still: a few slow waves on top of each other"""
    r = np.random.default_rng(seed); t = np.arange(n) / FPS; o = np.zeros(n)
    for f, a in ((.17, 1.), (.43, .5), (1.1, .16), (2.7, .06), (7.5, .018)): o += a * np.sin(2 * np.pi * f * slow * (1 + .1 * r.random()) * t + r.random() * 7)
    return o
ease = lambda x: x * x * (3 - 2 * x)
def shot(place, secs, yaw, pitch=(0, 0), fov=(66, 66), ev=0., wb=(1, 1, 1), size=(640, 360), hand=1., walk=0., torch=0., seed=1, noise=5., sat=.9, settle=0., focus=0., amb=.05):
    P = big(place).astype(np.uint8); H, W = P.shape[:2]; n = int(secs * FPS); w, h = size; t = np.arange(n) / FPS; u = ease(np.clip(t / max(.1, secs), 0, 1)); r = np.random.default_rng(seed)
    Y = yaw[0] + (yaw[1] - yaw[0]) * u + drift(n, seed) * 1.5 * hand; X = pitch[0] + (pitch[1] - pitch[0]) * u + drift(n, seed + 1) * 1.1 * hand; R = drift(n, seed + 2) * 1.1 * hand; Z = np.linspace(fov[0], fov[1], n)
    if walk: s = 2 * np.pi * 1.85 * t; X += walk * (.9 * np.abs(np.sin(s / 2 * 2)) - .5); Y += walk * .8 * np.sin(s / 2); R += walk * .55 * np.sin(s / 2 + .5)
    if settle: k = np.exp(-t * 3.2); X += settle * 14 * k * np.cos(t * 9); R += settle * 9 * k * np.sin(t * 11 + 1); Y += settle * 8 * k * np.sin(t * 7)
    gx, gy = np.meshgrid(np.arange(w) - w / 2 + .5, np.arange(h) - h / 2 + .5); gx = gx.astype('f4'); gy = gy.astype('f4'); gain = None; tx, ty = 0., 0.; vig = (1 - .3 * ((gx / (w * .62)) ** 2 + (gy / (h * .62)) ** 2)).clip(.35, 1)[..., None]
    for i in range(n):
        acc = np.zeros((h, w, 3), 'f4')
        for q in (0, .28, .56):
            a = lambda V: V[i] + (V[min(i + 1, n - 1)] - V[i]) * q; f = w / 2 / np.tan(np.radians(a(Z)) / 2) if w > h else h / 2 / np.tan(np.radians(a(Z)) / 2); vy = (Y[min(i + 1, n - 1)] - Y[i]) * f / 57.3
            x = gx + gy / h * vy * .55; y = gy; ro = np.radians(a(R)); c, s1 = np.cos(ro), np.sin(ro); x, y = x * c - y * s1, x * s1 + y * c; p = np.radians(a(X)); cp, sp = np.cos(p), np.sin(p); Yy = y * cp - f * sp; Zz = y * sp + f * cp
            lon = np.arctan2(x, Zz) + np.radians(a(Y)); lat = np.arctan2(Yy, np.hypot(x, Zz)); acc += cv2.remap(P, (((lon / (2 * np.pi) + .5) % 1) * W - .5).astype('f4'), ((lat / np.pi + .5) * H - .5).astype('f4'), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
        im = (acc / 765) ** 2.2
        if torch:
            tx += ((Y[min(i + 3, n - 1)] - Y[i]) * 13 - tx) * .12 + r.normal() * .9; ty += ((X[i] - X[max(0, i - 3)]) * -16 + 12 - ty) * .12 + r.normal() * .8; d = np.hypot((gx - tx) / torch, (gy - ty) / torch) / (min(w, h) * .5); beam = np.exp(-(d * 1.15) ** 2.6) + .22 * np.exp(-(d * .52) ** 2) ; lum = im.mean(2); im = im * (beam[..., None] * np.array([.86, 1, 1.02]) * 1.5 + amb) / (1 + 1.4 * lum[..., None])
        m = float(np.sqrt((im * vig).mean() + 1e-5)); goal = (.46 if not torch else .22) * 2 ** ev; g = min(4.5, goal / m); gain = g if gain is None else gain + (g - gain) * .055; im = im * gain ** 2 * np.array(wb[::-1]) * vig; im = white(im); im = im / (1 + im * .5) * 1.32
        im = (im.clip(0, 1) ** (1 / 2.2) * 255).astype('f4'); g1 = im.mean(2, keepdims=True); im = g1 + (im - g1) * sat; im = (im - 128) * 1.06 + 126
        fo = focus * max(0, 1 - i / (FPS * .8)) * (1 + .5 * np.sin(i * .7)); im = cv2.GaussianBlur(im, (0, 0), .55 + fo * 5)
        ns = noise * (1 + 1.2 * (gain or 1) / 3); im += cv2.resize(r.normal(0, ns, (h // 2, w // 2, 3)).astype('f4') * np.array([1.3, .7, 1.1], 'f4'), (w, h), interpolation=cv2.INTER_LINEAR) + r.normal(0, ns * .6, (h, w, 1)); yield im.clip(0, 255).astype(np.uint8)
def film(out, shots, size=(640, 360), kbps=230, sound=(), walk=()):
    """shots end to end, with the room they were filmed in underneath"""
    d = sum(s['secs'] for s in shots); R = 32000; n = int(d * R); r = np.random.default_rng(len(out)); q = np.cumsum(r.normal(0, 1, n)); q -= np.convolve(q, np.ones(900) / 900, 'same'); a = q / np.abs(q).max() * .11 + r.normal(0, .0035, n)
    fol = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', ROOT + '/audio/foley.mp3', '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True).stdout, 'f4')
    def put(t, x, v): i = int(t * R); x = x[:max(0, n - i)]; a[i:i + len(x)] += x * v
    for t0, t1, gap, v in walk:
        k = 0
        while t0 < t1: put(t0, fol[(k * 3 % 8) * R:(k * 3 % 8) * R + int(.5 * R)], v); t0 += gap * r.uniform(.94, 1.06); k += 1
    e = 0
    for s in shots[:-1]: e += s['secs']; put(e - .02, r.normal(0, 1, 260) * np.linspace(1, 0, 260), .07)
    put(.02, np.convolve(r.normal(0, 1, 2600), np.ones(24) / 24, 'same') * np.exp(-np.arange(2600) / 500), .9); a = np.clip(a * 1.2, -.9, .9).astype('f4'); wav = f'/tmp/clip{os.getpid()}.f32'; a.tofile(wav)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{size[0]}x{size[1]}', '-r', str(FPS), '-i', '-', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', wav, '-c:v', 'libx264', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-b:v', f'{kbps}k', '-maxrate', f'{kbps * 2}k', '-bufsize', f'{kbps * 3}k', '-g', '72', '-c:a', 'aac', '-b:a', '40k', '-movflags', '+faststart', '-shortest', ROOT + '/' + out], stdin=subprocess.PIPE)
    first = None
    for i, s in enumerate(shots):
        for j, f in enumerate(shot(**{**s, 'size': size, 'seed': 7 * i + len(out)})):
            if i == 0 and j == int(FPS * 1.4): first = f
            p.stdin.write(f.tobytes())
    p.stdin.close(); p.wait(); cv2.imwrite(ROOT + '/' + out.replace('.mp4', '.webp'), first, [cv2.IMWRITE_WEBP_QUALITY, 74]); print(out, round(d, 1), 's', os.path.getsize(ROOT + '/' + out) // 1024, 'KB')
S = dict; TALL = (360, 640)
JOBS = {
    'ep1': lambda: film('img/video/ep1.mp4', [S(place='hall', secs=6.5, yaw=(4, 0), pitch=(-2, 0), settle=1.6, focus=1, fov=(74, 74), hand=.7), S(place='hall', secs=9.5, yaw=(150, 205), pitch=(24, -4), fov=(72, 70))], walk=[(7, 15.5, .72, .5)]),
    'ep2': lambda: film('img/video/ep2.mp4', [S(place='hall', secs=9.8, yaw=(-34, 26), pitch=(-6, -9), fov=(62, 54)), S(place='trail', secs=12, yaw=(-12, 9), pitch=(-5, -3), fov=(72, 58), walk=1.5, ev=-.2), S(place='hall', secs=6.2, yaw=(165, 188), pitch=(-4, -2), fov=(66, 60), torch=.95, noise=8, sat=.7)], walk=[(9.9, 21.6, .54, .55), (22, 28, .8, .4)]),
    'ep3': lambda: film('img/video/ep3.mp4', [S(place='shop', secs=6, yaw=(100, 142), pitch=(2, -5), torch=1.05, noise=8, sat=.72), S(place='shop', secs=6.2, yaw=(-30, -4), pitch=(-14, -7), fov=(64, 50), torch=.9, noise=8, sat=.72, focus=.8), S(place='sea', secs=6.8, yaw=(20, 44), pitch=(1, 0), fov=(70, 66), ev=-.3), S(place='road', secs=5, yaw=(48, 62), pitch=(-5, -4), fov=(66, 60), ev=-.5), S(place='hall', secs=10, yaw=(-6, 4), pitch=(2, 5), fov=(70, 44), hand=.8, ev=-.3)], walk=[(.6, 5.8, .78, .45), (24.6, 33, .9, .28)]),
    'ghost': lambda: film('img/video/ghost.mp4', [S(place='hall', secs=9, yaw=(196, 172), pitch=(6, -4), fov=(70, 62), torch=.8, noise=9, sat=.6, walk=.7, settle=.5)], TALL, 210, walk=[(.5, 4.4, .82, .45)]),
    'ride': lambda: film('cases/quarry/ride.mp4', [S(place='road', secs=8.5, yaw=(66, 40), pitch=(-3, 0), fov=(74, 66), ev=-.62, wb=(.86, .92, 1.16), noise=8, settle=.7)], TALL, 230),
    'bridge': lambda: film('cases/margaret/bridge.mp4', [S(place='sea', secs=8, yaw=(6, 34), pitch=(4, 1), fov=(70, 62), ev=-.05, sat=1.3, wb=(1.08, 1, .9), hand=.7)], TALL, 230),
    'run': lambda: film('cases/fall/run.mp4', [S(place='trail', secs=8, yaw=(172, 182), pitch=(-5, -2), fov=(84, 70), walk=3.4, hand=1.5, ev=-.35, wb=(1.06, 1, .92), settle=.8)], TALL, 300, walk=[(.2, 7.8, .37, .8)]),
    'closet': lambda: film('cases/home/closet.mp4', [S(place='house', secs=10, yaw=(-78, -40), pitch=(-9, -3), fov=(72, 52), torch=.85, noise=10, sat=.6, focus=.9)], TALL, 210, walk=[(1, 3.2, .9, .3)]),
    'boat': lambda: film('cases/ticket/boat.mp4', [S(place='lagoon', secs=8, yaw=(20, 62), pitch=(3, 2), fov=(72, 64), ev=.15, sat=1.5, wb=(1.14, 1, .84), hand=1.6)], TALL, 230),
}
if __name__ == '__main__':
    os.makedirs(ROOT + '/img/video', exist_ok=True)
    for k in sys.argv[1:] or JOBS: JOBS[k]()
