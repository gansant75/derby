(() => {
 const root=document.documentElement;
 const button=document.querySelector('[data-get-app]');
 const manager=button?.dataset.manager!==undefined;
 const appName=manager?'Derby — Управляющий':'Derby';
 const title=manager?'Установить приложение':'Установить Derby';
 const standalone=window.matchMedia('(display-mode: standalone)');
 const full=window.matchMedia('(display-mode: fullscreen)');
 const running=()=>standalone.matches||navigator.standalone===true||full.matches;
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const internal=/Telegram|Instagram|FBAN|FBAV|GSA\/|VKAndroidApp|VKApp|; wv\)/i.test(navigator.userAgent);
 let installer=null,prompting=false,confirmed=false,accepted=false,webInstall=typeof navigator.install==='function';
 const canPrompt=()=>!running()&&!confirmed&&!accepted&&(!!installer||webInstall);
 const tell=text=>{
   if(manager)document.getElementById('install-status').textContent=text;
   else notify(text);
 };
 const sheet=()=>manager?document.getElementById('install-help'):modal;
 const closeHelp=()=>{
   const dialog=sheet();
   if(dialog.open&&(document.querySelector('[data-native]')||document.querySelector('[data-copy-install]')))dialog.close();
 };
 const update=()=>{
   root.classList.toggle('installed',running());
   root.classList.toggle('offline',!navigator.onLine);
   if(button){
     const label=prompting?'Подтвердите':confirmed?'Как открыть':accepted?'Установка начата':canPrompt()?title:'Как установить';
     button.hidden=running();
     button.disabled=prompting||accepted;
     button.textContent=label;
     button.setAttribute('aria-label',label);
     button.setAttribute('aria-haspopup',canPrompt()?'false':'dialog');
   }
   const native=document.querySelector('[data-native]');
   if(native)native.hidden=prompting||!canPrompt();
 };
 if(!manager)window.syncDerbyDisplay=update;
 else document.getElementById('install-dismiss').addEventListener('click',()=>sheet().close());
 for(const ev of ['pageshow','offline','online'])addEventListener(ev,update);
 for(const q of [full,standalone])q.addEventListener?.('change',update);
 addEventListener('beforeinstallprompt',event=>{
   event.preventDefault();
   if(running())return;
   confirmed=false;accepted=false;installer=event;
   root.classList.toggle('app-installed',false);
   update();
 });
 addEventListener('appinstalled',()=>{
   installer=null;confirmed=true;accepted=false;
   root.classList.add('app-installed');
   closeHelp();update();tell('Откройте «'+appName+'» из списка приложений.');
 });
 // Only use a positive match for this manifest. Absence of an offer does not prove installation.
 async function checkInstalled(){
   if(running()||typeof navigator.getInstalledRelatedApps!=='function')return;
   try{
     const manifest=document.querySelector('link[rel="manifest"]').href;
     const apps=await navigator.getInstalledRelatedApps();
     if(!prompting&&!installer&&!confirmed&&apps.some(x=>x.platform==='webapp'&&x.url===manifest)){
       confirmed=true;accepted=false;closeHelp();update();
     }
   }catch{/* This browser does not report installed apps. */}
 }
 function guide(platform){
   const apple=platform==='apple';
   const android=/Android/i.test(navigator.userAgent);
   const instructions=apple?['Откройте ссылку в Safari.','Нажмите «Поделиться» → «На экран Домой» → «Добавить».']:
    android?['Если вы уже устанавливали приложение, найдите «'+appName+'» в списке приложений телефона.',
     'Для установки в Chrome нажмите ⋮ справа от счётчика вкладок в верхней строке.',
     'Если есть пункт «Установить и создать ярлык» или «Добавить на главный экран», выберите его и нажмите «Установить».']:
    ['Откройте ссылку в Chrome.','Проверьте, есть ли значок установки справа в адресной строке или команда установки в меню браузера.'];
   const body=confirmed?'<p>Приложение «'+appName+'» уже установлено. Откройте его по значку в списке приложений.</p>':
     '<button type="button" class="gold" data-native '+(canPrompt()?'':'hidden')+'>'+title+'</button>'+
     (internal?'<p class="open-browser">Откройте ссылку в '+(apple?'Safari':'Chrome')+' через меню мессенджера.</p>':'')+
     '<ol class="install-steps">'+instructions.map(t=>'<li>'+t+'</li>').join('')+'</ol>'+
     (!apple?'<p class="sub">Нет пункта установки? Можно продолжить в браузере. Если установка станет доступна, здесь появится кнопка.</p>':'');
   const html='<div class="app-id"><img src="./icon-192.png" width="48" height="48" alt=""><strong>'+appName+'</strong></div>'+body+
     '<button type="button" class="outlined" data-copy-install>Скопировать ссылку</button>';
   const heading=confirmed?'Как открыть приложение':'Как установить';
   if(manager){
     document.getElementById('install-heading').textContent=heading;
     document.getElementById('install-body').innerHTML=html;
     sheet().showModal();
   }else showDialog(heading,html);
 }
 async function install(){
   if(prompting||running()||accepted)return;
   if(!canPrompt())return;
   const intent=installer;
   prompting=true;installer=null;
   const modern=!intent&&webInstall;
   try{
     // Call the browser before the first await so the tap remains a user gesture.
     const request=modern?navigator.install():intent.prompt();
     closeHelp();update();
     await request;
     if(modern){
       confirmed=true;
       tell('Откройте «'+appName+'» из списка приложений.');
     }else{
       const res=await intent.userChoice;
       if(res.outcome==='accepted'&&!confirmed){
         accepted=true;
         tell('Установка начата. Проверьте список приложений.');
       }else if(res.outcome!=='accepted'&&!confirmed)tell('Установка отменена.');
     }
   }catch(e){
     if(modern)webInstall=false;
     closeHelp();
     if(!confirmed)tell(e?.name==='AbortError'?'Установка прервана.':'Браузер не смог открыть окно установки.');
   }finally{
     prompting=false;update();
   }
 }
 document.addEventListener('click',async e=>{
   const b=e.target.closest('button[data-get-app],button[data-copy-install],button[data-native]');
   if(!b)return;
   e.stopImmediatePropagation();e.preventDefault();
   if(prompting||running())return;
   if('native' in b.dataset)return install();
   if('getApp' in b.dataset){
     if(accepted)return;
     return canPrompt()?install():guide(ios?'apple':'android');
   }
   const canonical=new URL('./',location.href).href;
   try{await navigator.clipboard.writeText(canonical);b.textContent='Ссылка скопирована'}catch{
     const box=document.createElement('input');box.value=canonical;box.readOnly=true;box.setAttribute('aria-label','Ссылка для установки');box.className='copy-url';
     b.replaceWith(box);box.select();
   }
 },true);
 update();
 addEventListener('pageshow',checkInstalled);
 if('serviceWorker' in navigator){
   navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(error=>console.warn('Derby: offline support unavailable',error));
 }
})();
