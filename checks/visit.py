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
const NativeDate = Date;
let now = NativeDate.parse('2026-12-25T12:00:00+03:00');
window.Date = class extends NativeDate {
    constructor(...args){ super(...(args.length ? args : [now])); }
    static now(){ return now; }
};
window.attempts = [];
window.problems = [];
window.changes = [];
const bookings = [];
const menu = {0:['Крылья барбекю',480],1:['Чесночные гренки',365],104:['Морской сет',1495]};
const items = cart => Object.entries(cart).map(([code,qty]) => ({
    code:+code, qty, name:menu[code][0], price:menu[code][1]
}));
// Stored date is UTC midnight. The visit starts at 19:00 Moscow time, i.e. 16:00 UTC.
const startUtc = NativeDate.parse('2026-12-25T19:00:00+03:00');
window.timeLeft = ms => { now = startUtc - ms; };
window.seedBooking = () => {
    const visit = {date:NativeDate.UTC(2026,11,25),start:1140,room:2,tables:[2],duration:142,guests:3,
        filmId:326,title:'Побег из Шоушенка',total:6345,dishes:items({104:4,1:1})};
    bookings.push({id:crypto.randomUUID(),revision:0,created:now-600000,cancelUntil:now-300000,
        state:'confirmed',persistent:true,until:startUtc+visit.duration*60000,visit});
};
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
            case 'list': return ok({rows:bookings,persistent:true});
            case 'replaceFilm':
            case 'replaceDishes': {
                changes.push(data);
                const r=bookings[0];
                if (!r || r.id!==data.id || data.revision!==r.revision || !data.operation ||
                    changes.slice(0,-1).some(change=>change.operation===data.operation)) {
                    problems.push('Missing ID, stale revision or duplicate operation');
                    return ok({error:'Некорректная операция',status:409});
                }
                if (data.action==='replaceFilm') {
                    if (data.filmId!==409) throw Error('Unexpected film');
                    Object.assign(r.visit,{filmId:409,title:'Сияние',duration:144});
                    r.until=startUtc+144*60000;
                } else {
                    r.visit.dishes=items(data.cart);
                    r.visit.total=r.visit.dishes.reduce((s,d)=>s+d.qty*d.price,0);
                }
                r.revision++;
                return ok({record:r});
            }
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
    def __init__(self, width=390, height=844):
        self.size = [width, height]
        options = {
            'args': ['--headless=new', '--disable-dev-shm-usage', '--disable-background-networking',
                     '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
                     '--window-size=412,848', '--lang=ru', '--force-prefers-reduced-motion'],
            'mobileEmulation': {
                'deviceMetrics': {'width': width, 'height': height, 'pixelRatio': 2, 'mobile': True, 'touch': True},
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

    def type_text(self, selector, text):
        self.click(selector)
        element = self.js('return document.activeElement')
        call(self.path + '/element/' + next(iter(element.values())) + '/value', {'text': text})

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

    def on_screen(self, *selectors):
        # click() may auto-scroll. Verify the controls are already visible and usable BEFORE clicking.
        def problem():
            return self.js("""
                const size=[innerWidth,innerHeight], failures=[];
                if (size.some((n,i)=>n!==arguments[1][i])) failures.push(['viewport',size,arguments[1]]);
                for(const sel of arguments[0]){
                    const el=document.querySelector(sel);
                    if(!el){failures.push([sel,'missing']);continue;}
                    const r=el.getBoundingClientRect();
                    const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
                    if(!r.width||!r.height||r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||
                       el.matches(':disabled,[aria-disabled="true"]')||!hit||!el.contains(hit))
                       failures.push([sel,r.toJSON(),hit?.outerHTML.slice(0,100)]);
                }
                return failures;
            """, selectors, self.size)
        try:
            wait(lambda: not problem(), 'Controls require scrolling or cannot be tapped')
        except AssertionError as error:
            raise AssertionError((str(error), problem())) from error

    def check_offer(self, scope):
        film = scope+' [data-visit-films]'
        self.on_screen(film, scope+' [data-visit-food]')
        self.check_summary('Выбрать фильм', selector=film)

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


def catalogue(ui):
    ui.page('#films')
    ui.check_summary('300', selector='#film-count')
    ids = ui.js("return [...document.querySelectorAll('#film-grid [data-film]')].map(b=>+b.dataset.film)")
    assert len(set(ids)) == len(ids) == 300, (len(ids), len(set(ids)))
    assert 409 in ids and not set(ids).intersection({
        41519,41520,41381,41431,808639,41442,1183599,81041,5089032,
        1000443,7525290,1345722,1191022,436263,5501397,601564,893506,
    }), 'Unexpected set of films'
    ui.type_text('#film-search', 'Кинг')
    ui.click('[data-film="409"]')
    ui.check_summary('Сияние', '1980', 'Кубрик', 'Кинга', selector='#dialog')
    ui.check_layout()
    assert not ui.js('return attempts.length || changes.length')
    print('PASS 300 unique films, 17 exclusions, search by author opens The Shining (1980)')


def my_booking(ui):
    ui.js('seedBooking()')
    ui.click('#nav [href="#mine"]')
    ui.page('#mine')
    wait(lambda: ui.js("return !!document.querySelector('[data-replace-film]')"), 'Missing edit controls')
    ui.check_summary('Побег из Шоушенка', '19:00', '№22', 'Чесночные гренки', selector='#records')


def revise(ui):
    my_booking(ui)
    ui.js('timeLeft(180*60000)')  # Exactly three hours still allows a film change.
    ui.click('[data-replace-film]')
    ui.type_text('#replace-film-term', 'Сияние')
    ui.click('[data-pick-film="409"]')
    ui.check_layout()
    assert not ui.js('return changes.length')
    ui.click('[data-save-film]')
    wait(lambda: ui.js("return document.querySelector('#records')?.innerText.includes('Сияние')"),
         'Replacement film did not appear in the existing booking')
    ui.check_summary('Сияние', '19:00', '21:24', '№22', 'Чесночные гренки', selector='#records')
    ui.click('[data-add-order]')
    ui.click('#selected-food-list [data-less="104"]')
    assert ui.js("return document.querySelector('#save-addition').disabled"), 'Below the 5000 cinema minimum'
    ui.click('[data-swap-food="1"]')
    ui.type_text('#add-food-term', 'Крылья')
    ui.click('#add-food-list [data-more="0"]')
    assert not ui.js("return document.querySelector('#selected-food-list [data-qty=\"1\"]') !== null")
    ui.click('#selected-food-list [data-more="0"]')
    ui.check_layout()
    assert ui.js('return changes.length===1')
    ui.click('#save-addition')
    wait(lambda: ui.js("return document.querySelector('#records')?.innerText.includes('Крылья барбекю')"),
         'Preorder did not update')
    ui.check_summary('Сияние', '19:00', '№22', 'Крылья барбекю', 'Морской сет', selector='#records')
    assert not ui.js("return document.querySelector('#records').innerText.includes('Чесночные гренки')")
    film, dishes = ui.js('return changes')
    assert film['action']=='replaceFilm' and film['revision']==0 and film['filmId']==409, film
    assert dishes['action']=='replaceDishes' and dishes['revision']==1 and dishes['cart']=={'0':2,'104':3}, dishes
    assert film['id']==dishes['id'] and film['operation']!=dishes['operation']
    assert not ui.js('return attempts.length')
    ui.check_layout()
    print('PASS film and full basket replaced in one booking, minimum, IDs and revisions checked')


def deadlines(ui):
    my_booking(ui)
    ui.click('[data-replace-film]')
    ui.type_text('#replace-film-term', 'Сияние')
    ui.click('[data-pick-film="409"]')
    ui.js('timeLeft(180*60000)')
    wait(lambda: ui.js("return document.querySelector('[data-save-film]')?.disabled===false"),
         'Film change should be possible exactly 3 hours before the visit')
    ui.js('timeLeft(180*60000-1)')
    wait(lambda: ui.js("return !document.querySelector('[data-save-film]:enabled, [data-replace-film]')"),
         'Film change stayed enabled past the deadline')
    if ui.js("return !!document.querySelector('dialog[open]')"):
        ui.click('#dialog .close')
    ui.js('timeLeft(120*60000+1)')
    ui.click('[data-add-order]')
    ui.click('#selected-food-list [data-more="104"]')
    assert ui.js("return document.querySelector('#save-addition')?.disabled===false")
    ui.js('timeLeft(120*60000)')
    wait(lambda: ui.js("return !document.querySelector('#save-addition:enabled, [data-add-order]')"),
         'Dishes editable at exactly 2 hours')
    assert not ui.js('return attempts.length || changes.length')
    ui.check_layout()
    print('PASS Moscow deadlines update open dialogs and booking list without sending changes')


def start_home(ui):
    ui.page('#home')
    ui.check_summary('Забронировать стол', selector='.main-book')
    ui.click('.main-book a')
    ui.page('#reserve')
    ui.click('[data-party-size="4"]')
    ui.check_summary('Зал №1', selector='#info')
    ui.check_summary('19:00', selector='#time')
    ui.click('#room [data-table="2"]')
    ui.check_offer('#table-offer')
    ui.on_screen('#next')
    ui.check_layout()
    ui.check_summary('Стол №2', selector='#selection-title')


def home_table(ui):
    start_home(ui)
    ui.click('#next')
    ui.page('#preorder')
    ui.check_offer('#content')
    ui.check_summary('Ваш визит','Зал №1','Стол №2','25 декабря','19:00',selector='#content')
    ui.click('#content [data-visit-food]')
    ui.page('#food')
    ui.on_screen('#content [data-visit-films]')
    ui.check_summary('Зал №1', 'Стол №2', '19:00')
    ui.add_dishes()
    ui.on_screen('#content [data-visit-films]', '#basket-price')
    ui.click('#content [data-visit-films]')
    ui.page('#films/visit')
    ui.check_summary('25 декабря','19:00','Зал №1','Стол №2')
    ui.click('[data-film="430"]')
    assert ui.js('return document.querySelector("[data-build-plan]").disabled')
    ui.click('[data-mtime="1260"]')
    ui.check_summary('21:00', selector='[data-build-plan]')
    ui.click('#dialog .close')
    ui.page('#films/visit')
    ui.check_summary('25 декабря','19:00','Стол №2')
    ui.click('#content [href="#preorder"]')
    ui.page('#preorder')
    ui.check_summary('25 декабря','19:00','Зал №1','Стол №2','Морской сет',selector='#content')
    ui.check_summary('4', selector='[data-qty="104"]')
    ui.check_offer('#content')
    ui.click('#content [data-visit-films]')
    ui.page('#films/visit')
    ui.click('[data-film="430"]')
    assert ui.js('return document.querySelector("[data-build-plan]").disabled')
    ui.click('[data-mtime="1260"]')
    ui.check_summary('28 декабря','21:00',selector='[data-build-plan]')
    ui.page('#films/visit')
    ui.click('[data-build-plan]')
    ui.page('#filmplan')
    wait(lambda: ui.chosen()==[2], 'Same hall must keep the original available table')
    ui.check_summary('28 декабря','21:00','Зал №1','Шрэк','Морской сет',selector='#content')
    ui.submit('[data-review]',date=MONDAY,start=1260,duration=90,room=1,
              tables=[2],guests=4,filmId=430,cart={'104':4},total=5980)
    print('PASS home to hall 1, visible film and food options, menu to film and back, explicit Monday change',ui.size)


def home_change_hall(ui):
    start_home(ui)
    ui.click('#table-offer [data-visit-food]')
    ui.page('#food')
    ui.add_dishes()
    ui.click('#content [data-visit-films]')
    ui.page('#films/visit')
    ui.click('[data-film="430"]')
    ui.click('[data-mroom="2"]')
    assert ui.js('return document.querySelector("[data-build-plan]").disabled')
    ui.click(f'[data-mday="{FRIDAY}"]')
    ui.click('[data-mtime="1140"]')
    ui.page('#films/visit')
    ui.click('[data-build-plan]')
    ui.page('#filmplan')
    wait(lambda: ui.js("return !!document.querySelector('[data-pick-table]:enabled')"),
         'Second hall tables unavailable after choosing a new hall')
    assert not ui.chosen(), 'Do not silently reassign a table in another hall'
    ui.check_summary('Зал №2','25 декабря','19:00','Морской сет',selector='#content')
    ui.click('[data-pick-table="3"]')
    ui.submit('[data-review]',date=FRIDAY,start=1140,duration=90,room=2,
              tables=[3],guests=4,filmId=430,cart={'104':4},total=5980)
    print('PASS explicit change of hall keeps date, party and dishes and requires a new table')


def from_table(ui):
    ui.click('[data-party-size="4"]')
    ui.click('[data-second="1"]')
    ui.click('[data-second="2"]')
    assert ui.chosen('second') == [2]
    ui.check_offer('#table-offer')
    ui.click('#table-offer [data-visit-films]')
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
    ui.check_offer('#table-offer')
    ui.check_summary('Вечерний показ','19:00',selector='#table-offer')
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
        mobile = [('#home',home_table), (reserve,from_table), (reserve.replace('12-25','12-26'),scheduled)]
        rest = [('#home',home_change_hall), ('#films',catalogue), ('#home',revise), ('#home',deadlines),
                (reserve,table_movie), ('#films',from_film), (reserve,table_only)]
        cases = [(route,fn,size) for size in [(360,640),(390,844)] for route,fn in mobile]
        for route, scenario, size in cases+[(route,fn,(390,844)) for route,fn in rest]:
            ui = Guest(*size)
            try:
                call(ui.path + '/url', {'url': f'http://127.0.0.1:{server.server_port}/derby/{route}'})
                scenario(ui)
            except Exception:
                print(scenario.__name__, size, ui.js("""return [location.hash,
                    document.querySelector('dialog[open]')?.innerText?.slice(0,320),
                    document.body.innerText.slice(0,600), window.attempts, window.changes, window.problems]"""))
                raise
            finally:
                call(ui.path, method='DELETE')
    finally:
        driver.terminate()
        server.shutdown()
