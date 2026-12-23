"""Plays the whole case at phone size through the real controls. python3 tools/playtest.py [clean|heard]"""
import sys, http.server, threading, os
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); MODE = sys.argv[1] if len(sys.argv) > 1 else 'clean'
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a): super().__init__(*a, directory=ROOT)
    def log_message(*a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
errs = []; SHOT = os.environ.get('SHOTS')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); c = b.new_context(viewport=dict(width=390, height=844), device_scale_factor=2, has_touch=True, is_mobile=True); g = c.new_page()
    g.on('console', lambda m: errs.append(m.text) if m.type == 'error' else 0); g.on('pageerror', lambda e: errs.append(str(e)))
    g.goto(f'http://127.0.0.1:{srv.server_port}/'); g.wait_for_timeout(500)
    J = g.evaluate; W = g.wait_for_timeout
    def shot(n): SHOT and g.screenshot(path=f'{SHOT}/{n}.png')
    def hold(sel):
        el = g.locator(sel).last; el.scroll_into_view_if_needed(); W(80); r = el.bounding_box(); g.mouse.move(r['x'] + r['width'] / 2, r['y'] + min(r['height'] / 2, 60)); g.mouse.down(); W(520); g.mouse.up(); W(60)
    def key(*ks):
        for k in ks: g.locator(f'[data-k="{k}"]').tap(); W(40)
    def has(i): assert J(f"__game.S.bag.includes('{i}')"), f'not bagged: {i}'
    W(1500); shot('00-menu'); r = g.locator('.drawer.dmain').bounding_box(); x, y = r['x'] + r['width'] / 2, r['y'] + r['height'] * .7
    g.mouse.move(x, y); g.mouse.down(); g.mouse.move(x, y + r['height'] * .5, steps=8); W(150); shot('00-drawer'); g.mouse.up(); W(2600); J('window.__fast=.12')
    # the first phone
    F = dict(force=True); g.locator('.o-mt').tap(**F); W(400); shot('01a-lock'); g.mouse.move(200, 700); g.mouse.down(); g.mouse.move(200, 520, steps=5); g.mouse.up(); W(400)
    for d in '0417': g.locator(f'.pad button:text-is("{d}")').tap()
    W(700); assert J('__game.S.open.mt'); g.locator('[data-app=Messages]').tap(); W(350); g.locator('.row').nth(0).tap(); W(400); hold('.bub:has-text("I QUIT")'); shot('01b-bagged')
    g.locator('.view.in').last.locator('.back').tap(); W(350); g.locator('.row').nth(1).tap(); W(400); hold('.bub:has-text("mom made chilli")'); g.locator('.edge').tap(force=True); W(300); shot('01c-bench'); g.locator('.o-file').tap(); W(300)
    g.locator('.slot').first.tap(); W(120); g.locator('.chooser .ev', has_text='I QUIT').tap(); W(120); g.locator('.slot').first.tap(); W(120); g.locator('.chooser .ev', has_text='mom made').tap(); g.locator('select').first.select_option('dev'); shot('01d-form'); g.locator('.send').tap(); W(150); assert J('__game.S.solved.first')
    g.wait_for_function("__game.S.stage==='main'", timeout=30000); W(500); shot('01e-arrive'); W(900)
    # red flip phone: sent messages, then the black picture
    g.locator('.o-jo').tap(); W(400); key('ok', 'ok', 'down', 'ok', 'down', 'ok'); shot('01-forged-2008'); hold('[data-k=ok]'); has('jo.out.1')
    key('clr', 'clr', 'up', 'ok', *['down'] * 11, 'ok'); hold('[data-k=ok]'); has('jo.in.11')
    key('end', 'ok', '4', 'ok', *['right'] * 6); W(100); shot('02-dark-photo'); key('end', 'ok', '5', 'ok', 'ok'); W(700); shot('03-voice'); key('end')
    # taped phone
    g.locator('.edge').tap(force=True); W(300); shot('04-bench'); g.locator('.o-cb').tap(); W(300); g.locator('.unlock').tap(); W(350)
    for d in '2214': g.locator(f'.pad button:text-is("{d}")').tap()
    W(700); assert J('__game.S.open.cb'); g.locator('.appi').nth(0).tap(); W(350); g.locator('.row').nth(0).tap(); W(350); hold('.bub:has-text("Deborah, I am sorry")'); assert J("__game.S.bag.some(x=>x.startsWith('cb.deb'))"); shot('05-forged-2014')
    g.locator('.view.in').last.locator('.back').tap(); W(350); g.locator('.row').nth(2).tap(); W(350); hold('.bub:has-text("might I borrow")')
    g.locator('.hk').tap(); W(350); g.locator('.appi').nth(1).tap(); W(350); g.locator('.ph').nth(5).tap(); W(400); hold('.stage'); has('p.cb_piano_room')
    # first alarm
    J('__game.S.since=99'); g.wait_for_function("document.body.classList.contains('ringing')", timeout=6000); g.locator('.edge').tap(force=True); W(300); shot('06-ringing'); g.locator('.o-jo').tap(**F); W(300); shot('07-alarm'); key('end'); W(200); assert not J("document.body.classList.contains('ringing')")
    # orange phone
    g.locator('.edge').tap(force=True); W(300); g.locator('.o-wh').tap(**F); W(300); g.locator('.unlock').tap(); W(350)
    for d in '110808': g.locator(f'.pad button:text-is("{d}")').tap()
    W(700); shot('08a-home'); g.locator('.pull').tap(); W(450); shot('08b-shade'); g.locator('.sbk').tap(position=dict(x=100, y=800)); W(400); g.locator('[data-app=Messages]').tap(); W(350); shot('08c-list'); g.locator('.row:has-text("Pip")').tap(); W(350); hold('.bub:has-text("Hello Philippa")'); shot('08-forged-2026')
    g.locator('.gest').tap(); W(350); g.locator('[data-app=Photos]').tap(); W(350); g.locator('.del').tap(); W(350); g.locator('.view.in').last.locator('.ph').nth(0).tap(); W(400); shot('09-deleted'); hold('.stage'); has('p.wr_sconce')
    J('__game.S.since=99'); g.wait_for_selector('.toast', timeout=8000); shot('10-toast'); g.locator('.toast').last.tap(); W(700); g.wait_for_selector('.quick button', timeout=8000); shot('11-live'); g.locator('.quick button').nth(1).tap(); W(1500); g.wait_for_selector('.quick button', timeout=8000); shot('12-reply')
    # the report
    g.locator('.edge').tap(force=True); W(300); g.locator('.o-file').tap(); W(300); shot('13-report')
    def fill(section, n, text): g.locator('.q').nth(section).locator('.slot').first.tap(); W(120); g.locator('.chooser .ev', has_text=text).first.tap(); W(120)
    fill(0, 0, 'Mom, I am safe'); fill(0, 1, 'Deborah, I am sorry'); g.locator('.q').nth(0).locator('.slot').first.tap(); W(120); shot('14-chooser'); g.locator('.chooser .ev', has_text='Hello Philippa').first.tap(); W(120)
    g.locator('.q').nth(0).locator('.send').tap(); W(200); assert J('__game.S.solved.msgs')
    g.locator('select').nth(0).select_option('ruth'); fill(1, 0, 'Rehearsal runs'); fill(1, 1, 'might I borrow'); g.locator('.q').nth(1).locator('.send').tap(); W(200); assert not J('__game.S.solved.who')
    g.locator('select').nth(0).select_option('pryce'); g.locator('.q').nth(1).locator('.send').tap(); W(200); assert J('__game.S.solved.who')
    J('__game.S.since=999'); W(4500); assert J("__game.S.live.some(m=>m.img==='live_garage')"); J('__game.S.since=999'); W(4500); assert J("__game.S.live.some(m=>m.img==='live_garage2')"); shot('15-stamped')
    g.locator('select').nth(1).select_option('alder'); g.locator('.q').nth(2).locator('.slot').first.tap(); W(120); g.locator('.chooser .ev', has_text='Alder Ct').first.tap(); W(120); g.locator('.q').nth(2).locator('.slot').first.tap(); W(120); g.locator('.chooser .ev', has_text='No location').first.tap(); W(120); g.locator('.q').nth(2).locator('.send').tap(); W(200); assert J('__game.S.solved.place')
    g.locator('select').nth(2).select_option('ruth'); g.locator('.q').nth(3).locator('.send').tap(); W(200); assert J('__game.S.solved.keeper')
    J('__game.S.since=99;window.__fast=.3'); g.wait_for_function("document.body.classList.contains('dark')", timeout=20000); W(300); shot('16-dark'); g.wait_for_function("document.body.classList.contains('ringing')", timeout=30000); shot('17-dark-ringing')
    if MODE == 'clean': g.locator('.o-jo').tap(**F); W(250); shot('18-dark-flip'); key('end')
    g.wait_for_selector('.end', timeout=60000); shot('19-ending'); assert J('__game.S.ended') == MODE, J('__game.S.ended')
    for _ in range(12):
        if g.locator('.end h1').count(): break
        g.locator('.end button').first.tap(); W(250)
        if not g.locator('.end button').count(): W(5000)
    shot('20-credits'); print('finished:', J('__game.S.ended'), '| errors:', errs)
