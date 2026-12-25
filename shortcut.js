// No web app manifest on this page. Its short, stable address is the target of
// the browser shortcut. The setup fragment is removed before it can be saved.
(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const clean=new URL('./shortcut.html',location.href);
 const home=new URL('./',clean);
 if((location.hash!=='#add'&&new URL(location.href).searchParams.get('add')!=='1')||navigator.standalone===true||matchMedia('(display-mode: standalone)').matches){
   location.replace(home.href);
   return;
 }
 try{history.replaceState(null,'',clean.href)}catch{}
 const ua=navigator.userAgent||'';
 const apple=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const android=/Android/i.test(ua);
 const inside=/Telegram|Instagram|FBAN|FBAV|GSA\/|VKAndroidApp|VKApp|; wv\)|Version\/4\.0.*Chrome/i.test(ua);
 const buttons=document.querySelectorAll('[data-device]');
 function select(device){
   for(const button of buttons){
     const active=button.dataset.device===device;
     $(button.dataset.device).hidden=!active;
     button.setAttribute('aria-pressed',String(active));
   }
   $('embedded').hidden=!inside||device==='computer';
   $('external-chrome').hidden=device!=='android';
   $('external-hint').textContent=device==='ios'?'Скопируйте ссылку и откройте её в Safari.':'Сначала откройте страницу в Chrome. Если кнопка не сработает, скопируйте ссылку и вставьте её в адресную строку Chrome.';
 }
 for(const button of buttons)button.addEventListener('click',()=>select(button.dataset.device));
 const setup=clean.href+'#add';
 $('external-chrome').href='intent://'+clean.host+clean.pathname+'?add=1#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(setup)+';end';
 $('copy-setup').addEventListener('click',async e=>{
   const button=e.currentTarget;
   try{await navigator.clipboard.writeText(setup);button.textContent='Ссылка скопирована'}
   catch{
     const input=document.createElement('input');input.value=setup;input.readOnly=true;
     input.setAttribute('aria-label','Ссылка для браузера');button.replaceWith(input);input.select();
   }
 });
 select(apple?'ios':android?'android':'computer');
 $('pin-guide').hidden=false;
})();
