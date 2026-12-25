"""Open drawers the way a new player and a returning one would, and check that the drawer slides and the folder comes out.
The saved options matter: a drawer once broke only for people who had swiped the cabinet before.
python3 tools/cabinet.py"""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
WATCH = """()=>{const L=[];const f=()=>{const m=document.querySelector('.drawer.mid'),b=document.querySelector('#boot');const s=b?(b.className==='cvr'?'cover':'charger'):document.querySelector('.cov1')?'folder':m?(+m.style.getPropertyValue('--p')>.9?'open':+m.style.getPropertyValue('--p')>.2?'sliding':'shut'):'desk';if(L.at(-1)!==s){L.push(s);sessionStorage.setItem('seen',L.join(' '))}requestAnimationFrame(f)};f()}"""
WHO = {'new': '{}', 'returning': '{"looked":1,"sound":0.8}', 'muted': '{"looked":1,"sound":0,"music":0,"vol2":1}', 'calm': '{"looked":1,"calm":1}'}
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch()
    for who, opt in WHO.items():
        for k in (0, 1, 3, 6):  # 0 is the locked one at the top
            c = b.new_context(viewport=dict(width=412, height=780), has_touch=True, is_mobile=True); g = c.new_page(); err = []
            g.on('pageerror', lambda e: err.append(str(e))); g.on('console', lambda m: err.append(m.text) if m.type in ('warning', 'error') else None)
            g.add_init_script(f"try{{sessionStorage.setItem('kc-nofull','1');if(!localStorage.getItem('kept-charged-opt'))localStorage.setItem('kept-charged-opt','{opt}')}}catch{{}}")
            g.goto(f'http://127.0.0.1:{srv.server_port}/'); g.wait_for_selector('.cabinet.lit'); g.wait_for_timeout(1000)
            g.evaluate("k=>document.querySelectorAll('.cidx .cn')[k].click()", k); g.wait_for_timeout(800); g.evaluate(WATCH)
            g.touchscreen.tap(*g.evaluate("()=>{const b=document.querySelector('KNOB').getBoundingClientRect();return [b.x+b.width/2,WHERE]}".replace('KNOB', '.mid .card' if k else '.dtop').replace('WHERE', 'b.y+b.height/2' if k else 'b.bottom-30'))); g.wait_for_timeout(3800)
            if not k: ok = not err and g.evaluate("document.querySelector('.cwhich').textContent.startsWith('1')") and g.query_selector('.alb.in') is not None and g.query_selector('.cabinet') is not None; bad += not ok; print('ok ' if ok else 'BAD', who, 'locked drawer', err); c.close(); continue
            seen = g.evaluate("sessionStorage.getItem('seen')"); ok = seen.startswith('shut sliding open folder') and 'charger' not in seen and not err and not g.query_selector('.cabinet'); bad += not ok
            print('ok ' if ok else 'BAD', who, 'case', k, seen, err); c.close()
    b.close()
sys.exit(1 if bad else 0)
