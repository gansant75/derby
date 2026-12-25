"""Public guest page smoke test. Uses hosted runner Chrome, no credentials or bookings."""
from pathlib import Path
import tempfile, hashlib, subprocess, time, json
from urllib.request import urlopen,Request
from urllib.error import URLError

url='https://gansant75.github.io/derby/'
apk=Path('Derby.apk').read_bytes()
for i in range(24):
    try:
        with urlopen(url+'Derby.apk?build=2',timeout=12) as res:
            data=res.read()
            if data==apk:
                print('HTTPS',res.status,len(data),'bytes',res.headers.get_content_type(),hashlib.sha256(data).hexdigest(),flush=True)
                break
    except URLError as exc: print(exc,flush=True)
    time.sleep(5)
else: raise RuntimeError('No matching release')
def call(uri,body=None):
    data=None if body is None else json.dumps(body).encode()
    with urlopen(Request('http://127.0.0.1:9515'+uri,data,{'Content-Type':'application/json'}),timeout=30) as resp:
        return json.load(resp)['value']
with tempfile.TemporaryDirectory() as d:
    driver=subprocess.Popen(['chromedriver','--port=9515'])
    try:
        for i in range(50):
            try:
                if call('/status')['ready']: break
            except URLError: time.sleep(.1)
        options={'args':['--headless=new','--disable-dev-shm-usage','--window-size=412,848','--lang=ru'],
                 'mobileEmulation':{'deviceMetrics':{'width':390,'height':844,'pixelRatio':2,'mobile':True,'touch':True},
                   'userAgent':'Mozilla/5.0 (Linux; Android 15; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Mobile Safari/537.36'},
                 'prefs':{'download.default_directory':d,'download.prompt_for_download':False}}
        session='/session/'+call('/session',{'capabilities':{'alwaysMatch':{'browserName':'chrome','goog:chromeOptions':options}}})['sessionId']
        call(session+'/url',{'url':url})
        def script(source):
            return call(session+'/execute/sync',{'script':source,'args':[]})
        info=script("""return Array.from(document.querySelectorAll('.install-bar a')).filter(x=>x.offsetWidth>0).map(x=>[x.textContent.trim(),x.href,x.download])""")
        print('Visible guest install controls', info,flush=True)
        assert info==[['Скачать Derby APK',url+'Derby.apk','Derby.apk']]
        assert not list(Path(d).glob('*.apk'))
        def click(selector):
            el=call(session+'/element',{'using':'css selector','value':selector})
            call(session+'/element/'+next(iter(el.values()))+'/click',{})
        def updates(version):
            for _ in range(25):
                if script("return performance.getEntriesByType('resource').filter(r=>r.name.includes('/version.json?t=')).length>=1"):break
                time.sleep(.25)
            else:raise RuntimeError('No automatic version request')
            assert script("return document.getElementById('version-check').dataset.version")==version
            assert script("return document.body.scrollWidth <= innerWidth+1")
            click('#version-check')
            for _ in range(25):
                if script("return document.getElementById('updates-result').textContent.includes('последняя версия')"):break
                time.sleep(.25)
            else: raise RuntimeError('Manual check failed')
            assert script("return performance.getEntriesByType('resource').filter(r=>r.name.includes('/version.json?t=')).length>=2")
            click('#updates-close')
            print('PASS startup, version button, manual update check and mobile width',version,flush=True)
        updates('3.8.0')
        click('#apk-download')
        for i in range(50):
            matches=[p for p in Path(d).iterdir() if p.is_file() and p.read_bytes()==apk]
            if matches:
                print('PASS tap has transferred matching bytes',len(apk), 'browser confirmation pending' if matches[0].suffix=='.crdownload' else 'download complete',flush=True)
                break
            time.sleep(.25)
        else: raise RuntimeError('Expected APK bytes not received')
        assert call(session+'/url').startswith(url)
        call(session+'/url',{'url':url+'manager/'})
        updates('1.4.0')
        assert script("return document.getElementById('login').offsetWidth>0")
        print('PASS manager login page visible')
    finally:
        if 'session' in locals():
            urlopen(Request('http://127.0.0.1:9515'+session,method='DELETE'),timeout=10).close()
        driver.terminate()
