(() => {
  'use strict';
  const byId=id=>document.getElementById(id);
  const ua=navigator.userAgent||'';
  const apple=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const android=!apple&&(/Android/i.test(ua)||navigator.userAgentData?.platform==='Android');
  const app=/\bDerbyGuestAndroid\/\d+\b/.test(ua)||navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
  if(app){
    location.replace(byId('open').href);
    return;
  }
  function show(id){
    for(const name of ['ios','android','choose'])byId(name).hidden=name!==id;
    if(id==='ios'){
      if(/iPad/i.test(ua)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1){
        byId('ios').querySelector('h2').textContent='Derby на iPad';
      }
      byId('copy').hidden=/Safari\//.test(ua)&&!/CriOS|FxiOS|EdgiOS|OPiOS|Telegram|Instagram|FBAN|FBAV|GSA\/|VKApp/i.test(ua);
    }
  }
  byId('choose-ios').onclick=()=>show('ios');
  byId('choose-android').onclick=()=>show('android');
  byId('copy').onclick=async e=>{
    const button=e.currentTarget;
    const url=new URL('./',location.href).href;
    try{await navigator.clipboard.writeText(url);button.textContent='Ссылка скопирована'}
    catch{
      const input=document.createElement('input');
      input.readOnly=true;input.value=url;input.setAttribute('aria-label','Ссылка для Safari');
      button.replaceWith(input);input.select();
    }
  };
  show(apple?'ios':android?'android':'choose');
  // Only a fresh, visible Android scan of this dedicated page triggers a download.
  // Never run an automatic download on the guest home page or on a history restore.
  const navigation=performance.getEntriesByType?.('navigation')?.[0];
  if(!android||window.top!==window||/bot\b|crawler|spider|preview|headless/i.test(ua)||
      (navigation&&navigation.type!=='navigate'))return;
  let started=false;
  const apk=byId('apk');
  apk.addEventListener('click',()=>{started=true});
  function start(){
    if(started||document.visibilityState!=='visible'||document.prerendering)return;
    started=true;
    if(navigator.onLine===false){
      byId('download-note').textContent='Для скачивания нужен интернет. Подключитесь к сети и нажмите кнопку ниже.';
      return;
    }
    apk.click();
  }
  document.addEventListener('visibilitychange',start);
  document.addEventListener('prerenderingchange',start);
  addEventListener('pagehide',()=>{started=true},{once:true});
  start();
})();
