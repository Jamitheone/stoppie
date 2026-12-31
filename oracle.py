# python3 oracle.py : headless 390x844 + 1280x800, game renders and plays (touch + keyboard), zero console errors, manifest + SW active, offline reload.
import http.server, threading, functools, sys, os, json
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a, **k): pass
H = functools.partial(Q, directory='.')
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_port}/'; bad = 0
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in ((390, 844), (1280, 800)):
        ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=True); pg = ctx.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(url); pg.wait_for_function('window.__stoppie && window.__stoppie.tick > 5')
        pg.wait_for_function('navigator.serviceWorker.ready.then(r=>!!r.active)'); pg.reload(); pg.wait_for_function('window.__stoppie && window.__stoppie.tick > 5')
        m = json.loads(pg.evaluate("fetch(document.querySelector('link[rel=manifest]').href).then(r=>r.text())"))
        sw = pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>!!(r&&r.active))")
        play = lambda: (pg.wait_for_selector('#menu .go'), pg.wait_for_timeout(420), pg.click('[data-a=play]'))
        play(); pg.wait_for_timeout(300); waits = pg.evaluate('!__stoppie.ready && !__stoppie.model.over')
        # keyboard: hold space -> wheelie (angle>0) ; then release -> goes negative
        pg.keyboard.down('Space'); pg.wait_for_timeout(300); a1 = pg.evaluate('__stoppie.model.angle'); pg.keyboard.up('Space')
        pg.wait_for_function('__stoppie.model.over', timeout=5000); a2 = pg.evaluate('__stoppie.model.angle')
        # crash returns to the menu, play again, touch starts and holds
        play()
        pg.mouse.move(w / 2, h / 2); pg.mouse.down(); pg.wait_for_timeout(300); a3 = pg.evaluate('__stoppie.model.angle'); over3 = pg.evaluate('__stoppie.model.over'); pg.mouse.up()
        ctx.set_offline(True); pg.reload(); pg.wait_for_function('window.__stoppie && window.__stoppie.tick > 5'); ctx.set_offline(False)
        pg.screenshot(path=f'oracle_{w}x{h}.png')
        ok = waits and not errs and sw and m['name'] == 'Stoppie' and a1 > 0 and a2 < 0 and a3 > 0 and not over3
        bad += not ok
        print(f'{w}x{h}: console_errors={len(errs)} {errs} manifest={m["name"]!r} sw_active={sw} key_hold_angle={a1:.2f} release_crash_angle={a2:.2f} touch_restart_angle={a3:.2f} offline_reload=ok -> {"PASS" if ok else "FAIL"}')
    b.close()
sys.exit(bad)
