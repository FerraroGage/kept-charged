"""Blank paper tags with an eyelet, one hanging and one lying with its hole to the right. The strings are drawn by the game, so they always reach what they are tied to."""
import cairocffi as C, numpy as np
from PIL import Image, ImageFilter
R = np.random.default_rng(4)
def tag(w, h, hole, name):
    k = 3; s = C.ImageSurface(C.FORMAT_ARGB32, w * k, h * k); g = C.Context(s); g.scale(k, k); up = hole == 'top'; m = 3
    def body():
        c = 21
        pts = [(m + c, m), (w - m - c, m), (w - m, m + c), (w - m, h - m), (m, h - m), (m, m + c)] if up else [(m, m), (w - m - c, m), (w - m, m + c), (w - m, h - m - c), (w - m - c, h - m), (m, h - m)]
        g.move_to(*pts[0]); [g.line_to(*p) for p in pts[1:]]; g.close_path()
    body(); g.set_source_rgb(.866, .795, .632); g.fill_preserve(); g.set_source_rgba(.42, .33, .19, .75); g.set_line_width(.7); g.stroke()
    x, y = (w / 2, m + 14) if up else (w - m - 14, h / 2)
    g.arc(x, y, 9, 0, 7); g.set_source_rgb(.64, .33, .2); g.fill(); g.arc(x, y, 9, 0, 7); g.set_source_rgba(.25, .1, .05, .7); g.set_line_width(.6); g.stroke()
    g.set_operator(C.OPERATOR_CLEAR); g.arc(x, y, 3.6, 0, 7); g.fill()
    a = np.frombuffer(s.get_data(), 'u1').reshape(h * k, w * k, 4)[..., [2, 1, 0, 3]].astype('f4'); al = a[..., 3:]
    n = lambda q, v: np.asarray(Image.fromarray((R.random((h * k // q + 2, w * k // q + 2)) * 255).astype('u1')).resize((w * k, h * k), 3), 'f4')[..., None] / 255 * v - v / 2
    fib = np.asarray(Image.fromarray((R.random((h * k, w * k)) * 255).astype('u1')).filter(ImageFilter.BoxBlur(2)), 'f4')[..., None]; a[..., :3] += (n(60, 20) + n(18, 9) + (fib - 127) * .32) * (al > 0)
    a[..., :3] *= al / 255; Image.fromarray(np.dstack([np.clip(a[..., :3], 0, 255), a[..., 3]]).astype('u1')).save(f'img/bodies/{name}.webp', quality=88)
tag(84, 96, 'top', 'tag_v'); tag(150, 64, 'right', 'tag_h')
