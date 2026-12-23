"""Bent paper, rendered: img/bodies/note, sheet, card, receipt and tag. python3 tools/sheets.py [name ...]"""
import http.server, threading, base64, os, sys
from playwright.sync_api import sync_playwright
W = os.environ.get('WORK', os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')))
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a): super().__init__(*a, directory=W)
    def log_message(*a): pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=S.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); g = b.new_page(); g.on('console', lambda m: print(m.text) if m.type == 'error' else 0); g.on('pageerror', lambda e: print(e)); g.goto(f'http://127.0.0.1:{S.server_port}/kept-charged/tools/sheets.html'); g.wait_for_function("document.title=='ready'", timeout=60000)
    for n in sys.argv[1:] or ['note', 'sheet', 'card', 'receipt', 'tag']: open(f'/tmp/{n}.png', 'wb').write(base64.b64decode(g.evaluate(f'{n}()').split(',')[1])); os.system(f'convert /tmp/{n}.png -quality 88 -define webp:alpha-quality=92 {W}/kept-charged/img/bodies/{n}.webp')
