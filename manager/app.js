'use strict';
const endpoint='https://script.google.com/macros/s/AKfycbyGOOjzFA2TU9Vnfwp7RhCiMseB30Gv0I6RPNU40ivDX0SRxW4E9EbVELQvWR222cmu/exec';
const $=id=>document.getElementById(id);
const owner=crypto.randomUUID();
let auth=null,data=null,request=null,generation=0,pollTimer;
let channel,cancelling=null,noticeTimer;
const ref=r=>r.id.slice(0,6).toUpperCase();
const tables=v=>v.tables.map(n=>v.room===2?20+n:n).join(', ');
const when=v=>date(v.date)+' · '+time(v.start)+' — '+time(v.start+v.duration)+(v.start+v.duration>=1440?' (+1)':'');
try{channel=new BroadcastChannel('derby.manager.signout.v1')}catch{}
const fmt=(n)=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
const time=n=>String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const date=v=>new Date(v).toLocaleDateString('ru-RU',{timeZone:'UTC'});
function elem(tag,text,cls){const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node}
const pageSize=20;
let limit=pageSize;
const bookingState=r=>r.state==='confirmed'&&r.persistent&&r.until<=data.asOf?'completed':r.state;
function render(){
 if(!data)return;
 const active=data.rows.filter(r=>bookingState(r)==='confirmed');$('active').textContent=active.length;$('orders').textContent=active.filter(r=>r.visit.dishes.length).length;$('installs').textContent=data.installations;$('online').textContent=data.online;
 const hall=$('filter').value,status=$('state-filter').value;
 const rows=data.rows.filter(r=>(!hall||String(r.visit.room)===hall)&&(!status||bookingState(r)===status));
 $('older').hidden=rows.length<=limit;
 $('rows').replaceChildren(...rows.slice(0,limit).map(r=>{
  const state=bookingState(r),v=r.visit,node=elem('article','','order'+(state==='closed'?' closed':''));
  node.append(elem('span',state==='confirmed'?'Подтверждён':state==='completed'?'Визит завершён':r.cancelledBy==='manager'?'Отменён управляющим':'Отменён','badge'),
   elem('h3','№ '+ref(r)+' · Зал '+v.room+(v.tables.length>1?' · Столы ':' · Стол ')+tables(v)),
   elem('p',when(v)+' · '+v.guests+' чел.'));
  if(v.title)node.append(elem('p',v.title));
  if(v.dishes.length){const ul=elem('ul','');for(const d of v.dishes)ul.append(elem('li',d.name+' × '+d.qty+' · '+fmt(d.price*d.qty)));node.append(ul,elem('strong','Итого: '+fmt(v.total)))}else node.append(elem('p','Без блюд'));
  if(state==='confirmed'&&Number.isSafeInteger(r.created)){
   const button=elem('button',cancelling===r?'Отменяем…':'Отменить бронь','cancel-order');
   button.type='button';button.disabled=!!cancelling;
   button.setAttribute('aria-label','Отменить бронь № '+ref(r)+', зал '+v.room+', '+tables(v));
   button.onclick=()=>cancelOrder(r);
   node.append(button);
  }
  return node;
 }));
 if(!rows.length)$('rows').append(elem('p','Нет заявок.','note'));
}
function notice(message=''){
 clearTimeout(noticeTimer);
 const node=$('cancel-note');
 node.hidden=!message;node.textContent=message;
 if(message&&!cancelling)noticeTimer=setTimeout(()=>notice(),9000);
}
function warn(text=''){
 $('save-warning').textContent=text;
 $('save-warning').hidden=!text;
}
function loginForm(message=''){
 $('login').hidden=false;
 $('dashboard').hidden=true;
 $('logout').hidden=true;
 $('forget').hidden=true;
 $('retry').hidden=true;
 $('submit').disabled=false;
 $('token').disabled=false;
 $('remember').disabled=false;
 $('status').textContent=message;
}
function clearView(){
 data=null;limit=pageSize;cancelling=null;notice();
 $('older').hidden=true;
 $('rows').replaceChildren();
 for(const key of ['orders','active','installs','online'])$(key).textContent='—';
 $('dashboard').hidden=true;
}
function clearPanel(){
 generation++;
 request?.abort();request=null;
 auth=null;clearView();
 $('token').value='';
 $('remember').checked=false;
 $('logout').hidden=true;
 $('forget').hidden=true;
 $('retry').hidden=true;
 $('status').textContent='';
 warn();
}
function reset(message=''){
 clearPanel();
 loginForm(message);
}
function openPanel(){
 $('exit-screen').hidden=true;
 $('status').textContent='Проверяем вход…';
 clearInterval(pollTimer);
 pollTimer=setInterval(()=>{if(!document.hidden)refresh()},15000);
 restore();
}
function exitPanel(){
 // Closing this view must not revoke the saved session on this or other tabs.
 clearInterval(pollTimer);
 clearPanel();
 $('login').hidden=true;
 // Some browsers leave the tab open. Never leave bookings visible behind it.
 $('exit-screen').hidden=false;
 $('resume').focus();
 try{window.close()}catch{}
}
function validSession(s){
 return !!s&&typeof s.token==='string'&&/^[A-Za-z0-9_-]{43}$/.test(s.token)
   &&Number.isSafeInteger(s.expiresAt)&&s.expiresAt>Date.now();
}
async function post(managerToken,controller,logout=false,booking=null){
 const timeout=setTimeout(()=>controller.abort(),20000);
 try{
  const res=await fetch(endpoint,{method:'POST',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',
    signal:controller.signal,keepalive:logout,headers:{'Content-Type':'text/plain;charset=UTF-8'},
    body:JSON.stringify({app:'DERBY_DEMO_V3',data:booking?
      {action:'managerCancel',owner,managerToken,id:booking.id,operation:String(booking.created),confirm:'CANCEL_DEMO_ORDER'}:
      {action:'manager',owner,managerToken}})});
  if(res.status===401||res.status===403)return {status:403,error:'Нет доступа.'};
  if(!res.ok)throw Error('network');
  return await res.json();
 }finally{clearTimeout(timeout)}
}
async function cancelOrder(row){
 if(cancelling||!auth||!data?.rows.includes(row)||bookingState(row)!=='confirmed')return;
 const v=row.visit,session=auth.session;
 if(session&&!validSession(session)){
   reset('Срок входа истёк. Введите код снова.');await forget();return;
 }
 const subject='Бронь № '+ref(row);
 const message=['Отменить бронь № '+ref(row)+'?',when(v)+' МСК',
   'Зал №'+v.room+(v.tables.length>1?' · Столы №':' · Стол №')+tables(v)+' · '+v.guests+' чел.',
   v.title?'Фильм «'+v.title+'»':'',v.dishes.length?'Предзаказ на '+fmt(v.total)+' тоже будет отменён.':'',
   'Запись останется в истории.'].filter(Boolean).join('\n');
 if(!window.confirm(message))return;
 // A poll started before the decision must never restore the old active order.
 request?.abort();
 const id=generation,controller=new AbortController();
 const current=()=>id===generation&&request===controller;
 request=controller;cancelling=row;
 notice('Отменяем бронь № '+ref(row)+'…');render();
 let result='Сервер не подтвердил отмену брони № '+ref(row)+'. Проверьте статус в списке.';
 try{
   const reply=await post(session?{session:session.token}:auth.code,controller,false,row);
   if(!current())return;
   if(reply.status===403||reply.status===401){
    reset('Войдите снова, чтобы отменить бронь.');
    if(session)await forget();
    return;
   }
   if(reply.error){
    if(reply.status===404||reply.status===409)result=reply.error;
    return;
   }
   const record=reply.record;
   if(reply.channel!=='demo'||record?.state!=='closed'||record.id!==row.id||record.created!==row.created||
     (!reply.alreadyClosed&&record.cancelledBy!=='manager'))return;
   data.rows=data.rows.map(r=>r===row?record:r);
   result=subject+(reply.alreadyClosed?' уже отменена.':' отменена.');
 }catch{
   // A lost reply can follow a successful write. Only read the latest report.
 }finally{
   if(current()){
    request=null;cancelling=null;
    render();notice(result);refresh();
   }
 }
}
async function forget(){
 const id=generation;
 try{await managerStore.clear()}
 catch{if(id===generation)warn('Не удалось очистить сохранённый вход на этом устройстве.')}
}
async function forgetLogin(){
 const session=auth?.session;
 if(!session||!window.confirm('Забыть вход на этом устройстве? При следующем входе потребуется код.'))return;
 reset();
 const id=generation;
 channel?.postMessage('logout');
 const remove=forget();
 try{
  const result=await post({session:session.token,logout:true},new AbortController(),true);
  if(!result.loggedOut&&result.status!==403)throw Error('logout');
 }catch{
  if(id===generation)$('status').textContent='Сервер не подтвердил завершение сеанса. Проверьте подключение к интернету.';
 }
 await remove;
}
if(channel)channel.onmessage=e=>{
 if(e.data==='logout'&&auth?.session)reset('Сохранённый вход на этом устройстве удалён.');
};
async function refresh(){
 if(request||!auth)return;
 const id=generation,attempt=auth;
 const current=()=>id===generation&&request===controller;
 const controller=new AbortController();
 request=controller;
 if(attempt.session&&!validSession(attempt.session)){
  reset('Срок входа истёк. Введите код снова.');await forget();return;
 }
 const login=!!attempt.signingIn;
 $('retry').hidden=true;
 if(login){
   $('submit').disabled=true;
   $('token').disabled=true;
   $('remember').disabled=true;
 }else if(!data){
   $('login').hidden=true;
   $('logout').hidden=false;
 }
 if(!data)$('status').textContent='Проверяем вход…';
 try{
  const credential=attempt.session?{session:attempt.session.token}:
    attempt.remember?{code:attempt.code,remember:true}:attempt.code;
  const reply=await post(credential,controller);
  if(!current())return;
  if(reply.status===403||reply.status===401){
    const wasSaved=!!attempt.session;
    reset(wasSaved?'Сохранённый вход больше не действует. Введите код снова.':'Код не подошёл. Проверьте его и повторите вход.');
    if(wasSaved)await forget();
    return;
  }
  if(reply.error||reply.channel!=='demo'||!Array.isArray(reply.rows))throw Error('report');
  if(attempt.remember){
   if(!validSession(reply.managerSession))throw Error('session');
   const session=reply.managerSession;
   auth={session};
   $('token').value='';
   try{await managerStore.write(session)}
   catch{if(current())warn('Не удалось сохранить вход. На этом устройстве после закрытия потребуется код.')}
   if(!current())return;
  }else if(login)auth={code:attempt.code};
  // Keep the report in memory only, without any authentication material.
  data={rows:reply.rows,online:reply.online,installations:reply.installations,asOf:reply.asOf};
  $('login').hidden=true;$('dashboard').hidden=false;$('logout').hidden=false;
  $('forget').hidden=!auth.session;
  $('token').value='';$('remember').checked=false;
  render();
  $('status').textContent='Обновлено: '+new Date(data.asOf).toLocaleTimeString('ru-RU',{timeZone:'Europe/Moscow'})+' МСК';
 }catch{
  if(!current())return;
  if(login){
   auth=null;
   loginForm('Не удалось войти. Проверьте соединение и повторите попытку.');
  }else{
   $('status').textContent=data?'Не удалось обновить данные. Повторим автоматически.':'Не удалось проверить вход. Повторим при подключении к интернету.';
   $('retry').hidden=!!data;
   $('forget').hidden=!attempt.session;
  }
 }finally{if(current())request=null}
}
async function restore(){
 const id=++generation;
 let saved;
 try{saved=await managerStore.read()}catch{
  if(id===generation)warn('Сохранённый вход недоступен. Можно войти по коду.');
 }
 if(id!==generation)return;
 if(!validSession(saved)){
  loginForm();
  if(saved)await forget();
  return;
 }
 auth={session:saved};
 await refresh();
}
$('login').addEventListener('submit',e=>{
 e.preventDefault();
 const code=$('token').value.trim();
 if(!code||request||$('login').hidden)return;
 generation++;
 warn();auth={code,remember:$('remember').checked,signingIn:true};
 refresh();
});
$('logout').onclick=exitPanel;
$('resume').onclick=openPanel;
$('forget').onclick=forgetLogin;
$('refresh').onclick=refresh;
$('retry').onclick=refresh;
$('filter').onchange=$('state-filter').onchange=()=>{limit=pageSize;render()};
$('older').onclick=()=>{limit+=pageSize;render()};
addEventListener('online',()=>{if(!document.hidden)refresh()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
addEventListener('pagehide',e=>{
 if(e.persisted&&auth){request?.abort();request=null;clearView()}
});
addEventListener('pageshow',e=>{
 if(e.persisted&&auth){
  if(auth.session){auth=null;restore()}
  else refresh();
 }
});
openPanel();
