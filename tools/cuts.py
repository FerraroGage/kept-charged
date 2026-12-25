"""The clips for the last case. The frames came from Canva's video maker and show places and a person that do not exist.
Here they are put back in order, slowed down, and filmed the way a cheap ceiling camera and a shaking phone would have done it.
PANO_DIR=... python3 tools/cuts.py [bay] [door] [stubs] [frames] [desk]"""
import os, sys, glob, subprocess, cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import camera as C, handheld as HH
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = C.SRC + 'cuts/'; OUT = ROOT + '/cases/seat/'; os.makedirs(OUT + 's', exist_ok=True); r = np.random.default_rng(14)
load = lambda k, y0, y1, x0, x1: [cv2.imread(f)[y0:y1, x0:x1] for f in sorted(glob.glob(SRC + k + '[0-9][0-9].jpg'))]
def write(name, frames, fps, crf, extra=()):
    h, w = frames[0].shape[:2]; p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{w}x{h}', '-r', str(fps), '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', str(crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', *extra, OUT + name + '.mp4'], stdin=subprocess.PIPE)
    for f in frames: p.stdin.write(f.tobytes())
    p.stdin.close(); p.wait(); print(name, len(frames), os.path.getsize(OUT + name + '.mp4') // 1024, 'KB')
def label(im, k=1.):
    """the number on the open bay and the letter on its shelf, stuck on by hand"""
    im = im.copy()
    for t, x, y, w, h in (('14', 318, 30, 21, 12), ('C', 320, 129, 14, 10)):
        x, y, w, h = [int(round(v * k)) for v in (x, y, w, h)]; pl = np.full((h * 6, w * 6, 3), (176, 188, 190), np.uint8); (tw, th), _ = cv2.getTextSize(t, 2, h * 6 / 34, max(2, int(h * .55))); cv2.putText(pl, t, ((w * 6 - tw) // 2, (h * 6 + th) // 2), 2, h * 6 / 34, (26, 26, 28), max(2, int(h * .55)), cv2.LINE_AA)
        pl = cv2.resize(pl, (w, h), interpolation=cv2.INTER_AREA); im[y:y + h, x:x + w] = (pl * .74).astype(np.uint8)
    return im
def bay():
    """nine seconds of nothing much, and then he hears something"""
    A = [label(f) for f in load('a', 117, 483, 0, 640)]; B = [label(f) for f in load('b', 117, 483, 0, 640)]; seq = []; i = 0; d = 1
    for _ in range(38): seq.append(A[i]); i += d; d = -d if not 0 < i < len(A) - 1 else d
    seq += B[:7] + [B[-1]] * 3 + B[7:] + B[-3:][::-1] + [B[-1]] * 9; out = []
    for n, f in enumerate(seq):
        g = f.astype(np.float32); y = g @ np.float32([.12, .6, .28]); f = np.dstack([y * .93, y * 1.03, y * .94]) * .82 + g * .18; f = cv2.GaussianBlur(f, (0, 0), .9); f = f * .84 + 13 + (r.normal(0, 1.3) if n % 3 else 0); f += cv2.GaussianBlur(r.normal(0, 1, f.shape[:2]).astype(np.float32), (0, 0), .75)[..., None] * 13 + r.normal(0, 4, (*f.shape[:2], 1))
        if n % 17 == 9: yb = int(r.uniform(40, 320)); f[yb:yb + 7] = np.roll(f[yb:yb + 7], int(r.uniform(-16, 16)), 1) + 10
        s = 36 + n / 7; t = f'BAY CAM   05-30-2028   21:{int(36 + s // 60):02d}:{int(s % 60):02d}'; f = f.clip(0, 255).astype(np.uint8).copy(); [cv2.putText(f, t, (13 + a, 354 + b), cv2.FONT_HERSHEY_PLAIN, 1.05, c, 1, cv2.LINE_AA) for a, b, c in ((1, 1, (0, 0, 0)), (0, 0, (226, 232, 226)))]; out.append(f)
    write('bay', out, 7, 31); cv2.imwrite(OUT + 'bay.webp', out[4], [64, 80]); return out
def mid(a, b, n):
    """the frames in between, moved along the way things went"""
    ga, gb = (cv2.cvtColor(cv2.GaussianBlur(x, (0, 0), 1.2), cv2.COLOR_BGR2GRAY) for x in (a, b)); fl = cv2.DISOpticalFlow_create(2); F, Bk = fl.calc(ga, gb, None), fl.calc(gb, ga, None); F, Bk = (cv2.GaussianBlur(x, (0, 0), 6) for x in (F, Bk)); h, w = ga.shape; gx, gy = np.meshgrid(np.arange(w, dtype='f4'), np.arange(h, dtype='f4')); o = []
    for i in range(n): t = i / n; o.append(cv2.addWeighted(cv2.remap(a, gx - F[..., 0] * t, gy - F[..., 1] * t, 1, borderMode=2), 1 - t, cv2.remap(b, gx - Bk[..., 0] * (1 - t), gy - Bk[..., 1] * (1 - t), 1, borderMode=2), t, 0))
    return o
def door():
    D = load('d', 0, 600, 149, 490); seq = []
    for i in range(6): seq += mid(D[i], D[i + 1], 7)
    seq += mid(D[6], D[7], 10)
    for i in range(7, 15): seq += mid(D[i], D[i + 1], 6)
    seq += [D[15]] * 3 + [D[16]] * 4 + [D[17]] * 40; n = len(seq); H, W = 640, 360; out = []; tr = [HH.tremor(n, s) for s in (3, 4, 5)]; b = HH.bumps(n, 7, 1.9); dip = np.clip((np.arange(n) - (n - 17)) / 17, 0, 1) ** 2
    for i, f in enumerate(seq):
        walk = 1 if i < 62 else .25; k = 1.12; a = tr[2][i] * .5 + b[2][i] * .7 * walk + dip[i] * 9; M = cv2.getRotationMatrix2D((170, 300), a, 640 / 600 * k); M[0, 2] += 180 - 170 + tr[0][i] * 1.8 + b[0][i] * 4 * walk + dip[i] * 30; M[1, 2] += 320 - 300 + tr[1][i] * 1.8 + (b[1][i] * 5 + 2.6 * np.sin(i * .52)) * walk - dip[i] * 330
        g = cv2.warpAffine(f, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101).astype(np.float32); v = abs(b[1][i]) * walk + dip[i] * 9
        if v > .5: q = int(3 + v * 2) | 1; g = cv2.blur(g, (1, q))
        ev = 1 + (.10 * np.exp(-((i - 100) % 1000) / 9) if i >= 100 else 0); y = g.mean(2, keepdims=True); g = (y + (g - y) * .85) * .92 * ev + 3; g += cv2.GaussianBlur(r.normal(0, 1, (H, W)).astype(np.float32), (0, 0), .7)[..., None] * 9 + r.normal(0, 3.5, (H, W, 3)); out.append(g.clip(0, 255).astype(np.uint8))
    write('door', out, 24, 33); cv2.imwrite(OUT + 'door.webp', out[58], [64, 80]); return out
def stubs():
    """what is on the backs of the eight tickets: the open bay, and whoever was in it"""
    f = load('a', 117, 483, 0, 640)[2]; big = C.enlarge(f)[: 366 * 4, : 640 * 4]; big = label(big, 4.); x, y, w = 224 * 4, 14 * 4, 182 * 4 + 300; im = big[y:y + w, x - 130:x - 130 + w]; im = cv2.resize(im, (960, 960), interpolation=cv2.INTER_AREA).astype(np.float32); g = im.mean(2, keepdims=True); im = (g + (im - g) * .55) * np.float32([.86, .98, 1.1]) * 1.12 + 12
    im += cv2.GaussianBlur(r.normal(0, 1, im.shape[:2]).astype(np.float32), (0, 0), 1.3)[..., None] * 12; cv2.imwrite(ROOT + '/img/bodies/stubs.webp', im.clip(0, 255).astype(np.uint8), [64, 80])
def frames():
    """24 frames off the bay camera, blown up until they are nearly all dirt. In one of them you can read the labels"""
    A = [label(C.enlarge(f)[:366 * 4, :640 * 4], 4.) for f in (load('a', 117, 483, 0, 640)[2], load('b', 117, 483, 0, 640)[3])]; W, H = 480, 270; T = []; good = 15
    for i in range(24):
        k = 1.0 + .0 * i; w = int(300 * 4); x = int((186 + 3 * np.sin(i * .9)) * 4); y = int((6 + 2 * np.cos(i * 1.3)) * 4); f = A[i > 17][y:y + w * 9 // 16, x:x + w]; f = cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32); g = f.mean(2, keepdims=True); f = (g + (f - g) * .2) * np.float32([.94, 1.03, .95])
        if i == good: f = f * 1.06 + 6 + r.normal(0, 7, (H, W, 1))
        else:
            b = 2.4 + 2.2 * r.random(); f = cv2.GaussianBlur(f, (0, 0), b); f = f * .72 + 14; f += cv2.GaussianBlur(r.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1.1)[..., None] * 58 + r.normal(0, 17, (H, W, 1))
            for _ in range(int(r.uniform(2, 6))): yb = int(r.uniform(0, H - 24)); h = int(r.uniform(4, 24)); f[yb:yb + h] = np.roll(f[yb:yb + h], int(r.uniform(-60, 60)), 1) + r.uniform(-18, 34)
            for yb in (int(20 + 26 * r.random()), int(118 + 22 * r.random())): f[yb:yb + 13] = f[yb:yb + 13] * .35 + r.normal(74, 46, (13, W, 1))
        f = f.clip(0, 255).astype(np.uint8).copy(); t = f'21:{36 + (36 + i * 2) // 60:02d}:{(36 + i * 2) % 60:02d}'; [cv2.putText(f, t, (12 + a, 258 + b), cv2.FONT_HERSHEY_PLAIN, 1.2, c, 1, cv2.LINE_AA) for a, b, c in ((1, 1, (0, 0, 0)), (0, 0, (226, 232, 226)))]; T.append(f)
    s = np.vstack([np.hstack(T[i:i + 6]) for i in range(0, 24, 6)]); s = cv2.resize(s, None, fx=5 / 6, fy=5 / 6, interpolation=cv2.INTER_AREA); cv2.imwrite(OUT + "s/bay_sheet.webp", cv2.resize(s, None, fx=.2, fy=.2, interpolation=cv2.INTER_AREA), [64, 60]); cv2.imwrite(OUT + 'bay_sheet.webp', s, [64, 34]); print('sheet', s.shape, os.path.getsize(OUT + 'bay_sheet.webp') // 1024, 'KB')
def desk():
    """somebody else's picture of your bench, taken from the dark while you were not at it"""
    b = cv2.imread(ROOT + '/img/bodies/bench.webp'); h, w = b.shape[:2]; print(b.shape); H, W = 1200, 900
    m = cv2.imread(ROOT + '/img/bodies/manila.webp', -1); q = b[300:300 + w * 4 // 3]; q = cv2.resize(q, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32)
    def lay(im, x, y, ww, rot):
        nonlocal q; k = ww / im.shape[1]; M = cv2.getRotationMatrix2D((im.shape[1] / 2, im.shape[0] / 2), rot, k); M[0, 2] += x - im.shape[1] / 2; M[1, 2] += y - im.shape[0] / 2; a = im if im.shape[2] == 4 else np.dstack([im, np.full(im.shape[:2], 255, np.uint8)]); o = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_AREA).astype(np.float32); al = o[..., 3:] / 255; sh = cv2.GaussianBlur(al, (0, 0), 14)[..., None]; q *= 1 - .6 * np.roll(np.roll(sh, 9, 0), 6, 1); q = q * (1 - al) + o[..., :3] * al
    f = cv2.imread(ROOT + '/img/bodies/folder.webp', -1); lay(f, 380, 500, 560, 7); ph = np.zeros((420, 210, 4), np.uint8); cv2.rectangle(ph, (14, 0), (196, 419), (30, 30, 32, 255), -1); cv2.rectangle(ph, (0, 14), (209, 405), (30, 30, 32, 255), -1); [cv2.circle(ph, c, 14, (30, 30, 32, 255), -1) for c in ((14, 14), (195, 14), (14, 405), (195, 405))]; cv2.rectangle(ph, (8, 20), (201, 398), (214, 226, 222, 255), -1); lay(ph, 640, 840, 170, -11)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); gl = np.exp(-(((xx - 640) / 330) ** 2 + ((yy - 840) / 360) ** 2)); base = q * (.2 + .62 * gl)[..., None] * np.float32([1.12, 1.03, .86]); mask = np.zeros((H, W), np.uint8); cv2.fillConvexPoly(mask, cv2.boxPoints(((640, 840), (156, 306), 11)).astype(np.int32), 255); base[mask > 0] = q[mask > 0] * .98 + 14; base += cv2.GaussianBlur(np.where(mask[..., None] > 0, 200, 0).astype(np.float32), (0, 0), 34)[..., None] * .16
    P = cv2.getPerspectiveTransform(np.float32([[60, 90], [840, 60], [900, 1200], [0, 1200]]), np.float32([[150, 250], [760, 200], [960, 1200], [-60, 1200]])); g = cv2.warpPerspective(base.clip(0, 255).astype(np.uint8), P, (W, H), borderValue=(5, 4, 4)); g = C.camera(g, (900, 1200), big=False, noise=11, chroma=8, smooth=12, vign=.4, motion=(5, 18)); cv2.imwrite(OUT + 'desk_c.webp', g, [64, 76]); cv2.imwrite(OUT + 's/desk_c.webp', cv2.resize(g, None, fx=.38, fy=.38, interpolation=cv2.INTER_AREA), [64, 74])
for n in sys.argv[1:] or ['bay', 'door', 'stubs', 'frames', 'desk']: globals()[n]()
