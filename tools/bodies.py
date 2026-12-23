import http.server,threading,functools,base64,os,sys
import os
from playwright.sync_api import sync_playwright
# folder that holds this repo, npm/ (three) and src/ (Poly Haven HDRIs)
WORK = os.environ.get('WORK', os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')))
S=http.server.ThreadingHTTPServer(('127.0.0.1',8123),type('Q',(http.server.SimpleHTTPRequestHandler,),{'__init__':lambda s,*a:http.server.SimpleHTTPRequestHandler.__init__(s,*a,directory=WORK),'log_message':lambda *a:None})); threading.Thread(target=S.serve_forever,daemon=True).start()
WHERE = {'flip': 'phones/kestrel/open', 'shut': 'phones/kestrel/body', 'slab14': 'phones/orrin/body', 'mid': 'phones/pico/body', 'modern': 'phones/vela/body'}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page();g.on('console',lambda m:print(m.text) if m.type=='error' else 0);g.on('pageerror',lambda e:print(e))
    g.goto('http://127.0.0.1:8123/kept-charged/tools/bodies.html');g.wait_for_function("document.title=='ready'",timeout=60000)
    for n in (sys.argv[1:] or ['flip','shut','slab14','modern']):
        open(f'/tmp/{n}.png','wb').write(base64.b64decode(g.evaluate(f'{n}()').split(',')[1])); os.system(f'convert /tmp/{n}.png -quality 88 {WORK}/kept-charged/{WHERE.get(n, "img/bodies/" + n)}.webp')
