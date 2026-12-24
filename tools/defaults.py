"""The wallpapers phones come with. Plenty of people never change them. Drawn as SVG, needs rsvg-convert.   python3 tools/defaults.py"""
import subprocess, io, os, math, random
from PIL import Image, ImageFilter
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'img/photos/')
def save(n, svg, w, h, blur=0, grain=2):
    im = Image.open(io.BytesIO(subprocess.run(['rsvg-convert', '-w', str(w), '-h', str(h)], input=svg.encode(), capture_output=True, check=True).stdout)).convert('RGB')
    if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
    if grain: r = random.Random(4); no = Image.effect_noise((w, h), grain * 6).convert('L'); im = Image.blend(im, Image.merge('RGB', (no,) * 3), .012 * grain)
    im.save(OUT + n + '.webp', quality=84); im.resize((240, round(240 * h / w))).save(OUT + 's/' + n + '.webp', quality=76)
S = lambda w, h, b: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{b}</svg>'
# the county puts the same thing on every phone it owns
seal = '<g transform="translate(66 372) scale(.83)" fill="none" stroke="#8fc0b4" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><circle cx="390" cy="800" r="190"/><circle cx="390" cy="800" r="172" stroke-width="2"/><path d="M232 838L318 706L360 764L418 668L548 838"/><path d="M386 722L418 668L452 713L432 730L414 716L400 736z" stroke-width="3"/><path d="M226 860C290 836 330 886 390 860S500 836 554 860M246 894C300 872 340 916 390 894S490 872 534 894M288 928C330 912 350 942 390 928S460 912 492 928"/></g>'
save('w_county', S(780, 1688, f'<rect width="780" height="1688" fill="#17403a"/><path d="M0 1330L780 1090V1688H0z" fill="#13352f"/>{seal}<g fill="#b9d9d1" text-anchor="middle" font-family="Barlow Condensed" font-weight="600"><text x="390" y="1296" font-size="50" letter-spacing="7">HARROW COUNTY</text><text x="390" y="1339" font-size="27" letter-spacing="3" fill="#7fae a3">SHERIFF, EVIDENCE LAB</text></g>'.replace('#7fae a3', '#7faea3')), 780, 1688, grain=0)
# 2014: folded paper hills
r = random.Random(11); b = '<rect width="750" height="1334" fill="#e9b872"/><circle cx="520" cy="430" r="120" fill="#f6dfae"/>'
for k, (base, amp, col) in enumerate((((560, 110, (201, 119, 84))), (700, 130, (150, 78, 82)), (860, 120, (86, 62, 88)), (1040, 100, (38, 48, 72)))):
    xs = [i * 750 / 7 for i in range(8)]; ys = [base + (r.random() - .5) * 2 * amp for _ in xs]
    for i in range(7):
        m = (xs[i] + xs[i + 1]) / 2, max(ys[i], ys[i + 1]) + 120 + r.random() * 90; bot = 1334
        for pts, q in (((xs[i], ys[i], xs[i + 1], ys[i + 1], *m), 1.1 + r.random() * .1), ((xs[i], ys[i], *m, xs[i], bot), .96), ((xs[i + 1], ys[i + 1], *m, xs[i + 1], bot), .86 + r.random() * .08), ((*m, xs[i], bot, xs[i + 1], bot), .8)):
            c = '#%02x%02x%02x' % tuple(min(255, int(v * q)) for v in col); p = ' '.join(f'{pts[j]:.1f},{pts[j + 1]:.1f}' for j in range(0, len(pts), 2)); b += f'<polygon points="{p}" fill="{c}" stroke="{c}" stroke-width="1"/>'
save('w_orrin', S(750, 1334, b), 750, 1334)
# 2023: dunes, one light side and one dark side each
b = '<rect width="780" height="1688" fill="#a65f3f"/><circle cx="560" cy="560" r="96" fill="#efb878"/>'
for y, a, ph, li, dk in ((800, 60, .4, '#c98352', '#ad6b41'), (930, 90, 2.1, '#ac653d', '#8f5031'), (1110, 100, 3.7, '#8a4b2f', '#6d3823'), (1330, 110, 5.2, '#5f3222', '#45241a')):
    top = [(x, y + a * math.sin(x / 780 * 3.6 + ph) + a * .35 * math.sin(x / 780 * 8 + ph * 2)) for x in range(-20, 801, 10)]; line = ' '.join(f'{x},{v:.1f}' for x, v in top); b += f'<polygon points="{line} 800,1700 -20,1700" fill="{li}"/>'
    pk = min(range(8, len(top) - 8), key=lambda i: top[i][1]); x0, y0 = top[pk]; ridge = [(x0 + 60 * math.sin(t * 2.2) + t * 150 * (1 if ph % 2 < 1 else -1), y0 + t * 520) for t in [i / 24 for i in range(25)]]; side = top[pk:] if ph % 2 < 1 else top[:pk + 1][::-1]
    b += '<polygon points="' + ' '.join(f'{x:.1f},{v:.1f}' for x, v in side + [((800 if ph % 2 < 1 else -20), 1700)] + ridge[::-1]) + f'" fill="{dk}"/>'
save('w_dune', S(780, 1688, b), 780, 1688)
# a phone that has flowers on it in the shop
b = '<rect width="780" height="1688" fill="#5f4b8b"/>' + ''.join(f'<g transform="translate({x} {y}) rotate({q}) scale({s})">' + ''.join(f'<ellipse cx="0" cy="-150" rx="92" ry="170" fill="{c}" fill-opacity=".9" transform="rotate({a})"/>' for a, c in zip(range(0, 360, 60), ('#cdb5ec', '#b79be0', '#cdb5ec', '#a98ad6', '#c3a9f2', '#b79be0'))) + '<circle r="50" fill="#f3d27a"/></g>' for x, y, q, s in ((610, 1240, 12, 1.25), (110, 820, 40, .7), (330, 1610, 0, .8)))
save('w_tern', S(780, 1688, b), 780, 1688, grain=1)
b = '<rect width="780" height="1688" fill="#161418"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="{q}" fill="{c}"/>' for x, y, q, c in ((700, 1500, 860, '#3a2430'), (740, 1540, 660, '#7c3336'), (770, 1580, 470, '#d9532f'), (800, 1610, 285, '#ffb27a')))
save('w_vela', S(780, 1688, b), 780, 1688, grain=1)
# 2008: glossy, blue, and a bird
b = '<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b2a55"/><stop offset=".55" stop-color="#2f7fc4"/><stop offset="1" stop-color="#c9ecff"/></linearGradient></defs><rect width="320" height="240" fill="url(#a)"/><path d="M-10 190C70 90 190 220 330 90V250H-10z" fill="#fff" fill-opacity=".2"/><path d="M-10 214C90 120 200 236 330 132V250H-10z" fill="#fff" fill-opacity=".26"/><path d="M96 112C126 84 150 92 164 108C182 82 214 70 240 78C216 84 200 100 190 120C182 136 168 140 158 138L146 150L148 132C134 122 116 112 96 112z" fill="#fff" fill-opacity=".92"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="{q}" fill="#fff" fill-opacity=".35"/>' for x, y, q in ((52, 60, 5), (70, 40, 3), (270, 40, 6), (288, 58, 3), (240, 30, 2)))
save('w_kestrel', S(320, 240, b), 320, 240, grain=0)
