"""Public guest QR smoke test. Fresh Chrome profiles, no account, clicks or installs."""
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile
import time
from urllib.error import URLError
from urllib.request import Request, urlopen

ROOT = 'https://gansant75.github.io/derby/'
QR = ROOT + 'qr/'
DRIVER = 'http://127.0.0.1:9515'
APK = Path('Derby.apk').read_bytes()
DEVICES = {
    'iOS': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
    'Android': 'Mozilla/5.0 (Linux; Android 15; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Mobile Safari/537.36',
}


def wait_for_pages():
    deadline = time.monotonic() + 120
    while time.monotonic() < deadline:
        try:
            with urlopen(QR, timeout=8) as response:
                if response.status == 200 and b'Derby' in response.read():
                    print('QR landing page is online', response.url)
                    return
        except URLError as error:
            print('Waiting for Pages', error)
        time.sleep(4)
    raise RuntimeError('No published QR page within two minutes')


def call(path, body=None, method=None):
    data = None if body is None else json.dumps(body).encode()
    request = Request(DRIVER + path, data, {'Content-Type': 'application/json'}, method=method)
    with urlopen(request, timeout=30) as response:
        return json.load(response)['value']


def check_device(platform, ua, directory):
    options = {
        'args': ['--headless=new', '--disable-dev-shm-usage', '--window-size=412,848', '--lang=ru'],
        'mobileEmulation': {
            'deviceMetrics': {'width': 390, 'height': 844, 'pixelRatio': 2, 'mobile': True, 'touch': True},
            'userAgent': ua, 'clientHints': {'platform': platform, 'mobile': True},
        },
        'prefs': {'download.default_directory': str(directory), 'download.prompt_for_download': False},
    }
    caps = {'browserName': 'chrome', 'goog:chromeOptions': options}
    session = '/session/' + call('/session', {'capabilities': {'alwaysMatch': caps}})['sessionId']
    try:
        call(session + '/url', {'url': QR})
        time.sleep(2)
        info = call(session + '/execute/sync', {'args': [], 'script': """
            const el = selector => document.querySelector(selector);
            const shown = selector => !!el(selector)?.getClientRects().length;
            return {
                width: innerWidth, actual: Math.max(document.documentElement.scrollWidth,document.body.scrollWidth),
                ios: shown('#ios'), android: shown('#android'), apk: shown('a#apk'),
                steps: el('#ios')?.innerText || '',
                href: el('a#apk')?.href, attr: el('a#apk')?.hasAttribute('download'),
                manifest: el('link[rel="manifest"]')?.href, icon: el('link[rel="apple-touch-icon"]')?.href,
                open: el('a#open')?.href, label: el('a#open')?.innerText, visible: shown('a#open'),
                manager: !!el('a[href*="/manager/"], #dashboard, #login')
            };
        """})
        print(platform, info)
        assert info['actual'] <= info['width'] + 1, 'Horizontal overflow'
        assert not info['manager'], 'Unexpected manager control'
        if platform == 'iOS':
            assert info['ios'] and not info['android'] and not info['apk']
            assert 'Поделиться' in info['steps'] and 'Домой' in info['steps']
            assert info['manifest'] == ROOT + 'manifest.webmanifest'
            assert info['icon'] == ROOT + 'icon-180.png'
            assert info['open'] == ROOT and info['visible'] and 'Открыть Derby' in ' '.join(info['label'].split())
            assert not list(directory.iterdir()), 'Unexpected file downloaded on iPhone'
            print('PASS iPhone emulation shows the web app instructions without downloading a file')
        else:
            assert info['apk'] and info['attr'] and not info['ios']
            assert info['href'].split('?')[0] == ROOT + 'Derby.apk'
            for _ in range(60):
                for item in directory.iterdir():
                    if item.suffix not in ('.apk', '.crdownload'):
                        continue
                    try:
                        data = item.read_bytes()
                    except FileNotFoundError:
                        continue
                    if data == APK:
                        status = 'browser confirmation pending' if item.suffix == '.crdownload' else 'download complete'
                        print('PASS Android automatic transfer, no click', status, len(data), hashlib.sha256(data).hexdigest())
                        return
                time.sleep(.25)
            raise RuntimeError('No matching APK bytes automatically received')
    finally:
        call(session, method='DELETE')


if __name__ == '__main__':
    wait_for_pages()
    driver = subprocess.Popen(['chromedriver', '--port=9515'])
    try:
        for _ in range(60):
            try:
                if call('/status')['ready']:
                    break
            except URLError:
                pass
            time.sleep(.1)
        for platform, user_agent in DEVICES.items():
            with tempfile.TemporaryDirectory() as directory:
                check_device(platform, user_agent, Path(directory))
    finally:
        driver.terminate()
