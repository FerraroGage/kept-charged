"""Broken and worn glass, drawn as see-through layers: img/bodies/crack.webp (the 2014 phone) and img/bodies/wear.webp (every phone).
A different crack is one new seed and hit point:  python3 tools/glass.py crack 7 .8 .15 phones/mine/crack.webp"""
import sys, os, math, cv2, numpy as np, cairocffi as C
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../")
def layer(w, h): s = C.ImageSurface(C.FORMAT_A8, w, h); return s, C.Context(s)
def arr(s): return np.frombuffer(bytes(s.get_data()), np.uint8).reshape(s.get_height(), s.get_stride())[:, :s.get_width()].astype(np.float32) / 255
def save(name, rgb, a, q=84): cv2.imwrite(os.path.join(OUT, name), np.dstack([rgb, a * 255]).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])

def crack(seed=4, hx=.8, hy=.13, W=900, H=1597, name="img/bodies/crack.webp", n=15, reach1=1., webp=62):
    """n: how many long cracks run out from where it hit. reach1: how far they get, 1 is right across the screen"""
    R = np.random.default_rng(seed); cx, cy = hx * W, hy * H; U = R.uniform; paths = []      # [points, width, strength]
    def walk(x, y, a, length, w, depth=0, k=1.):
        """glass breaks in nearly straight runs with sudden small turns"""
        p = [(x, y)]; done = 0; a0 = a
        while done < length and -30 < x < W + 30 and -30 < y < H + 30:
            run = U(16, 74) * (1 + done / 700); a += U(-.17, .17); a += (a0 - a) * .35; n = max(2, int(run / 9))
            for _ in range(n): x += math.cos(a) * run / n + U(-.55, .55); y += math.sin(a) * run / n + U(-.55, .55); p.append((x, y))
            done += run
            if depth < 2 and U() < (.2 if depth == 0 else .1) and done > 60: walk(x, y, a + U(.28, .75) * (1 if U() < .5 else -1), (length - done) * U(.3, .85), w * .7, depth + 1, k * .85)
        paths.append((p, w, k)); return p
    angs = [i / n * 2 * math.pi + U(-.16, .16) for i in range(n)]; rays = []
    for a in angs:                                                                 # long ones run down the open part of the screen
        reach = 1 / max(1e-3, max(abs(math.cos(a)) / (W * .5), abs(math.sin(a)) / (H * .5))); rays.append(walk(cx + math.cos(a) * 5, cy + math.sin(a) * 5, a, reach * U(.35, 1.9) * (1.35 if math.sin(a) > .3 else .8) * reach1, U(1.1, 2.)))
    at = lambda p, r: next((q for q in p if math.hypot(q[0] - cx, q[1] - cy) >= r), None); polys = []
    for r in [x for x in (17, 34, 58, 92, 140, 215, 330) if x < 360 * reach1]:                                     # rings that join one ray to the next
        for i in range(n):
            q0, q1 = at(rays[i], r * U(.85, 1.15)), at(rays[(i + 1) % n], r * U(.85, 1.15))
            if q0 and q1 and U() < (.96 if r < 60 else .62 if r < 150 else .25) and math.dist(q0, q1) < r * 1.3:
                m = ((q0[0] + q1[0]) / 2 + U(-.07, .07) * r, (q0[1] + q1[1]) / 2 + U(-.07, .07) * r); paths.append(([q0, m, q1], U(.7, 1.5), .9))
                if U() < .62: polys.append([q0, m, q1] + [(cx + (q[0] - cx) * .62, cy + (q[1] - cy) * .62) for q in (q1, m, q0)])
        for i in range(n):
            if U() < .16: q0, q1 = at(rays[i], r * 1.7), at(rays[(i + 1) % n], r * 2.6); q0 and q1 and polys.append([(cx, cy), q0, q1])
    def draw(scale, off=(0, 0), vary=False, cut=1.):
        s, c = layer(W, H); c.set_line_join(1); c.set_line_cap(1)
        for p, w, k in paths:
            for j in range(len(p) - 1):
                d = math.hypot(p[j][0] - cx, p[j][1] - cy); f = 1 / (1 + d / 900)
                g = (.35 + .65 * abs(math.sin(j * .9 + p[0][0])) ** 3) if vary else 1.; c.set_source_rgba(1, 1, 1, min(1, k * g * cut)); c.set_line_width(w * scale * (.45 + .75 * f)); c.move_to(p[j][0] + off[0], p[j][1] + off[1]); c.line_to(p[j + 1][0] + off[0], p[j + 1][1] + off[1]); c.stroke()
        return arr(s)
    core, lit, wide = draw(.95), draw(.8, (-1.3, -1.1), True), cv2.GaussianBlur(draw(5, (2.4, 3.2)), (0, 0), 3.4)
    facet = np.zeros((H, W), np.float32)
    for q in polys: t = np.zeros((H, W), np.float32); cv2.fillPoly(t, [np.int32(q)], 1., cv2.LINE_AA); gx, gy = np.meshgrid(np.linspace(0, 1, W), np.linspace(0, 1, H)); facet += t * U(-.075, .1) * (.5 + (gx * U(-1, 1) + gy * U(-1, 1)))
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); d = np.hypot(xx - cx, yy - cy); s, c = layer(W, H)      # crushed glass where it hit
    for _ in range(520): r = abs(R.normal(0, 21)); a = U(0, 6.3); x, y = cx + r * math.cos(a), cy + r * math.sin(a); c.set_source_rgba(1, 1, 1, U(.2, .95)); c.move_to(x, y); c.line_to(x + U(-4, 4), y + U(-4, 4)); c.line_to(x + U(-3, 3), y + U(-3, 3)); c.close_path(); c.fill()
    dust = arr(s); bruise = np.exp(-(d / 15) ** 2) * .5 + np.exp(-(d / 42) ** 2) * .16; grain = cv2.GaussianBlur(R.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1) * .9
    light = np.clip(lit * .92 + dust * .75 + bruise * (1 + grain) + facet.clip(0), 0, 1); dark = np.clip(core * .8 + wide * .3 + (-facet).clip(0) * 1.3, 0, 1) * (1 - light * .75); a = np.clip(light + dark * (1 - light), 0, 1)
    v = (light / np.maximum(a, 1e-3))[..., None]; tint = np.float32([255, 252, 246]) * v + np.float32([10, 8, 7]) * (1 - v); save(name, tint, a, webp)

def wear(seed=2, W=720, H=1560, name="img/bodies/wear.webp"):
    R = np.random.default_rng(seed); U = R.uniform; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); s, c = layer(W, H); c.set_line_cap(1)
    def hair(x, y, a, l, w, k):
        b = U(-.3, .3); n = 14
        for i in range(n): t = i / n; c.set_source_rgba(1, 1, 1, k * math.sin((t + .04) * 3.0) * U(.5, 1)); c.set_line_width(w * U(.7, 1.1)); c.move_to(x, y); x += math.cos(a + b * t) * l / n; y += math.sin(a + b * t) * l / n; c.line_to(x, y); c.stroke()
    for _ in range(95 if seed == 2 else int(U(35, 120))): hair(U(0, W), U(0, H), R.normal(1.15, .75), U(14, 170), U(.4, .9), U(.05, .2))
    for _ in range(5 if seed == 2 else int(U(1, 7))): x, y, a = U(.1, .9) * W, U(.1, .9) * H, U(0, 3.1); [hair(x + U(-22, 22), y + U(-22, 22), a + U(-.1, .1), U(30, 95), .6, U(.1, .26)) for _ in range(9)]         # keys in a pocket
    for _ in range(3): hair(U(.1, .8) * W, U(.1, .8) * H, U(.2, 1.4), U(170, 330), 1.1, U(.34, .5))
    for _ in range(150): c.set_source_rgba(1, 1, 1, U(.08, .3)); c.arc(U(0, W), U(0, H), U(.4, 1.1), 0, 7); c.fill()
    out = arr(s)
    def thumb(cx, cy, r, ang, k):                                                 # ridges bend around a middle point
        ca, sa = math.cos(ang), math.sin(ang); x, y = (xx - cx) * ca + (yy - cy) * sa, -(xx - cx) * sa + (yy - cy) * ca; e = np.hypot(x / r, y / (r * 1.42)); n = cv2.GaussianBlur(R.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 9) * 9
        big = cv2.GaussianBlur(R.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 24) * 42; patch = np.clip(.5 + cv2.GaussianBlur(R.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 13) * 15, 0, 1)
        q = np.hypot(x * 1.1, (y + r * .5) * .62 + np.abs(x) * .4) + big * 5 + n * 2.6; ridge = .5 + .5 * np.sin(q * 1.32); return np.clip((1 - e) * 1.7, 0, 1) ** 1.3 * (.6 + .4 * ridge) * k * patch
    def swipe(x0, y0, x1, y1, w, k):
        L = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / L, (y1 - y0) / L; t = ((xx - x0) * ux + (yy - y0) * uy) / L; o = -(xx - x0) * uy + (yy - y0) * ux + 26 * np.sin(t * 2.2); st = cv2.GaussianBlur(R.normal(0, 1, (1, 400)).astype(np.float32), (0, 0), 3.4)[0] * 5; i = np.clip((o / w * .5 + .5) * 399, 0, 399).astype(int)
        return np.exp(-(o / w * 1.9) ** 2) * np.clip(t * 4, 0, 1) * np.clip((1 - t) * 1.25, 0, 1) ** 1.5 * np.clip(.75 + st[i] * .16, 0, 1.2) * np.clip(.6 + cv2.GaussianBlur(R.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 16) * 14, .1, 1) * k
    T5 = [(.76, .82, 62, .5, .13), (.62, .7, 56, .35, .09), (.27, .87, 60, -.5, .1), (.83, .47, 58, .7, .075), (.42, .3, 50, .2, .05)]; S3 = [(.55, .9, .5, .42, 40, .085), (.72, .78, .69, .3, 46, .07), (.2, .55, .78, .5, 34, .06)]
    if seed != 2:                                                                  # everybody holds and pockets a phone in their own way
        T5 = [(U(.12, .9), U(.12, .92), U(48, 66), U(-.8, .8), U(.05, .13)) for _ in range(int(U(3, 7)))]; S3 = [(x := U(.15, .85), y := U(.45, .95), x + U(-.25, .25), y - U(.2, .5), U(30, 50), U(.05, .09)) for _ in range(int(U(1, 5)))]
    for a in T5: out = np.maximum(out, thumb(a[0] * W, a[1] * H, *a[2:]))
    for a in S3: out = np.maximum(out, swipe(a[0] * W, a[1] * H, a[2] * W, a[3] * H, *a[4:]))
    save(name, np.full((H, W, 3), (255, 250, 244), np.float32), out.clip(0, .6), 78)
# every broken device has its own break: seed, where it hit (0 to 1), size, how many, how far
BREAKS = dict(crack=(4, .8, .13, 900, 1597, 15, 1.), crack_kb=(21, .12, .93, 900, 1240, 11, .8), crack_watch=(33, .97, .36, 720, 720, 11, .8), crack_blue=(12, .9, .97, 800, 1600, 13, .75), crack_nick=(8, .03, .05, 800, 1600, 9, .34))
if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["crack"]: crack(int(a[1]), float(a[2]), float(a[3]), name=a[4])
    else:
        for k, (s0, x, y, w, h, n, far) in BREAKS.items(): crack(s0, x, y, w, h, f"img/bodies/{k}.webp", n, far)
        for i in range(1, 7): wear([2, 5, 9, 14, 23, 31][i - 1], name=f"img/bodies/wear{'' if i == 1 else i}.webp")
