(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const main=document.querySelector('[data-get-app]');
 const page=$('install-page');
 const root=document.documentElement;
 const standalone=matchMedia('(display-mode: standalone)');
 const fullscreen=matchMedia('(display-mode: fullscreen)');
 const ua=navigator.userAgent||'';
 const guestApp=/\bDerbyGuestAndroid\/\d+\b/i.test(ua);
 const running=()=>guestApp||standalone.matches||fullscreen.matches||navigator.standalone===true;
 const apple=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const android=/Android/i.test(ua)||navigator.userAgentData?.platform==='Android';
 const inside=/Telegram|Instagram|FBAN|FBAV|GSA\/|VKAndroidApp|VKApp|; wv\)|Version\/4\.0.*Chrome/i.test(ua);
 const address=new URL('./install.html',location.href);
 const apkURL=new URL('./Derby.apk',location.href);
 if(page){
   const target=android?apkURL:address;
   $('copy-install').addEventListener('click',async e=>{
     const node=e.currentTarget;
     try{await navigator.clipboard.writeText(target.href);node.textContent='Ссылка скопирована'}
     catch{
       const input=document.createElement('input');input.id=node.id;input.readOnly=true;input.value=target.href;
       input.setAttribute('aria-label',android?'Ссылка на APK':'Ссылка для установки');node.replaceWith(input);input.select();
     }
   });
 }
 if(!guestApp&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{});

 // Always let Android handle a real same-origin download during a tap. Do not
 // invoke a PWA installer, open another tab, or start a download on page load.
 if(android||guestApp){
   // The booking screen temporarily detaches the home DOM from document.
   const help=$('apk-next'),status=$('apk-status');
   // Older HTML may still be open when the updated service worker activates.
   let apk=$('apk-download');
   if(!apk){
     apk=main||document.createElement('a');
     apk.textContent='Скачать Derby APK';
     if(page)$('install-info').after(apk);
   }
   apk.href=apkURL.href;
   apk.download='Derby.apk';
   if(main&&main!==apk)main.hidden=true;
   const shortcut=document.querySelector('.make-shortcut');
   if(shortcut)shortcut.hidden=true;
   const onlineHint='Если браузер запросит подтверждение, подтвердите скачивание. Откройте Derby.apk и нажмите «Установить».';
   const offlineHint='Для скачивания нужен интернет. Подключитесь к сети и нажмите кнопку ещё раз.';
   function showAndroid(){
     root.classList.toggle('installed',running());
     root.classList.toggle('offline',!navigator.onLine);
     // Keep a regular browser tab usable even when it reports an installed PWA.
     apk.hidden=page?guestApp:running();
     if(help&&(running()||navigator.onLine&&status.textContent===offlineHint))help.hidden=true;
     if(!page)return;
     $('shortcut-option').hidden=true;
     $('install-title').textContent=guestApp?'Derby уже открыт':'Derby для Android';
     $('install-info').textContent=guestApp?'Вы уже в гостевом приложении.':
       !navigator.onLine?offlineHint:
       'Android 8.0 и новее с актуальной версией Android System WebView. '+onlineHint+'\n\n'+
       'В приложении будет отдельный профиль. Брони из браузера останутся в браузере.'+
       (inside?'\n\nЕсли файл не скачался, откройте страницу в Chrome.':'');
     $('open-guest').textContent=running()?'Открыть Derby':'Открыть Derby в браузере';
     $('open-chrome').hidden=!inside||guestApp;
     $('copy-install').hidden=guestApp;
   }
   apk.addEventListener('click',event=>{
     if(!navigator.onLine)event.preventDefault();
     if(help){
       help.hidden=false;
       status.textContent=navigator.onLine?onlineHint:offlineHint;
     }
   });
   $('apk-dismiss')?.addEventListener('click',()=>{help.hidden=true;apk.focus()});
   if(page){
     $('open-chrome').href='intent://'+address.host+address.pathname+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(address.href)+';end';
     $('copy-install').textContent='Скопировать ссылку на APK';
   }
   window.syncDerbyDisplay=showAndroid;
   addEventListener('beforeinstallprompt',event=>event.preventDefault());
   for(const event of ['offline','online','pageshow'])addEventListener(event,showAndroid);
   for(const q of [standalone,fullscreen])q.addEventListener?.('change',showAndroid);
   showAndroid();
   return;
 }
 const previous=page?new URL(location.href).searchParams.get('via'):null;
 let state=previous==='accepted'?'accepted':previous==='installed'?'installed':previous==='prompt'||previous==='api'?'missing':'idle';
 let firstTry=previous, pending=null, offer=null, last=null, attempt=0, probing=false;
 let api=typeof navigator.install==='function'&&!apple&&!inside;
 let nativeControl=null;
 function method(){
   if(running()||!navigator.onLine||state==='installed'||state==='accepted'||pending)return '';
   if(page&&nativeControl&&state!=='failed')return 'control';
   // If the previous method stopped responding, give a different native path priority.
   if(firstTry==='prompt'&&api)return 'api';
   return offer?'prompt':api?'api':'';
 }
 function link(){
   const dest=new URL(address);
   const detail=['installed','accepted'].includes(state)?state:pending?.method||last;
   if(detail)dest.searchParams.set('via',detail);
   return dest.href;
 }
 function update(){
   root.classList.toggle('installed',running());
   root.classList.toggle('offline',!navigator.onLine);
   const mode=method();
   if(main){
     main.hidden=running();
     main.href=link();
     const label=pending?'Нет окна?':state==='installed'||state==='accepted'?'Где значок?':
       state==='missing'||state==='failed'?'Повторить':mode?'Установить Derby':apple?'На экран Домой':'На телефон';
     main.textContent=label;
     main.setAttribute('aria-label',label);
   }
   if(!page)return;
   $('native-install').hidden=!mode||mode==='control';
   $('browser-install').hidden=mode!=='control';
   $('open-chrome').hidden=true;
   $('copy-install').hidden=true;
   $('install-retry').hidden=true;
   $('open-guest').textContent=running()?'Открыть Derby':'Открыть Derby в браузере';
   const message=(title,body)=>{
     $('install-title').textContent=title;
     $('install-info').textContent=body;
   };
   if(running())return message('Derby уже открыт','Вы запустили гостевое приложение с иконки.');
   if(state==='installed')return message('Derby уже установлен','Найдите Derby в списке приложений на устройстве.');
   if(state==='accepted'){
     $('install-retry').hidden=false;
     $('install-retry').textContent='Проверить ещё раз';
     return message('Запрос принят','Проверьте список приложений на устройстве. Браузер принял запрос.');
   }
   if(!navigator.onLine)return message('Нет интернета','Подключитесь к сети, чтобы установить Derby.');
   if(pending){
     $('install-retry').hidden=false;
     $('install-retry').textContent='Окно не появилось';
     $('install-retry').href=link();
     return message('Запрос отправлен','Если появилось отдельное окно браузера, выберите в нём «Установить».');
   }
   $('install-retry').href=address.href;
   $('install-retry').textContent='Обновить страницу установки';
   if(mode){
     return message(state==='missing'?'Попробуйте ещё раз':'Установка Derby',
        'Нажмите кнопку ниже. В отдельном окне браузера выберите «Установить».');
   }
   if(apple){
     $('copy-install').hidden=!inside;
     return message('На экран «Домой»', (inside?'Скопируйте ссылку и откройте её в Safari.\n\n':'')+'В Safari нажмите «Поделиться» и выберите «На экран „Домой“». Если есть переключатель «Открыть как веб-приложение», включите его. Нажмите «Добавить».');
   }
   $('install-retry').hidden=false;
   $('copy-install').hidden=false;
   if(state==='dismissed')return message('Установка отменена','Если решите установить Derby, обновите страницу и повторите попытку.');
   if(state==='missing'||state==='failed')return message('Нет ответа от браузера','Если системное окно не открылось, подтверждать нечего. Обновите страницу для нового запроса или откройте ссылку в другом браузере.');
   message('Установка пока недоступна','Браузер пока не предложил установку. Если она станет доступна, кнопка появится здесь автоматически. Можно открыть Derby в браузере.');
 }
 async function checkInstalled(){
   if(probing||running()||state==='installed'||typeof navigator.getInstalledRelatedApps!=='function')return;
   probing=true;
   try{
     const url=document.querySelector('link[rel="manifest"]').href;
     const apps=await navigator.getInstalledRelatedApps();
     if(!pending&&apps.some(x=>x.platform==='webapp'&&x.url===url)){
       offer=null;state='installed';update();
     }
   }catch{}finally{probing=false}
 }
 function accepted(){
   if(state==='installed'||state==='accepted')return;
   if(pending)clearTimeout(pending.timer);
   pending=null;offer=null;state='accepted';update();
   // An appinstalled event can precede the launcher icon.
   for(const delay of [1000,5000,15000,35000])setTimeout(checkInstalled,delay);
 }
 function finish(req,outcome){
   if(req.id!==attempt||state==='accepted'||state==='installed')return;
   if(outcome==='accepted'){accepted();return}
   if(pending!==req)return;
   clearTimeout(req.timer);pending=null;
   if(req.method==='api'&&outcome!=='dismissed')api=false;
   firstTry=req.method;
   state=outcome;
   update();
 }
 function start(e){
   const selected=method();
   // A real link remains usable when no native offer is available, even mid-request.
   if(!selected||selected==='control')return;
   e.preventDefault();
   const event=offer;
   if(selected==='prompt')offer=null;
   last=selected;
   const req=pending={id:++attempt,method:selected};
   req.timer=setTimeout(()=>finish(req,'missing'),6000);
   const result=value=>{
     if(value?.outcome==='accepted'||value?.outcome==='dismissed')finish(req,value.outcome);
   };
   const fail=err=>finish(req,err?.name==='AbortError'?'dismissed':'failed');
   try{
     // Call synchronously during the tap. Some implementations settle userChoice
     // but never settle prompt(), while others only return the outcome of prompt().
     if(selected==='prompt'){
       const response=event.prompt();
       Promise.resolve(response).then(result,fail);
       if(event.userChoice)Promise.resolve(event.userChoice).then(result,fail);
     }else{
       Promise.resolve(navigator.install()).then(()=>finish(req,'accepted'),fail);
     }
   }catch(err){fail(err)}
   update();
 }
 window.syncDerbyDisplay=update;
 addEventListener('beforeinstallprompt',event=>{
   if(running()||state==='installed'||state==='accepted')return;
   event.preventDefault();
   offer=event;update();
 });
 addEventListener('appinstalled',accepted);
 for(const type of ['offline','online','pageshow'])addEventListener(type,()=>{update();checkInstalled()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){update();checkInstalled()}});
 for(const q of [standalone,fullscreen])q.addEventListener?.('change',update);
 main?.addEventListener('click',start);
 if(page){
   if(typeof window.HTMLInstallElement==='function'&&!inside&&!apple){
     nativeControl=document.createElement('install');
     nativeControl.addEventListener('installresult',event=>{
       if(event.result==='success')return accepted();
       nativeControl=null;state=event.result==='aborted'?'dismissed':'failed';update();
     });
     $('browser-install').append(nativeControl);
   }
   $('native-install').addEventListener('click',start);
 }
 update();
})();
