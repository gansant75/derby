(() => {
 'use strict';
 const button=document.getElementById('version-check');
 if(!button)return;
 const app=button.dataset.app,version=button.dataset.version;
 const isGuest=app==='guest';
 const ua=isGuest&&navigator.userAgent.match(/\bDerbyGuestAndroid\/(\d+)\b/);
 const build=ua?Number(ua[1]):0;
 const nativeVersion=build&&(navigator.userAgent.match(/\bDerbyVersion\/(\d+(?:\.\d+){1,2})\b/)?.[1]||(build===1?'1.0':String(build)));
 const base=new URL('./',location.href);
 const bundled=!!build&&new URL(location.href).searchParams.get('bundled')==='1';
 const semver=/^(?:0|[1-9]\d{0,5})(?:\.(?:0|[1-9]\d{0,5})){2}$/;
 function newer(a,b){
   const left=a.split('.').map(Number),right=b.split('.').map(Number);
   for(let i=0;i<3;i++)if(left[i]!==right[i])return left[i]>right[i];
   return false;
 }
 function el(tag,content,id){
   const node=document.createElement(tag);
   node.textContent=content;
   if(id)node.id=id;
   return node;
 }
 const pane=el('dialog','','derby-updates');
 pane.setAttribute('aria-labelledby','updates-title');
 const close=el('button','×','updates-close');
 close.type='button';
 close.setAttribute('aria-label','Закрыть');
 const heading=el('h2','Обновления','updates-title');
 const subtitle=el('p',(isGuest?'Derby · Гостевое приложение':'Derby · Управляющий')+' · '+version+(build?' · APK '+nativeVersion:''),'updates-current');
 const result=el('p','','updates-result');
 result.setAttribute('role','status');
 const actions=el('div','','updates-actions');
 pane.append(close,heading,subtitle,result,actions);
 document.body.append(pane);
 close.onclick=()=>pane.close();
 let inflight=null,latest=null,installing=false;
 const updateWeb=()=>latest&&newer(latest.version,version);
 const updateApk=()=>build&&latest&&latest.android.code>build;
 const action=(label,fn)=>{
   const node=el('button',label);
   node.type='button';node.onclick=fn;
   actions.append(node);
   return node;
 };
 async function get(url,kind){
   const controller=new AbortController();
   const timeout=setTimeout(()=>controller.abort(),10000);
   try{
     const reply=await fetch(url.href,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal});
     if(!reply.ok)throw Error('offline');
     return await (kind==='json'?reply.json():reply.text());
   }finally{clearTimeout(timeout)}
 }
 function mark(){
   const available=!!(updateWeb()||updateApk());
   button.classList.toggle('has-update',available);
   button.setAttribute('aria-label','Версия '+version+'. '+(available?'Доступно обновление':'Проверить обновления'));
   button.title=available?'Доступно обновление':'Проверить обновления';
 }
 function render(){
   if(!pane.open||installing)return;
   actions.replaceChildren();
   if(inflight){result.textContent='Проверяем обновления…';return}
   if(!latest){
     result.textContent='Не удалось проверить обновления. Проверьте подключение к интернету.';
     action('Повторить проверку',check);return;
   }
   const lines=[];
   if(updateWeb()){
     lines.push('Доступна версия '+latest.version+'. При обновлении страница перезагрузится.');
     action('Обновить до '+latest.version,applyWeb);
   }
   if(updateApk()){
     const link=new URL('Derby.apk',base);
     link.searchParams.set('build',String(latest.android.code));
     lines.push('Доступно обновление Android до '+latest.android.version+'.');
     if(build===1){
       lines.push('Скопируйте ссылку и откройте её в браузере. Откройте скачанный файл и нажмите «Обновить».');
       action('Скопировать ссылку на APK',async e=>{
         const target=e.currentTarget;
         try{await navigator.clipboard.writeText(link.href);target.textContent='Ссылка скопирована'}
         catch{const box=el('input','');box.readOnly=true;box.value=link.href;box.setAttribute('aria-label','Ссылка на APK');target.replaceWith(box);box.select()}
       });
     }else{
       lines.push('Откройте скачанный файл и нажмите «Обновить».');
       const anchor=el('a','Скачать обновление APK');
       anchor.href=link.href;actions.append(anchor);
     }
   }
   if(!lines.length)lines.push('Установлена последняя версия.');
   if(bundled&&latest.version===version){
     lines.push('Сейчас открыта встроенная версия. Можно повторить подключение.');
     action('Подключиться',applyWeb);
   }
   result.textContent=lines.join('\n\n');
   action('Проверить ещё раз',check).className='secondary';
 }
 async function applyWeb(){
   if(installing||!latest||newer(version,latest.version))return;
   const target=latest.version;
   installing=true;
   result.textContent='Загружаем версию '+target+'…';
   actions.replaceChildren();
   try{
     const url=new URL(location.href);
     url.searchParams.delete('bundled');
     url.searchParams.set('release',target);
     url.searchParams.set('ts',String(Date.now()));
     // Use an uncached index to detect a partial rollout before replacing this screen.
     const html=await get(url,'text');
     const found=new DOMParser().parseFromString(html,'text/html').getElementById('version-check');
     if(found?.dataset.app!==app||found.dataset.version!==target)throw Error('pending');
     if(!build&&'serviceWorker' in navigator){
       navigator.serviceWorker.getRegistration(base.href).then(reg=>{
         if(reg?.scope===base.href)return reg.update();
       }).catch(()=>{});
     }
     location.replace(url.href);
   }catch{
     installing=false;
     result.textContent='Не удалось загрузить обновление. Текущая версия доступна.';
     action('Повторить проверку',check);
   }
 }
 function check(){
   if(installing)return;
   if(inflight){render();return inflight}
   const url=new URL('version.json',base);
   url.searchParams.set('t',String(Date.now()));
   inflight=get(url,'json').then(data=>{
     if(data?.app!==app||typeof data.version!=='string'||!semver.test(data.version))throw Error('invalid');
     if(build&&(!Number.isSafeInteger(data.android?.code)||data.android.code<1||
          typeof data.android.version!=='string'||!/^\d{1,6}(?:\.\d{1,6}){1,2}$/.test(data.android.version)))throw Error('invalid');
     latest=data;
     mark();
   }).catch(()=>{latest=null}).finally(()=>{inflight=null;render()});
   render();
   return inflight;
 }
 button.onclick=()=>{if(!pane.open)pane.showModal();check()};
 for(const event of ['online','pageshow'])addEventListener(event,e=>{
   if((event==='online'||e.persisted)&&!document.hidden&&document.getElementById('exit-screen')?.hidden!==false)check();
 });
 document.addEventListener('visibilitychange',()=>{
   if(!document.hidden&&document.getElementById('exit-screen')?.hidden!==false)check();
 });
 document.getElementById('resume')?.addEventListener('click',check);
 check();
})();
