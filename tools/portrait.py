"""A school photo: a face from faces.py, cut out and put in front of a studio backdrop, with the hair made lighter.
Needs seg.onnx (U2-Net portrait segmentation, Apache 2.0) in src/face. Used by cases.py for people whose own background came out wrong."""
import os, numpy as np, cv2, onnxruntime as ort
D = os.path.join(os.environ.get('PANO_DIR', '../src/'), 'face/')
def matte(im):
    x = cv2.cvtColor(cv2.resize(im, (320, 320), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB).astype(np.float32); x = (x / x.max() - [.485, .456, .406]) / [.229, .224, .225]
    m = ort.InferenceSession(D + 'seg.onnx').run(None, {'input.1': x.transpose(2, 0, 1)[None].astype(np.float32)})[0][0, 0]; m = cv2.resize(((m - m.min()) / (m.max() - m.min())).astype(np.float32), im.shape[1::-1], interpolation=cv2.INTER_CUBIC)
    # follow the hair in the picture itself (guided filter)
    g = im.astype(np.float32).mean(2) / 255; B = lambda a: cv2.blur(a, (19, 19)); c = B(g * m) - B(g) * B(m); v = B(g * g) - B(g) ** 2; a = c / (v + 1e-4); return np.clip(B(a) * g + B(B(m) - B(a * 1) * B(g)), 0, 1)
def studio(im, col=(112, 104, 96), hair=1.0, seed=3):
    h, w = im.shape[:2]; f = im.astype(np.float32); a = np.clip((matte(im) - .42) / .5, 0, 1)[..., None]; r = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); d = np.hypot((xx - w * .42) / w, (yy - h * .45) / h); low = cv2.resize(r.normal(0, 1, (6, 6)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
    bg = np.float32(col) * (1.12 - .42 * d + .035 * low)[..., None]
    if hair != 1:   # hair: on the person, not skin. Skin is pinker and lighter
        lab = cv2.cvtColor((f / 255).astype(np.float32), cv2.COLOR_BGR2LAB); L, A, Bb = cv2.split(lab); el = np.hypot((xx - w * .5) / (w * .245), (yy - h * .55) / (h * .40)); k = np.clip((el - .93) * 7, 0, 1) * np.clip((72 - L) / 14, 0, 1) * (yy < h * .995); k = cv2.GaussianBlur(k, (0, 0), 4)
        L2 = np.clip(L * hair, 0, 96); lab = cv2.merge([L + (L2 - L) * k, A * (1 - .18 * k), Bb * (1 + .10 * k)]); f = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR) * 255
    return (f * a + bg * (1 - a)).clip(0, 255).astype(np.uint8)
