"""Takes ordinary "phone photos" inside CC0 360-degree HDR photographs.

A shot picks a direction, a lens and an exposure, then runs the result through
a model of the phone's camera: small sensor noise, noise reduction, JPEG.
"""
import os
os.environ["OPENCV_IO_ENABLE_OPENEXR"] = "1"
import cv2, numpy as np, torch, torch.nn as nn

SRC = os.environ.get("PANO_DIR", "./sources/")
PANO = {
    "hall": "mv/packages/shared-assets/environments/music_hall_01_1k.hdr",
    "shop": "mv/packages/shared-assets/environments/aircraft_workshop_01_1k.hdr",
    "house": "mv/packages/shared-assets/environments/lebombo_1k.hdr",
    "trail": "mv/packages/shared-assets/environments/whipple_creek_regional_park_04_1k.hdr",
    "garage": "filament/third_party/environments/parking_garage_2k.hdr",
    "shelter": "filament/third_party/environments/graffiti_shelter_2k.hdr",
    "pillars": "filament/third_party/environments/pillars_2k.hdr",
    "sea": "filament/third_party/environments/the_sky_is_on_fire_2k.hdr",
    "road": "filament/third_party/environments/flower_road_no_sun_2k.hdr",
    "night": "threejs/examples/textures/equirectangular/moonless_golf_1k.hdr",
    "overpass": "threejs/examples/textures/equirectangular/pedestrian_overpass_1k.hdr",
    "quarry": "threejs/examples/textures/equirectangular/quarry_01_1k.hdr",
    "canal": "threejs/examples/textures/equirectangular/san_giuseppe_bridge_2k.hdr",
    "lagoon": "threejs/examples/textures/equirectangular/venice_sunset_1k.hdr",
    "alley": "filament/third_party/environments/venetian_crossroads_2k.hdr",
    "beach": "threejs/examples/textures/equirectangular/blouberg_sunrise_2_1k.hdr",
    "field": "threejs/examples/textures/equirectangular/spruit_sunrise_1k.hdr",
    "scrub": "filament/third_party/environments/syferfontein_18d_clear_2k.hdr",
    "meadow": "filament/third_party/environments/noon_grass_2k.hdr",
}
_cache = {}

class SR(nn.Module):
    def __init__(s):
        super().__init__()
        b = [nn.Conv2d(3, 64, 3, 1, 1), nn.PReLU(64)]
        for _ in range(32): b += [nn.Conv2d(64, 64, 3, 1, 1), nn.PReLU(64)]
        b += [nn.Conv2d(64, 48, 3, 1, 1)]
        s.body = nn.ModuleList(b); s.up = nn.PixelShuffle(4)
    def forward(s, x):
        o = x
        for m in s.body: o = m(o)
        return s.up(o) + nn.functional.interpolate(x, scale_factor=4, mode="nearest")
_net = None
def enlarge(bgr):
    global _net
    if _net is None:
        _net = SR(); _net.load_state_dict(torch.load(SRC + "esr.pth", map_location="cpu", weights_only=True)["params"]); _net.eval()
    x = torch.from_numpy(bgr[:, :, ::-1].copy()).permute(2, 0, 1)[None].float() / 255
    with torch.no_grad(): y = _net(x)[0].clamp(0, 1)
    return (y.permute(1, 2, 0).numpy()[:, :, ::-1] * 255).round().astype(np.uint8)

def pano(name):
    if name not in _cache: _cache[name] = cv2.imread(SRC + PANO[name], -1)[:, :, :3].astype(np.float32)
    return _cache[name]

def view(name, yaw, pitch=0, roll=0, fov=70, aspect=4/3, ev=0, key=None, wb=(1, 1, 1), native=None, shoulder=.7):
    P = pano(name); H, W = P.shape[:2]
    w = native or int(fov / 360 * W * 1.25); h = int(round(w / aspect))
    f = w / 2 / np.tan(np.radians(fov) / 2)
    x, y = np.meshgrid(np.arange(w) - w / 2 + .5, np.arange(h) - h / 2 + .5)
    r = np.radians(roll); x, y = x * np.cos(r) - y * np.sin(r), x * np.sin(r) + y * np.cos(r)
    d = np.stack([x, y, np.full_like(x, f)], -1); d /= np.linalg.norm(d, axis=-1, keepdims=True)
    p = np.radians(pitch); Y = d[..., 1] * np.cos(p) - d[..., 2] * np.sin(p); Z = d[..., 1] * np.sin(p) + d[..., 2] * np.cos(p)
    lon = np.arctan2(d[..., 0], Z) + np.radians(yaw); lat = np.arcsin(np.clip(Y, -1, 1))
    mx = ((lon / (2 * np.pi) + .5) % 1) * W - .5; my = (lat / np.pi + .5) * H - .5
    im = cv2.remap(np.log1p(P), mx.astype(np.float32), my.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_WRAP)
    im = np.expm1(im.clip(0))
    k = key if key else .32 / np.exp(np.log(im.mean(2) + 1e-4).mean())
    im = im * k * 2 ** ev * np.array(wb, np.float32)[::-1]
    im = im / (1 + im * shoulder) * (1 + shoulder * .35)
    return (im.clip(0, 1) ** (1 / 2.2) * 255).astype(np.uint8)

def camera(im, size, noise=4, chroma=3, smooth=0, contrast=1.0, sat=1.0, lift=0, vign=.18, motion=None, q=80, seed=1, sharpen=0, big=True):
    if big: im = enlarge(im)
    im = cv2.resize(im, size, interpolation=cv2.INTER_AREA if im.shape[1] > size[0] else cv2.INTER_CUBIC)
    if motion:
        n, a = motion; k = np.zeros((n, n), np.float32); c = n // 2; t = np.radians(a)
        for i in np.linspace(-c, c, n * 3): k[int(round(c + i * np.sin(t))), int(round(c + i * np.cos(t)))] = 1
        im = cv2.filter2D(im, -1, k / k.sum())
    f = im.astype(np.float32); rng = np.random.default_rng(seed); h, w = f.shape[:2]
    g = f.mean(2, keepdims=True); f = g + (f - g) * sat; f = (f - 128) * contrast + 128 + lift
    yy, xx = np.mgrid[0:h, 0:w]; r2 = ((xx / w - .5) ** 2 + (yy / h - .5) ** 2) * 2
    f *= (1 - vign * r2)[..., None]
    f += rng.normal(0, noise, (h, w, 1))
    c = cv2.resize(rng.normal(0, chroma, (h // 3 + 1, w // 3 + 1, 3)).astype(np.float32), (w, h)); f += c * 1.6
    u = f.clip(0, 255).astype(np.uint8)
    if smooth: u = cv2.bilateralFilter(u, 5, smooth, 3)
    if sharpen: b = cv2.GaussianBlur(u, (0, 0), 1.2); u = cv2.addWeighted(u, 1 + sharpen, b, -sharpen, 0)
    return cv2.imdecode(cv2.imencode(".jpg", u, [1, q])[1], 1)


PROPS = os.environ.get("PROPS", "/tmp/props") + "/"
def stand(im, name, soft=.7, noise=2.5, floor=.4, dark=1., reach=70):
    """put what props.py built for this photo into it, as bright as the ground around it says it should be"""
    p = cv2.imread(PROPS + name + ".png", -1).astype(np.float32) / 65535; g = cv2.imread(PROPS + name + "_ground.png").astype(np.float32) / 255; h, w = im.shape[:2]; p = cv2.resize(p, (w, h), interpolation=cv2.INTER_AREA); sh = p[..., :3].max(2) < .02; p[..., 3] = np.where(sh, np.clip(p[..., 3] * dark, 0, .92), p[..., 3]); g = cv2.resize(g, (w, h)); a = p[..., 3:]; B = (im.astype(np.float32) / 255) ** 2.2
    solid = (a[..., 0] > .9) & (p[..., :3].max(2) > .02); far = cv2.distanceTransform((~solid).astype(np.uint8), cv2.DIST_L2, 5); fade = np.where(solid, 1, np.exp(-(far / reach) ** 1.3)); a = a * fade[..., None]; p[..., 3] *= fade; soft_sh = cv2.GaussianBlur(p[..., 3], (0, 0), 3.); p[..., 3] = np.where(solid | (p[..., :3].max(2) > .02), p[..., 3], soft_sh); a = p[..., 3:]; k = np.ones_like(B); n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(solid.astype(np.uint8), np.ones((9, 9))))
    for i in range(1, n):
        x, y, ww, hh, area = st[i]
        if area < 200: continue
        s = np.s_[y + hh // 2:min(h, y + hh + hh // 2), max(0, x - ww):x + 2 * ww]; m = ~solid[s] & (a[s][..., 0] < .15); q = np.median(B[s][m], 0) / np.maximum(np.median((g[s] ** 2.2)[m], 0), 1e-3); q = q * .85 + q.mean() * .15; k[max(0, y - 6):y + hh + 6, max(0, x - 6):x + ww + 6] = q * (.4 / floor)
    c = cv2.GaussianBlur(p[..., :3] ** 2.2 * a, (0, 0), soft); a = cv2.GaussianBlur(a, (0, 0), soft)[..., None]; o = ((B * (1 - a) + c * k).clip(0, 1) ** (1 / 2.2)) * 255; r = np.random.default_rng(3).normal(0, noise, (h, w, 1)); return (o + r * a).clip(0, 255).astype(np.uint8)
