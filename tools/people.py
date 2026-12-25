"""Photos of the people in the case. Nobody here is real.
The three pairs of friends and the desk were made with Google Gemini (src/gem). The four people from the hall come from faces.py."""
import os, sys, cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import camera
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "../img/photos/"); BOD = os.path.join(HERE, "../img/bodies/"); G = os.path.join(os.environ.get("PANO_DIR", "../src/"), "gem/")
save = lambda n, im, q=82, d=OUT: cv2.imwrite(d + n + ".webp", im, [cv2.IMWRITE_WEBP_QUALITY, q])
fit = lambda im, W, H: cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA if im.shape[1] > W else cv2.INTER_CUBIC)
def tone(im, sat=.86, ev=1., warm=0, lift=0):
    f = im.astype(np.float32); g = f.mean(2, keepdims=True); f = (g + (f - g) * sat) * ev + lift; f[..., 0] -= warm; f[..., 2] += warm; return f.clip(0, 255).astype(np.uint8)
claire, curtis, jo = (cv2.imread(G + n + ".png") for n in ("claire", "curtis", "jo"))
save("us_claire", claire, 80); save("us_curtis", tone(curtis, .84, .98, 4, 6), 76)
save("us_jo", camera.camera(jo, (320, 240), noise=4, chroma=4, q=66, big=False), 88)
# the police copy is the same picture, cut down to the one they are looking for and printed
def print_of(im, x, y, w, **k): h = int(w * 1.16); return camera.camera(tone(fit(im[y:y + h, x:x + w], 400, 464), **k), (400, 464), big=False, noise=4, chroma=2, vign=.1)
save("id_claire", print_of(claire, 352, 428, 392, sat=.8), 80); save("id_curtis", print_of(curtis, 48, 478, 420, sat=.72, lift=6), 80); save("id_jo", print_of(jo, 512, 96, 330, sat=.7, lift=8, warm=4), 80)
save("bench", cv2.imread(G + "desk.png"), 80, BOD)
if "hall" in sys.argv[1:]:
    from faces import aged, img
    for n, z, s in (("pryce", aged(293, .78, 1.2), 4), ("ruth", aged(207, .78, 2.7), 5), ("frank", aged(299, .78, 1.8), 6), ("martin", aged(215, .78, 2.0), 7)): im = fit(img(z, s), 464, 464)[:, 32:432]; save("id_" + n, camera.camera(tone(im, .7), (400, 464), big=False, noise=4, chroma=2, vign=.12), 80)
