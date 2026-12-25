'use strict';
const endpoint='https://script.google.com/macros/s/AKfycbyGOOjzFA2TU9Vnfwp7RhCiMseB30Gv0I6RPNU40ivDX0SRxW4E9EbVELQvWR222cmu/exec';
const $=id=>document.getElementById(id);
const owner=crypto.randomUUID();let token='',data=null,busy=false;
const fmt=(n)=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
const time=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const date=v=>new Date(v).toLocaleDateString('ru-RU',{timeZone:'UTC'});
function elem(tag,text,cls){const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node}
function render(){
 if(!data)return;
 const active=data.rows.filter(r=>r.state==='confirmed');$('active').textContent=active.length;$('orders').textContent=active.filter(r=>r.visit.dishes.length).length;$('installs').textContent=data.installations;$('online').textContent=data.online;
 const rows=data.rows.filter(r=>!$('filter').value||String(r.visit.room)===$('filter').value);
 $('rows').replaceChildren(...rows.map(r=>{
  const v=r.visit,node=elem('article','','order'+(r.state==='confirmed'?'':' closed'));
  node.append(elem('span',r.state==='confirmed'?'Подтверждён':'Отменён','badge'),
   elem('h3','№ '+r.id.slice(0,6).toUpperCase()+' · Зал '+v.room+' · Стол '+v.tables.map(n=>v.room===2?20+n:n).join(', ')),
   elem('p',date(v.date)+' · '+time(v.start)+' — '+time(v.start+v.duration)+' · гостей: '+v.guests));
  if(v.title)node.append(elem('p',v.title));
  if(v.dishes.length){const ul=elem('ul','');for(const d of v.dishes)ul.append(elem('li',d.name+' × '+d.qty+' · '+fmt(d.price*d.qty)));node.append(ul,elem('strong','Итого: '+fmt(v.total)))}else node.append(elem('p','Без блюд'));
  return node;
 }));
 if(!rows.length)$('rows').append(elem('p','Нет заявок.','note'));
}
async function refresh(){
 if(busy||!token)return;const auth=token;busy=true;$('status').textContent='Загрузка…';
 try{
  const res=await fetch(endpoint,{method:'POST',credentials:'omit',cache:'no-store',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({app:'DERBY_DEMO_V3',data:{action:'manager',owner,managerToken:token}})});
  const d=await res.json();if(token!==auth)return;if(d.error){if(d.status===403){token='';$('login').hidden=false;$('dashboard').hidden=true;$('logout').hidden=true;data=null}throw Error(d.error)}
  if(!Array.isArray(d.rows))throw Error('Сервер управляющего ещё не обновлён.');
  data=d;$('login').hidden=true;$('dashboard').hidden=false;$('logout').hidden=false;$('token').value='';render();$('status').textContent='Обновлено: '+new Date(d.asOf).toLocaleTimeString('ru-RU',{timeZone:'Europe/Moscow'})+' МСК';
 }catch(e){if(token===auth||!token&&e.message.includes('доступ'))$('status').textContent=e.message||'Нет связи с сервером.'}finally{busy=false}
}
$('login').addEventListener('submit',e=>{e.preventDefault();token=$('token').value;refresh()});
$('logout').onclick=()=>{token='';data=null;$('dashboard').hidden=true;$('login').hidden=false;$('logout').hidden=true;$('rows').replaceChildren();$('status').textContent=''};
$('refresh').onclick=refresh;$('filter').onchange=render;
setInterval(()=>{if(!document.hidden)refresh()},15000);
