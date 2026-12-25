"""Plays a case from cases/ through its real buttons. python3 tools/playcase.py <id> [help 0-2] [wrong]   SHOTS=dir saves pictures, H=height."""
import http.server, threading, sys, os, json
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ID = sys.argv[1]; HELP = int(sys.argv[2]) if len(sys.argv) > 2 else 2; C = json.load(open(f'{ROOT}/cases/{ID}/case.json'))
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a): super().__init__(*a, directory=ROOT)
    def log_message(*a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=srv.serve_forever, daemon=True).start(); errs = []; SHOT = os.environ.get('SHOTS')
MODELS = {m: json.load(open(f'{ROOT}/phones/{m}/phone.json')) for m in json.load(open(f'{ROOT}/phones/index.json'))}
F = C.get('folders') or [dict(id='case', phones=[p['id'] for p in C['phones']], papers=[p['id'] for p in C.get('papers', [])], report=C['report'])]; PH = {p['id']: p for p in C['phones']}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); c = b.new_context(viewport=dict(width=390, height=int(os.environ.get('H', 844))), device_scale_factor=2, has_touch=True, is_mobile=True); c.add_init_script("localStorage.getItem('kept-charged-kudos')||localStorage.setItem('kept-charged-kudos','{\"late\":\"2026-01-01\"}');localStorage.getItem('kept-charged-stubs')||localStorage.setItem('kept-charged-stubs','{\"open\":1,\"got\":{\"moth\":\"x\",\"worm\":\"x\",\"paddle\":\"x\",\"blackout\":\"x\",\"hunch\":\"x\",\"patience\":\"x\",\"orders\":\"x\",\"jacks\":\"x\"}}')"); g = c.new_page(); g.set_default_timeout(9000)
    g.on('console', lambda m: errs.append(m.text) if m.type == 'error' else 0); g.on('pageerror', lambda e: errs.append(str(e))); g.on('response', lambda r: errs.append(r.url.split('/', 3)[-1] + ' is missing') if r.status == 404 else 0); g.goto(f'http://127.0.0.1:{srv.server_port}/#case-{ID}'); W = g.wait_for_timeout; J = g.evaluate; W(2600); n = [0]
    def shot(x): n[0] += 1; SHOT and g.screenshot(path=f'{SHOT}/{n[0]:02d}-{x}.png')
    def clear():
        while J("!!document.querySelector('.cut')"): W(60); J("document.querySelector('.cutx')?.click()"); W(400)
        for _ in range(8):
            if not J("(b => { if (b) { __game.quietly(); document.querySelectorAll('.toast').forEach(t => t.remove()) } return !!b })(document.querySelector('.tban,.toast'))") : return
            W(50)
    def tap(sel, i=-1): clear(); el = g.locator(sel); el = el.last if i < 0 else el.nth(i); el.scroll_into_view_if_needed(); el.tap(force=True); W(300)
    g.locator('.full .pen').first.tap(); W(200); shot('menu'); g.locator('.drawer.mid .hang .swg').tap(force=True); W(2600); J(f"window.__fast=.05;__game.OPT.help={HELP};__game.OPT.askadd=1"); W(300); shot('bench'); seen = set()
    for fi, f in enumerate(F):
        g.wait_for_function(f"__game.S.file==={fi}&&!!document.querySelector('[data-f=\"{f['id']}\"].cur')", timeout=20000); W(900); tap(f'[data-f="{f["id"]}"] .job'); W(300); clear(); shot(f'{f["id"]}-open')
        for k in f.get('papers', []): J(f"__game.S.form['{next((y.get('torn') for y in C['papers'] if y['id'] == k), None) or '_'}']||__game.go('d:{k}')"); W(180); shot('paper-' + k); J(f"__game.go('f:{f['id']}')"); W(60)
        for k in f.get('phones', []):
            d = PH[k]; m = MODELS[d['model']]; tap(f'[data-go="{k}"]'); W(250); clear(); shot(k + '-front')
            if m['skin'] == 'kestrel': J(f"__game.go('f:{f['id']}')"); W(100); continue
            if m['skin'] == 'finch':
                w = '.held:not(.off) .finch'; top = w + ' .view.in:last-child'
                for x in d.get('code') or '': g.locator(f'{w} .wpad button:text-is("{x}")').tap(force=True); W(60)
                W(400); assert J(f"__game.phoneOf('{k}').unlocked()"), 'code ' + k
                shot(k + '-face'); g.locator(w + ' .wface').tap(); W(260); shot(k + '-list')
                for a in J(f"[...document.querySelectorAll('{top} [data-app]')].map(e=>e.dataset.app)"):
                    g.locator(f'{top} [data-app="{a}"]').tap(); W(260); shot(f'{k}-{a}')
                    for i in range(g.locator(top + ' .wrow').count()): g.locator(top + ' .wrow').nth(i).tap(); W(260); seen.update(J(f"[...document.querySelectorAll('{top} [data-id]')].map(e=>e.dataset.id)")); shot(f'{k}-{a}-{i}'); g.locator(w + ' .crown').tap(force=True); W(260)
                    g.locator(w + ' .crown').tap(force=True); W(260)
                J(f"__game.go('f:{f['id']}')"); W(100); continue
            if m['skin'] == 'rook':
                w = '.held:not(.off) .rook'; top = w + ' .view.in:last-child'
                for x in d.get('code') or '': g.locator(f'{w} .rpad button:text-is("{x}")').tap(force=True); W(60)
                W(400); assert J(f"__game.phoneOf('{k}').unlocked()"), 'code ' + k
                shot(k + '-home'); back = lambda: (g.locator(top + ' .rh button').tap(force=True), W(300))
                for a in J(f"[...document.querySelectorAll('{top} [data-app]')].map(e=>e.dataset.app)"):
                    g.locator(f'{top} [data-app="{a}"]').tap(); W(300); shot(f'{k}-{a}')
                    for i in range(g.locator(top + ' .rrow').count()):
                        g.locator(top + ' .rrow').nth(i).tap(); W(300); seen.update(J(f"[...document.querySelectorAll('{top} [data-id]')].map(e=>e.dataset.id)"))
                        if a == 'Rooms': g.locator(top + ' .rjog button').last.tap(); W(90); g.locator(top + ' .rjog button').last.tap(); W(90)
                        shot(f'{k}-{a}-{i}'); back()
                    back()
                J(f"__game.go('f:{f['id']}')"); W(100); continue
            if m['skin'] == 'warbler':
                w = '.held:not(.off) .warbler'; box = g.locator(w + ' .wheel').bounding_box(); cx, cy, r = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2, box['width'] * .36; mid = lambda: (g.locator(w + ' .wmid').tap(force=True), W(280)); up = lambda: (g.touchscreen.tap(cx, cy - r), W(280))
                g.locator(w + ' .jturn').tap(force=True); W(800); shot(k + '-back'); g.locator(w + ' .jturn').tap(force=True); W(800)
                for x in d.get('code') or '':
                    for _ in range(int(x)): g.touchscreen.tap(cx + r, cy); W(40)
                    mid()
                W(300); assert J(f"__game.phoneOf('{k}').unlocked()"), 'code ' + k
                shot(k + '-menu'); rows = lambda: J(f"[...document.querySelectorAll('{w} .jv.in .jr')].map(e=>e.textContent)"); tap1 = lambda i: (J(f"document.querySelectorAll('{w} .jv.in .jr')[{i}].click()"), W(300))
                def inside(name, deep=0):
                    seen.update(J(f"[...document.querySelectorAll('{w} .jv.in [data-id]')].map(e=>e.dataset.id)")); shot(f'{k}-{name}')
                    if deep < 3 and J(f"!!document.querySelector('{w} .jv.in .jr')"):
                        for i, t in enumerate(rows()):
                            n = J(f"document.querySelectorAll('{w} .jv').length"); tap1(i)
                            if J(f"document.querySelectorAll('{w} .jv').length") > n or J(f"!document.querySelector('{w} .jv.in .jr')"): inside(t, deep + 1); up()
                for i, t in enumerate(rows()): tap1(i); inside(t, 1); up()
                J(f"__game.go('f:{f['id']}')"); W(100); continue
            root = f'.held:not(.off) .{m["skin"]}'
            if d.get('code'):
                g.locator(root + ' .unlock').tap(force=True); W(300)
                for x in d['code']: g.locator(f'{root} [data-n="{x}"]' if m.get('os') == 'blackbird' else f'{root} .pad button:text-is("{x}")').first.tap(force=True)
                W(500); assert J(f"!!__game.S.open.{k}"), 'code ' + k
            clear(); shot(k + '-home')
            # look in every app, and in everything inside it, and note what can be bagged there
            grab = lambda: seen.update(J("[...document.querySelectorAll('.held:not(.off) [data-id]')].flatMap(e=>[e.dataset.id,__game.ITEMS[e.dataset.id]?.id2]).filter(Boolean)"))
            for a in J(f"[...document.querySelectorAll('{root} [data-app]')].map(e=>e.dataset.app)"):
                J(f"document.querySelector('{root} [data-app=\"{a}\"]').click()"); W(320); grab(); shot(f'{k}-{a}'); rows = J(f"document.querySelectorAll('{root} .view.in:last-child button.row, {root} .view.in:last-child .del, {root} .view.in:last-child .vr').length")
                for i in range(rows): J(f"document.querySelectorAll('{root} .view.in:last-child button.row, {root} .view.in:last-child .del, {root} .view.in:last-child .vr')[{i}].click()"); W(320); grab(); shot(f'{k}-{a}-{i}'); J(f"document.querySelector('{root} .view:last-child .back').click()"); W(300)
                names = J(f"a=>[...new Set([...document.querySelectorAll('{root} .view.in:last-child .gat')].map(e=>e.textContent))].filter(t=>a.includes(t))", list(d.get('people', {})))
                for t in names: J(f"t=>[...document.querySelectorAll('{root} .view.in:last-child .gat')].find(e=>e.textContent===t).click()", t); W(320); grab(); shot(f'{k}-at-{t}'); J(f"document.querySelector('{root} .view:last-child .back').click()"); W(300)
                J(f"document.querySelector('{root} .view:last-child .back, {root} .view:last-child .x')?.click()"); W(320)
            if d.get('live') and d['live']['after'] == 'open:' + k:
                g.wait_for_function(f"(__game.S.chats||{{}})['{k}']?.on", timeout=60000)
                for st in d['live']['steps']:
                    if not st.get('pick'): continue
                    g.wait_for_function(f"__game.S.chats['{k}'].ask===1", timeout=60000); clear(); J(f"__game.phoneOf('{k}').openLive('live')"); W(300); shot('chat'); g.locator('.held:not(.off) .quick button').nth(0 if len(sys.argv) < 4 else len(st['pick']) - 1).tap(); W(200)
                g.wait_for_function(f"__game.S.chats['{k}'].end===1", timeout=60000); W(300); grab(); shot('chat-end')
            J(f"__game.go('f:{f['id']}')"); W(100)
        for q in sorted(f['report'], key=lambda q: 0 if q.get('extra') else 1):
            if q.get('extra') and len(sys.argv) > 3: continue
            used = set()
            for x in q['parts']:
                if x.get('tool') == 'state':
                    k, a = x['open'].split('.'); clear(); J(f"__game.go('{k}')"); W(300); sk = MODELS[PH[k]['model']]['skin']; root = f'.held:not(.off) .{sk}'; J(f"__game.phoneOf('{k}').openApp('attic')"); W(700); shot('attic-lock'); kb = lambda w: ([g.locator(f'{root} .kbd button:text-is("{ch}")').first.tap(force=True) for ch in w], g.locator(root + ' .kbd .go').tap(force=True), W(500)); kb('wrong'); shot('attic-hint'); kb(PH[k]['attic']['code'][0]); assert J(f"!!__game.S.open['{x['open']}']"), 'attic'
                    seen.update(J("[...document.querySelectorAll('.held:not(.off) [data-id]')].flatMap(e=>[e.dataset.id,__game.ITEMS[e.dataset.id]?.id2]).filter(Boolean)")); shot('attic'); J(f"__game.go('f:{f['id']}')"); W(300); continue
                if 'do' in x:
                    clear(); J(f"document.querySelector('[data-k=\"{x['do']}\"] .toolb').click()"); W(350); shot('tool-' + x['do'])
                    if x['tool'] == 'pulse': [g.locator('.wkp .pk').nth(x['nights'].index(i)).tap() for i in x['ok']]
                    if x['tool'] == 'match': [g.locator(f'.wkp [data-m="{i}"] .pk').tap() for i in x['ok']]; W(150); shot('tool-' + x['do'] + '-done')
                    if x['tool'] == 'spot': bb = g.locator('.spotb svg').bounding_box(); vb = [float(v) for v in x['svg'].split('viewBox="')[1].split('"')[0].split()]; o = x['ok']; g.mouse.click(bb['x'] + (o[0] + o[2] / 2) / vb[2] * bb['width'], bb['y'] + (o[1] + o[3] / 2) / vb[3] * bb['height']); W(300); shot('tool-' + x['do'] + '-done')
                    if x['tool'] == 'scrub': J(f"(r=>{{r.value={x['ok'][0]};r.dispatchEvent(new Event('input'))}})(document.querySelector('.jog'))"); W(300); shot('tool-' + x['do'] + '-done')
                    if x['tool'] == 'num': [g.locator('.ck button', has_text=ch).first.tap() for ch in str(x['ok'])]
                    if x['tool'] in ('num', 'scrub', 'rings', 'pulse', 'match', 'spot'): g.locator('.work footer .send').tap()
                    else: J(f"__game.S.form['{x['do']}']={json.dumps(x['ok'] if x['tool'] == 'order' else 1)}"); J("document.querySelector('.work .strip').click()")
                    W(250); continue
                if 'pick' in x: g.locator(f'[data-k="{x["pick"]}"]').select_option(x['ok']); W(80); continue
                for i in x['ok']:
                    if i.startswith('d.') or MODELS.get(PH.get(i.split('.')[0], {}).get('model'), {}).get('skin') == 'kestrel' or any(i[2:] == y[0] for z in PH.values() for y in z.get('pics', [])): continue
                    if i.split('.')[1:2] != ['live'] and not i.startswith('me.'): assert i in seen, f'{i} can not be reached'
                ok = next(i for i in x['ok'] if i not in used and '.live.' not in i); used.add(ok); ok.startswith('me.') and (g.wait_for_function(f"!!__game.ITEMS['{ok}']", timeout=60000), W(300), J(f"__game.mine.raise('{next(e['fake'].get('thread','t') for e in C['events'] if e.get('fake',{}).get('id')==ok)}')"), W(700), shot('texts'), J(f"document.querySelector('.mine [data-id=\"{ok}\"]')?1:(()=>{{throw Error('the text is not there')}})()"), J('__game.mine.lower()'), W(400)); J(f"__game.isBagged('{ok}')||__game.bag('{ok}')"); W(120); clear(); tap(f'[data-k="{x["slot"]}"] .slot, [data-k="{x["slot"]}"] .ev'); W(100)
                txt = J(f"__game.ITEMS['{ok}'].text || __game.ITEMS['{ok}'].img"); J("(t=>{const e=[...document.querySelectorAll('.chooser .ev')].find(e=>e.textContent.includes(t));if(!e)throw Error('not offered: '+t);e.click()})(" + json.dumps(txt[:40]) + ")"); W(120)
            clear(); shot(f'{q["id"]}-full'); tap(f'[data-q="{q["id"]}"] .send'); q.get('final') and (W(300), shot('sure'), g.locator('.thin .ok').tap()); W(500); J("!!document.querySelector('.cut')") and (W(1500), shot('cut-' + q['id'])); clear(); W(200); assert J(f"!!__game.S.solved['{q['id']}']"), f'{q["id"]} was refused'
    if C.get('cuts', {}).get('end'): g.wait_for_selector('.cut', timeout=60000); W(1200); shot('cut-end'); clear()
    g.wait_for_selector('.end', timeout=60000)
    for i in range(12):
        W(300); shot('end'); 
        if J("!!document.querySelector('.end h1')"): break
        g.locator('.end button').first.tap()
    print(f'finished: {ID} help {HELP} | reachable {len(seen)} | errors: {[f'{e} x{errs.count(e)}' if errs.count(e) > 1 else e for e in dict.fromkeys(errs)]}')
