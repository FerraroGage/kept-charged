"""The printing on the bodies from slabs.py: letters on the Blackbird's keys, the marks on the Warbler's wheel and the engraving on its back.
python3 slabs_ink.py     reads SLABS (default /tmp/slabs) and ICONS (an unpacked @phosphor-icons/core), writes phones/<name>/"""
import os, re, cv2, numpy as np, cairocffi as C, cairosvg
HERE = os.path.dirname(os.path.abspath(__file__)); S = os.environ.get("SLABS", "/tmp/slabs") + "/"; I = os.environ.get("ICONS", "/tmp/ph/package/assets") + "/"; P = os.path.join(HERE, "../phones/")
def layer(w, h): s = C.ImageSurface(C.FORMAT_ARGB32, w, h); return s, C.Context(s)
def arr(s): return np.frombuffer(bytes(s.get_data()), np.uint8).reshape(s.get_height(), s.get_width(), 4).astype(np.float32)
def text(c, t, x, y, size, col, font="Rubik", bold=False, italic=False, spread=0):
    c.select_font_face(font, C.FONT_SLANT_ITALIC if italic else C.FONT_SLANT_NORMAL, C.FONT_WEIGHT_BOLD if bold else C.FONT_WEIGHT_NORMAL); c.set_font_size(size); c.set_source_rgba(*col)
    if spread: w = sum(c.text_extents(q)[4] + spread for q in t) - spread; X = x - w / 2; [(c.move_to(X := X, y), c.show_text(q), X := X + c.text_extents(q)[4] + spread) for q in t]; return
    e = c.text_extents(t); c.move_to(x - e[0] - e[2] / 2, y); c.show_text(t)
def glyph(c, name, x, y, size, col):
    svg = open(I + name + ".svg").read().replace("currentColor", "#fff"); png = cairosvg.svg2png(svg.encode(), output_width=round(size * 2), output_height=round(size * 2)); im = cv2.imdecode(np.frombuffer(png, np.uint8), -1); a = im[..., 3]; st = C.ImageSurface.format_stride_for_width(C.FORMAT_A8, a.shape[1]); buf = np.zeros((a.shape[0], st), np.uint8); buf[:, :a.shape[1]] = a
    m = C.ImageSurface(C.FORMAT_A8, a.shape[1], a.shape[0], bytearray(buf.tobytes()), st); c.save(); c.translate(x - size / 2, y - size / 2); c.scale(.5, .5); c.set_source_rgba(*col); c.mask_surface(m, 0, 0); c.restore()
def over(im, s, soft=.4, light=.0):
    """print on it: follows the light a little, so it sits in the plastic"""
    l = arr(s); a = cv2.GaussianBlur(l[..., 3], (0, 0), soft)[..., None] / 255; col = cv2.GaussianBlur(l[..., :3], (0, 0), soft) / np.maximum(a, 1e-3); im = im.astype(np.float32); im[..., :3] = im[..., :3] * (1 - a) + col.clip(0, 255) * a * (1 - light + light * im[..., :3].mean(2, keepdims=True) / 128); return im.clip(0, 255).astype(np.uint8)
def load(n): m = cv2.imread(S + n + ".png", -1); m = (m / 257).astype(np.uint8) if m.dtype == np.uint16 else m; return m
def save(path, im, q=86): os.makedirs(os.path.dirname(P + path), exist_ok=True); cv2.imwrite(P + path, im, [cv2.IMWRITE_WEBP_QUALITY, q]); print(path, im.shape, os.path.getsize(P + path))
def keys(c, k, ox, oy):
    """k pixels to a millimetre, ox and oy where the left bottom corner of the deck is"""
    X, Y = lambda x: ox + x * k, lambda y: oy - y * k; cw = 6.84; w, r, g = (.93, .94, .95, .95), (.96, .42, .36, 1), (.62, .64, .67, .9)
    for y, row in ((28.2, "Q# W1 E2 R3 T( Y) U_ I- O+ P@"), (19.3, "A* S4 D5 F6 G/ H: J; K' L\" <"), (10.4, "alt Z7 X8 C9 V? B! N, M. $ >")):
        for i, t in enumerate(row.split(" ")):
            x = 1.8 + cw * (i + .5)
            if t == "<": glyph(c, "fill/backspace-fill", X(x), Y(y), 4.0 * k, w)
            elif t == ">": glyph(c, "bold/arrow-elbow-down-left-bold", X(x), Y(y), 3.8 * k, w)
            elif t == "alt": text(c, "alt", X(x), Y(y - .9), 2.9 * k, g)
            else:
                text(c, t[0], X(x) - (.7 * k if len(t) > 1 else 0), Y(y - 2.35), 4.7 * k, w)
                if len(t) > 1: text(c, t[1], X(x + 1.95), Y(y + .75), 3.0 * k if t[1].isdigit() else 2.5 * k, r if t[1].isdigit() else g, bold=t[1].isdigit())
    glyph(c, "fill/arrow-fat-up-fill", X(1.8 + cw * .8), Y(2.6), 3.5 * k, g); text(c, "0", X(1.8 + cw * 2.15), Y(1.15), 4.2 * k, r, bold=True); text(c, "sym", X(1.8 + cw * 7.55), Y(1.75), 2.6 * k, g); glyph(c, "fill/arrow-fat-up-fill", X(1.8 + cw * 9.1), Y(2.6), 3.5 * k, g)
    glyph(c, "fill/phone-fill", X(36 - 28.3), Y(39.8), 5.4 * k, (.30, .78, .42, 1)); glyph(c, "fill/dots-nine-fill", X(36 - 14.2), Y(39.8), 5.2 * k, w); glyph(c, "bold/arrow-u-up-left-bold", X(36 + 14.2), Y(39.8), 5.0 * k, w); glyph(c, "fill/phone-disconnect-fill", X(36 + 28.3), Y(39.8), 5.4 * k, (.93, .30, .26, 1))
if __name__ == "__main__":
    m = load("deck"); h, w = m.shape[:2]; s, c = layer(w, h); keys(c, w / 72, 0, h); save("blackbird/deck.webp", over(m, s)[..., :3], 82)
    m = load("blackbird"); h, w = m.shape[:2]; k = w / 80; big, c = layer(w, h); keys(c, k, 4 * k, h / 2 + (134 / 2 - 3.2) * k); text(c, "Blackbird", w / 2, h / 2 - (134 / 2 - 3.2 - 0) * k + 0 * k, 1, (1, 1, 1, 0)); save("blackbird/body.webp", over(m, big, .3))
    # the wheel
    m = load("warbler"); h, w = m.shape[:2]; k = w / (61.8 * 1.03); s, c = layer(w, h); cx, cy = w / 2, h / 2 + 23.6 * k; col = (.96, .96, .96, 1)
    text(c, "MENU", cx, cy - 13.4 * k, 3.5 * k, col, "Source Sans 3", True); glyph(c, "fill/fast-forward-fill", cx + 14.6 * k, cy, 4.6 * k, col); glyph(c, "fill/rewind-fill", cx - 14.6 * k, cy, 4.6 * k, col); glyph(c, "fill/play-pause-fill", cx, cy + 14.8 * k, 4.9 * k, col); f = over(m, s); save("warbler/front.webp", f, 84); save("warbler/body.webp", cv2.resize(f, None, fx=.45, fy=.45, interpolation=cv2.INTER_AREA), 84)
    # the engraving: the steel shows darker where the laser went
    m = load("warbler_back"); f = m[..., :3].astype(np.float32) / 255; f = (f ** 1.25) * .80; yy = np.linspace(0, 1, h)[:, None, None]
    f *= 1 - .10 * np.sin(yy * 9 + .6) * (1 - yy); f = f * np.float32([.90, .97, 1.03]) + np.float32([.012, .022, .036]) * yy; m[..., :3] = (f.clip(0, 1) * 255).astype(np.uint8)          # a warm room in the steel, not a white one
    s, c = layer(w, h); r = np.random.default_rng(8); c.set_line_cap(1)
    # twenty years of pockets and drawers: fine lines every which way, a few long ones, none of them quite straight
    def hair(x, y, a, l, lw, al, light):
        b = r.uniform(-.25, .25); n = 12; c.set_line_width(lw)
        for i in range(n): t = i / n; c.set_source_rgba(*((1, 1, 1) if light else (.12, .13, .15)), al * np.sin((t + .05) * 3)); c.move_to(x, y); x += np.cos(a + b * t) * l / n; y += np.sin(a + b * t) * l / n; c.line_to(x, y); c.stroke()
    for i in range(620): hair(r.uniform(.04, .96) * w, r.uniform(.03, .97) * h, r.uniform(0, np.pi), r.uniform(8, 90), r.uniform(.5, 1.1), r.uniform(.05, .30), i % 3)
    for i in range(26): hair(r.uniform(.1, .9) * w, r.uniform(.1, .9) * h, r.normal(1.2, .8), r.uniform(120, 420), r.uniform(.7, 1.5), r.uniform(.2, .45), i % 2)
    mk = np.zeros((h, w), np.uint8); mk[m[..., 3] > 250] = 255; mk = cv2.erode(mk, np.ones((25, 25), np.uint8)); u = over(m, s, .5); m[..., :3] = np.where(mk[..., None] > 0, u[..., :3], m[..., :3]); s, c = layer(w, h); d = (.16, .16, .17, .80)
    text(c, "June & Hal", w / 2, h / 2 - 20 * k, 6.2 * k, d, "Lora", italic=True); text(c, "June 14, every year", w / 2, h / 2 - 12.2 * k, 3.7 * k, d, "Lora", italic=True); glyph(c, "fill/bird-fill", w / 2, h / 2 + 14 * k, 9 * k, (.20, .20, .21, .7)) if os.path.exists(I + "fill/bird-fill.svg") else None; text(c, "WARBLER", w / 2, h / 2 + 24 * k, 3.4 * k, d, "Barlow", spread=.9 * k); text(c, "20 GB   2004   Do not open", w / 2, h / 2 + 28.6 * k, 1.9 * k, d, "Barlow"); save("warbler/back.webp", over(m, s, .5, .25), 84)
    m = load("wren"); save("wren/front.webp", m[round(m.shape[0] * .008):-round(m.shape[0] * .008), round(m.shape[1] * .036):-round(m.shape[1] * .036), :3], 84); save("wren/body.webp", cv2.resize(m, None, fx=.6, fy=.6, interpolation=cv2.INTER_AREA))
    m = load("wren_black"); save("wren-black/front.webp", m[round(m.shape[0] * .008):-round(m.shape[0] * .008), round(m.shape[1] * .036):-round(m.shape[1] * .036), :3], 84); save("wren-black/body.webp", cv2.resize(m, None, fx=.6, fy=.6, interpolation=cv2.INTER_AREA))
    m = load("magpie"); h, w = m.shape[:2]; k = w / 70.5; s, c = layer(w, h); y = h / 2 - (4 - 101 / 2 - 6.2) * k
    glyph(c, "bold/arrow-left-bold", w / 2 - 17 * k, y, 4 * k, (.8, .8, .8, .9)); glyph(c, "fill/circles-three-fill", w / 2, y, 4.4 * k, (.8, .8, .8, .9)); glyph(c, "bold/magnifying-glass-bold", w / 2 + 17 * k, y, 4 * k, (.8, .8, .8, .9)); save("magpie/body.webp", over(m, s, .3)); save("orrin-bare/body.webp", load("orrin"))
