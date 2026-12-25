"""Plays the whole case at phone size through the real buttons.
python3 tools/playtest.py [clean|heard] [2|1|0]     the number is how much help T. gives"""
import sys, http.server, threading, os
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); MODE = sys.argv[1] if len(sys.argv) > 1 else 'clean'; HELP = int(sys.argv[2]) if len(sys.argv) > 2 else 2
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a): super().__init__(*a, directory=ROOT)
    def log_message(*a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
errs = []; SHOT = os.environ.get('SHOTS')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); c = b.new_context(viewport=dict(width=390, height=int(os.environ.get('H', 844))), device_scale_factor=2, has_touch=True, is_mobile=True); g = c.new_page(); g.set_default_timeout(9000)
    g.on('console', lambda m: errs.append(m.text) if m.type == 'error' else 0); g.on('pageerror', lambda e: errs.append(str(e)))
    g.goto(f'http://127.0.0.1:{srv.server_port}/'); g.wait_for_timeout(2600); J = g.evaluate; W = g.wait_for_timeout; F = dict(force=True)
    def shot(n): SHOT and g.screenshot(path=f'{SHOT}/{n}.png')
    def tap(sel, n=None): el = g.locator(sel); el = el.last if n is None else el.nth(n); el.scroll_into_view_if_needed(); el.tap(force=True); W(330)
    def clear():
        for _ in range(6):
            if not J("(b => { if (b) __game.quietly(); return !!b })(document.querySelector('.tban'))"): return
            W(60)
    def bag(sel): clear(); tap(sel); g.locator('.bagit').tap(); W(150)
    def key(*ks):
        for k in ks: g.locator(f'[data-k="{k}"].k').tap(force=True); W(40)
    def has(i): assert J(f"__game.S.bag.includes('{i}')"), f'not bagged: {i}'
    def code(d, root):
        clear(); g.locator(root + ' .unlock').tap(force=True); W(380)
        for x in d: g.locator(f'{root} .pad button:text-is("{x}")').tap(force=True)
        W(700)
    def box(k, text): clear(); tap(f'[data-k={k}] .slot, [data-k={k}] .ev'); g.locator('.chooser .ev', has_text=text).first.tap(); W(150)
    def send(q): clear(); tap(f'[data-q={q}] .send')
    def paper(name): clear(); tap(f'.thing:has-text("{name}")'); g.locator('.bagit').tap(); W(120); tap('.paperv .edge2')
    shot('00-full'); g.locator('.full .pen').first.tap(); W(200); shot('00-menu'); tap('.drawer.mid .hang .swg'); W(2600); J('window.__fast=.12'); shot('01-bench')
    # your phone: unlock it, say how much help you want, bag two texts
    tap('.o-me'); shot('02-lock'); code('0417', '.mine'); W(900); clear(); tap('.mine [data-app=Messages]'); tap('[data-th=t]'); shot('03-T'); tap('.quick button', 2 - HELP); W(1500); assert J('__game.OPT.help') == HELP
    tap('.mine .back'); tap('[data-th=room]'); bag('.bub:has-text("I QUIT")'); shot('04-bagged'); bag('.bub:has-text("best chilli")'); has('me.room.5'); has('me.room.3')
    tap('.mine .edge2'); clear(); tap('.fold.cur'); shot('05-practice'); paper('Break room sign-in'); has('d.you.lunch')
    box('y1', 'I QUIT'); box('y2', 'best chilli'); box('y3', 'sign-in'); g.locator('select[data-k=yw]').select_option('cole'); W(200); send('f0'); assert not J('__game.S.solved.f0'); g.locator('select[data-k=yw]').select_option('dev'); W(200)
    if HELP == 0: pass
    shot('06-filled'); send('f0'); assert J('__game.S.solved.f0'); g.wait_for_function("document.querySelectorAll('.fold').length===4", timeout=20000); W(1500); clear(); shot('07-bench')
    # once, after the warm-up, a note offers to put the game on the home screen
    for _ in range(80):
        clear(); W(150)
        if J("!!document.querySelector('.addh')"): break
    assert J("!!document.querySelector('.addh .ok')"), 'no home screen note'; shot('07-addhome'); tap('.addh .pen', 0); W(400); assert not J("!!document.querySelector('.addh')")
    # 2008
    drag = lambda x, y, dx, dy: (c1.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]}), [(c1.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x + dx * k / 8, 'y': y + dy * k / 8}]}), W(14)) for k in range(1, 9)], c1.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}), W(110))
    c1 = c.new_cdp_session(g); tool = lambda k: (clear(), tap(f'[data-k={k}] .toolb'), W(250)); use = lambda: (clear(), g.locator('.work footer .send').tap(), W(200)); solved = lambda q: J(f"!!__game.S.solved['{q}']"); back = lambda: tap('.held:not(.off) .edge'); bench = lambda: (clear(), tap('.fh .x'), W(250))
    def pick(k, v): g.locator(f'select[data-k={k}]').select_option(v); W(150)
    def vbag(root): clear(); tap(root + ' .stage'); W(420); g.locator('.bagit').tap(); W(150)
    def folder(n): bench(); tap(f'[data-f={n}] .job'); W(300)
    def nxt(n): g.wait_for_function(f"__game.S.file==={n}&&document.querySelector('.fold.cur')", timeout=30000); W(600)
    def calc(txt): [g.locator('.ck button', has_text=ch).first.tap() for ch in txt]
    tap('[data-f=f1] .job'); shot('08-jo'); tap('.ph1'); clear(); g.locator('.lcd').tap(force=True); W(300); assert J("'genz' in JSON.parse(localStorage.getItem('kept-charged-kudos'))"); key('ok', 'ok', 'down', 'ok', 'down', 'down', 'down', 'down', 'down', 'ok'); shot('09-martin'); key('softL'); has('jo.out.5'); key('end'); back()
    tool('jom'); calc('2875'); g.locator('.ck .o', has_text='\u2212').tap(); calc('1875'); g.locator('.ck .o', has_text='=').tap(); shot('10-calc'); g.locator('.ck .c').tap(); calc('2000'); use(); box('jo1', 'friday drop'); send('f1a'); assert not solved('f1a'); tool('jom'); g.locator('.ck .c').tap(); calc('3000'); use()
    if HELP: assert J('__game.S.okd.jo1')
    send('f1a'); assert solved('f1a'); W(300)
    tool('joo')
    for want in range(5):
        cur = J("[...document.querySelectorAll('.ord li')].map(l=>l.dataset.o)"); at = cur.index(['call', 'lock', 'organ', 'pic', 'rec'][want])
        if at == want: continue
        r = J(f"(()=>{{const a=document.querySelectorAll('.ord li'),p=a[{at}].getBoundingClientRect(),q=a[{want}].getBoundingClientRect();return [p.left+p.width/2,p.top+p.height/2,q.top-p.top]}})()"); drag(r[0], r[1], 0, r[2] - 6)
    shot('11-order'); use(); send('f1b'); assert solved('f1b'), J('__game.S.form.joo'); W(300)
    tap('.ph1'); clear(); key('end', 'ok', 'right', 'right', 'right', 'ok', 'ok', 'right', 'right', 'right', 'right', 'right'); shot('12-dark'); key('softL'); has('p.jo_dark'); key('end', 'ok', '5', 'softR'); key('end', 'ok', '5'); shot('12b-voice')
    J("__game.PH?.jo"); key('ok'); W(200); J("0"); key('softL'); W(100); g.locator('[data-k="ok"].k').dispatch_event('pointerdown'); W(520); g.locator('[data-k="ok"].k').dispatch_event('pointerup'); has('jo_v1'); key('end'); back(); box('jop', 'IMG_0114'); pick('jow', 'coat'); box('jov', 'VN_0008'); send('f1c'); assert not solved('f1c'); pick('jow', 'man')
    if HELP == 0: pass
    send('f1c'); assert solved('f1c'); shot('13-stamp'); nxt(2)
    # 2014
    clear(); tap('[data-f=f2] .job'); shot('14-curtis'); tap('.ph1'); code('0823', '.orrin'); assert J('__game.S.open.cb'); shot('15-cb-home'); tap('.orrin [data-app=Photos]'); tap('.orrin .ph', 0); vbag('.orrin'); has('p.cb_badge'); back(); folder('f1'); paper('Missing person report'); folder('f2'); box('cb3', 'Photo'); box('cbx', 'Missing person report'); send('f2a'); assert solved('f2a')
    tap('.ph1'); tap('.hk'); tap('.hk'); tap('.orrin [data-app=Phone]'); tap('.orrin .vmr'); [g.locator(f'.vp .pad button:text-is("{x}")').tap() for x in '2214']; W(500); assert J("__game.S.open['cb.vm']"); shot('16-voicemail'); bag('.orrin .rec .rb'); has('cb_vm'); back(); box('cbv', 'Memorial Hall'); tool('cbt'); J("__knobs[0].set(.78);__knobs[1].set(.24)"); g.wait_for_selector('.clr', timeout=6000); shot('17-knobs'); use(); send('f2b'); assert solved('f2b')
    tool('cbr'); W(300)
    for i in range(J('__bits.bits.length')): r = J(f"(()=>{{const o=__bits.bits[{i}],k=new DOMMatrix(getComputedStyle(o.b).transform).a,t=document.querySelector('.tornt').getBoundingClientRect();return [t.left+o.x+262*k*o.cx/100,t.top+o.y+o.b.offsetHeight*k*o.cy/100,__bits.ox-o.x,__bits.oy-o.y]}})()"); drag(r[0], r[1], r[2] + 4, r[3] - 4)
    shot('18-torn'); g.wait_for_function('__game.S.form.cbr', timeout=5000); W(300); paper('Hardware receipt'); paper('Blower room'); tap('.ph1'); tap('.hk'); tap('.hk'); tap('.orrin [data-app=Notes]'); tap('.orrin .row:has-text("blower panel")'); bag('.orrin .note article'); has('cb_n1'); back(); box('cbn', 'blower panel'); box('cbl', 'Blower room'); pick('cbq', 'screw'); send('f2c'); assert solved('f2c'); nxt(3)
    # the old alarm
    J('__game.S.since=99'); g.wait_for_selector('.ringb', timeout=8000); shot('19-ringing'); g.locator('.ringb').tap(force=True); W(400); key('end'); assert not J("document.body.classList.contains('ringing')"); back(); bench()
    # 2026
    clear(); tap('[data-f=f3] .job'); shot('20-claire'); tap('.ph1'); code('1116', '.held .vela'); tap('.held .vela [data-app=Attic]'); typ = lambda t: ([g.locator(f'.kbd button:text-is("{x}")').tap() for x in t], g.locator('.kbd .go').tap(), W(400)); typ('kate2024'); shot('21-hint'); typ('gerald2021'); assert J("__game.S.open['wh.attic']"); shot('22-attic'); tap('.held .vela .ph', 0); vbag('.held .vela'); has('p.wr_sconce')
    J('__game.S.since=99'); g.wait_for_selector('.toast:has-text("Claire")', timeout=9000); shot('23-toast'); g.locator('.toast').last.tap(force=True); W(900); clear(); g.wait_for_selector('.held .quick button', timeout=9000); shot('24-live'); tap('.held .quick button', 1); W(1200)
    # talk to T. in the middle of it, and show something
    clear(); tap('.tstub'); W(300); shot('25-ask'); n = J('__game.S.tt.length'); tap('.mine .quick button', 0); W(900); shot('26-answer'); assert J('__game.S.tt.length') >= n + 2; tap(".mine .plus1"); W(300); tap(".showt .fav:has-text(\"Show him\")"); shot('27-show'); g.locator('.showt .ev').first.tap(); W(1400); shot('28-shown'); tap('.mine .edge2'); back()
    box('wh3', 'No location'); send('f3a'); assert solved('f3a'); tool('whr'); J("[2.8,1.85,2.7].forEach((v,i)=>{const e=document.querySelectorAll('.rs input')[i];e.value=v;e.dispatchEvent(new Event('input'))})"); b1 = g.locator('.mapb svg').bounding_box(); g.touchscreen.tap(b1['x'] + b1['width'] * 418 / 600, b1['y'] + b1['height'] * 196 / 700); W(200); shot('29-map'); use(); send('f3b'); assert solved('f3b')
    tool('whc'); [g.locator('.jogs button').nth(2).tap() for _ in range(12)]; W(200); shot('30-camera'); use(); box('whh', 'IMG_0114'); send('f3c'); assert solved('f3c'); nxt(4)
    # all three
    clear(); shot('31-bench4'); tap('[data-f=f4] .job'); paper('Power bill'); folder('f1'); tap('.ph1'); clear(); key('end', 'ok', 'ok', 'ok', *['down'] * 11, 'ok', 'softL'); has('jo.in.11'); key('end'); back(); folder('f2'); tap('.ph1'); clear(); tap('.hk'); tap('.hk'); clear(); tap('.orrin [data-app=Messages]'); tap('.orrin [data-th=crew]'); bag('.bub:has-text("delicate instrument")'); has('cb.crew.5'); tap('.hk'); tap('.orrin [data-app=Photos]'); tap('.orrin .ph', 5); vbag('.orrin'); has('p.cb_piano_room'); back()
    folder('f3'); tap('.ph1'); clear(); tap('.held:not(.off) .gest'); tap('.held:not(.off) [data-app=Photos]'); tap('.held:not(.off) .del:has-text("Screenshots")'); shot('32-shots'); tap('.held:not(.off) .pg.tall .ph', 0); vbag('.held:not(.off) .vela'); has('p.ws_comment'); back()
    folder('f4'); pick('who', 'pryce'); box('s1', 'Rehearsal runs'); box('s2', 'delicate'); box('s3', 'Glance'); shot('33-who'); send('who'); assert solved('who')
    J('__game.S.since=999'); W(2600); J('__game.S.since=999'); W(3500); clear(); assert J("__game.S.live.some(m=>m.img==='live_garage')"), 'no garage photo'
    pick('keeper', 'ruth'); send('keeper'); pick('place', 'alder'); box('r1', 'Alder Ct'); box('r2', 'Power bill'); send('place'); assert solved('place')
    J('window.__fast=.25'); J("setInterval(()=>{ if(__game.S.beat<5 && !document.body.classList.contains('dark')) __game.S.since=999 },500)"); g.wait_for_function("document.body.classList.contains('dark')", timeout=60000); g.wait_for_selector('.ringb', timeout=30000); shot('22-dark')
    if MODE == 'clean': g.locator('.ringb').tap(force=True); W(250); shot('23-dark-flip'); key('end')
    g.wait_for_selector('.end', timeout=90000); assert J('__game.S.ended') == MODE, J('__game.S.ended')
    for i in range(12):
        if g.locator('.end h1').count(): break
        shot(f'24-end{i}'); g.locator('.end button').first.tap(); W(250)
        if not g.locator('.end button').count(): W(5000)
    print('kudos:', J("Object.keys(JSON.parse(localStorage.getItem('kept-charged-kudos')||'{}')).join(' ')")); print('finished:', MODE, 'help', HELP, '| errors:', [e for e in errs if 'vibrate' not in e])
