"""What goes wrong when a person films with a phone: the hand shakes, bumps and corrects itself, moving things smear, focus and brightness hunt, a finger strays
over the lens, frames get dropped in the dark, and the last thing you see is the phone dipping as they reach for the button. clips.py uses the moves in here.
On its own it puts all of that on a video that came out too smooth:     python3 tools/handheld.py in.mp4 cases/x/out [--bumps 2 --step 0 --dark 0 --sat .9 --still 1 ...]"""
import argparse, os, subprocess, cv2, numpy as np
FPS = 24
def tremor(n, seed, fps=FPS):
    """the small fast shake every hand has, on top of the slow drift. It comes and goes"""
    r = np.random.default_rng(seed); q = r.normal(0, 1, n + 40); a = np.convolve(q, np.hanning(5) / 2, 'same') - np.convolve(q, np.hanning(17) / 8, 'same'); e = np.interp(np.arange(n), np.linspace(0, n, 9), r.uniform(.35, 1.3, 9)); return a[20:20 + n] * e
def bumps(n, seed, every=2.4, fps=FPS):
    """a knock, and then the hand going too far the other way to fix it. Returns sideways, up and down, roll"""
    r = np.random.default_rng(seed + 99); o = np.zeros((3, n)); t = r.uniform(.5, 1.2) * every; T = np.arange(n) / fps
    while t < n / fps:
        u = T - t; k = (u > 0) * np.exp(-np.clip(u, 0, 9) * r.uniform(5, 8)) * np.sin(np.clip(u, 0, 9) * r.uniform(13, 20)); o += np.outer(r.normal(0, 1, 3) * np.array([.9, 1.3, .8]), k); t += every * r.uniform(.5, 1.6)
    return o
def dip(n, secs=.42, fps=FPS):
    """reaching for the stop button"""
    k = np.clip((np.arange(n) - (n - secs * fps)) / (secs * fps), 0, 1); return k ** 2.2
def hunt(n, seed, first=.4, fps=FPS):
    """how out of focus it is, 0 to 1: a slip somewhere in the middle, and the lens going past the right spot on its way back"""
    r = np.random.default_rng(seed + 5); T = np.arange(n) / fps; o = np.zeros(n)
    for t, a in ((-.15, first), (r.uniform(.32, .62) * n / fps, r.uniform(.45, .8))): u = T - t; o += (u > 0) * a * np.abs(np.exp(-np.clip(u, 0, 9) * 4.2) * np.cos(np.clip(u, 0, 9) * 9)) * np.clip(u * 9, 0, 1)
    return o
def finger(w, h, seed):
    """the soft, dark, warm edge of a finger that is a bit too close to the lens"""
    gx, gy = np.meshgrid(np.arange(w), np.arange(h)); d = np.hypot((gx - w * 1.03) / (w * .3), (gy + h * .015) / (h * .13)); return np.clip(1.25 - d, 0, 1).astype('f4')[..., None]
def finish(im, r, noise, dark=0.):
    """sensor noise: blotchy color underneath, fine grain on top, and worse in the shadows"""
    h, w = im.shape[:2]; lum = im.mean(2, keepdims=True) / 255; k = noise * (1.55 - lum) * (1 + dark)
    blot = cv2.resize(r.normal(0, 1, (h // 3, w // 3, 3)).astype('f4') * np.array([1.3, .6, 1.15], 'f4'), (w, h), interpolation=cv2.INTER_CUBIC); return im + (blot * .8 + r.normal(0, .75, (h, w, 1)).astype('f4')) * k
def run(src, out, size=(360, 640), hand=1., every=1.8, step=0., rattle=0., dark=0., noise=6., sat=.9, ev=0., shutter=.7, thumb=0., still=1., kbps=340, seed=3, zoom=1.16, blur=.45):
    w, h = size; raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'fps={FPS},scale={w * 2}:{h * 2}:force_original_aspect_ratio=increase,crop={w * 2}:{h * 2}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    V = np.frombuffer(raw, np.uint8).reshape(-1, h * 2, w * 2, 3); n = len(V); r = np.random.default_rng(seed); T = np.arange(n) / FPS; m = w * .0105 * hand
    b = bumps(n, seed, every); s = 2 * np.pi * 2.75 * T; w1 = 2 * np.pi * T; rough = np.interp(T, np.linspace(0, n / FPS, 12), r.uniform(.15, 1.2, 12))
    dx = m * (1.5 * np.sin(w1 * .31 + 1) + .8 * np.sin(w1 * .83) + 1.1 * tremor(n, seed) + 3 * b[0]) + step * w * .013 * np.sin(s / 2) + rattle * rough * m * 1.2 * r.normal(0, 1, n)
    dy = m * (1.4 * np.sin(w1 * .23 + 2) + .9 * np.sin(w1 * .71 + 1) + 1.3 * tremor(n, seed + 1) + 3.4 * b[1]) + step * h * .014 * (np.abs(np.sin(s / 2)) ** .7 - .6) + rattle * rough * m * 1.8 * r.normal(0, 1, n)
    ro = hand * (.5 * np.sin(w1 * .27) + .3 * tremor(n, seed + 2) + 1.2 * b[2]) + step * .8 * np.sin(s / 2 + .6) + rattle * rough * .2 * r.normal(0, 1, n); e = dip(n); lim = lambda v, a: a * np.tanh(v / a)
    mx, my = w * (zoom - 1) / 2 * .82, h * (zoom - 1) / 2 * .8; dx = lim(dx, mx) * (1 - .4 * e); dy = lim(dy, my) * (1 - e) - my * 1.1 * e; ro = lim(ro, 2.6) + 1.8 * e; fo = hunt(n, seed); gain = 1.; fg = finger(w, h, seed); hold = None
    a = ['-af', 'highpass=f=90,loudnorm=I=-21:TP=-2.5,acompressor=threshold=-24dB:ratio=5:attack=4:release=160,lowpass=f=9000,aresample=32000']
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{w}x{h}', '-r', str(FPS), '-i', '-', '-i', src, '-map', '0:v', '-map', '1:a?', '-map_metadata', '-1', *a, '-ac', '1', '-c:v', 'libx264', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-b:v', f'{kbps}k', '-maxrate', f'{kbps * 1.6}k', '-bufsize', f'{kbps * 2}k', '-c:a', 'aac', '-b:a', '40k', '-movflags', '+faststart', '-shortest', out + '.mp4'], stdin=subprocess.PIPE)
    for i in range(n):
        j = min(i + 1, n - 1); acc = np.zeros((h, w, 3), 'f4'); K = 7
        for q in np.linspace(0, shutter, K):
            L = lambda A: A[i] + (A[j] - A[i]) * q; z = zoom * (1 + .02 * fo[i]) / 2; M = cv2.getRotationMatrix2D((w, h), float(L(ro)), z); M[0, 2] += -w / 2 + L(dx); M[1, 2] += -h / 2 + L(dy); M[0, 1] += (dx[j] - dx[i]) / h * .35
            acc += cv2.warpAffine(V[i], M, (w, h), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REFLECT)
        im = acc / K; goal = float(im[h // 4:h * 3 // 4, w // 4:w * 3 // 4].mean()); base = goal if i == 0 else base + (goal - base) * .045; gain = (base / max(goal, 4)) ** -.55 if i else 1.; im *= 2 ** (ev + .1 * np.sin(T[i] * 1.7 + 1)) * np.clip(gain, .82, 1.22) * (1 + (.22 * np.exp(-T[i] * 3)))
        im = cv2.GaussianBlur(im, (0, 0), blur + 2.7 * fo[i]); g = im.mean(2, keepdims=True); im = g + (im - g) * sat
        if thumb: k = fg * thumb * np.clip(np.sin((T[i] - n / FPS * .52) * 1.3 + 1.2), 0, 1); im = im * (1 - k * .93) + np.array([26, 34, 74], 'f4') * k * .6 * min(1.6, base / 90)
        im = finish(im, r, noise, dark).clip(0, 255).astype(np.uint8)
        if dark and hold is not None and r.random() < .1 * dark: im = hold   # a dropped frame
        hold = im; p.stdin.write(im.tobytes())
        if i == int(FPS * still): cv2.imwrite(out + '.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 74])
    p.stdin.close(); p.wait(); print(out, round(n / FPS, 1), 's', os.path.getsize(out + '.mp4') // 1024, 'KB')
if __name__ == '__main__':
    A = argparse.ArgumentParser(); A.add_argument('src'); A.add_argument('out')
    for k in 'hand every step rattle dark noise sat ev shutter thumb still kbps seed zoom blur'.split(): A.add_argument('--' + k, type=int if k in ('seed', 'kbps') else float)
    o = {k: v for k, v in vars(A.parse_args()).items() if v is not None}; run(o.pop('src'), o.pop('out'), **o)
