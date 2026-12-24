"""The numbers on the evidence markers, and a wider key card for the clip to hold. Run before props.py."""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.environ.get("PROPS", "/tmp/props") + "/"; CARDS = os.environ.get("CARDS", "/tmp") + "/"; os.makedirs(OUT, exist_ok=True); g = np.random.default_rng(2)
font = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf", s)
for n in (5, 6, 7, 8):
    W, H = 552, 708; im = Image.new("RGB", (W, H), (236, 176, 18)); d = ImageDraw.Draw(im); d.text((W / 2, 330), str(n), font=font(430), fill=(20, 18, 16), anchor="mm")
    for i in range(9): d.rectangle([24 + i * 56, H - 58, 24 + i * 56 + 55, H - 34], fill=(20, 18, 16) if i % 2 == 0 else (238, 236, 226))
    a = np.asarray(im).astype(np.float32)
    for _ in range(26):  # scuffs from the kit box
        x, y, l, t = g.uniform(0, W), g.uniform(0, H), g.uniform(12, 120), g.uniform(0, 6.3); s = Image.new("L", (W, H), 0); ImageDraw.Draw(s).line([x, y, x + l * np.cos(t), y + l * np.sin(t)], fill=int(g.uniform(20, 70)), width=int(g.uniform(1, 4))); m = np.asarray(s)[..., None] / 255; a = a * (1 - m) + np.array([200, 170, 110]) * m
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(OUT + f"n{n}.png")
k = Image.open(CARDS + "keys.png").convert("RGB"); x = Image.new("RGB", (900, 711), k.getpixel((450, 6))); x.paste(k, (0, 71)); x.save(OUT + "keys_x.png")
