"""Manage a fake order in an isolated localhost Chrome session, with no external network."""
import visit
from visit import Guest, LocalApp, call, wait
from http.server import ThreadingHTTPServer
import subprocess, threading
from urllib.error import URLError
from pathlib import Path
from uuid import uuid4

visit.FIXTURE = """
(() => {
window.attempts = [];
window.problems = [];
addEventListener('error', event => {if(event.message) problems.push(event.message)});
addEventListener('unhandledrejection', event => problems.push(String(event.reason)));
const localFetch = window.fetch.bind(window);
const row={id:crypto.randomUUID(),created:Date.now()-960000,until:Date.now()+3600000,
  state:'confirmed',persistent:true,visit:{date:Date.UTC(2026,11,26),start:1140,room:2,
    tables:[2],duration:90,title:'Кино',guests:3,total:5200,dishes:[{name:'Блюдо',qty:4,price:1300}]}};
window.fetch=async (input, config)=>{
 const u=new URL(input.url||input,location.href);
 if(u.origin===location.origin)return localFetch(input,config);
 if(u.hostname!=='script.google.com')throw Error('Network disabled');
 const {data}=JSON.parse(config.body);
 const ok=extra=>Response.json({channel:'demo',persistent:true,...extra});
 if(!data.managerToken)throw Error('Missing fixture credentials');
 if(data.action==='manager')return ok({rows:[row],asOf:Date.now(),installations:1,online:1});
 if(data.action!=='managerCancel'||data.id!==row.id||data.operation!==String(row.created)||
    data.confirm!=='CANCEL_DEMO_ORDER')throw Error('Unexpected request');
 attempts.push(data.action);
 row.state='closed';row.cancelledBy='manager';
 return ok({record:row,alreadyClosed:false});
};
})();
"""

def scenario(ui, url):
    call(ui.path+'/url',{'url':url})
    ui.click('#token')
    token=ui.js('return document.activeElement')
    call(ui.path+'/element/'+next(iter(token.values()))+'/value',{'text':uuid4().hex})
    ui.click('#submit')
    wait(lambda:ui.js("return !!document.querySelector('.cancel-order')"),'No cancel action')
    ui.check_layout()
    for accept in [False, True]:
        ui.click('.cancel-order')
        message=call(ui.path+'/alert/text')
        for part in ('26.12.2026','19:00','№22','Кино','Предзаказ'):
            assert part in message, message
        call(ui.path+'/alert/'+('accept' if accept else 'dismiss'),{})
        if not accept:
            assert ui.js("return attempts.length===0 && !!document.querySelector('.cancel-order')")
            print('PASS decline does not send anything')
    wait(lambda:ui.js("return document.querySelector('.badge')?.textContent==='Отменён управляющим'"),'Status not updated')
    assert ui.js("return attempts.length===1 && !document.querySelector('.cancel-order') && document.querySelector('#active').textContent==='0' && document.querySelector('#orders').textContent==='0'")
    ui.check_layout()
    print('PASS manager closes only one test order with its preorder and keeps its history')
    ui.click('#logout')

if __name__=='__main__':
    root=Path(__file__).resolve().parents[1]
    server=ThreadingHTTPServer(('127.0.0.1',0),lambda *args: LocalApp(*args,directory=root))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    driver=subprocess.Popen(['chromedriver','--port=9515'])
    def ready():
        try: return call('/status')['ready']
        except URLError: return False
    try:
        wait(ready,'ChromeDriver did not start')
        ui=Guest()
        scenario(ui,f'http://127.0.0.1:{server.server_port}/derby/manager/')
    finally:
        driver.terminate()
        server.shutdown()
