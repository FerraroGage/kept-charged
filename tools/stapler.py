"""The good stapler, built in three.js. WORK=<folder with this repo, npm/ and src/> python3 tools/stapler.py"""
import http.server, threading, base64, os, sys, cv2, numpy as np
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); WORK = os.environ.get('WORK', os.path.abspath(HERE + '/../..')); ROOT = os.path.dirname(HERE)
S = http.server.ThreadingHTTPServer(('127.0.0.1', 8124), type('Q', (http.server.SimpleHTTPRequestHandler,), {'__init__': lambda s, *a: http.server.SimpleHTTPRequestHandler.__init__(s, *a, directory=WORK), 'log_message': lambda *a: None})); threading.Thread(target=S.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); g = b.new_page(); g.on('console', lambda m: print(m.text) if m.type == 'error' else 0); g.on('pageerror', lambda e: print(e)); g.goto('http://127.0.0.1:8124/kept-charged/tools/stapler.html'); g.wait_for_function("document.title=='ready'", timeout=60000)
    im = {n: cv2.imdecode(np.frombuffer(base64.b64decode(g.evaluate(f'{n}()').split(',')[1]), np.uint8), cv2.IMREAD_UNCHANGED) for n in ('top1', 'shelf')}
a = im['top1']; ys, xs = np.where(a[..., 3] > 8); a = a[ys.min() - 4:ys.max() + 5, xs.min() - 4:xs.max() + 5]; a = cv2.resize(a, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); cv2.imwrite(ROOT + '/img/bodies/stapler.webp', a, [64, 86]); print('stapler', a.shape)
from camera import camera
f = camera(im['shelf'][..., :3], (1200, 900), big=False, noise=7, chroma=5, vign=.42, smooth=14, sharpen=.3); cv2.imwrite(ROOT + '/cases/seat/shelf_c.webp', f, [64, 78]); cv2.imwrite(ROOT + '/cases/seat/s/shelf_c.webp', cv2.resize(f, None, fx=.38, fy=.38, interpolation=cv2.INTER_AREA), [64, 74])
