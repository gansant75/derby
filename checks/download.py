"""Public guest page smoke test. Uses hosted runner Chrome, no credentials or bookings."""
from pathlib import Path
import tempfile, hashlib, subprocess, time, json
from urllib.request import urlopen,Request
from urllib.error import URLError

url='https://gansant75.github.io/derby/'
apk=Path('Derby.apk').read_bytes()
for i in range(10):
    try:
        with urlopen(url+'Derby.apk',timeout=12) as res:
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
        element=call(session+'/element',{'using':'css selector','value':'#apk-download'})
        call(session+'/element/'+next(iter(element.values()))+'/click',{})
        file=Path(d)/'Derby.apk'
        for i in range(40):
            if file.exists() and file.read_bytes()==apk:break
            time.sleep(.5)
        else:
            print("Download directory",[(x.name, x.stat().st_size) for x in Path(d).iterdir()])
            print("Guest page response",script("return document.getElementById('apk-status')?.textContent"))
            call(session+'/url',{'url':'chrome://downloads/'})
            time.sleep(1)
            print('Chrome UI',script("""return Array.from(document.querySelector('downloads-manager').shadowRoot.querySelectorAll('downloads-item')).map(el=>el.shadowRoot.innerText.slice(0,250))"""))
            raise RuntimeError('Chrome did not finish downloading the expected APK')
        print('PASS one tap downloads the signed APK and stays on the guest page',flush=True)
        assert call(session+'/url').startswith(url)
    finally:
        if 'session' in locals():
            urlopen(Request('http://127.0.0.1:9515'+session,method='DELETE'),timeout=10).close()
        driver.terminate()
