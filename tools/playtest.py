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
    g.goto(f'http://127.0.0.1:{srv.server_port}/'); g.wait_for_timeout(1300); J = g.evaluate; W = g.wait_for_timeout; F = dict(force=True)
    def shot(n): SHOT and g.screenshot(path=f'{SHOT}/{n}.png')
    def tap(sel, n=None): el = g.locator(sel); el = el.last if n is None else el.nth(n); el.scroll_into_view_if_needed(); el.tap(force=True); W(330)
    def clear(): 
        for _ in range(6):
            if not J("(b => (b && b.click(), !!b))(document.querySelector('.tban'))"): return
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
    def paper(name): clear(); tap(f'.thing:has-text("{name}")'); g.locator('.bagbtn').tap(); W(120); tap('.paperv .edge2')
    shot('00-full'); g.locator('.full .pen').first.tap(); W(200); shot('00-menu'); tap('.hang.pull span'); W(2600); J('window.__fast=.12'); shot('01-bench')
    # your phone: unlock it, say how much help you want, bag two texts
    tap('.o-me'); shot('02-lock'); code('0417', '.mine'); W(900); clear(); tap('.mine [data-app=Messages]'); tap('[data-th=t]'); shot('03-T'); tap('.quick button', 2 - HELP); W(1500); assert J('__game.OPT.help') == HELP
    tap('.mine .back'); tap('[data-th=room]'); bag('.bub:has-text("I QUIT")'); shot('04-bagged'); bag('.bub:has-text("best chilli")'); has('me.room.5'); has('me.room.3')
    tap('.mine .edge2'); clear(); tap('.fold.cur'); shot('05-practice'); paper('Break room sign-in'); has('d.you.lunch')
    box('y1', 'I QUIT'); box('y2', 'best chilli'); box('y3', 'sign-in'); g.locator('select[data-k=yw]').select_option('cole'); W(200); send('f0'); assert not J('__game.S.solved.f0'); g.locator('select[data-k=yw]').select_option('dev'); W(200)
    if HELP == 0: pass
    shot('06-filled'); send('f0'); assert J('__game.S.solved.f0'); g.wait_for_function("document.querySelectorAll('.fold').length===3", timeout=20000); W(1500); clear(); shot('07-bench')
    # 2008
    tap('.fold.cur'); shot('08-jo'); tap('.ph1'); clear(); key('ok', 'ok', 'down', 'ok', 'down', 'ok'); shot('09-forged'); key('softL'); has('jo.out.1'); key('end'); tap('.held:not(.off) .edge'); paper('Bus timetable'); paper('Night deposits'); clear(); shot('10-jo-file')
    box('jo1', 'I am safe'); box('jo2', 'Bus timetable'); box('jo3', 'Night deposits'); shot('11-jo-form'); send('f1'); assert J('__game.S.solved.f1'); g.wait_for_function("__game.S.file===2&&document.querySelector('.fold.cur')", timeout=20000); W(500)
    # 2014
    clear(); tap('.fold.cur'); tap('.ph1'); code('2214', '.orrin'); assert J('__game.S.open.cb'); shot('12-cb-home'); tap('.orrin [data-app=Messages]'); tap('.orrin [data-th=deb]'); bag('.bub:has-text("Deborah, I am sorry")'); tap('.hk'); tap('.orrin [data-app=Photos]'); tap('.orrin .ph', 0); clear(); tap('.orrin .stage'); W(500); g.locator('.bagit').tap(); has('p.cb_badge')
    tap('.held:not(.off) .edge'); paper('Airline reply'); box('cb1', 'Deborah, I am sorry'); box('cb2', 'Airline'); box('cb3', 'Photo'); send('f2'); assert J('__game.S.solved.f2'); g.wait_for_function("__game.S.file===3&&document.querySelector('.fold.cur')", timeout=20000); W(500)
    # the old alarm
    J('__game.S.since=99'); g.wait_for_selector('.ringb', timeout=8000); shot('13-ringing'); g.locator('.ringb').tap(force=True); W(400); key('end'); assert not J("document.body.classList.contains('ringing')"); tap('.held:not(.off) .edge'); tap('.fh .x'); shot('13b')
    # 2026
    clear(); tap('.fold.cur'); shot('14-claire'); tap('.ph1'); code('1116', '.held .vela'); tap('.held .vela [data-app=Messages]'); tap('.held .vela [data-th=kate]'); bag('.bub:has-text("Hello Katherine")'); bag('.bub:has-text("claire your parents are dead")'); tap('.held .gest'); tap('.held .vela [data-app=Photos]'); shot('15-photos'); tap('.del'); tap('.held .vela .ph'); clear(); tap('.held .vela .stage'); W(400); g.locator('.bagit').tap(); W(200)
    J('__game.S.since=99'); g.wait_for_selector('.toast:has-text("Claire")', timeout=9000); shot('16-toast'); g.locator('.toast').last.tap(force=True); W(900); clear(); g.wait_for_selector('.held .quick button', timeout=9000); shot('17-live'); tap('.held .quick button', 1); W(1200)
    # ask T. in the middle of it
    clear(); tap('.tstub'); W(300); shot('18-ask'); tap('.mine .quick button', 0); W(700); shot('19-hint'); assert J('__game.S.tt.filter(m=>m.me).length') >= 2; tap('.mine .edge2'); tap('.held:not(.off) .edge')
    box('wh1', 'Hello Katherine'); box('wh2', 'parents are dead'); box('wh3', 'No location'); send('f3'); assert J('__game.S.solved.f3'); g.wait_for_function("__game.S.file===4&&document.querySelector('.fold.cur')", timeout=20000); W(500)
    # all three
    clear(); shot('20-bench4'); tap('.fold.cur'); paper('Power bill'); tap('.fh .x'); tap('[data-f=f1] .job'); tap('.ph1'); clear(); key('end', 'ok', 'ok', 'ok', *['down'] * 11, 'ok', 'softL'); has('jo.in.11'); key('end'); tap('.held:not(.off) .edge'); tap('.fh .x'); tap('[data-f=f2] .job'); tap('.ph1'); clear(); tap('.hk'); tap('.hk'); clear(); tap('.orrin [data-app=Messages]'); tap('.orrin [data-th=alan]'); bag('.bub:has-text("might I borrow")'); tap('.hk'); tap('.orrin [data-app=Photos]'); tap('.orrin .ph', 5); clear(); tap('.orrin .stage'); W(400); g.locator('.bagit').tap(); has('p.cb_piano_room')
    tap('.held:not(.off) .edge'); tap('.fh .x'); tap('[data-f=f4] .job'); g.locator('select[data-k=who]').select_option('pryce'); W(200); box('s1', 'Rehearsal runs'); box('s2', 'might I borrow'); shot('21-who'); send('who'); assert J('__game.S.solved.who')
    J('__game.S.since=999'); W(2600); J('__game.S.since=999'); W(3500); clear(); assert J("__game.S.live.some(m=>m.img==='live_garage')"), 'no garage photo'
    g.locator('select[data-k=keeper]').select_option('ruth'); W(150); send('keeper'); g.locator('select[data-k=place]').select_option('alder'); W(200); box('r1', 'Alder Ct'); box('r2', 'Power bill'); send('place'); assert J('__game.S.solved.place')
    J('window.__fast=.25'); J("setInterval(()=>{ if(__game.S.beat<5 && !document.body.classList.contains('dark')) __game.S.since=999 },500)"); g.wait_for_function("document.body.classList.contains('dark')", timeout=60000); g.wait_for_selector('.ringb', timeout=30000); shot('22-dark')
    if MODE == 'clean': g.locator('.ringb').tap(force=True); W(250); shot('23-dark-flip'); key('end')
    g.wait_for_selector('.end', timeout=90000); assert J('__game.S.ended') == MODE, J('__game.S.ended')
    for i in range(12):
        if g.locator('.end h1').count(): break
        shot(f'24-end{i}'); g.locator('.end button').first.tap(); W(250)
        if not g.locator('.end button').count(): W(5000)
    print('finished:', MODE, 'help', HELP, '| errors:', [e for e in errs if 'vibrate' not in e])
