"""The scene shop camera, 10:12 PM. 24 frames on one sheet (6 across). Two figures drawn as shadows over a CC0 panorama."""
import os, sys, math, cv2, numpy as np, cairocffi as C
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import camera
W, H, N = 480, 270, 24; rng = np.random.default_rng(9)
bg = cv2.resize(camera.view("shop", 225, pitch=-20, fov=88, aspect=W / H, native=960, ev=-1.0), (W, H), interpolation=cv2.INTER_AREA).astype(np.float32).mean(2)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
lamp = np.exp(-(((xx - 262) / 118) ** 2 + ((yy - 160) / 78) ** 2)); vig = 1 - .75 * (((xx / W - .5) ** 2 + (yy / H - .5) ** 2) * 2)
day = bg / 255.
def body(c, x, y, s, step, lean, hat, turn):
    """feet at x,y. s is the height in pixels"""
    c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.rotate(lean); c.set_line_cap(1); c.set_line_join(1); c.set_source_rgba(1, 1, 1, 1)
    a = math.sin(step) * 9
    for d in (a, -a): c.set_line_width(8); c.move_to(0, -46); c.curve_to(d * .4, -30, d * .7, -18, d, -1); c.stroke(); c.set_line_width(5); c.move_to(d - 1, -2); c.line_to(d + 6, -1.5); c.stroke()
    w = 13 if hat else 10.5                                                     # coat
    c.move_to(-w, -80); c.curve_to(-w - 3, -60, -w - 4, -42, -w - 2, -30 if hat else -46); c.line_to(w + 2, -30 if hat else -46); c.curve_to(w + 3, -46, w + 3, -62, w, -80); c.curve_to(w - 5, -86, -w + 5, -86, -w, -80); c.fill()
    c.set_line_width(6.5); c.move_to(-w + 1, -77); c.curve_to(-w - 6, -64, -w - 4 - a * .3, -52, -w - 2 - a * .5, -44); c.stroke(); c.move_to(w - 1, -77); c.curve_to(w + 7, -66, w + 8, -58, w + 3 + a * .4, -48); c.stroke()
    c.set_line_width(7); c.move_to(0, -80); c.line_to(1, -88); c.stroke(); c.save(); c.translate(1 + turn, -93); c.scale(5.6, 7); c.arc(0, 0, 1, 0, 7); c.restore(); c.fill()
    if hat:
        c.save(); c.translate(1 + turn, -98); c.rotate(-.04 + turn * .02); c.move_to(-11.5, 1); c.curve_to(-6, -1.6, 6, -1.6, 12.5, 1.4); c.curve_to(6, 3, -6, 3, -11.5, 1); c.fill()
        c.move_to(-6.6, 0); c.curve_to(-7, -8, -4, -10, 0, -8.6); c.curve_to(4, -10, 7, -8, 6.6, 0); c.close_path(); c.fill(); c.restore()
    else:                                                                     # long hair, head down
        c.move_to(-5, -97); c.curve_to(-9, -90, -8, -80, -6, -74); c.line_to(3, -76); c.curve_to(1, -84, 4, -92, 4, -97); c.close_path(); c.fill()
    c.restore()
def mask(f):
    s = C.ImageSurface(C.FORMAT_A8, W, H); c = C.Context(s)
    if 5 <= f <= 20:
        t = (f - 5) / 15; x = 40 + t * 408; y = 214 + 16 * math.sin(t * 3.1); k = 104 + 14 * math.sin(t * 3.1); still = f in (12, 13)
        body(c, x + 47, y - 1, k * .88, f * 1.5 + 1, -.17, 0, -2); body(c, x, y, k, 1.2 if still else f * 1.5, .03, 1, 5 if still else 0)
        c.set_source_rgba(1, 1, 1, 1); c.set_line_width(7 * k / 100); c.move_to(x + 8, y - k * .74); c.curve_to(x + 20, y - k * .66, x + 30, y - k * .64, x + 37, y - k * .66); c.stroke()
    st = s.get_stride(); return np.frombuffer(bytes(s.get_data()), np.uint8).reshape(H, st)[:, :W].astype(np.float32) / 255
sheet = np.zeros((H * 4, W * 6), np.uint8)
for f in range(N):
    m = mask(f); good = f in (12, 13); sh = cv2.warpAffine(m, np.float32([[1, -.5, 118], [0, .22, 176]]), (W, H)); blur = .8 if good else 2.2
    if not good:
        k = np.zeros((1, 15 if f % 3 else 21), np.float32); k[:] = 1 / k.shape[1]; m = cv2.filter2D(m, -1, k)
    m = cv2.GaussianBlur(m, (0, 0), blur); sh = cv2.GaussianBlur(sh, (0, 0), 5)
    im = day * (.2 + .8 * lamp + .03 * math.sin(f * 2.1)) * vig * (1 - .55 * sh); im = im * (1 - m) + m * .018
    if f in (3, 4, 5): im += .22 * np.exp(-((xx - 8) / 46) ** 2) * (yy > 40) * (yy < 225)                    # a door opens on the left
    if f in (19, 20, 21): im += .26 * np.exp(-((xx - W) / 52) ** 2) * (yy > 30) * (yy < 235)
    im = im * 255 + rng.normal(0, 5.5, (H, W)) + cv2.resize(rng.normal(0, 7, (H // 2, W // 2)).astype(np.float32), (W, H)); im = cv2.GaussianBlur(im.astype(np.float32), (0, 0), .7)
    if not good:                                                               # the tape drops out
        for _ in range(1 + f % 3): y0 = int(rng.integers(0, H - 26)); n = int(rng.integers(5, 22)); im[y0:y0 + n] = np.roll(im[y0:y0 + n], int(rng.integers(-34, 34)), 1) + rng.normal(0, 20, (n, W)) + 12
        if f in (8, 9, 10, 15, 16): y0 = 82 + (f % 3) * 9; im[y0:y0 + 40] = im[y0:y0 + 40] * .45 + rng.normal(66, 30, (40, W))
    im[::3] *= .93; im = cv2.resize(cv2.resize(im.clip(0, 255).astype(np.uint8), (360, 203), interpolation=cv2.INTER_AREA), (W, H), interpolation=cv2.INTER_LINEAR)
    cv2.putText(im, "CAM 3  SCENE SHOP", (12, 21), 0, .44, 225, 1, cv2.LINE_AA); cv2.putText(im, "11-08-2026  22:12:%02d" % (f + 4), (W - 188, H - 12), 0, .44, 225, 1, cv2.LINE_AA)
    r, q = divmod(f, 6); sheet[r * H:r * H + H, q * W:q * W + W] = im
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../img/photos/"); cv2.imwrite(out + "cctv.webp", sheet, [cv2.IMWRITE_WEBP_QUALITY, 56])
