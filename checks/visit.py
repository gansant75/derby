"""Exercise the guest UI in Chrome. Only localhost is reachable and all demo calls are fixtures."""
import json
import subprocess
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

DRIVER = 'http://127.0.0.1:9515'
FRIDAY = 1798156800000  # Date.UTC(2026, 11, 25)
MONDAY = FRIDAY + 3 * 86400000
FIXTURE = """
(() => {
const NativeDate = Date, now = NativeDate.parse('2026-12-25T12:00:00+03:00');
window.Date = class extends NativeDate {
    constructor(...args){ super(...(args.length ? args : [now])); }
    static now(){ return now; }
};
window.attempts = [];
window.problems = [];
addEventListener('error', event => { if(event.message) problems.push(event.message) });
addEventListener('unhandledrejection', event => problems.push(String(event.reason)));
const localFetch = window.fetch.bind(window);
window.fetch = async (input, config) => {
    const url = new URL(input.url || input, location.href);
    if(url.origin === location.origin) return localFetch(input, config);
    if(url.pathname === '/api/schedule') return Response.json({games:[], movies:[
        {enabled:true, room:'Зал 2', title:'Вечерний показ', start:'2026-12-26T19:00:00+03:00', minutes:120}
    ], stamp:now});
    if(url.hostname === 'script.google.com') {
        const {data} = JSON.parse(config.body);
        const ok = extra => Response.json({channel:'demo', ...extra});
        switch(data.action) {
            case 'heartbeat': return ok({});
            case 'shows': return ok({movies:[]});
            case 'slots': return ok({tables:data.room === 1 ? [1,2,3,4,5,6,7,8] : [1,2,3,4,5], busy:[], events:[]});
            case 'list': return ok({rows:[]});
            case 'submit':
                attempts.push(data.visit);
                return ok({record:{id:data.id}});
        }
    }
    problems.push('Unexpected request: ' + url.hostname);
    throw new Error('No external network in UI tests');
};
})();
"""


class LocalApp(SimpleHTTPRequestHandler):
    def do_GET(self):
        if not self.path.startswith('/derby/'):
            return self.send_error(404)
        self.path = self.path[len('/derby'):]
        try:
            super().do_GET()
        except (BrokenPipeError, ConnectionResetError):
            pass  # A browser can discard images when changing screens.

    def end_headers(self):
        self.send_header('Content-Security-Policy', "connect-src 'self'; img-src 'self' data:")
        super().end_headers()

    def log_message(self, *args):
        pass


def call(path, body=None, method=None):
    data = None if body is None else json.dumps(body).encode()
    request = Request(DRIVER + path, data, {'Content-Type': 'application/json'}, method=method)
    try:
        with urlopen(request, timeout=30) as response:
            return json.load(response)['value']
    except HTTPError as error:
        raise RuntimeError(json.load(error)['value']['message'][:400]) from error


def wait(check, description):
    deadline = time.monotonic() + 5
    while time.monotonic() < deadline:
        if result := check():
            return result
        time.sleep(.05)
    raise AssertionError(description)


class Guest:
    def __init__(self):
        options = {
            'args': ['--headless=new', '--disable-dev-shm-usage', '--disable-background-networking',
                     '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
                     '--window-size=412,848', '--lang=ru', '--force-prefers-reduced-motion'],
            'mobileEmulation': {
                'deviceMetrics': {'width': 390, 'height': 844, 'pixelRatio': 2, 'mobile': True, 'touch': True},
                'userAgent': ('Mozilla/5.0 (Linux; Android 15; Pixel 7) AppleWebKit/537.36 '
                              '(KHTML, like Gecko) Chrome/145.0.0.0 Mobile Safari/537.36'),
                'clientHints': {'platform': 'Android', 'mobile': True},
            },
        }
        caps = {'browserName': 'chrome', 'goog:chromeOptions': options}
        self.path = '/session/' + call('/session', {'capabilities': {'alwaysMatch': caps}})['sessionId']
        call(self.path + '/goog/cdp/execute', {
            'cmd': 'Page.addScriptToEvaluateOnNewDocument', 'params': {'source': FIXTURE}
        })

    def js(self, script, *args):
        return call(self.path + '/execute/sync', {'script': script, 'args': args})

    def click(self, selector):
        # Scroll like a guest, then ask WebDriver to click the actual on-screen control.
        element = wait(lambda: self.js("""
            const el = Array.from(document.querySelectorAll(arguments[0])).find(e =>
                !e.disabled && e.getClientRects().length && e.getAttribute('aria-disabled') !== 'true');
            if(!el) return null;
            el.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
            const r = el.getBoundingClientRect();
            const top = document.elementFromPoint(r.left+r.width/2, r.top+r.height/2);
            return el.contains(top) ? el : null;
        """, selector), 'Unreachable action: ' + selector)
        call(self.path + '/element/' + next(iter(element.values())) + '/click', {})

    def page(self, route):
        wait(lambda: self.js('return location.hash === arguments[0]', route), 'Expected ' + route)
        assert not self.js('return attempts.length'), 'Premature submission at ' + route
        self.check_layout()

    def check_layout(self):
        overflow = self.js("""
            return [...document.querySelectorAll('body,#app,#content,dialog[open]')]
                .filter(el => el.scrollWidth > el.clientWidth + 2).map(el => el.id || el.tagName);
        """)
        assert not overflow, ('Horizontal overflow', overflow)
        assert not self.js('return problems'), self.js('return problems')

    def check_summary(self, *terms, selector='.visit-strip'):
        value = self.js('return document.querySelector(arguments[0])?.innerText || ""', selector)
        assert all(term in value for term in terms), (terms, value)

    def chosen(self, key='pick-table'):
        return self.js("""
            const attr = 'data-' + arguments[0];
            return Array.from(document.querySelectorAll('['+attr+'][aria-pressed=true]'), e => +e.getAttribute(attr));
        """, key)

    def add_dishes(self):
        for _ in range(4):
            self.click('[data-more="104"]')  # 4 x 1,495, enough for a custom screening

    def submit(self, selector, **expected):
        assert self.js('return attempts.length') == 0
        self.click(selector)
        wait(lambda: self.js("return location.hash === '#mine'"), 'Submission did not open My bookings')
        requests = self.js('return attempts')
        assert len(requests) == 1, requests
        visit = requests[0]
        for key, value in expected.items():
            assert visit.get(key) == value, (key, value, visit)
        self.check_layout()
        print('PASS single fixture submission', visit)


def from_table(ui):
    ui.click('[data-party-size="4"]')
    ui.click('[data-second="1"]')
    ui.click('[data-second="2"]')
    assert ui.chosen('second') == [2]
    ui.click('#second [data-visit-films]')
    ui.page('#films/visit')
    ui.check_summary('25 декабря', '19:00', '№22')
    ui.click('[data-film="430"]')  # 90 minutes, fits exactly
    ui.click('[data-build-plan]')
    ui.page('#filmplan')
    wait(lambda: ui.chosen() == [2], 'Table 22 was lost in the film picker')
    assert ui.js("return !document.querySelector('dialog[open]')"), 'Repeated guest prompt'
    for n in (1, 2):
        ui.click(f'[data-pick-table="{n}"]')
        assert ui.chosen() == [n], ui.chosen()
    ui.click('[href="#filmfood"]')
    ui.page('#filmfood')
    ui.check_summary('25 декабря', '19:00', '№22')
    ui.add_dishes()
    ui.click('#basket-price')
    ui.page('#filmplan')
    ui.click('[data-no-film]')
    ui.page('#preorder')
    ui.check_summary('19:00', '22', selector='#content')
    ui.check_summary('4', selector='[data-qty="104"]')
    ui.click('#content a[href*="draft=1"]')
    ui.click('[data-second="3"]')
    ui.click('#next')
    ui.page('#preorder')
    ui.check_summary('19:00', '23', selector='#content')
    ui.check_summary('4', selector='[data-qty="104"]')
    print('PASS 4 guests, table 22, same film time and table, food survives film removal and table change')
    ui.submit('[data-checkout]', date=FRIDAY, start=1140, duration=90, room=2,
              tables=[3], guests=4, filmId=None, cart={'104': 4}, total=5980)


def from_film(ui):
    ui.click('[data-film="430"]')
    ui.click('[data-mroom="1"]')
    ui.click('[data-mtime="1260"]')
    ui.click('[data-build-plan]')
    for size in (1, 2, 3, 4):
        if size > 1:
            ui.click('[data-film-party]')
        ui.click(f'[data-party-size="{size}"]')
        ui.page('#filmplan')
        ui.click('[data-pick-table="1"]')
        assert ui.chosen() == [1], (size, ui.chosen())
        ui.click('[data-pick-table="2"]')
        assert ui.chosen() == [2], (size, ui.chosen())
    assert ui.js("""return document.querySelector('[data-pick-table="7"]').disabled"""), 'Two seats for 4 guests'
    ui.click('[data-film-party]')
    ui.click('[data-party-size="5"]')
    for number in (1, 2):
        if number not in ui.chosen():
            ui.click(f'[data-pick-table="{number}"]')
    assert ui.chosen() == [1, 2], ui.chosen()
    ui.click('[data-film-party]')
    ui.click('[data-party-size="4"]')
    assert len(ui.chosen()) <= 1, ui.chosen()
    ui.click('[data-pick-table="3"]')
    assert ui.chosen() == [3], ui.chosen()
    print('PASS 1–4 guests switch tables, 5 guests select two tables, reducing to 4 removes additional tables')
    ui.click('[href="#filmfood"]')
    ui.page('#filmfood')
    ui.check_summary('28 декабря', '21:00', '№3')
    ui.add_dishes()
    ui.click('#basket-price')
    ui.page('#filmplan')
    ui.submit('[data-review]', date=MONDAY, start=1260, room=1, duration=90, guests=4,
              tables=[3], filmId=430, cart={'104': 4}, total=5980)


def table_only(ui):
    ui.click('[data-party-size="2"]')
    ui.click('[data-second="1"]')
    ui.click('#next')
    ui.page('#preorder')
    ui.click('[data-visit-food]')
    ui.page('#food')
    ui.check_summary('25 декабря', '19:00', '№21')
    ui.click('#basket-price')
    ui.page('#preorder')
    ui.submit('[data-checkout]', date=FRIDAY, start=1140, duration=90, room=2,
              tables=[1], guests=2, filmId=None, cart={}, total=0)


def scheduled(ui):
    ui.click('[data-party-size="3"]')
    ui.click('[data-second="5"]')
    ui.check_summary('Вечерний показ','19:00',selector='#second-offer')
    ui.click('[data-visit-films]')
    ui.page('#films/visit')
    ui.check_summary('26 декабря','19:00','№25')
    ui.click('[data-film="430"]')
    assert ui.js('return document.querySelector("[data-build-plan]").disabled')
    assert not ui.js("return document.querySelector('[data-mtime=\"1140\"]')")
    ui.click('[data-mtime="1260"]')
    ui.click('#dialog [data-close]')
    ui.check_summary('26 декабря','19:00','№25')
    ui.click('[data-film="430"]')
    ui.click('[data-mtime="1260"]')
    ui.check_summary('Перенести','21:00',selector='[data-build-plan]')
    ui.click('[data-build-plan]')
    ui.page('#filmplan')
    wait(lambda: ui.chosen() == [5], 'Table lost after explicit time change')
    ui.click('[href="#filmfood"]')
    ui.check_summary('26 декабря','21:00','№25')
    ui.add_dishes()
    ui.click('#basket-price')
    ui.submit('[data-review]', date=FRIDAY+86400000, start=1260, room=2,
              tables=[5], guests=3, duration=90, filmId=430, cart={'104':4}, total=5980)
    print('PASS assigned show: old time stays on cancel, new time requires an explicit tap')


def table_movie(ui):
    ui.click('[data-party-size="4"]')
    ui.click('[data-second="4"]')
    ui.click('[data-visit-food]')
    ui.page('#food')
    ui.add_dishes()
    ui.click('[href="#preorder"]')
    ui.page('#preorder')
    ui.click('[data-visit-films]')
    ui.click('[data-film="326"]')
    ui.check_summary('21:22', '20:30', selector='#modal-body')
    ui.click('[data-build-plan]')
    ui.page('#filmplan')
    wait(lambda: ui.chosen()==[4], 'Table lost when adding a film')
    ui.submit('[data-review]', date=FRIDAY, start=1140, room=2,
              tables=[4], guests=4, duration=142, filmId=326, cart={'104':4}, total=5980)
    print('PASS table, food, long film: end time disclosed, same original start and existing cart')


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    server = ThreadingHTTPServer(('127.0.0.1', 0), lambda *args: LocalApp(*args, directory=root))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    driver = subprocess.Popen(['chromedriver', '--port=9515'])

    def ready():
        try:
            return call('/status')['ready']
        except URLError:
            return False

    try:
        wait(ready, 'ChromeDriver did not start')
        reserve = '#reserve?room=2&date=2026-12-25&time=1140'
        for route, scenario in [(reserve.replace('12-25','12-26'), scheduled),
                                (reserve, table_movie), (reserve, from_table), ('#films', from_film), (reserve, table_only)]:
            ui = Guest()
            try:
                call(ui.path + '/url', {'url': f'http://127.0.0.1:{server.server_port}/derby/{route}'})
                scenario(ui)
            except Exception:
                print(scenario.__name__, ui.js("""return [location.hash,
                    document.querySelector('dialog[open]')?.innerText?.slice(0,320),
                    document.body.innerText.slice(0,600), window.attempts, window.problems]"""))
                raise
            finally:
                call(ui.path, method='DELETE')
    finally:
        driver.terminate()
        server.shutdown()
