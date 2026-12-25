window.syncDerbyDisplay ||= () => {};
(() => {
 // Count launches of the dedicated guest app and standalone PWA, never APK downloads.
 function presence(){
   if(document.hidden||!navigator.onLine)return;
   const installed=!!navigator.standalone||matchMedia('(display-mode: standalone)').matches||
     /\bDerbyGuestAndroid\/\d+\b/i.test(navigator.userAgent);
   ask('heartbeat',{installed}).catch(()=>{});
 }
 addEventListener('load',presence,{once:true});
 document.addEventListener('visibilitychange',presence);
 setInterval(presence,45000);
})();

// Anonymous demo in one HTML frame, including browsers with third-party storage disabled.
const demoStorage=(()=>{
 const tmp=new Map(), prefix='db.gas.2.';
 let persistent=true;
 try{window.localStorage.setItem(prefix+'check','1');window.localStorage.removeItem(prefix+'check')}catch{persistent=false}
 return {
  getItem(k){if(persistent)try{return window.localStorage.getItem(prefix+k)}catch{}return tmp.get(k)??null},
  setItem(k,v){tmp.set(k,String(v));if(persistent)try{window.localStorage.setItem(prefix+k,String(v))}catch{persistent=false}},
  removeItem(k){tmp.delete(k);if(persistent)try{window.localStorage.removeItem(prefix+k)}catch{}},
  get permanent(){return persistent}
 };
})();
const freshID=()=>{if(crypto.randomUUID)return crypto.randomUUID();const a=crypto.getRandomValues(new Uint8Array(16));a[6]=(a[6]&15)|64;a[8]=(a[8]&63)|128;return [...a].map((n,i)=>([4,6,8,10].includes(i)?'-':'')+n.toString(16).padStart(2,'0')).join('')};
const demoOwner=(()=>{let id=demoStorage.getItem('who');if(!id){id=freshID();demoStorage.setItem('who',id)}return id})();
const demoEndpoint='https://script.google.com/macros/s/AKfycbyGOOjzFA2TU9Vnfwp7RhCiMseB30Gv0I6RPNU40ivDX0SRxW4E9EbVELQvWR222cmu/exec';
async function ask(action,p={}){
 if(action==='info')return {channel:'demo'};
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
 let value;
 try{
  const result=await fetch(demoEndpoint,{method:'POST',credentials:'omit',cache:'no-store',redirect:'follow',
   referrerPolicy:'no-referrer',headers:{'Content-Type':'text/plain;charset=UTF-8'},
   body:JSON.stringify({app:'DERBY_DEMO_V3',data:{...p,action,owner:demoOwner}}),signal:controller.signal});
  if(!result.ok)throw Error();
  value=await result.json();
  if(!value||(!value.error&&value.channel!=='demo'))throw Error();
 }catch{throw Error(navigator.onLine?'Нет ответа от сервера. Проверьте раздел «Мои брони», прежде чем повторять заявку.':'Для пробной брони нужен интернет. Подключитесь к сети и повторите проверку.')}
 finally{clearTimeout(timer)}
 if(value.error)throw Object.assign(Error(value.error),{status:value.status});
 return value;
}

const packs={"cine":"art-1.json","arena":"art-1.json","d1":"art-2.json","d2":"art-2.json","d4":"art-2.json","d5":"art-2.json","d7":"art-2.json","d8":"art-2.json","d9":"art-2.json","d10":"art-2.json","d11":"art-2.json","d12":"art-3.json","d16":"art-3.json","d17":"art-3.json","d18":"art-3.json","d19":"art-3.json","d20":"art-3.json","d21":"art-3.json","d22":"art-3.json","d23":"art-4.json","d24":"art-4.json","d25":"art-4.json","d29":"art-4.json","d30":"art-4.json","d31":"art-4.json","d32":"art-4.json","d33":"art-5.json","d34":"art-5.json","d36":"art-5.json","d44":"art-5.json","d46":"art-5.json","d49":"art-5.json","d62":"art-5.json","d79":"art-5.json","d90":"art-5.json","d91":"art-5.json","d101":"art-5.json","d102":"art-6.json","d103":"art-6.json","d104":"art-6.json","d105":"art-6.json","d106":"art-6.json","d107":"art-6.json","d108":"art-6.json","d109":"art-7.json","d110":"art-7.json","d111":"art-7.json","d112":"art-7.json","d113":"art-7.json","d114":"art-7.json","d115":"art-7.json","d116":"art-8.json","d117":"art-8.json","d118":"art-8.json","d119":"art-8.json","d120":"art-8.json","d121":"art-8.json","d122":"art-8.json","d123":"art-8.json","d124":"art-8.json","d125":"art-9.json","d126":"art-9.json","d127":"art-9.json","d128":"art-9.json","d129":"art-9.json","d130":"art-9.json","d131":"art-9.json","d132":"art-10.json","d133":"art-10.json","d134":"art-10.json","d135":"art-10.json","d136":"art-10.json","d137":"art-10.json","d138":"art-10.json","d139":"art-10.json","d140":"art-10.json","d141":"art-10.json","d142":"art-11.json","d143":"art-11.json","d144":"art-11.json","d145":"art-11.json","d146":"art-11.json","d147":"art-11.json","d148":"art-11.json","d149":"art-11.json","d150":"art-11.json","d151":"art-11.json","d152":"art-12.json","d153":"art-12.json","d154":"art-12.json","d155":"art-12.json","d156":"art-12.json","d157":"art-12.json","d158":"art-12.json","d159":"art-12.json","d160":"art-12.json","f326":"art-13.json","f258687":"art-13.json","f435":"art-13.json","f3498":"art-13.json","f535341":"art-13.json","f361":"art-13.json","f312":"art-13.json","f448":"art-13.json","f397667":"art-13.json","f328":"art-13.json","f444":"art-13.json","f456":"art-13.json","f342":"art-13.json","f447301":"art-13.json","f370":"art-13.json","f111543":"art-13.json","f329":"art-13.json","f474":"art-13.json","f8472578":"art-13.json","f430":"art-13.json","f325":"art-14.json","f679486":"art-14.json","f476":"art-14.json","f689":"art-14.json","f301":"art-14.json","f1382256":"art-14.json","f4374":"art-14.json","f526":"art-14.json","f3442":"art-14.json","f461939":"art-14.json","f195334":"art-14.json","f81314":"art-14.json","f2213":"art-14.json","f324":"art-14.json","f2656":"art-14.json","f389":"art-14.json","f522":"art-15.json","f586397":"art-15.json","f377":"art-15.json","f251733":"art-15.json","f725190":"art-15.json","f567118":"art-15.json","f336":"art-15.json","f5273":"art-15.json","f322":"art-15.json","f32898":"art-15.json","f957887":"art-15.json","f81297":"art-15.json","f160977":"art-15.json","f8124":"art-15.json","f819101":"art-15.json","f345":"art-15.json","f63912":"art-16.json","f3797":"art-16.json","f803422":"art-16.json","f346":"art-16.json","f1000020":"art-16.json","f4541":"art-16.json","f367":"art-16.json","f649917":"art-16.json","f571":"art-16.json","f843649":"art-16.json","f688":"art-16.json","f5619":"art-16.json","f848894":"art-16.json","f3563":"art-16.json","f843650":"art-16.json","f51481":"art-17.json","f530":"art-17.json","f407636":"art-17.json","f406408":"art-17.json","f522941":"art-17.json","f2717":"art-17.json","f86326":"art-17.json","f681849":"art-17.json","f838":"art-17.json","f4996":"art-17.json","f596125":"art-17.json","f63991":"art-17.json","f664":"art-17.json","f7226":"art-17.json","f5502":"art-17.json","f14349":"art-18.json","f692861":"art-18.json","f3707":"art-18.json","f6889":"art-18.json","f738":"art-18.json","f61237":"art-18.json","f469":"art-18.json","f327":"art-18.json","f5430477":"art-18.json","f437410":"art-18.json","f3561":"art-18.json","f5457899":"art-18.json","f386":"art-18.json","f6385370":"art-18.json","f195434":"art-18.json","f104938":"art-18.json","f970882":"art-18.json","f81555":"art-18.json","f12198":"art-19.json","f1965":"art-19.json","f6006":"art-19.json","f8228":"art-19.json","f627":"art-19.json","f5003510":"art-19.json","f455194":"art-19.json","f395":"art-19.json","f8408":"art-19.json","f278522":"art-19.json","f841081":"art-19.json","f5167":"art-19.json","f371":"art-19.json","f4695":"art-19.json","f470553":"art-19.json","f350":"art-19.json","f775276":"art-19.json","f723":"art-19.json","f7144323":"art-19.json","f441":"art-19.json","f647671":"art-20.json","f1091":"art-20.json","f102124":"art-20.json","f86621":"art-20.json","f944098":"art-20.json","f399":"art-20.json","f8366":"art-20.json","f382":"art-20.json","f539":"art-20.json","f89515":"art-20.json","f5582129":"art-20.json","f835086":"art-20.json","f485311":"art-20.json","f233084":"art-20.json","f47015":"art-20.json","f406":"art-20.json","f683999":"art-20.json","f5059":"art-21.json","f75871":"art-21.json","f628328":"art-21.json","f394":"art-21.json","f5928":"art-21.json","f81512":"art-21.json","f409":"art-c300-01.json","f355":"art-c300-01.json","f4540126":"art-c300-01.json","f5105855":"art-c300-01.json","f81733":"art-c300-01.json","f864138":"art-c300-01.json","f4384109":"art-c300-01.json","f645276":"art-c300-01.json","f1402937":"art-c300-01.json","f4502606":"art-c300-01.json","f722951":"art-c300-01.json","f260162":"art-c300-01.json","f1048334":"art-c300-01.json","f610":"art-c300-01.json","f6144":"art-c300-01.json","f102198":"art-c300-01.json","f1103852":"art-c300-01.json","f354":"art-c300-01.json","f5452393":"art-c300-01.json","f5492":"art-c300-02.json","f958722":"art-c300-02.json","f635772":"art-c300-02.json","f666":"art-c300-02.json","f7466":"art-c300-02.json","f645118":"art-c300-02.json","f494":"art-c300-02.json","f351":"art-c300-02.json","f57004":"art-c300-02.json","f495518":"art-c300-02.json","f2494":"art-c300-02.json","f348":"art-c300-02.json","f442568":"art-c300-02.json","f589290":"art-c300-02.json","f463694":"art-c300-02.json","f126196":"art-c300-02.json","f1134493":"art-c300-02.json","f880":"art-c300-02.json","f485261":"art-c300-02.json","f507":"art-c300-03.json","f527":"art-c300-03.json","f3793":"art-c300-03.json","f439":"art-c300-03.json","f39259":"art-c300-03.json","f1219177":"art-c300-03.json","f281251":"art-c300-03.json","f4871":"art-c300-03.json","f252641":"art-c300-03.json","f14288":"art-c300-03.json","f694633":"art-c300-03.json","f4948870":"art-c300-03.json","f335":"art-c300-03.json","f276762":"art-c300-03.json","f505851":"art-c300-03.json","f568289":"art-c300-03.json","f409424":"art-c300-03.json","f330":"art-c300-03.json","f344":"art-c300-03.json","f358":"art-c300-04.json","f403":"art-c300-04.json","f397":"art-c300-04.json","f391":"art-c300-04.json","f8125":"art-c300-04.json","f8221":"art-c300-04.json","f49684":"art-c300-04.json","f8335":"art-c300-04.json","f2443":"art-c300-04.json","f263531":"art-c300-04.json","f1309570":"art-c300-04.json","f1047883":"art-c300-04.json","f1236063":"art-c300-04.json","f1199100":"art-c300-04.json","f2441":"art-c300-04.json","f414":"art-c300-04.json","f431":"art-c300-04.json","f515":"art-c300-04.json","f2950":"art-c300-05.json","f1990":"art-c300-05.json","f461":"art-c300-05.json","f5198":"art-c300-05.json","f1267348":"art-c300-05.json","f590286":"art-c300-05.json","f822709":"art-c300-05.json","f470178":"art-c300-05.json","f686898":"art-c300-05.json","f1071383":"art-c300-05.json","f804662":"art-c300-05.json","f807339":"art-c300-05.json","f627299":"art-c300-05.json","f1007049":"art-c300-05.json","f903831":"art-c300-05.json","f920265":"art-c300-05.json","f988782":"art-c300-05.json","f88173":"art-c300-06.json","f1347949":"art-c300-06.json","f1846":"art-c300-06.json","f408":"art-c300-06.json","f6466":"art-c300-06.json","f656":"art-c300-06.json","f17475":"art-c300-06.json","f772380":"art-c300-06.json","f104927":"art-c300-06.json","f38905":"art-c300-06.json","f453406":"art-d311-01.json","f146421":"art-d311-01.json","f232785":"art-d311-01.json","f464484":"art-d311-01.json","f489414":"art-d311-01.json","f496849":"art-d311-01.json","f504465":"art-d311-01.json","f577673":"art-d311-01.json","f585340":"art-d311-01.json","f768561":"art-d311-01.json","f780470":"art-d311-01.json","f826373":"art-d311-01.json","f837737":"art-d311-01.json","f840372":"art-d311-01.json","f841636":"art-d311-01.json","f843479":"art-d311-01.json","f846824":"art-d311-02.json","f843859":"art-d311-02.json","f916498":"art-d311-02.json","f925389":"art-d311-02.json","f938644":"art-d311-02.json","f957883":"art-d311-02.json","f952241":"art-d311-02.json","f994864":"art-d311-02.json","f1005878":"art-d311-02.json","f1008445":"art-d311-02.json","f1009784":"art-d311-02.json","f1025082":"art-d311-02.json","f1043955":"art-d311-02.json","f1044601":"art-d311-02.json","f1048255":"art-d311-02.json","f1080513":"art-d311-02.json","f1108494":"art-d311-02.json","f1108556":"art-d311-03.json","f1112539":"art-d311-03.json","f1142526":"art-d311-03.json","f693730":"art-d311-03.json","f718222":"art-d311-03.json","f726805":"art-d311-03.json","f829407":"art-d311-03.json","f840045":"art-d311-03.json","f922029":"art-d311-03.json","f934282":"art-d311-03.json","f958464":"art-d311-03.json","f975292":"art-d311-03.json","f1008408":"art-d311-03.json","f1012431":"art-d311-03.json","f1040441":"art-d311-03.json","f1041723":"art-d311-03.json","f1044981":"art-d311-03.json","f1108415":"art-d311-04.json","f1115125":"art-d311-04.json","f1118427":"art-d311-04.json","f1143927":"art-d311-04.json","f1209736":"art-d311-04.json"}, promises=new Map();
async function invoke(method,keys){
 if(method!=='derbyImages')throw Error('Неверный запрос.');
 const result={};
 const indexes=[...new Set(keys.map(k=>packs[k]).filter(Boolean))];
 await Promise.all(indexes.map(async name=>{
   if(!promises.has(name))promises.set(name,(async()=>{
     const r=await fetch('./'+name,{credentials:'omit'});
     if(!r.ok)throw Error('Фото недоступно');
     return await r.json();
   })().catch(e=>{promises.delete(name);throw e}));
   const all=await promises.get(name);
   for(const k of keys)if(all[k])result[k]=all[k];
 }));
 return result;
}

const mediaCache=new Map(Object.entries({"d0":"data:image/webp;base64,UklGRvY0AABXRUJQVlA4IOo0AACQ4wCdASpiAQoBPqFCm0omI6IwK/jrAgAUCWpr/eA8WfwqjKiWjfKMoaQugX7RdV6IOdOGRT6PnIcg95P1TSvw9ewf5/nee599v/veqf+q/7j2Eeex5mfO29H3+t9Qf/W/7HrSvQY8531ZP8F/7uoA//ftp/wD//9N/GNZW+dfdvLfwd/CeCPZd/zvBHBvRWXFOF3h//Ia4yeS8A/7x/4PYW6XhxdLEafaSbhkupZ7AXbvbmjwKxXxBFPF3znJX+Qg3oY9hornfvnyXjJ1zsdF8Y0wNsWhi67EczNwfrowYubM4iCYkG/XYWWrv/vd+03VjPd2DCXmHn97+4hX3z0D5l45i1wm2oqUv4xs7BSPJ0kYwA9dN+zeQHPyX+aMozhny4Laoip7w3D/IzgDty80n5wkUDyQh8PTh/K0g2Bk+5U+WxVo9NANNmwVW8BuqLqOFVh2nTP86yQ3iQ4SxwuDG/utsrDkStjjpzvW2S+SUGaW5mFWdu2kTs09etWqf+6LDHS76Llgje0PNUMxRdvD0O4kYz/pt2AHN+3Ei//5eluG2SRHxBGqX9FdIxtMHhKh6epvLy21hP03WgKGMzINydOy48eMI7ui1hcNvz7/BOE5mfvpfU2iBjm5vfPv3LZoKsvpX8jfYMOM7df4KQkhZRVGxtr+ZaSwQ9IO3+NT7FbxkcCo9hMf2Bh2iJZMQCOPhFHsCzAgLc9YiscDj3MQbPCOPsAatLOFLhH/8MftLTPvITMFmOi62jYSZZGMXLSOGVOJqLljNtJ+Hfl2PXmFcRADVU1jN0fv16vHat+nMA4zfkR+FqyjQoAju7pYR+QJgAjYMg+sIVdOYTDZLfs7ZlNgQySTY49MByjchALML0cnLTc9P+EsRmLkCOb7W55h40q4EsU7WlFoq2XMOjRrx0mvz9/Yl34eyZS06kme5GHdKzTWoVGWM+5lJyInVb5l1yi0fEgoXG4VVV4EqUtEdUqjO4/DAur4JnSaphqdBZBR8SLaogZlQW+ZXOJaeIRA5KlCBhbuTaOiBCNIQGSzwR3k5CdEyUF5jRjPP0jDMtJJKK+PCFdCRlZjrG8JWztr+K2VQ2pIXC3Qf75EGWzmMpWeGpu4iminF06PluLdaeG0rdpd1Zdo3M5tIl0isDk5KFDtoPFsLWckEK4dMzXq6UXN0R3MxWNNWyel9mqU3RYhYjBvHbc5TQ2DaIhRt7ol0M/1kFoR/lcJ/tlmjoZOWxTz/H7A9BavgJ77spmePD+t1f/rAPLhVWzQyUlGWI8aHkIM70V4uICNPCzuR3o+jOouT9WfIxUFgDewalHaVhaFPY/9m3wj/1iWRPtObCcBlAWqV1Qg792X3mVZF1TqLI2TAvJ14kIdrkMSPaq42twJjx66zmDUkJVpXEKrM+g3oX1nLa+0p5GXiy33J2NI6Pzrj3PN+uIVcGpUSBAvfv9MzEbYuGgQA3TeT4uUA9/z57FrhG3bd0liGjC6Ynsv/JmFfEkfIk4gES6j1rDw8yeYE1oDWGzYuuPoS4loOZR9xImqdjWIWkkmIen7ZaegGpJ7YTlyQ/tkpw1s6JbgIwb3lg8Cf601x6B+Ox96VJSwJrIeBMR4wMiswCX8/Ql7B0kPGRd1vEdPJrWCs2n8H9tDySWca6gGUccncfw6UbJBauV4kHivsktaqbwH3W7m/QPq5KC6VunWXpP/m8eTYDJsNj4dD6TryyhhaK9v9QUBA4+vXW+DIB8cmYikie/wzrVy/1B+AbbfNSsiLfE5xRLQmjXUYT5ZVAigFrqsDdbxB1Ta9d2bRNGTbo0zCDidcxazm7mlz+e93j0xJ25fQ3gdim/lh2uxfdlZJeZjYPMVxLaSTgU28f/jyX7GckeuH4fZxfD47/VK7C/qUwl9+S1LOdWjk2Df9tWglIFeEvvwmhfT9gtuNeojdws2NlNfNgy5i1ZfqX6l0HnURooqTedz71kbb7LClTQs6k8mvGQwHSNqHtqxGHvl28BkU+fZX84u5/7Dr6WRLIBVLeUm6Jllayu7YT2d8s6dBLHeuwAgqCUeZNHBbO0QLhhkCIhbmfYLyPMyJjxbTXudvmXxKSVlG4T8avFeLLprNQbt0y6Wrt057wjdHLl3bEzPZx2/+oljL38Wxi+wFC6iEG7B29MXI5+dEWOMjwSOs3tRQ4Yuoi/MxPxX76yTNZPS5XwuV7f+kW5kkEszF4UFhRnKCoaAqOihY9iANHjeufG65dXTzmsWPOw82ChLAiAtYxc94b6gygkRMRcXtuIqPyz61P6Y0kogAF+GfJK7jD1PlQWeiyNLP38XGSVHC1WvS+2X9udyKcEQH0POIYF6UqGBq94FaWzNDdO/PZVZiwx6SPHERstWU2LfnJTO5k/sMTbbFn0gVuvSebDGWg0PLoqyoN9DmNnjyFX/UZQHHNzq/93UefZsAAD++q/4dlfHj6Q/QHEf5ffyEWh9ba5kVslZMgviLafhOw1qfFVd33jkmzyEWLTx+kssrq0AiaVI3jKTL5bTZxlqxddSnUXdBzp/SkgqCvpD+vFdoTOChwLPmXTSI7+cAnD9jwOi/sb+P2oMvT30SViPDkfpMUgHtI+xp1FYrC/Gb9nYJdWRjYnfgSB/P9Dcc2Nb7Y39H8+ecjhDicuWHYpX1GkaruXOblcjwPPYKA3Re67GV/OzbWJ/+lO14fsPdIososg2fk0N6QUhzIkBhSQSiDwGC0s5mh5bT4RRGypjTIKENCOfXJMFgTXRawzgAUn24KlZt/1lOvylm6/3wapMKIZpc5suGfYJ10tGdVKlLOPpNpgJ7vJ7jHlUmmshprT1TnDpVWVT1OueSI8KJGZ45HdxQiT1hUFn5KpI096YVIP5MyIECm8J5ZQmb5BeRtn4zv6ABDLI0snW9d8SNwkwqCPeRA79MRf4mC+I2Ltz9lpqiKt5QG/z8TcNfPnpJvwYLwVsOkN1KcYhcDkb5jpnZAxOS/eN1nNHdUqarOmwTGbj9eh1IgKzVBjsb1bp7M19RDHBwXGlt1tzXnvcZgA+ky8LAI8OWcsqqBsm6A9Lo7fUBp38iesAvdj28m4alxzm8jcqSq2ypVQSzAteZ2iCbhR7ZuHAgaD5hoLZbqJiaSOmuYolpG+DRf2+xM5Icfo4zau+SR8qxjGWCBprBpiLTRzoFKhNG7kaU9+4ETbuckaqVVVlKCg3gWwK6O54e5YYFk6AFaR/Mw1hrMaJO5XVPJS5f7g/amKfhskDH9HMJxbirSr0tExTuN3jFQ5DKNiCZLtIRt1FS3cZy9aNfzx8JmlXtLJwAt/o6LpgCD2tLGOkNqEXeuPrTfuuVFHQXpjDdI8KGjjHKZAsvjP1rXEU2M+Q5Sr8Soz4fW/Dwh/PbqnTMfkoMGDUj/29C0mkA9GDCKZNNeid62YqjpbIhlJA8GQWpx8rYtJGuolAuHAv1fsYNXJP/qJj+pTLkh0NXVKfMEU9PRkuB+XSjsYZaxLhAFglIyUPF5DzW/L6N7YniQ9CRfpVmhPhGw2KyHJxu73ZKY7LC9ZjyqqUj3D/2mFrSIDAufQqDeS0OhdLFu2QmYOUprj16zQKQwj0g3Pb0LCcXX0eUAFUWBssxHFGgGogpimyjTNqSFhixOsQcDYHKwyo9ZRCgS1IBhKEctua3skvZPnyk8UaYR9QjaXjR+SLG4v0/C07hP61E8E3dLNPc51RAcn+FGtfOv22kJGvKi/TAFEoGUl+Qq9vUtiHJSrXX0CiJ76GPYz/5AMIMBY0lr/wC+3bmVT2dtEU2kEadqwEsVHC662B3F0TB8Lrp3UzZeA1sE46+KYo1W43EM5uCV1p1fIUDpAhnW2TjqsMbwj9bT29rn9r+VrqY6uEtAbBUqe6mffCD2GsUsDo62rWtFK3afUVmdHYHSENdEPuBRBORt8uXGESMzSJHfikpbeneK0vasn2IRebzS3mqnmMnyzQJqj7Gtvn/cF5L5I5N9dYMTuF3poQMKqYuY24qa46FJMV13s9pgfZBFRE6eRq4b9jRe4P1bDPZ8vrSY//RPMZjFMnvAKTm4rcMlb9CasrreCdYu6wDcAODbfbQlO9B6FPF5PJQymKUo51M5UlbRJrwviBBjjhPedp8Z00dK24x8xB2S8Wpow8pDp/KbrhNq+VX1XobeJA9sbkWABHRtmtOupKg0d4oRKUT7keOk+Ako9gmn4JrNVyL21Fr3iQu1gaA5W7FDrOeH+LXqjSUD7wy8LuQ6yIa94PC8xiH3iw8uIHDcm+EzuMZE6lw5T6+cArcOVz9lnvf+uaefXDvknlenFqr95i4kIJBwmchPDz21dh2kFt9kZK+MSwJ/H0I6iAGPrz7a83o40qm1T1IpWNKLce1ItS+5bKYsgWlykca0cIvqTfNdQR7H+3IwDOOq2u/NZhw5kp8yxQdvN8Efv0iC+aPEhQfalWkXxqU7WPhX/6NN72Ppk99YatTgo5sxXwK5ZD8CJ4wLWnLN46ddKg8tB+rwf+KDsg2GhNLPwBe1P2VTnVCoG2MZDO+nWo4xAgp64uw4fQgQ7idQodwz7pppkcOFf4JCP+Zdepiv6pGOD29wdi0y74NfzQqps9BrcomAvlSk6B54jbVCekPKeAqLI9HPJ7G08/V2clTINwLemXdP5TBrXcCxDKePy7rG6OdYcN9WlWBgruLDVCbaS4knTPnVXj/CwtaW6PJRag7T62zOkA+NDzUoKhBC86UIcopxODyhsD7hOCmcQLdvBWctSztRgeLDd/LU3zuWA5BGssrK1BH4kDAoOe3BiSChW7d4br0vWpan8pZiVoRLJYgIN8PNUhx4DtaGoFfYSkMikcC3XB069E+GNszUNF1d8H2oZ09vXTUrt5xtApkAImfsZjrORSI29sRwrWT/MCW+UMFw85Tf5XHfCiuufxMEeK9Z1JsdE7K/TnZbRji63due3261Myx4eQPESnp5zmQyLIeSgx/Ng5f+AdLH0oQCauwOBib3pOHUbefhOIlwJEcynDgZbJn+f2vtnObk5KmsZYJlcABKvLnmjQkEyT34xgeEZ8ump9Nosoj83e1Cu9kSj4A76GAXxmVYY+JSrmtFsthznQDsWx9iyJuUuUaeXU8+Mk6wRPTuC3AouClTTRgQjewJs4vpisClE7omJcV5Rynu3bm2l4X6ZPeIqvjahb8m97jVmYeaIOVG1sJwq5YyTJtta9c8/zhIxK9dHSGmWZFBMPy7o7bWk2CTEtdHdwssI+igSF+b/Dd0Ed0M4l+1lVbERPG1WJBT61vApMKoVMimjCgCH6gjEpqGOGcNG4uWt4txZ4hjKbJY5Bze4nA1/ycd0DBQV41vyx3B9B6jYQaysCK1ZC/YihDUTdHQtWJV1Z+V/wUWdmaVpu+rI8Lox2Cf/mwuxSyGpzZy1/5gaVkyGxcFvvaYfmvoAJeVjA4BNtPY1L6Ai7y3ycHce9fzYiKxfGvco2AZG6ABbsnTPkUXDScZX6vD4x64nfSOsG7zYOtW1EbZE5UEKxTaT99roj4TDz/8MHXfWX5ve50ciX5Iz0KoWT4QIUKfCEn9fJiFf4J16fiBWKTET2XZrufzSoPVCDmOn6OtySE4MIw0B+Rx+BKJEpqxrm+xKZzgnWszqTAFJHzcXVdhT6xlimnIPAeioDoPagqlWVSoJksL5yHDKXCSnw7FmVEoYg5KBniZgSTIJjcT5nB7B3g1rrZvLCAJChhua1/64Coz5XjvXE39i3zmp9OuYNY/xxVD0ENjgdVrDoDOtOyYqcjGL9BVzbbg+YOxiZcRflVIJLXy/BvIPq7XVX/Fc9mEw0U0GKU3L6zvseefWQAU6rxG586YLiQk5xGdjewDv2pQKJ/XimBf2DcVKEe2ytFTpHWA2tD/xxl1oi9MuaS7u0ba4V0rsggQYy+lNCm//XD4zP+Zmsbz1JH2mbUCHvgM7Mfj623xZWM4ZfVevGkbGoQLN4lAZYIdPikN7Lx3Nyqd48LzOJANb4bBZRGJPzqHLNDFu3AI9mgtDWIYcQxNhmyu6S0eD7m5UKP2KP9sspMbHdLtzaJ5EEz31QpWQMXHZuiAbBj8NR44xUzLzhv+m6kUgmAONxE5OcWiEQ+E9oI7xxHeXoG32nr1Gb8SedViah4r4Tgz61m/rNZMDr818mhxynQ+/EuWAbBhRTVz+m7iJBE6HYVEC4Zouy2mVH8wVJQFuoFsT4pfAqUV9PKcV+9c0k1nPyvhI82AXrwp1eik8Skc9dgrNfF+GgkEO2LG1IwoVxm0OzrX5SnpbD71FBsoBhCBoMauISZWl6Uwvu03NxJm+VB2K4dduJ1pUl6YpxiItBF9Nhe3Xsx3n9QaiDiItx/wYRAjGRychfZdHlqnEV5B+6SVGLFXctWdufBn6XUO9iQjaMS2iyk4fnBqU9gPW8x1ytRzPKIN62liP1/NX7esprOW0apCwXDTtvaaIa2i3w9etWNRMvmvVkujuIx7T3iNwrfrK3rEZsSpc8L77/BgmOZJIx5JEPJDFvrmXkGkRbvTm/QOSbtX/aH5b8lmQ0igCMSKxl2snRgfL8l0FncNho40N8Fs/B1dkFL+qZrDSU/YbArtL0rE0VnKWjRTea72ioqi+DmTnAKkyd+W43PNPRW2ZNUmEJjXdzZyzM2KoYDZHojZw3jEf/4lB3qnC3uoWG82suigzoVUSlymJU6x4Qoe09R0YQhJJk0km4B6gr5+T0nkGVbvNpq7E3LGH37ISA5MP+KoN3/mrEggrHH9SBrEib9yrn5lBspe5bKVO0hwKdB6gXDwU2PAstrEwLkLl/fI/qqceqI1hCHdzqgrbyKmCigSNICJVhNAovtoctxHTF4oxY55D7AwE5xAyaZXemlUe6MI7QjnjuRLReEUbySGAV8up6eZG70QVGbBGuiTf8pmyGl8IqUq/8EEGDXOHQRoBDAFqfilsLwoiiH3yviRzypX/6OBqCqJSBc1ILzuSCsscg6HsQFj0K/UGlgGOtkFjVP2PGvFDh+4ldSTXYbYA6gM4R3Z+z5zvGcMHs214dupwAUGQIJIzZDTfTE1erAQ7SsYq0XqRb+aTLNYhwtaBpojFphwajQtg5Mt66lHRL9J9grG2+/NpyWfX7ZrFCrfZAP+2/nCXZhE9qKMnKpJuiRkrNDbeypBt0my5e3/okBasHhLWHYkkI4SDn7lJoOObdiG2QC/KbmzWxS/yzgV5rEEZgs5TJ3UunTKfrD5+gprv3S2afte+R7S72XQZ+THPcjgN4u62yOYFdtOkxFOyYhKYBF9gToCi8PJqR7dVrKlI+s2g6AKRUxpD4+LBAFiZJ2I4xGObMmKnq9TQf+faYSw4EseMFx+LwBBskCVBZsPcuNT1uxv4dMs0fLN1xv4TGGhBaan+GWUURgaNsLDd0H/Vy5qp/fZ3ct0JnlXYr6FZl383/FEfltsvroM81JVCqVhVaJGuuwHAlU64RaKvb25qUaM1LvKj+9SNBKlwYK8u+UZ07pkNt0DY1HTvvhpayNDUH3Y4rVaKOiR4HnJM9N4ZZAcxWXHCmBNrfaXS4KSnHBOretsJc09nhI6P9vuP4SGADRFZTrim87sYraQIIbi5fWQXQOVkkm7hrBz9H1a4x56u/Z8PP1GDyDW/4/z65LnoE16O4n8FprSPRNzgUSVZBEhyciHltEc9SEcQrAc6LKXgUc58ObDTzWkgfBkadFPL8pgAadbVbGacT2IBoAD2buwwleGwJYyp+H233ON4wtWXyMNMkVbNPw2crEssCUq2sS46oaJhrTgr5UryqJP413Kq0WtNpSLnwDpb9HlMwpx+hDjBeUCI3eJQdScuSPqnt8Sk/LvReFgYAwS8jKbFL4B2RDYVrQ0sdQfw5B3vWO3zX24DeSKo9xD7+ClrmaTpYW2ROw3i3XXCe4jibmq8oNbGAq8o6lvN0KMmRuWfWr3gBimhrLGPRyt7ERaT4mUoAt8KR+VOPR3ZgTLr4N8/PepKhXjqzylUduGqkjS2ixT4wRohMTp8dOry199KWddMAC4EcNTXJd5BmQNSVLmc8mAJg6YVznEDK3pmRD1/9W/wpOyv31mBRBxSX3DcdBlIq3+36Wihqf5QZgJYOefnEB9ClLkGngest/ZSkztRL0DWO1lEcUY4npOJuminJ2tMdtr7aWdE8EreBitk9y4qDW9fKsSe5JbbrNsqMI/QWwZmqjce0YCi9Zxr7SUN3tGZBUgmSOcANx7J3h7wOUWtMZL7UEWNuid/kfJJSMeKZk8PGnJwwJ9DxkwmC5VEeZjhzcSW3cWk/vBe5IjnCr+D/Di5s9eJsJh0U2S1tVVqnG7nC2zCJJPgy0jthi5uIUod6cKk+63mWZXyTA09obOI8pnx/nkLUzlIOZyOAcT0ukiaqUz0ovcdfpIl62TtzHbnNkgeE/LwLTmCwg8ZraWQbuE+Tnj9kf8cY+YMJk62IYW8N1ciNJgopprCMXFsRlDrj3sx+wSokRIZMV+6h+lrH9uTVmhyxb2MZOA9Wv+ueO/UsFkxUcHgTDAK40wgGsxdqX78pAtBVO3lL27Pl8jvBnVneBOJDBgr5mz2x0tuFY1MiiWBppX2BOClW3IElajbljcJnWsn6NLFR6JbtWB3wy6rOhIQFsOb6rMCY2hKinC4WyBwFvnwajX5F4U5xj0W/4tCp+B7myS02lma4na3gJjJK3FPw+fqtG2uSvKxE3tML8zdKI0hPH1ivRwGeSdJ10h2hYSHpMgai40r8+/lptd9whS2tDn71wJMBhXfQAkIlAuGxPgdq+tQvGbWyN0vSIc52NSQ2coPgSMQ+P7mu4BM7SZWn1Q5lL58DNVUtvGfJAAs6bN5EElhCRvQm1feGGHyb/ELJL19nR+6TpEIO2GC2ZZJZSWkORVs1CbjS4XlYyLLvHliXBOijzYm4mfxFv4tWNWdXgBEqoE5jezSi+RSv4c4AK1Et01LmSsYqa/TCLOl3Cxfa6x3n6gG4SR1CX/zn8g546p8UrDDjfeWwk5bU5T1fNTuYIz/NAOWmbxUAgmw/0mZ6OHthutazyGm7nlueTfSahY8MZGGtXRK4Onep3PS5e7xZHZ70P9r/y1QD+hqleK2Ddjw7BAkCaWexhcrHURwR9aBFLQ5w6EPJaYRGzerMb6LN1UR/qFRbhoX1mwcYbmcrhRxjS7vyTNzBrWFbMI433u245ZuIKXggmnVWnbWTpzwQ9R0rx8uJUU7h0FDwZnPBm2L1WT1/CZButT6uJOK8xM1znhNzvpPtgLf3GxC6ko4yDTnmF2h1BNoTaIJ9PAEOtSCZU9WEiXPzmagieWI38tHfSQIaYkD/U4qTDLzZXEvTtW6LuZTQtrhWeObcMOn4bGOXM4vh9tYVbDHC31nDiBKv1Nq1FYkTikjEY4rUxQPUPtUhby9ASJEu5jo3o285UOc6VBPDZHa2FT+Gkqy/q46Dr7PhXVKCU8fQXKBv6kzRpIAtzBfH2+pmM+4v3gXEPyA7bsUluzynCmXDyjjntgQAmE3PCH1HdPijd5FUmFYWY8e1GumBjkbqtHdhUf0lRBWN6djKFPU4kCnCVq7t/wd8mMyu9b4HZ0iSbrt3a7iACWMbj1jsPwqPMRTklOjxA3oPsUkeON7XgKGx0CUradlE8pXDn79vH710KWOwn19Kt7ebGguJuCsc08scSfnJ4/dpqekwSMF56QTNJN6FPRbrgPmWnBBqinrs+a1mLIQ7ejqKaZWQGGF2X3twlliDGe00INpARWF0cCotpcpuELdRXJpCyQhdj2kUhN8J2FDtVkxS9gBahCEClX/CIPGPwBThwwzUo5MM1iwopD1q2Ubeu+RSR20YXB3g/SiKsVHQlzN6ExCghy3Y28oeE36LmgFJIZjnmMQBSyKly47H5S8enAaDPuY8N3Ke5XGolZgE+iGQ0IooTELo0Tdxd3OVancupoRa7ORAtfEanBb17WqCFYZe5zkHQlHMmvzQmN/Zov8oN5QWQuoF47keNQrOFkXyfz+PjRiRQZwLKV9Xm/fZIvfe+b2tbvzQFiXDtYGFjMgpbF1XzTpGiNLPxzAoO/YqkYmog/G3Yu/Kwgz5VKs1jhfU1uhVEt53v//oKdPiKRSLHhzl5m7SUHBpt5x3bRghi9OCY690jeNKGp0ioyJFtazZEHs/WMLwnBdYZkAeeeTO82KKGRvG1NBsgTePDziN5OOX+8GExS5PU6EdAX1wTWVh1QWhSys5KbGmQU2HY2uYLkBTp+tVuGP2AhNOLT/I4StesM8HERTSflKcXNST4UhQDFxTJR9JCa3nS/ebdCIDIsfNE6UnVUet7ZHQSavglbIWzzQEGzhAt8lZt0qWjs7NvYTMdDCvvgTY9tmK7sNwkW3QXASt40yV7aHHzK9eGfPsSlkiL6N3fjsmd5ji784wjI7GTgK65N1ixA1lhW6YqvGAXdQbH7SR+ru6VxmLpp+oCDVuI6B9ICLJlv6WgMwLmdBl1Czz5nd5IQ9t5SC/HmPR1rQCCF9COf4PLMtzgJ6HWlRm9NPDQu1Ki1G9MfXTgk0KgSudD/nOqcR8o8kmZ3c/ADYKjec6Gkr5P5o0xnwoWxpij/8x21tOOKMEbvAoUaOAJZjmCdn7v1XpQfnLPnzSvi1/lSMjMO52O60GbZR9yhdRp8U5KuZHFD6/f1ODN4qTaQ1vgsZZtViNhLT7zvqcuo6YB9n2MtWNifk6LR/zPFi5iamt59LNLGykyZWJhvPboVQFCcW2p+dnF9fQGraut3VONfzdtyAXhF1ZyZMwNhe2A/RoOfRy7Hynyy1Aa42op4wlYcflTtjWdd7gQ+fDtu4AnfH3MFMkcDpiPnMgYquh1gE+1lKaYodqnfuqyHwWM3ICB4/nhcBFqfp1BrXhy5YTI2zOYyI5rtd0QOt6HuBJi5KQqZ/eN3J+pXWrv49hJxgnp1AUBzykTFxhNu3iX4/S33qldITqGKns8IUo1XDB8V29AF0kI6iviIbQpuv2mUuTJ9fDNVh1QNoXWxbRSzOivZQ279yZWk7BrXZUoOgJP6aFt1C+Gr1QzJ6TxenK31kh5ucJWpPUOgG0wN2NbUP1DiCE1/ti7kEor02oyNPCVu/bLR+oWtiCWGLniXHO73S30CsqhwaW1Qqz9KzDZZCoKlPEqV63fjQhHJPSv9SauOFPnZfBSwHiuT02FEioMABkfqWw+iO7QCtJ/QxMlvp3kZAN9mq8lRIKLEfaWAW8L7gnQsy44HQ9JxEIpD45EOXr9ZnhR5JQjHDpNC9VzVGtpAmPTbgtoWsSj8xkRHQlfo1Z6U2MFwYm87n5JQydUOKO6wTgdlSetlubwzqN6vTxWKAhxI1m/N4NWhfdmG6j+1WIGFIN42tKkr2+96yf8sHzPHJhcK62zL49dHJAO9O21PB6mCPyyiG97SZZRABiFDpWtEEsuEsSPaZDrtvAxr3JV56Em7YjVockQxmAmz75yajftYMmCcn8iIZaGCNzZtBCPmtc7QG2zolA67T1+F9b9Z6IqVt0W3p/2omb29So0DWKBItahqgy36uZZdG6IzmB4gn0Uv2Ye9I5WTknl2qAPikYYhTmRA1iumPdO6UPp8hrFNwNuqL1y3BSTm/h3zdDHUu9lbM8xeC3cW1cpfzLH9F4+tYvz7dX5ilBD0dqWwXyq27z+vuGc7GZyY34yOKc4lWcIrYp/hyHwpVeOwV+1GuvwKGDN+JYhQAMagdxP6uU7ShDF0yCL1bSLlxD41ipazSUpk+wpTtvKHRoMCmniMFS6KPFo5zAHDGVk9WHG6yh6mfBfBjEeMT/xoyWwAbFAWZRl9dhcXtm9pC5x6aLRWkyJSrsmMzxt7j7pIA8ZtXtQm+xmTfGMKOtZk7ZAk/1H0Bxj4KWYWGv9nOkjPPaPTx5W8YMK4tOmJG6zcKifS0RlQF1+Cx1jwZSf91Jkqt5+5zd8mG/c3/RBWPXYKXPPk67JionYuuMGGXxo77fCqkZUs+29q1nUBhvi06PGYyeFtUh9XvW2sIB4aCgp+hp2tncvRGYG9hQhhOrCClEOiG1cWmZrDU7P7TBUyBYJ2NPkmfxRv5fsvvGySynccQjP6PCIJIvW4GXNj09XpNjZfKlMA4EK16YKSzCftnYE51c29Ye97r9zhO28/9sGyAzzGb+iYFCcDal1vKz+MJm/rX0qBlYEPfW+3UoMYhVM+ojOapE2EUSHgK3DyBCyauYGEKbHl3O5ObEPaxucQfKRDL7Pe28u8VK2JCQuCbZ9DigUEerHHCFH3EDCC1vCR7ZPhWMcu8T2kiw4xzZjr1wmHPQxFyeuhduuK2pFesXW6TSkQRIEgCzn5rYq2q8srffPyEcsDww3J6TVyHGenWMs6inVvZMNvrH6sgwDQ9rkPJxwgNDt362ZKYFsArIUd+sx2HPa8atqoBjTQ/jiMq4kS+bFoOZPEdipcQ2UxVxgyUx76sKpOvSlKty/TQDOy5AmEq9qaYzePRN27xjhrkfMTcmJtEJiPXaqGf2l28T5JVKVZ+hJd09Jn81cOb8jY5+B4TTdEf2NKzSmZyp7r9aOd9vuuDHXjNMal+3ONLs3Yi72VLX3U2NnD8Cw/37q8Fxi/JeNXV/+m78HOlNAN1S82855dd36ZRdFSpmiwf7jdVfQe2z+WZGuGCIMJCxDwr3KoOvPuRsNRhOcGSBjkdCWkEJD1ZtSWNFktcOYVlZB6BYFrwMJMKBzp0MtObuCy8bJqTJ120wt+hTV2CRsHmqVUYSPHimny55ejzfybtTP5FxloJnxwuiOf0XMKyAAAN+N+qiJ0PQAnK0qM8dHsVQaFg+93A0cq9m7tROkMMqMIcALCtPrJozbLMdqAGSmdcveI/s19FqeefJX52D9pb9yZrx/FtkVST3jBYMDx6sFY4/xmQtzx3yNg2IL+lLhthFUbDSL6S6uH6JiJicRaYwcLCbgCP1EIxOd4rb7M2yOf4E9cSvSUTZbnbl0lnDEUeevqY5aCmqjWcTMXI/XIVgim41E1yJ93bCcGBgj37T/mVB351TBsXMbbArnjh+jpJiUi5dlF7RHx3gvcc7ZYRXO0gOdNPy7BEMvJZoGBWI7Lkgu8uT1XpisEOsVUpq1AfkLDEV54PRV/GHLXbxCeE0d10NchrFYiukJIXEO4ChSWPoagRgsjrv4acj+hHd9JEsnfQUqRKjeWRUg42DkyX/gNkmIL+WFnrSBjkQqqLjbXtQxG6IgJVkkhItIKtY+hvvmZNgsg6O0636+wUgb6pWB+dIPo+bj0zn2COAjTGeU/0sm6PQ33T8/U9uyxtPK5RezbIctRbXZfes9K1+OSjaufZfFHVpcziNZuULKmOrqIIvAOCoOgNPhUrGE+O0Ca34Y2nPIBov6/1qPv1UrJHa2G+HYGK0L1tuPBwsfBkrq4LmCj6rT57CTgt0yG2wLGTec0gPeZPxVlcQqed9uih6Z9eUunupnNBYAUY8ipkhVev0kHGDic90gRchAOCok7lYWqfo16VvWWitiy5eClRUGhIIAuR/nWP9DurzCbAyoS+1PRPpivS5GN+WXwWvpssK9EpNsEbpoIDaHMyqlOLQFt3q8/fl1IXWbWoHlkjinETmir5HoDAwmTRFcavMgQGsJ4ZwCeLD9MiabovTDGa0A6AmrdN8JC1MLXg9ySVjYcrDYP4vbMvaNC/tqjDXCi438LxJR5wKXmd3fcIpWrwuzFiW6naJin/FEoPM92DmTk4K+5W6Xhy+NGBcmG7YOrCSVlmmDmqN2h74VC5IXrqZhsxmOgFEUQ5H05nICyXUct0zI44HXUR0UzjrxLkotN7xOenv4WGca68dBZXqeav1zltVkfGNcyyBNGPS35iJYrE3a0L2GKYy5WcKz9mJN5d1AWTBGhYzF8zaqUMtOikqpXVED8srBdRPjREmqknpUxJfpH09y8uB5eUqEkKo2r5N8IQgEEQc7NG5ewbEmzGCqscN8/oqmgTQzYKfHE7n3+Lh00wGb2YC95UCSmZ9AFFQ/fCW4WOzKjIySOoW+Ze8zP0EiexNcrW1hOvAXkap+JOVPIR8nMesygZz/KJ9fWl0BPiL+WRIzCy2Q+iOhuYn28rrf+rbo2jvZlpus3ee1yHPMN3Eeqyvwp5FCfa+t3AhG0mjZt+yQKyRE/wU7R5mdZdKR/3TRAzTgpu5z8L0C8M6nS1IpmmqIJyFaInlOnhOIZYyJY37qL6hjglc+/G61Z6KfGR5paCH3RC3uztAk0gLBsWkzf9N55uHZg5ZvXWNzW6Usswrr/91LsB7DqwbLuwZMakFDJtyznf0imRfX7hE/VeQ6t0VUgIuichuUfThTuPrsuHA9R8nuw+8bgy7q7dGXRpRjSogMYezu60wFRlL1tAFCj0xK76O73I1Uh3HJ9qR8DcZ+8KeeZ1X8aMfGhUMbStaypZB+FtXoIkgs/sL73nQHLCO9k0k45yjwP6N4czxWqZjxdLfdQmonIMOx96iJ7uyvw62mmJfHCwoUeQ3B2f+TQZ4SnsiWAuO2h8z03ATidE0sLI+kMX2WpWmiOFjTd9/WJqexcNrBBcywdDZR8YHF7GnDxEtuj0Ot4hHDdaoVgoWuTQUDpCQL+i8mT5oblsUMrXSJqng8y4/0dV3/vH4Te3H9M0fx79NEVFaGxomts9QF6K8Hjp7ol17fnRH+/QWWsZGt4TZcYvgyar+5UkY+0neJkA9WhT8oMHk3p93+RkYUrJFm9T/l/IEflU/3KMY2J8GTU1Kw7N7j8BhN6ejqXPcCengLNyCGGTTRxrjV0Ix0ElYjw1LhR6lawVHDnqksMcZYWUh5NlxrpVFWeiARqczCeAruiI59RoHvIKlbT3CW+fvdSGL3zW4IBeGbfe+gkVtLCnUqntL/0STYvYiPugqrmOvFzvwQWbQACm+ZY4VyrxZNT2XNm4pchiZK7DCD/ULuHEOcZfsuEyviANFMUw7Acixk0GldXArvUJHJHvj02eTKvlqaGrOgwWQgX5AJkFRqCPB1fdJ8iWHcUdDj34RcTBb3UCeeJcA4e4vBkw/NXj8WIRliJDXihySwblNlimgpzprb4Ux8m9u9ZGCBF+IUha2UUaujIbyccUBI1wLkmWqL1A5v94fA50RicPaNEUekbQB4Y8OVSxxs9tpbax+R7Mfqc4831R8uBeGxVgQW9y8YsBiIGcUXqNC0MmYLpGHFbjWWIzh35a/s8dzSnLWvOmSU5EOyDTZgoCRxNHceJLDcbZu0bVd3U9c7Nqb0fQ3dyIV8vfNMTJjcXKwPnM/TJbUhWCLwqbEu6cpcMtRT6oIL6aB4Kqd4CBJWiXEWVTEpIRUqvIgxecL+JCltHcWS/9+N4TWylzEHHCeoZA1SAyEWX+ZBCMjnKdjPtzLxExuFpzSt8mq3pTBMrKrKuO+sKcfOgm1zCWAxMFOf0FU1EZylY+FdfmmTJuntTtorNCazCXUIBO9kaXCy5WvctrAIv9C3oFGoZSAYupxGRrl7oH6CqfyVOmyJIum2ZJMNl26pUbcPI/pevfZuHmlPvyNVfP6r0i/cA5fOfi37L0bcXavVhBW92EPfdKtqwMpTxwHFcfxDRo7FZjISxi9OSoAdvEqhfljL2BIQ3TLtQAx9VH+kWHnU7cubMTkfilSii4jE7TIAekGPsQOCeW+EJ2w9JXtiCBVgrV5+69kCO4VDU7wG5SkM4kDCmtHrOgnzSRQRFbHBHLSnOD88+gLY6N3SWFbMPPFVKw1ET20UkzxCPIIpUXgxseWf1j3Esc4uoHPsgfGzDlp5mBo+L+WWXM3aYclKqEE2k6bVZ0eCDjcfZXe6GrCYE1pfQIWhT5YDsCU2YsyFspFay813rLLdK7m/MyKKQFCr0x2Ot+yhnqg3ma/7IMtu63l3jWdDHLUHZKwH4moyPAUEffCqMbjaGa+HfnbVy/qdrwZNBCtDFmD2gJ5BMRFtoVvzyBHQfYaoqS3RaK+Ref1wSy9U8U9xZyCSZnvgCF69CVKb5EaDtEnswSiYdgTSBh8Hw9DUYbb503nWallUagT2JqZAH3v3ujOpoNlM2WC2lExLY7MB0EYoyOzUiN0mf6kiCIgwvg42RMriVbCEU4Rpl/LS70SAkl0QRSncf5T8X+uqexD/Gaj9QTH4/LHVjcWdOrazeSXFT7GCs1qhgHfEZ1Ix3YD/h2p4CuQIpC1y/hjfe7vn9N9xgNhZZVJGE+6H662GOQn0VP58cNH+cKl4hyT2BaTPBbHtmDUGDVclGCIdFcw56C68+pPD9XTkwx3WnJvqZD0XnCsyBVxadUChgexlXEaJaQL4OPHZY0zUda55sSdU0koOY84IIiqoLeXSSewV3XFaOPTi13HrbFp3OmFCfSmBBqyOOuEwZgQNsY0pbJoKdLOX+LLF5RX97OkbVLmMGRL0Bz1TZHnTRdlBil0TEoXHnjlpXVD/h05nkYHz0aAFf6Lpt//azZk3RglNRffR7ESlho7Z443j/xY+1M5GGMuRldweaW0kDZlcZofjqWYUv0sEQ6uz96pv+3mUZObFAglVY5F/0WNtv7Hi2IHrae6uUpjf7ORqNv80GJbVN2WfYUk/wWvkMk8B/uZhH8u0KsNuW6GcwatkaMjSvwLKgjv3RZD5ju1J6H4dnDPxlpCgR6GXLu6Gh6XUTZ38OtSBnRRAGNSnQgrhI3pygt3o8OWJhGXu+8LgakAjJsxp+zBbWmpsMu0u+U57s8nWSNAddV5+yPXlhyVd74Up7SYYxWu/QCr9S+jr6O2APWY6T9sFZD4BOa3l+3BuHf1GisOnIwHMrTVu0SxSlUQd53BAP1rQ2BURk+o1DZ+YihUWmHaB73UBTz0I0l2zuGc6lZfX53YV/HTyXzg5rVUXGQ4zqctqFB4klePA88e3pD02JdGfwDI9Wa0CJTG2ID0w5hfta6+1z9d0DOPD8L8/DZiZEkNV66ZepR/PF1dCibvrApnk5Ny/9b8+JWk44YBAaF/7P4xSjbx/6U7w28gp7aLZD56RprQUdlSuEmuRZFhm2l4QS0fvYHFf9oBiWe6m7YcHN02im88kWz1EYKOpF+Xc8zq8lfuQnPtILxViWvcnbxcTjcjy4mvm713UFUp6OLX2K/RqwUTLJWzybEl0jpfusTQnXR8TD4bj43IJ3Vr/th6fXePnb6IZYkGkC1Q/Y3aZzYlu5DreCDTHA4BEOUX4MpPJkW2xkv2bs+lzjh+dA7t/O8apT3jAcCkwkZEyikE/A/nljIcdEaMZ3GfYvsn6RYZjB27zX81y+CKXuSrgHc9N1cMxNtvJoVy1G9jm+j1WWiUjx2e+OmC2M8M0ri/ielLV4oBIeNXBcsBCQIFSQm2MALZGf2q6iRz/ndfu0DPxtl1SNCSl0SekD69TQ42cVSf44NkGJwdJsNLPBVLSExiLea9Hc89SDEGmsT/XZhStArwwvKBdqVQDhDMQGRgYX5IXRbZvjoX+3wHw0WawJV+tzlkFBiXBWLiU63pmpqp4KGaNOHFWrDQuL1Okfd+Z5asX3JJq3wCxlzk4mMt7W2+pPbglGbJB8TQ8901o1bOwnq1e8XxUi2BukLf6V8bH47xjebrLOJTyAoy/YP0X1Xww1J75hkh/AHekCdnGEeck2PeBc/XL5wFr3RoZC7LQOBIV+z0GAB8hz6YNc0xvJmYn//4YtyI7JNT9GNuNG9k+3GpK5ruB8bEzlqQp8y/F5pLNZ01YVk5G6ReXYBEeUGr+pMlD0oaJ9QnVJF65WbWfO/2ISOyy55YxHG0GXD1oAj715mJLLFW0tMJyxE1aApOnQpzfrg0FR3J3oE9niylSHSsmevWXI8BKIVMzm2YJ4Tq8YFCbrvB+ErgLYIZepGtykWJQDyc8vLQo0W384tkdiGXJnd5F6IL8mh+N3TEeEDauwcYnU1Q+7NHO4Ez4PGzb/62NL3qHfzPhaG9ezKqkkZ/F5+ff2/5NeIU6gsfhYufCvstA4iTgY0IOrVGP7+i4sK1A7ICrPcAOKF/kCwjcrxgIoz/YyDfmQTZR5sJml+1E57mv8Dr/JvCi5/iJoRU1jjulx5qTrcoB53YIYJ5vqk8AAAA","d3":"data:image/webp;base64,UklGRjY7AABXRUJQVlA4ICo7AACQ9wCdASpiAQoBPqFEm0omI6Ikq5YtEMAUCWxsyDrdiZC3BW3sPPQ7mun/6fnDcg91v0v8T63H9vuP+V8nH3fvs/9X1V/1n/eewN+w/Tj8yP7letb6UP9R6g3+P6kf0K/Ob9W3/Bf/D0yfUA///tyc6fE55of0vEf0nCt/BeCvWV4P/PrUO9yefHHlcX4MeI/8v6gnnZ4e54fwFajfS/ZrqxQ4kuYoKhoQmaRLdKuRBknASCQix+3IxrsP/zT0LhjF/Kmvt6GyH5vHaRJey76PEH7P9pqdYc5vhNx9H0TFTJU2CAI05nnZOnId1TSA4mDWw3BeStq5n/+1cq1W1K0+wCH/4ttkwGkk4yWklL90Nav3v7rJBIEqSqxTDfjuWGkAz5oHIzHsw2U737g99g5gK93/Ik7/vE3dZUGwen64v0UOlsQwRVA3582z2Qh9tQPOKtq9j1jaHCxWxGV/WXep1EjK0BG4rOIqMi4/opTYlIoQvQpl3sHcZGYuKAjeYTw5B/8zwJuowjUuxHvAOHwMhZK8tXH22DDuO//9MQI//2Gf3Ulh/FiwLJAo64bnvq3C4ICZC9/pERUX4AkD9rm8mC2ppMGbDKwkEshKEbJj8PYtc4Dq4Y951bpAwhU4ct83B8hdNk6lj6iCxtwo6OJZe0v6JJbHliKfyl25gvkuN61dB+MmYXGYqFlFWZ4IR/vNiiezL3QOXWzPkHMgOzcQ8Hk+EDf3+zUJdmTQFgur7OI3amiYW3MfJw3/8jvrrK5nkXGHSfvKhD0FIiqgoVHOTvV5Vni2C9RTk9KmQ7egxNFIUmWZWX2XF6NrRc6L73yzGZ2meN+BR6tPdKmS/QpYbekY7Fb7x0eXUJs///+TFT/i3DvqaXqbmN15P/DWsnMTWv7bEeYNDekfoA4iqXzB8SFPQyQQTXhI9MXYRDWQLyLreK/UBGhtVoF4i6wSTuB94Doy+4PhR6NA0wwIiqnwp4UhUmKy44qfdw7XkVWKhR6UB0+KYE5vUA8sbtF0WwQyHI/4h1q8Pk464lRKMR8p+THkuP/E+FcU/FU0jhMvMoMIG/uyN2htIWYPlHscEhQfe20med5vO2rilDb3c6KRLmwiQ9UDgQcz7rgPICcqDs0GAHwRLb37LRsKdh6YdVg5HVjSoioAdfopKg5ufIsnTcmvuxyrqsyyKsxptEGqYWKL5OHpbFo3WN4PKEQdIEiB7A1VA9Dobs5L/84+5qyTh6Ge2pNfExHf+MlP8+T9NqAa6GxnUQOPuHq32SL4R+z1Kf4NZvucP8ZYQpVR40qjQjoO631gTizKDke/VIjnZNGFc7VShbRed7ECEefplbwFtp8WOjhumxCykG1E3go5K9/GhBGE3M7DJAAiGT/FRTGD4ZuEFuJOqhnqDEwqyu3n2ikDNRpST1MHdmoO4e5p418NMIdq6NGATAqrl00uQd/NGDsbJNAuIuq23z3CEkIhqF8YC9SwhN9YCZa5zSmFBl12ukcNSsY/sikwy1wIDKSIPAGVu9m6mtXPpWs7Z+uhb/wlZn01czf+EO3s74V/cPC91lESBvP1ovVtgnqlDiK/Oh6ctynX/TopMdpP3JmQV9B6MKcSPzd73UWw4poFUSVJXYZZhAZez6cViV5uS4YvnyZ2AUi8ZAAB9gJbMJ+0f2p43JNAOobonxf+TY08EoFesz7Qfg+Cvan/IGuMlGGnVq1zEjS51HMvn/4KaFbundewhKOn6Py0UFPjuqsH7V3Ak90h9sbp3N5LX6k32GlnIkb2CPiuzPvubOLU0b+DoJ6qyOOWfh4znWigrEur1CxOgSb9lwcaxeKske/R//u5bmhM/5pQkPzqPvLToIiZDICPcKvBZYFUPqsP3f/GRbAjqu7lg2evIGc6EHJO8bP+QVyK49BC1VXQUpQCC8m0R2dK7M8GvtB/x4q2GDs8HfaN23hJWCWx4yMyNX+Rg2DuJTaebXof928Tc+j8xlGf/g+2a3XA89EnBmSEDpe0VTeVU2GP/ZnpNZRGWkb9ngcUktbRwcCMs6wgyRvmYtreirZlfNqvkyADBWDYNmwQxdl6NhJKtIK9Uq89XedsAuCJsLTOHQM6hyvAMB+6BcK8UF8QWeqQDqEqvMweP4qLEedzI3rGpRNb+1cV7MVfWzxuX9zwQ8eYLVkcYm1zT6fwDUKP5gC7uwHtXTvfg1XLPxXZEPhJsKN/Rdp9tBLuUKloNeuwAs0L3oc85qdhzkwqN4fORXQOfYbhAoLTlUeyOOVyEZwDlp0y2v1BGqeKrqiwt/qtZ5jy2TA6X3P/9WJ/+E361J2mH2z9NA3KBYMukLJJnFY8iEPTPQesKofoGzti/KxQQq6yCpw4o7GYS42qsgJoAG8ldSakJZn6jeIos2emawt86nje8xKvIEf12QgckPc7mKZ+tx1vSyz0kzsNOOIkYTqmaUurrEknh+Pwzz4XCOmM/Rm6PcP/7FfEeCfGX590J16+Cvptx6CkvmLg1C6UEQzFF95ndnJn7I4YsXvKsAAnd/E52CoCGQ4veVuNYW71eY5BqVNLzxOcsSjMU2wQXfQzavVMAZP//5jdm3our56wHGASbvIQfMVbEXoL9koDybZsL1fYMICXA5Ut3GLfOD1fknMI4/trOXw3/Zk8rAAA/v49iN/O/5w1kiGYeXyIvmd4cGUkIO6ppuxPg2mFow6wI1M1mj2i8b4M/R3rW35X+4Ky71hM/luOwIRUjrf96DIfSco+8Dt61OFhEL4/3EuRbyTl10NXD2X7OL/eQKlPEI1E71whXzddO2GHK4daT91/nHzrAFB1D8QyoSBFodB/BaAdCQUC9+sDTGyq4bTKEQuFF7NeZmyDug8xqwwtGODdoQBw1JY+Dyd9a6BoxYB4patUZu11j7euzjHvDD1Bi9rD/1CN+TJoZOrJ+Abyw1nA/nheeYqQ7CtXcRIdBrCmRSjVChiQVqSsgwkYcbgIewuG98g35Mxx3O1/Y3zb2Ea5rC+aJqvjjOGz2olt/Ji4K2PHXAnXNDWWy+40LNVNaCdsH6bgJM8Rut59iAvl43T1U3vyzZ00H7tLyUGQWFavHiK2/NSqYUIar9n86jkyfe+bx+tfyl6PBkxkOypTvmbN1bxmCVWDyhSUz9yGJttDX1TbW1BZfLOn8JzGC+gIVMQvCVH25w0R7Z95m/7vbNvkzCOT7bu1a7+ymN+GXJG4O2k057gPaqZSFHQyN5PkwWiI+tsz0Q7HW1OHPXVg/2JWPuvvItboW6zE+eCSTfhtVuBUBN/8t9yeSApk5rOIZELva2tA3EItuXjJM9TV8W1hbulAB896Jb8wAY4A0RDtLCoO+weNd4SRiECFZ7YFCwZLnPwvCZV7I8DhvCiYlBoYPF/ELkP7VHSxZUckfSsaob4c1drzKK3FMax64BU8UeEmM73m/7gL0B45fIFiK95lZCD6KURqVdzZs6zr0Hq63EBTFuoSzfSK28a8UyF2rzAd/zGYGDprajhZ1gcMQesCJg1t7eutAnuuszlZAFsPdBlbYGCVJk6Df4eRxPSkziLaQ9EOqSAk3j3HTP14vvs0ivpWO0z5hBpN6whot098GL2E8SPL+Yu22dwfAOkh8QP5N1uRGHkApGbjZrEYFPoe64OsRJ5wzI0fZ5hPlo6bQ04ytifnaEZlGxDu0J905xKxnfI+6I9lYXhokYPQLlrFSCdH3nTM5IE0/70MfddZAvK8n2fo9cvGd8TxC6nki5ZTcNX6jirbBkpB80ALarbWICJxrGO8kQhtVUgwdQHYM/v9wYExRcjWzM9SysGgjhsT3iBjmvkwqMWzRQM/ylVjyw8tzfLa5TUzS5ztFE4WflhJFo9/hqA6O3ZfX0JR3qdcVdvzOU+v267IwyK6uri4G7rp/KSS9EE46jQPQSUMlJYOag2vq2u22qKMEEj/OMVyB5Lo+2NaXoF2katFEv7rr80i16vmOYh7NAW7dHjER0JO58jLXpjDI74HiLHTWc43XmPDsBkbD3uv8xYDGQSz6CLTjCsRgTVxvtPC/hNsup7sOwPI7auGtH5qlHlpAY+mvHI9r2EXS+To3HC9247P7iKIY9/T/c/v4s1wwY1+L0mrOJVqneNUXatrwsDS/+7yaMwYxi0/r6XVrGBArJzjhwe4/8WHB0e5WVyasW2iWah4zveJgCi/IQ6zVChvE/y2jjgQ4g3vlXY0qwjy8C1d/HFqflX+FS5EYdHau5YTRzPiR7Jk3yo++Wf897d8UK3ndRMPa3R1ghp9DOVZQ4wGqGwv/1KeTy9CEPK440zEuBtXHH1QTQjEenEvN0/9J87Q+JtXvQeYl2IF5nRTIyBb7UhKvA1MQvPlFAY4kj5Vn5s8IIZ+AS4KNEHFlK+CMNjvHW/Gwinzf221NJzgvLzM7r3kgP3WTaDbxdBsgvSriWQhTRqzgaKMzmuu9wl/qAhFYiaxzW+ugUHOk/EoCIc+iZUvL8tOYljccXo1GRWmtVVwVWE6knPVFG+NfX09LG0i0sAwRckjhibtui/D90gKFNN5O0pS/qfHiwEapyAQ24J00RVBDhLgsnZ76rgnoZwIpl1nxeK2rcIt+Sf9LWfvjbZpk2FnnvmcGSe3rKxel3icOllvEcQUKVLZB/8/roZQHAm6wJAKNbtBgxhA2PXP/LDH9wCHHueZqD0jIMnDrLqyVf5VxS89Q7NrUGEY35Q6+0KzWYdyajhEci4oMA+FSJLZ6ts7D276mj2ESbdpW1cdWj/4tRT7WqJAegsjhmZ1k3GjzKYR8CNXzpOTz7EL56oYhAbhtCHXz8aBejsfUBimIBK4skNopVIB43hi5hwzQz1RnIHlnOGvHWAcduywPN45dKzvc/lhk73v+0/5E9IMOJEmcMuUHs8Hq/1jjMHvXdxaWg0K1srPLDLjQUoc4Kl7ILN39447ueiNYr9GixGzyC/AL9RSAlm2s3iaGfvXyXqiJ9un62CrQc61TP0ejuJUQSK8FQb1+jmZqD0kCZgr9GUtouAeZ5ftPIv4YjUOjkJSqLS8nso5vBskJU5sE+JRUwXSzHOQxUYk9FGvpf5jQulhuVBBbatIzh+iKNP4b5MHtuZLypDRHYlYU7v6uNyHWZdaLc47sfO2Bq6vKpRozeFjHwFOAEE6t8QklIhbr0eNwR1CL9hhWkghCEsZu4dFky/QzgMcf3gD+8/IGqi6CCD4XZtrln4k0tTLvQRHRsDt1cD8BgI9R/kPyGBUZKtOQtAxLrRin15YhOgMDwcvUyQgtgCtfZGmKvh9ZMC8HXTwFnqFMV9Wkv100X1pLlMG3DXTj0vv1vP62I11Fmu5M4/DAgrK9UQV+kxcRqzaiXCawbWeEjHAxJEjvXR9rAvkaEFsTvHBkpplKR1cmdGNeFqsDhL+L5Toyc/4VX2DDqF7PmA/8RhYrAa55XHxMIbY9QYlHgUviWEK4mgF+nrtYiucuNBlxUt4bTTerjVAiAzJZ/culgR/MWxz8T5WW2QyQpha3T0x6YFYLi45ULXwHpz3epMhJPqWmHX/cJgCHmLm8Ays7YnN71cabRF/9tYSk1+4QISm+UR2xhxvO42c7d4mZ8Qxst4RMXtgcZEYXa7w+URAmMsFb15bW5tPfCU2qwVB5agqvsk8QM+DTJSoMSd0L5WPmdppm5VcA6WWULTBMjquQNZc3CJzl8fUsSrPAXup9Gie0mf9MldUPMpQKK94iSveGqDIOYIjuIcJ8LD8ktGYgOs3nplQPKf975MmdGAo7aiZjjgXxXCoMCiUNP5U5FLUUc5H/I/lmSiYYx6RWAbkrCIShADOOV+XHDqztYjyXO3MdH/WWDZOi9Ca1FnbJsEUYJKVCXlgHSKdkAeTX7xQ6BKYGIi0eXV1pp5YY4EqpuDm+IEcrzJwXRYba57sVpkkbTXdNmyd+9l3BSHbWv6K/8Frp7VPNxrcsRTU2K0ooB+NPNnOGvaDcqbAuP73LFAKjBe2K/LzSII9J3CVs1ySqHXLK94Y2/a8uYwvsTvqMaxEiU1eg4qMELnJ8edVakce4CwPHP4UnfGBPZrv913SGRLBc2edwxsbTMZFj9notBwcb73ETNidOzMPazM4dXu0TBUHitazxd/PIvlpdPChnDcT8tbqMS44Sb931PkutCs7k1g3+ROYMf0lgvQztvR4aKp5mN6KvQXA/MJvl55RxNifOcNPnPgljcJK2JMwkDWvUhblPqSm4Sxr9+PZWK90Z7N7wdskMDkEEmfUG910YbET8V0XzN8pjYznlswHwpH5eI1WmskmwcTcywsK3gZxzuoA1eXWjbVvWMNTtY0tPl9kRQJDoL4AFVU0Zb7fg35Wy8MX8yzSSAuPdJCPs4Nywdf5beZzDEGP0IU6bd3s+v3uMxtiPsNGLnWC4NAoRh/UsQIpmmwGpzYvPPKaW/G5nuC51aZyTopm2/lFlBpjf3sU95CEp6AgTcopBXFnXh3+KFjyBYfYBoQw/a90l5kDrK/Sal3BZQEU2gMDj5I6fa6gnlbvUBf7l3b7TKvvK0jAs7aBRDuE9KFy8oIK9njQ4WXCHmEZdD5hpl8+Zdx0F4b4g/UBepy6C/uXOlityh3mFn+f9wb2qZMfs223+nj5ih65PdQYz/yeyVXq/a2iIAUfJmfXFF7oz8xYGJlMJ3n8DDyzaevUlUtMttgX+3rCvMQW/wJFLCNEx0XO5bj7OBlogEtegErzGNKbJdJ+my4eCRtH1S0AKXtsnkyG5bbFdnlrZiimmURAQBCRVd8XZQ2ZYSIylCXCctHKhEatBk/1IqNd5a/3rjK+ygKBWH4Gu8X2fEuM9QBGwxIle5SDmpmSs3+mqirAwKyNTX0vj5GdR4DXWtWX/R8z6dPtDSEfvWkBOGwZy8YREsLZlFJux/gB/SSRhEnLlkQfJtsnca0Eipm40nit21VvhnA8C43YIQ8qSstVEbxFbM1AHpG0s5Urrx9Yk4geyCYFtYy65zfzy1ONDL+gpkp5yZHTx701H+/EqDjgSOU0NzMPbd1d+NHQi47CA0RQQxfmqTFwJE/UIUUjsQKIN5b0bw4tvNPriXHklSIKaCaAy+vMM00JN6DMAvlerfzqWBzuZTs3JdXhQtx3Y4CRFkkacs5hQx+08E26vfNNmxvaCC1qEde8Olr83r7oLDH+GzR8Qd3Zp6L9u4tJvcc5TNsKC05p4DUkJ1goW7TAulHZ8VjfOBli2A0z+vnvifoCVC/4cjwOG37NSHGcYLt6iC1QR4RlsQq52nRBPGKjKsP3IE07TsJVwF8uK+7UXQMIxU560q4juPWGq9mxOdRD2/TdgWSOnm4in3eC8ANxB43Z2GIlSO1LCRgY/ZIO/peFhVaB0SitxGBgameOm2A1lZpOyMPKFEkNx0dUMHJHRzpLEMe5hO3MxLRgosoIED9wfCJDw8SyjO4vfjCZDFlpeJNGlqv5CnrbBVrZHUM3gjvQuAhkpAUP2ZXE87B1OR3YcIOpWHA3MFs3nBS2uWFawo8UAuGPQZqA47j2OGZkPUgdijr0D/5MWUpdNNGYo7y/vpvGkwYHtpnegiMzP9Lv5YGybpWCvF6gOTEn2o179fSAGIloX9JpfUtVRws5JImZBgOtD1sP79OzbbTPMBXkK74Sjgnw7/K2q1+qu+oUuID16MKDKQIIZhMldtI1nsnruBl9ISD0nWyMOxqk6PkCV3tOpcVjKFN9cKJ/Fs9lbnmV57oqmOccJSbXsCoQXNocQ1gGMG2Vz8wbi4ttWthPddmKFRp4Ij0jUoVqo/C6rUXfxv42bUcnACyqMb0au1w64JG9kF2pvG5uEOv6B1h592Nb11Ykk8mgg7IKK1Zs68nWlxbd8WBJhgH9tYZdsibU8APa13/glsHmhV5NqVT8Wl+kAYiuI/qaG6uOA6Qur6rfrWwaJ0IbWUhS1nDRkd9V1CTT7Of5+aic3AW19VjxsbXFakjB30AYcNeHYp8PTgwk+npLJhfLIfF5rxMsyLlagini7dbMya4h9h94bhS1zidJ3GEKNdIcZrZ4+EJqtu6rBNaPgYyJM64dISCdFJRqa2gWv1MeB0ISyjS2pnYOPKtO0KRgczuesMSWVHVrPRS2i9hh1VB0tppe3W1KNK53h+TvL1REAKotyDQk3W/0KO5mGrzkPAkq3t9+Sd7dLF26vGxvdsCKIrR1NFpk7kdU2BM0NTvUfHX2fiLM+ukqdIcZ0A/dvZaGeuyMlI3SIvXNWeuG1Q+xMnwljfpFiqZ2Z7WP3eqhYdfMGJ++Ou2cdeYM/gn2xlhWI74hmd37SfqDksq5Fxs5Cle23yqlkarT5gRnBkyHjx00ktg4NdNgVluLAWoaj9ImA8NbGOdx17SwebbYjMGtko2fA2IdqYzA8PNZP0Je8joS8ZiScwuEtHJG/bQ0dgAq2ZPr3dpfs7TwJimEvQvkxp2n4Y4AGCm5bv4qObQrJSRmkGx6kaJQPSAe3CQb4heDJ9tDYdLQySONvkoCMjXiSsWw1FVQPeIyQ230wmKstBbISreeawEpQU4BRpGCRrcACX2jIzT+y8KgwQE9moWgatVhVJaWRWX0TChy9eKjiwl6xvaWYaSV3adsZ4eHB18NIvrtChIuSE7FamQfkBshUaMglOvjCQdZevsHELiCibWY/fSXbXvzo0ljDvKdnbgnZpFoXlPs7izNLz7BWj0+BvfW8lmepohPK1BoI1FbeNvgtgSh/qDwSeWn3WqezmPoPrU7kQ1PlcXE+y4+uSkSeD9vcounO+Z+8wrxpNILXV5HGhsG5GVShs+aSFI0pNw8h1e+WJBmF+FplpNrGdXNWFzd9Z/S4iJ3jblhYqznkzHg3BH2OTQwT5NCdrU1adWLrYwzM4wX4taEtU15lUTUR9LvTC68KvnWziwVPA+yZpuu4r77K0tcwjtGlYPvzMecJjosA+SIuaLP8jwEz0m8sfPqCBD47BYqcAaN3TtXLCIyNHuMJuSj9mG8ccgLgaXqJ0Rj7WwJMprYWsMCV/bgZ+BF71SQgxINgUcPIZX/0OL8eC9ghuBePpTXA+TNfdipjiIMYhyFyZwtaUHFIbm4w+6EImomCvGJqliwF8r2BMNbgpnFELxaX/6iQUPc5QvNp61rV0+y2izvUzVFnmFJuPnonOE40ycuZyE9wuWVSJIFhFZE5kTKmMW8pYqsdoBLb75RO6M1WggxYOR5u3vwp/PUIFSiNuTQU2xgJz719F83wEcQMx+nhOJi3sle1ACtzG4nTyxcjbAiz5QfG8KiuwKt2rX7TvPj3pp/gWvyzqXHKceycB3E3FmE3rtkADZm1Klo2tLsEVOSgi5J+LVUnwGLNSOjrjYuLY8jlxz1T3HqHxv5YMBfV6Hrt+4Fq3cfYt1kDDpfhFCPP/XAb0sYpHF9gASaB1r4iUXzKWOIAJIL9CpLqUaJhMVK3SSSm3wsVXa5Qe8hsr+MrWF1N70pz4Y70F2y30gDh6Tdo1A4+5pqPVieXjU9NK6ulmXzO8RAwnOskVHuXCsy74n9BzDmluF6KFNihn52jdsIqJzHYJZI4dMwzxiS3DLcrGrg0SqNLWpKBBo6kdlGmC3neQCKmRiEcqOZvu3J56M1ZK1yuLnfMNR04+eVCatLcuocVcq42M2Bsq+2GVBiY/NKVY+bq4ZEiv5kSwPFPWtPh0/JuUviS7pxRKcoGokevNEQ0wsKL2pI4sC+Dyp3XNOhvnVoKisdyxw+ZH9zSt1NiEfsT0S/0Tcjb5GQEYhchzTp0ntcuUxT0uyFBFJe7wk02GCcqSSz8ZC4JfdaDMV7VGcJlOjp8yEsf6vj31Ww4x9oEx9fJ/4Gc88c3VOmA/NLNdnqdcaEIyfjzXFIna78etU8nZ7aVqgL+VkQsZgDt1An1Vga9wpxMUnm/QAji92T8+WKXj6zpeLr4E41kETTm0Gbailvse5BS2yaJzZNzm9nhL5aNOwO8gXWBi7nZ5SMdsH89P/fl90e/XcTw7rnDkcUrp5yr7ZMfpUMwqpY7wFoTQwVx7RcLaIJrgyNXr02OvASAMHdUKHGsafCGoHRyCdc5EMdK0NVSHi5sxW75kgnyL5hCJvZXaRRNIAEt4yKwRzcByNbSxxiFylpGNFouU05LDi0V82tifIxlEaZsTSbeDIRdxQs0lva4AKsBvjlWTdIKJk4GRirwg5HJxcavCBspYSZWlGEMiLaVK5VBUz6tn+BoYWCa+0dyd0XxRzPQjAy/XLxUM3zoygYneTXGb/iKoiZaDes5frU2u/+mBz6Ss24G8XT6kidErZM8TJ02ZT5h2Hyg6cm2Dtv6Nx/dxkqekVOmFc/SmEkraX8bz7+KWfsBTptGYSV2RGmwftdUfyREbv6PSrW/0MeoBjrw1OO2WL52L9i7KXe0CRfBYFgdVZSHMkSqX/OY7EdhEOd6vAI6DhCjFQCnBLN9xteMif1V8Ph5z+JaIxowTnM829lPNc0h+sTmkv5+EisLIo5LJha2z+/L8goWble3mTx4EVrEHS/p4cftS41Zv7DAoPI+tXAV+dyhhpMbYvkx2mxHwcnnkue3knhTJZuVA9olHn+KtUxBqEOhKeW9C1ME3CCyVOvlBBGaJuuoXtrs2ccDwJ7SkgMIUwV5g+p7R1Cz1LrDJuN2mpK+fMzhqdTN/7kf6L+S5RlSp4/L/8GXii1heb0P3ovCcLnSMgPlgGl2QRtJrWwRHpru20LFGaG1X/3dqtEYSgsxJTBhyCZBHXz5qE8q/n7+WIQgaRvRRrZxzXAWX5wMwIarIBDDjLV8oPajPwdjR/8zGDrvlqlkAtD/WAsImyS2T2LeSOdqJlfmuuhjLRoJxXJhhK6a5/pTrPr+hLOYjODWUISVUkpH4nM7zLJHJo1hImM/Gd86MiT7tStt45WDBoMEk4LGSA2tALwFo98liXb/uTk8dTjdrOAFVdc1e9wPxhovbF3EdG75FhU3tYu5o0EJM/W6D7UKGKXbi1754gfn5OrBU0VBO342LO2I619JdQ1J6Xz+Bs0xHd2X6ZH+tEtvHj1Eu62e0eL75PHMcO7HK+UiS3FuM6YxBzCMkIYHh6uX8WCFVYoPJf+Z852cTC40oGjS+4m+6XsgbZgv9G3KymKeO1E6W9btpiMUnma9fyhZ8UYobS/XbTdKHtHUd6KgYq5TP2vspBZsGM49drJAt+15zJDTiLvcKJZi8YwD6sp/O52zs69jz2bX0Fqarvx0Kb8IbO1C4YRJXFKOKPJ+zLRntIagyAxcmAoa6ooumUf4zAuCt4Bg32CDw7J96LbeEXZIz9Gi9aCocKQ+l8VDN718Vzoaz5Kc3iFUXzYHAb4eMsb2UNiumvQgnfK9l+gJXFMnOvZbxG6V6ZbQSgDSTWAb77WChRIq32/K8Foe4ecSnSsskZD/AypJFAPan8CsB///9QCTOArq0KLzBcIk+qdZPi2Ted7hc8vRlceABBfvP+skcx9jrKTAu6X8P5A7jPrKK3k2w6ewyExdnp5laTqi+BnoiovPrYnETdRVGEQuedxlS/MGbih6IzZukrdhV5LzBUKUP+37N17o4d9zC7Fa6bptdwyEJqZicq1YkWzrzX/kQGt4J2o+j0nSkics6L8zQ/lPcESogFDVIBq4e4fdy03/fTzNGvQSSNQ0XB02AL9dsVCpKMQp1uIECQqD0hus3bNtrisETDAcSlclqK1sQyOaTMEJUaOLo1rnigwjbflZd+1TMQcRfg1CHOwL3sbLPwmigOk4RbpcIaklGwBarZ8v6DxTdj2h9SQkeHkcvzFS2/SYcMjR29SVItA9hf8sTt+LiUG0jA6XdHlyuP4BJqiqqazXHljwLYoxbW/XEf4vmXq1BS28sJZw9XkzozpRvhmch+8umv6qeP72Esiv+IyBLcNqvqxn4si7MlJLLyYr9tDYGRfOyHeJVh+itO+JG5GvJMmF2Vz0rCLCyJJEAL+de8xpmLeAd4GCx1UpRsyTO/KpNxWty4gQo5WmQA4ne7www2g77037AZjt4e+ca5OHcxup5L9Z2kNb2BbJDdq3ZlZj7st1zYixVi/JaAx/ua5iK3dBUMLH89XPgT4WfvHUIsoazHl8IBpm4ArTlHOQxPLye3sp6wpTfOf5rp63sqNjHqRaCMPbvgDkEaaeQHwwmIqbTqUPvtmE2U7JJ64oxzy+xQKObVbeTHN7I8Hyc8IF9aW6GaIheXOJvO6MCtjYkaql4y+ll7GsdaUShM2/msKpmrMTvOjBznsJolO1dQquFHrftYIeiXYEh21LCFZQ8fkYby5QcNjCRzKFJnAbxgcqKuxBMHlcfDAaLEdh4mW52u/uJbwYcTlRzj003WkFQwLP0MKpHCJ8bPoYq+3Iyg5JcPrE2WDPckSYLvUrjgnvyiIYCpq9QhPupxEy+mxgl6Bx6SwVwM9wtkz7EjAQagpX5/10G1QQmxxvIWgH0B/sNKJpXyeqFyiflHPZg8XbO3xqj0dBeDRDf0mPvMhKzqoXFw52VgaVVWPuyuu3tp0efogfgxJshqBdMwxMwKeyAq+XlF/4PIp0LPkxZHIDbWK1CWhtwcNMAsm9cpPBeicS7SU36ST8KhfR3dKwGf5gxMk/OEZDmfjXMP3kUNLQR9EIotaKm5XNk1eF9naFKaop5JWwgbIzbJG28LT/xzmvd4ZO4zb6ytROQDejW9V43n+3bqjShLIyXs/BFUvnFpZZyCaVPBtGqQ9SMoaLv6/ezg/729K1/zX/lpgZj1MyWJzw/DUfolsDLltPhhaL1SOFPr6kLu4r/bNCIVrxoiMi2pDPaz6Sr6mKNTjNI0L/Bobmj11CpvjbHLwJv4tgkDHCYOJ836RF/roXZFmrmxXr3EsrUpI0Ldalt0ZS8IHcV3jJ3b91l4byW4EfL0rDv/0cZ0+Ip8oIiOsApzchIXZayAIMvVmm+T+zJmAlB5OjUbqUKI0UhQqHAuwaYxkCpn68U6E/aE+Mx7hQygC88fspCNv45Hq86ajhtOa78LWvquZbUZbRWOKQLCtgZRwHbXTxLIBtXwC/+yn9wQ8rAz3sxp4MdkmhZbN3mcB4eQXuCGa1MQe0eCpPLTvUJY6Unt3hWvBecqCLzMMPNpc1n6IomTDn3mJBUuHQ0AqF+Zl4zWwyh5/kSpMLmuRVApvDjeasUejuooC9xcHPE/LovbYi2val+oQQUCMwYNfOHf7j2ZQP0Q+NUbyG0bQEdCTg5smThmIUSwm/wRaBHhc43RkxK7Tn1INhbevZ/CvAmHw8c1tB0o4A0fpGgU2y4Yx3TLCC644EEeUvkgbfFmtN9rZhBCF50diJdXM6IuZB0EuJEX7oz2zF98Ri9lYTGgLFtVESu06rP+oPjDACQsrLGFfapdBrxgtdZWaUx8UYPwLUIGIRiILuouAd/kRcUnpEKTXJ8g64DWmibZ59fPCAa4HLyeuElwR78vacPUhdAWKL0AZcgjPzm8RyBkD0oypzMaowMwFtzhHrlafUgPWEyVb6muH1m9wJ3P0/cwEaj4j/kLvFsHljXyp/y67/KlC8q43HIjgTIoaEqhTH5shmGVsj/R8sRXi0zkxeNe6facgUx/dJfp7znQjHj8VmuOuAmaAzfvhotRTtcknDckAqhQk1xqVOeVWzWMCrR14i9Idpd+GknHtpP6FRsIgUWUHIAXt55HTBk/y7W42OqUcfk3RxN9EiG3+KyQDeoT41cnum4GeqWpWtg2rryuJjU0vw2Ji+Zlw0/PD2MxabE5NlbaqQ9sD62OyTUAKdA73xp8NBri1C7NqajKoVYcjtjgKJHpq+tS5D1qEqx1zkBe1wjIzOWR13Fj43Hj0avNuUyiNWXnOVuSeNUJtZ40zwJ0S4al0hpP0h2VKdIAkZUzrnONMMd/UtgKRA3WsNEavLchcERGN30YtRrV4bGSmTNWk1XeUvSsXFtEvPJfOxxHf1KKaXAfMwreHynljRmwiA5cK/Z62N+X9wRBO++DPrulsY9RcZNbR3f79IPcXnUkRehwjmtSTrPexfROFhQjxU01omSv435pI6jLJjyn6o0/2lq6XVJF6Rs59yB4n8Am4lgBjpEbE5pgU02OTF6wdadu/qyUIEgfyN7b2D3VGoNgRe48PUR6kuxLQrsztpLDVzIRoUXbqjZX6usDkOeMKGwbrE04tebTWg4kqBTXXcfsnIisp8f/YnzhVzYHRlOfI9gplQlZZqYs0POdCGIXeUlfUD/a6cchrxy0GJrgxnqxfFEx0XJNkbZnXu0cineUcXhZlyjqSDRVRflKyiABMEAhHCLLyNo5CzezR0vj2bahcbgD8JzHhMRnxyr7ctYtqHEiA4T6ijxNhtZ2HKwr7FI7eK5tV6sVvzjZy3PMe4qoyDIL+7GPzwUe2u1RLy9Bphb82QJAl5xZtFBZlXsfFpusn1BQBbLilbfd21e0LHvAv3OE+zLu2Eh350hxpcsXwT9m6Y7tmQktc1jzshr5M8P/TKv1skZbuybgLmofuiKRDhmgnNafP9Z+3Zq0RlWT4gI7MgQAi2SnGFr5YtzddIL4Mk1FS/UYZnPxzuIAyxUJpr7t0DiBrGR1jtYC/AyhF5uP4sJj6NYJEqrh4GZIQZr6Cv382OAOK5cpTUgYkh/GYPiszJLUAQONnI0eRwotlLI/XA+ZtArLV/1zJUjnqlUxNyA5rYacg/+Qk5GhL/wEYpS25V/M7xeKk0HCMeBjsSwYRxgFbo2OYBUHTeyyOObs+3E/EA4RIDSdOvGxXBZhfZd0C6qtTbyBxL7Ac+SMuSUfarc+wZ82HgFoSUoeQe5w51+E2V3e5B8X71IkTmYyt2co9bChsbQz/xWjWURYT+yHDYYkqmEvmDmIUkLqKqq8XeacJ6+UcQwKLW41noo7jK+qiPBfnbPE2SjHaWaoxhYlU9hsloIgJcCx3js2OhYsXPfNPf8sPcJm0kiLlU6A1+Dc1tBbDykg0gCHMy9QrQtPHhSy+gzvDX5gbxU5j2Uft2rTTwlITsFnjNaryaGv3KUm3kqzU0vgTcglMWrzGaCV/+BC8gw5Pd5zfQHsMNE49nHkG19h/+cnjeZGcbqHaA6YRzIDM+nwmKpXFh/uRFlwe6kYL/mZgRrKGCOVW+ncG5xwWRrSzN5yvnU/Eq/5jSpVtDu4fLlrExHWOgEvgbiayWidTU/f46M/t18XKcEe/QjxD4m2o5FuRekwxgHpUVpDY4lAQlJ29ecQiYtcdyiqn9LwQnBCq3UV8in+Jg9xMLEUX+bvBG2d+P3bj8CCXpizDsXQYIUDzGH0cBGLfEMv4s/qKtAdz3QwaSQWf3qYFZOpS/NbmvM7iS2NRfwkEyBECTSoT6U9bCKAol5VqVjRg7C/BGNAVO8/kN29J1vKtendyCpgEdrpuvdSYGwE+X0SxkD5M0OsoQpb+5DT360qRC/ikaC6Rtspaf7d0ZTfbkwZe8bTb0yQqifnHoyehQbId7G7plvKrM+rA1NKtcKrnK4OVT94cgLOR3wQ55kKKJbkzG8l4UFDlscGoHVxAUYiXnyzMvySPuE3c8xR8JaunHi2wfxz33hJLShIFl2RfWHx55IJ5vrLI9b8NTSwmM+HSJTgE5GVIAci5Gak0v4oezR/V9ldVZFVJhsQtOI6g1Gd1eks2ApFtTv0tYi7D8H2xPaCMLlzFhw7p/tmmpdm9UWzMggFmaXYQw4h5n7r7cshjyGkeeV8bOSbiSk7JKcleQ8RW9ZgWDdl1WDjjuH1oGSss3HrMCY/BFz4MSP+4XPXjL+AlAEHSlyHXaVWx1fD7egcVpDrvz6ANeWxkymW9rcL4U86vsYyXQJjN5C/I8wQFxdfph+r2vCDcmcXXHGHkFlEWTSYhHzxoBzCNDoeb+/1SmENPssE4il58ymA+KvV2iubOaC7iUeispiHvuEtLs2Q5bxl5S9UlYzXP+lnaHZ+T5GaxQmGoQbp/VbSMzC2I3Ij3SWamjO36nL9o131NspnXBS7RSB6oWaVssWJ3/coPAk0GwoKG2gLWaEZH12GYyI6JZvoeOQMu+WjuRCXAL54lcbFdf+qHJk4+SCh9vZUXH3w8VwjdM2IdbJbIbzqRzm6N6u2/3mUvp5pq4eg5ZkBUsxVyLne7yGYqVvQHU0i71bGp9XSX/dFAhHgo/upePqPJeRR1qTOcZRmUpOuDnCtmNgagLqgJJmkNj62dTgmUpEVPJ8WnUU2ZdPFhHeanHo+sT2TmSibAMqR1M1pYoRBo0q9aWkR1hqoc8PTV2K35FhKXZvB+I7eiiTP8jj9qMoAkpv0qK7d8NVv/+Y7PDvxN6bxImPwvBZVeEY5j2wjDsHpptJoYz0NyE6x84LNl8gA/UQ4H57UdaWmouA84VqAiKZV1wk+uO934UvTi0sTlgpsnEFYwDHDhyctAmjhodqI8sffaMfle7mNLfKAx8A118KPhdGQS5Z91+N+4K3j0MsqfLnNBLL9HJx+mhsvuQLVFN4XiSOrLlfW80hOa65OthKC2oVoNFBppWQjLP/S8y25c+bYDEae+IkzuGAAN2GtdyfeaTmtLIuc0avfo7K1LZZ5eqF+nVFsBeuyqMZPnSzvL0oKr1s9Die5AMXx6pNGh69lqwlSCYHm9px0GBpiyR3kT/+YnSe6CLorrMhBWqfyF0zq13PSS7Q3HvoZ+Eihc0VgNDESQeh8kyE+Tl4DEYU+b0p+8Zv2Gkbj5ZnK3PfwszLJYtC++W3xPkO6evxTvk+AN4+MJtlDJwGpTn7rOmDS/hL17YHU5ESXvp0rymcxWJlnBYH8dRE6d4/alLBBG0jWby/8l8HRWxwEpI74OyRUo/cvW+DgN3IpNhxT9DrADb4JQhlzFe7r6YZQ8o5c51qI3Ga83ti1pRVimngAJEuzeC15bDqyAHaD8yw3iS0GFJxjaS27gwh47MYoDJQXdnIKQxyY6Yttx8xu7k25tPYIr+js0pt0EXctc8y70ngcyJrC50ApCMWWr35Qps3DykYEKiZ66YvSYpcyQ7BMNEZi/sNaJg0B403rwKFNbHUq0DrP72HjAiFmPs5VD607i/YXtDYHGjpNOqW45cYxQbRfx8hwtjgYaDzr14R1bKBw6gGVv3jdgNiHvljROnWchCfo/ueuMx2jgbqGBDUgrX3gxdCCaCfYqf5b/pvSYz1QZ+BdiRuoQGQ7PrN5yk/4ULJo8LuydiDYp+OaSZ7yE7JCUAQ6IDIZIkQ1Ok/aICVq8BPSDOv0+ffR0PURbjt84+lEcRL1DOboUSwvO9vYNQp5t0d8VP0Cdg15oMpqzWgtDzmlgtussCzpLgGE0vEzqQltD2JfnWSrm0WhS9VTb8xEBmFVtZ7jy6FRnTqtsKcso7nlsJxzP0sBBCHbhE4M33NaMR73JDFjoaaC/m0YzyrUmDIpK+7kk5ifAKABIRZQNpLUGnk5IdPftOLFSouFuGc0UWL4o4ZDM2a6G6O7B+WybL/nNK8vQySWh572iuPJeheVqp/D3YAm+Z/JZSMOAEOMiaiV3yTnCY4rXmE6xyDk4sdiX/7ZKKahd22QoT+o/yLnTlNxoSbfev4pKuyH3/YxrCFfNXRMfMdmIfqTa1y2LlWikrwJcGOmPpB/ss5N465lu/NSD/mb+Ozs7J+qmm4siif/pbeRqJSBB/w1vtk5LAQjkL/vh0SZ99DL2MePKz0nX2hCMBYqDRXNRT6FToXT/wBpAtBokzNdqh+H5/wL4ANhJef4DBmSyw4lG2RSsXJIqaZw/ff0ohv9LVv+7RPnZpdwv0OlFQlOIpV2HTSAWQKGHoq8twelwl8WUbvy7+yETYGbVRJRjSWZfV8HTjIivhfrKSG4tfrp+CoreyzIzF2P2w+Uq8OE1GG0xFZBvEy4ALA9AN6o49s12RVwwDNQm4iXV3eJMTuABldrkwxinX3VczHhgz7NgYahEDOOYdSx4kxKHQ3bzFxeDcVBLUsX18R3BJUwqBH1IutE+lf930rRO/QpVJkNoEAtR0SY2IeIyFTXi/GSNvE7g4vM4CAVoIYOzptJ9WBKU4Qy3ma0VTIZoXviNZ59HHAQkc0QDoAqsrDm3CPHX4QyuzbCqu4Ha2f6Rbzq+jvN8TuJ77JphHhnzsLNkeCz5VfTRkHjFRK6QNeYOOGgwaN67aWC97zq/taSMwenaDdCnC6tAiMbOyxGwhORwpgE4T5onQMnnyBFtCB6E7l2YMA2Wf+MOJyRsZ3s0n6zGlEl6+8Q63oor0PWWWOHcIu7C8sUXIYmZiHe8RkpN3jsbrhrk5S2kYORxi2SVyGL+F5rbJAinjVRIQOaZHC2HnYyuQ+f54KHBN89CUTp8CcE11mDaCEQfzTcrjc/jbd2Khp4zDVlvbtNHQQCMEH7LlXkBh3MnZOXrtSUYC9k9R9MUz9FIGa4SDpAZqak6ZMi8jiVN2CfpUuhMKQbQ3mJ3DTjetMQhjOWHFfsYASMNl9wJ1Z60teHvqhFmQ4QCTbeyNWcURDdn/f+u27WfdWM9g9ehKSCyQSPtUHzrDAQL6WzFnEklKYmETjbBFS5ssbAeD5XbFxcS+dAvbGn+TXkx4OCZ4BX7npGpofIQSnFfATLGmrz7oaY0ktrlZgENCM7sU/JdGsgaWpHQliV1O+BcNlcE0gM95qO7iyZPwymN4n0NKI4gGMS5LcXCOFY3B6RGgvqQK+Q4USYeXMx889l0JOHHp0qhDIbPiqiWqiirAick1dUtk8b1NkWh1mRLarP9Jo+v4yG7zoouhHHC6taspQfu56ndUo7q+0XDloT/3RDdnA/+cE82rs9UTni5QoMEXjJ88+julE0fSgAxRmZ0W3pxcoSyonNldxaqgCSGZ662wz6mLUiEnC86xELi6kt+Mh4onCWWGeYcWc83l5+nec+fAYUqOlO6FdsaytIoyYw+2HDQ+viIqvV2z9oEMCwg7thn6s7w2xSioTiJLJZQy+G25VkJ5E3cGJiOxkjk0Gz4H2HKlrU/QbWWwnVR9W9OetU4pp+D6GmeRZSlZljXqTgzeYzMcdjuyqc7liCkhvmQxvYS57ZVfwVPz7VPCssbnLTqRroFe/GRRdYhVyoIM8IAkzF++WDDm6IYKLgZ4InUmtTwPBcqYYS5DrWwQPhs+sFJbZxShUzBxmYONqgPBasEosNzyCq0KoFD5hMrNVrOAhozIVmyjqgvAQ4Kh9nBybC2OD6ka0zfd8whFoq2cttqpf30dlJQDAbeF3dP3v7VaKmfcT2yh1BtxBA0/7KEJh+E33mw0o6dOOQmZdYdq8n7Gt78O83Ix+TaMKEeXcShfd9i5RJ3aeLAzLj+4yd7gUvtkbiOH6qGVrqdDHtntHE1duRVijliSrEvT6udZFS4IYVgmUoqnYovsteef84/tJXCY7/wUlS1/FHkjhz8baY7H1dnkGGBk/qjqedcW7uqu8yr1778wu2tU9HzToKQG9bmiTWKGPgP5qwz1VwHfB74opW4z3Igg/yL6XHlY9OuO2tpc9MwUiVmb4Q7COhn8Byw5YcVZaWovHDV9OnxCpJZY55dVYmvkSGebnb0hW4N3wBAKGFTfZS2N1XVlJL19w8P+Mln+s9FN1/Ujydzu2biuiAkvjSRfwtex6p8ghdBw9Rb41e1cJg8cXwA9DYDRAuQPisU+rYm0sN0Y7rz3YPYSD4qX5/2gqZg3/qTKY15u4PdEC9JKuqAACFVtTokZaQ44Solk4PIgHYXBPAUaiFIVF/6/RmzUfFJtokVU3zo9Z2RPaoWefI0jdHkb1HRxKByUi6gi5dn9adujShZLMDIGupiFnATHo8Aklk72tl+XtQRY7a73FOgeZPFF3+ltf2SNlLjR6kWWDS3IxJJroJySFoDQnGWAmu2whkFgKC3r2dktDwf8/98P0NrJd+RntTfRsN+TR5XjNHzqBFVCH/urT0DoXIc2HyOrmJONQ/Lfj8RAmwhjx2Pcsw95dS2P9E0u/i3r35DNp3moRsZd/NL/YX9u0O+Zk638Cc7VUzjzFUFPTWNB9cLawfSAcGBNS106oy0nvr+hbrHG2OImtB37IS34AJDjZOxBBqMw+9arRd41ReQZrS5R9QJU4UdGD2ZnanjZcg7LZxwPl9xA0GKBQcjchiVWAwdCMBI5msNou0BTAJKnoc/6vifv9j1IvhUrKCuO0Q5v3f0hL9WkdMzddtiva3aizwLuq3V0fm8GC93luACT3yxak82of54qvaW++W+ctKXPPfwAlJwUfSAAA=="}));
const painted=new WeakSet(),fetching=new Set(),waiting=new Set(),retries=new Map();
let jobs=0, pumpWait=0;
const assetUri=code=>'data:image/webp;base64,'+code;
function imageFor(key,w,h,lazy=true){
 const url=mediaCache.get(key);
 return '<img alt="" width="'+w+'" height="'+h+'" data-art="'+key+'"'+(url?' src="'+url+'"':'')+(lazy?'':' data-first="1"')+'>';
}
function putImage(key,data){
 const url=assetUri(data);mediaCache.set(key,url);
 if(key==='arena'||key==='cine')document.documentElement.style.setProperty('--'+key,'url("'+url+'")');
 else for(const img of document.querySelectorAll('img[data-art="'+key+'"]'))img.src=url;
}
function enqueuePhoto(key){
 if(mediaCache.has(key)||fetching.has(key))return;
 waiting.add(key);
 if(!pumpWait)pumpWait=setTimeout(pump,30);
}
function pump(){
 pumpWait=0;
 while(jobs<2&&waiting.size){
  const next=[];
  for(const key of waiting){
   waiting.delete(key);
   if(mediaCache.has(key)||fetching.has(key))continue;
   if(!['arena','cine'].includes(key)&&!document.querySelector('img[data-art="'+key+'"]'))continue;
   fetching.add(key);next.push(key);
   if(next.length>=(key.startsWith('d')?7:15))break;
  }
  if(!next.length)break;
  ++jobs;
  invoke('derbyImages',next).then(data=>{
   for(const k of next)if(data[k])putImage(k,data[k]);
  }).catch(()=>{}).finally(()=>{
   jobs--;for(const k of next){
    fetching.delete(k);
    if(!mediaCache.has(k)){
     const n=(retries.get(k)||0)+1;retries.set(k,n);
     if(n<=2)setTimeout(()=>enqueuePhoto(k),n*900);
    }
   }
   pump();
  });
 }
}
const photosVisible=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{
 for(const entry of entries){
  const key=entry.target.dataset.art;
  if(entry.isIntersecting){
   if(mediaCache.has(key))entry.target.src=mediaCache.get(key);
   else enqueuePhoto(key);
   photosVisible.unobserve(entry.target);
  }
 }
},{rootMargin:'430px 0px'}):null;
function watchPhoto(img){
 if(painted.has(img))return;painted.add(img);
 const key=img.dataset.art;
 if(mediaCache.has(key))img.src=mediaCache.get(key);
 else if(img.dataset.first||!photosVisible)enqueuePhoto(key);
 else photosVisible.observe(img);
}
function discover(root,added){
 if(root.nodeType!==1)return;
 const handle=img=>{if(added)watchPhoto(img);else{photosVisible?.unobserve(img);painted.delete(img)}};
 if(root.matches('img[data-art]'))handle(root);
 root.querySelectorAll('img[data-art]').forEach(handle);
}
new MutationObserver(changes=>{for(const r of changes){r.removedNodes.forEach(n=>discover(n,false));r.addedNodes.forEach(n=>discover(n,true))}}).observe(document.body,{childList:true,subtree:true});
for(const k of ['arena','cine']){if(mediaCache.has(k))document.documentElement.style.setProperty('--'+k,'url("'+mediaCache.get(k)+'")');else enqueuePhoto(k)}
const demoMain=document.getElementById('app');
let roomExit=null,roomOffer=null,route='#home';
function switchView(dest,replace=false,fromBrowser=false){
 let routeTo=String(dest||'#home');
 // The common preorder button follows the active visit, including a film-first draft.
 if(routeTo==='#preorder'&&!derbyVisit.readDraft()&&filmPlan.read()&&!checkout.hasFood())routeTo='#filmplan';
 if(!fromBrowser&&routeTo!==route){
  try{history[replace?'replaceState':'pushState']({dest:routeTo},'',routeTo)}catch{}
 }
 if(page==='films'&&route!==routeTo)filmScroll=content.scrollTop;
 if(routeTo===visitFilms&&route!==visitFilms&&page!=='filmplan'){filmTerm='';genre='';filmScroll=0}
 route=routeTo;
 if(roomExit){roomExit();roomExit=null;roomOffer=null;visits.reset()}
 if(modal.open)modal.close();
 if(route.startsWith('#reserve')){
   page='reserve';visits.reset();
   const active=document.createElement('template');active.innerHTML="<main id=\"app\">\n    <header>\n      <div class=\"brandline\">\n        <a class=\"exit-room\" href=\"#home\" aria-label=\"Закрыть выбор стола\"><canvas data-icon=\"close\" aria-hidden=\"true\"></canvas></a>\n        <div class=\"brand\" aria-label=\"Derby\"><canvas class=\"crown\" data-icon=\"crown\" aria-hidden=\"true\"></canvas><span>DERBY</span><small class=\"test-corner\">Демо</small></div>\n        <button id=\"info\" class=\"hall\" type=\"button\" aria-label=\"Зал №1. Сменить зал или посмотреть схему\" aria-haspopup=\"dialog\">\n          <span>Зал №1</span><i aria-hidden=\"true\"></i>\n        </button>\n      </div>\n      <div class=\"filters\" aria-label=\"Параметры бронирования\">\n        <button id=\"day\" type=\"button\" aria-haspopup=\"dialog\"><canvas data-icon=\"date\" aria-hidden=\"true\"></canvas><span>Сегодня</span><i></i></button>\n        <button id=\"time\" type=\"button\" aria-haspopup=\"dialog\"><canvas data-icon=\"time\" aria-hidden=\"true\"></canvas><span>19:00</span><i></i></button>\n        <button id=\"party\" type=\"button\" aria-haspopup=\"dialog\"><canvas data-icon=\"people\" aria-hidden=\"true\"></canvas><span>Гости</span><i></i></button>\n      </div>\n      <div class=\"headline\">\n        <h1>Выберите стол</h1>\n        <button id=\"duration\" type=\"button\" class=\"duration\" aria-haspopup=\"dialog\">\n          <canvas data-icon=\"duration\" aria-hidden=\"true\"></canvas>\n          <strong>1 ч 30 мин</strong><i></i><span>до 20:30</span>\n        </button>\n        <button id=\"view\" class=\"view\" type=\"button\" aria-controls=\"stage\"><canvas data-icon=\"list\" aria-hidden=\"true\"></canvas><span>Список</span></button>\n      </div>\n    </header>\n    <p id=\"account-note\" role=\"status\" hidden></p>\n    <div id=\"stage\">\n      <section id=\"room\" aria-label=\"Схема зала №1. Вход внизу слева, барная стойка сверху.\">\n        <canvas id=\"plan\" aria-hidden=\"true\"></canvas>\n        <div id=\"tables\"></div>\n      </section>\n      <section id=\"list\" hidden aria-label=\"Столы зала №1\"></section>\n    </div>\n    <section id=\"second\" aria-label=\"Столы второго зала\" hidden>\n      <div class=\"second-view\">\n        <h2>Зал №2</h2>\n        <div class=\"table-line\" id=\"second-line\"></div>\n        <p>Пять столов в один ряд. Вместимость уточнит администратор.</p>\n      </div>\n    </section>\n    <div id=\"legend\" aria-label=\"Обозначения\">\n      <span class=\"free\">Свободен</span><span class=\"chosen\">Выбран</span><span class=\"busy\">Занят</span><span class=\"small\">Мало мест</span>\n    </div>\n    <footer>\n      <div id=\"selection\" role=\"status\" aria-live=\"polite\">\n        <strong id=\"selection-title\">Проверяем столы</strong>\n        <span id=\"selection-cap\">Занятость</span>\n      </div>\n      <button id=\"next\" disabled type=\"button\" class=\"gold\" aria-haspopup=\"dialog\">Продолжить</button>\n    </footer>\n    <div id=\"note\" role=\"status\" aria-live=\"polite\"></div>\n    <dialog id=\"dialog\" aria-labelledby=\"modal-heading\">\n      <div class=\"sheet\">\n        <div class=\"sheet-top\"><h2 id=\"modal-heading\"></h2><button class=\"close\" type=\"button\" aria-label=\"Закрыть\"><canvas data-icon=\"close\" aria-hidden=\"true\"></canvas></button></div>\n        <div id=\"modal-body\"></div>\n      </div>\n    </dialog>\n  </main>".trim();
   const root=active.content.firstElementChild;
   demoMain.replaceWith(root);
   window.syncDerbyDisplay();
   roomExit=startRoom(root,route.split('?')[1]||'');
 }else{
   window.syncDerbyDisplay();
   if(route.startsWith('#filmplan'))visits.reset();
   render();
 }
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');if(!a)return;
 const raw=a.getAttribute('href')||'';
 if(raw.startsWith('#')||raw.startsWith('reserve.html')){
   e.preventDefault();e.stopImmediatePropagation();
   if(raw==='#menu'&&page==='menu'&&a.dataset.page==='menu'){category=-1;searchTerm=''}
   switchView(raw.replace(/^reserve\.html/,'#reserve'));
 }
},true);
window.addEventListener('popstate',()=>switchView(location.hash||'#home',false,true));

'use strict';
// Time and occupancy calculations use local minutes at the bar.
const bookingDemo = (() => {
  const lengths=Object.freeze([90,120,150,180]);
  const startOptions=Array.from({length:24},(_,i)=>12*60+i*30);
  function timeText(minutes){
    const value=minutes%1440;
    return String(Math.floor(value/60)).padStart(2,'0')+':'+String(value%60).padStart(2,'0');
  }
  function lengthText(minutes){
    return Math.floor(minutes/60)+' ч'+(minutes%60?' '+(minutes%60)+' мин':'');
  }
  function available(table,state,events){
    if(table.cap!=null&&table.cap<state.guests)return 'small';
    if(events.some(e=>e.id===table.id && state.start<e.end && state.start+state.duration>e.start))return 'busy';
    return 'free';
  }
  function guestLabel(n){
    if(!n)return 'Гости';
    const tail=n%10,teens=n%100>=11&&n%100<=14;
    return n+' '+(teens?'гостей':tail===1?'гость':tail>=2&&tail<=4?'гостя':'гостей');
  }
  function seatsLabel(n){return n+' '+(n<=4?'места':'мест')}
  function endText(state){
    const end=state.start+state.duration;
    return timeText(end)+(end>=1440?' (+1)':'');
  }
  return {lengths,startOptions,timeText,lengthText,available,guestLabel,seatsLabel,endText};
})();
if(typeof module!=='undefined')module.exports=bookingDemo;

;
'use strict';
// Coordinates are in the first hall's portrait orientation. From the entrance,
// tables 4–6 run along the left wall. The bar is at the far end of the room.
const hallTables = [
  {id:1, cap:4, x:.764, y:.33},
  {id:2, cap:4, x:.764, y:.536},
  {id:3, cap:8, x:.723, y:.831},
  {id:4, cap:6, x:.215, y:.741},
  {id:5, cap:6, x:.215, y:.536},
  {id:6, cap:6, x:.215, y:.33},
  {id:7, cap:2, x:.505, y:.33},
  {id:8, cap:2, x:.505, y:.536}
];
// Temporary second hall layout. No seating counts have been supplied.
const hallTwoTables = [1,2,3,4,5].map(id=>({id,cap:null}));
const clamp = (n,l,h) => Math.min(h,Math.max(l,n));
function paintContext(canvas, w, h){
  const res = Math.min(3,Math.max(1,window.devicePixelRatio || 1));
  canvas.width=Math.round(w*res);
  canvas.height=Math.round(h*res);
  const c=canvas.getContext('2d');
  c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  c.lineJoin='round'; c.lineCap='round';
  return c;
}
function icon(canvas) {
  const size=canvas.getBoundingClientRect();
  if(!size.width || !size.height) return;
  const c=paintContext(canvas,size.width,size.height);
  c.scale(size.width/24,size.height/24);
  c.lineWidth=1.75;
  c.strokeStyle=c.fillStyle=getComputedStyle(canvas).color;
  function line(...p) {c.beginPath();c.moveTo(...p[0]);p.slice(1).forEach(pt=>c.lineTo(...pt));c.stroke()}
  function circle(x,y,r,fill=false){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill)c.fill();else c.stroke()}
  function rect(x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()}
  switch(canvas.dataset.icon){
    case 'home':
      line([2.4,10],[10.5,3.2],[12,2.7],[13.5,3.2],[21.6,10],[21,19],[20.2,20.8],[14.5,20.8],[14.5,14],[9.5,14],[9.5,20.8],[3.8,20.8],[3,19],[2.4,10]);
      break;
    case 'cloche':
      line([10.5,4],[13.5,4]);line([12,4],[12,7]);
      c.beginPath();c.arc(12,16,9,Math.PI,2*Math.PI);c.stroke();
      line([1.5,16],[22.5,16]);line([4,19.5],[20,19.5]);break;
    case 'cutlery':
      line([4,3],[4,9],[5,11],[9,11],[10,9],[10,3]);line([7,3],[7,21]);
      c.beginPath();c.moveTo(19.2,21);c.lineTo(19.2,3);c.bezierCurveTo(16.7,3.6,14.2,8.5,14.2,13);c.lineTo(19,13);c.stroke();break;
    case 'table':
      rect(3,6,18,12,2.5);
      line([6,3],[10,3]);line([14,3],[18,3]);line([6,21],[10,21]);line([14,21],[18,21]);break;
    case 'calendar':
      rect(3,5,18,16,3);line([3,10],[21,10]);line([7.5,3],[7.5,7]);line([16.5,3],[16.5,7]);line([9,15.2],[11.3,17.4],[15.2,13.4]);break;
    case 'bookmark':case 'bookmarked':
      c.beginPath();c.moveTo(5,21);c.lineTo(5,5);c.quadraticCurveTo(5,3,7,3);c.lineTo(17,3);c.quadraticCurveTo(19,3,19,5);c.lineTo(19,21);c.lineTo(12,16.3);c.closePath();if(canvas.dataset.icon==='bookmarked')c.fill();else c.stroke();break;
    case 'search':circle(10.5,10.5,7);line([16,16],[21,21]);break;
    case 'ball':{
      c.lineWidth=1.5;circle(12,12,9.5);
      const points=(r,i)=>[12+r*Math.sin(i*Math.PI*.4),12-r*Math.cos(i*Math.PI*.4)];
      const corners=[0,1,2,3,4];c.beginPath();corners.forEach(i=>c.lineTo(...points(4.5,i)));c.closePath();c.fill();
      corners.forEach(i=>{line(points(4,i),points(8,i));line(points(9.4,i-.37),points(8,i),points(9.4,i+.37))});break;
    }
    case 'crown': {
      c.lineWidth=1.3;
      const tint=c.createLinearGradient(0,0,0,24);
      tint.addColorStop(0,'#ffecbe'); tint.addColorStop(.55,'#ecc777'); tint.addColorStop(1,'#c49349');
      c.fillStyle=c.strokeStyle=tint;
      const silhouette=[[.98,7.85],[6.2,12.25],[5.7,6.1],[9.2,10.8],[12,3.8],[14.8,10.8],[18.3,6.1],[17.8,12.25],[23.02,7.85],[20.7,18.3],[3.3,18.3]];
      c.beginPath();silhouette.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
      [[1.13,7.45,.95],[5.62,5.75,.94],[12,3.4,1.22],[18.38,5.75,.94],[22.87,7.45,.95]].forEach(([x,y,r])=>circle(x,y,r,true));
      line([3.85,20.55],[20.15,20.55]);
      c.fillStyle='#634c24';
      c.beginPath();c.moveTo(12,11.3);c.lineTo(13.45,14);c.lineTo(12,16.3);c.lineTo(10.55,14);c.fill();
      break;
    }
    case 'date':rect(3,5,18,16,3);line([3,10],[21,10]);line([7.5,3],[7.5,7]);line([16.5,3],[16.5,7]);rect(7,14,2.1,2.1,.4);break;
    case 'duration':circle(12,13.8,7.9);line([9.5,2],[14.5,2]);line([12,2],[12,5.1]);line([18.2,7.7],[20.1,5.8]);line([12,13.8],[15.2,10.2]);break;
    case 'time':circle(12,12,9.3);line([12,6.8],[12,12],[15.4,14.2]);break;
    case 'people':circle(9,8,3.4);c.beginPath();c.moveTo(2.5,20);c.bezierCurveTo(2.6,12.6,15.4,12.6,15.5,20);c.stroke();c.beginPath();c.arc(15,8,3.4,-1.43,1.43);c.stroke();c.beginPath();c.moveTo(17,14.2);c.quadraticCurveTo(21.3,15.2,21.5,19.5);c.stroke();break;
    case 'info':circle(12,12,9.4);circle(12,7.6,1.1,true);line([12,11],[12,16.5]);break;
    case 'list':[5.2,12,18.8].forEach(y=>{circle(3.35,y,1.45,true);line([8.2,y],[21.5,y])});break;
    case 'map':rect(3,3,7,9,1.7);rect(14,3,7,5,1.7);rect(14,12,7,9,1.7);rect(3,16,7,5,1.7);break;
    case 'close':line([5.5,5.5],[18.5,18.5]);line([5.5,18.5],[18.5,5.5]);break;
    case 'screen':rect(2,4,20,13,2.5);line([8,20.4],[16,20.4]);break;
    case 'seat':rect(5,2.6,14,12,3);rect(3,13.4,18,5,2);line([5.5,19],[5.5,22]);line([18.5,19],[18.5,22]);break;
    case 'phone':c.beginPath();c.moveTo(5,3);c.lineTo(8,3);c.lineTo(9.6,8);c.lineTo(7.7,10);c.bezierCurveTo(9,13,11.3,15.2,14.1,16.3);c.lineTo(16.1,14.4);c.lineTo(21,16.2);c.lineTo(21,19.1);c.quadraticCurveTo(21,21.6,18,21);c.bezierCurveTo(9,19.6,4.2,14,3,6.2);c.quadraticCurveTo(2.6,3,5,3);c.stroke();break;
    case 'bar':line([3,6],[21,6]);line([5,6],[5,18],[19,18],[19,6]);line([5,10],[19,10]);line([3,21],[21,21]);break;
  }
}
function drawIcons(el=document){
  el.querySelectorAll('canvas[data-icon]').forEach(icon);
}
function makeTables(){
  document.getElementById('tables').innerHTML=hallTables.map(t=>{
    let rows = t.id===3 ? [['west',3],['east',3],['south',2]] : [['north',t.cap/2],['south',t.cap/2]];
    const seats = rows.map(([dir,num])=>'<span class="seat-row '+dir+'">'+'<i></i>'.repeat(num)+'</span>').join('');
    return '<button type="button" class="table" data-table="'+t.id+'"><span class="assembly" aria-hidden="true">'+seats+'<span class="board"><b>'+t.id+'</b><span hidden class="mark"></span></span></span></button>';
  }).join('');
}
function drawRoom() {
  const root=document.getElementById('room');
  const W=root.clientWidth,H=root.clientHeight;
  if(!W || !H) return;
  const canvas=document.getElementById('plan');
  const c=paintContext(canvas,W,H);
  const s=clamp(W/375,.85,1.22);
  const v=clamp(H/545,.66,1.25);
  const t=clamp(Math.min(s,v+.13),.84,1.22);
  const rim=16*s+2;
  const top=14*t+1;
  const width=W-rim*2, height=H-top-6;
  const X=f=>rim+width*f, Y=f=>top+height*f;

  function rect(x,y,w,h,r,fill,border,stroke=1){
    c.beginPath(); c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill()}
    if(border){c.lineWidth=stroke;c.strokeStyle=border;c.stroke()}
  }
  function text(str,x,y,size,color,weight=700){
    c.textAlign='center';c.textBaseline='middle';
    c.font=weight+' '+size+'px Manrope,Arial,sans-serif';c.fillStyle=color;
    c.fillText(str,x,y+.5);
  }
  function line(pts,size,color){
    c.lineWidth=size; c.strokeStyle=color; c.beginPath();pts.forEach(([x,y],i)=>i===0?c.moveTo(x,y):c.lineTo(x,y));c.stroke();
  }
  function glow(x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(22,27,26,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function perimeter(){
    c.beginPath();
    c.moveTo(X(.60),Y(0));c.lineTo(X(0)+7,Y(0));c.quadraticCurveTo(X(0),Y(0),X(0),Y(0)+7);
    c.lineTo(X(0),Y(.865)-7);c.quadraticCurveTo(X(0),Y(.865),X(0)+7,Y(.865));
    c.lineTo(X(.463),Y(.865));c.lineTo(X(.463),Y(1)-7);
    c.quadraticCurveTo(X(.463),Y(1),X(.463)+7,Y(1));c.lineTo(X(1)-7,Y(1));
    c.quadraticCurveTo(X(1),Y(1),X(1),Y(1)-7);c.lineTo(X(1),Y(0)+7);c.quadraticCurveTo(X(1),Y(0),X(1)-7,Y(0));c.lineTo(X(.783),Y(0));
  }
  // The cut-out on the entrance side and the short partition at 7/8 are part of the room.
  c.save();
  perimeter();c.closePath();c.clip();
  const floor = c.createLinearGradient(0,Y(0),X(.65),Y(1));
  floor.addColorStop(0,'#212625');floor.addColorStop(.58,'#1b211f');floor.addColorStop(1,'#1a1f1f');
  c.fillStyle=floor;c.fillRect(0,0,W,H);
  glow(X(.27),Y(.07),width*.56,'rgba(198,166,99,.09)');
  for(let x=X(0)+10;x<W;x+=13) for(let y=Y(0)+8;y<H;y+=13) {
    c.fillStyle='rgba(201,223,214,.078)';c.fillRect(Math.floor(x),Math.floor(y),1.2,1.2);
  }
  c.save();perimeter();c.lineWidth=4;c.shadowColor='rgba(0,0,0,.68)';c.shadowBlur=15;c.strokeStyle='#000';c.stroke();c.restore();
  c.save();c.setLineDash([4,5]);line([[X(.60),Y(0)],[X(.783),Y(0)]],2,'#626562');c.restore();
  c.restore();
  // Stone perimeter and low partition.
  perimeter();c.strokeStyle='#646e69';c.lineWidth=3.5*t;c.stroke();
  const part=[[X(.59),Y(.229)],[X(.394),Y(.229)],[X(.394),Y(.638)],[X(.59),Y(.638)]];
  line(part,2.5*t,'#66706b');
  // Counter, stools and a separate service entrance.
  const bh=height*.063, by=Y(.046), bx=X(.048), bw=width*.47;
  const barColor=c.createLinearGradient(bx,by,bx,by+bh);barColor.addColorStop(0,'#494235');barColor.addColorStop(1,'#352f27');
  rect(bx,by+2,bw,bh,7*s,'#161814');
  rect(bx,by,bw,bh,7*s,barColor,'#8e7753',1.25);
  text('Барная стойка',bx+bw/2,by+bh/2,clamp(13*s,12,15),'#e4d7b7');
  for(const x of [.15,.28,.41]){
    const radius=clamp(7.6*v,5,9);
    c.beginPath();c.arc(X(x),Y(.199),radius,0,2*Math.PI);
    c.fillStyle='#424541';c.fill();c.strokeStyle='#6b6d64';c.lineWidth=1.2;c.stroke();
    c.beginPath();c.arc(X(x),Y(.199),radius*.64,0,2*Math.PI);c.strokeStyle='#50534e';c.lineWidth=1;c.stroke();
  }
  const serviceSize=clamp(13.5*s,12,15);
  text('Служебный',X(.759),Y(.093)-serviceSize*.6,serviceSize,'#9baba5',400);
  text('проход',X(.759),Y(.093)+serviceSize*.62,serviceSize,'#9baba5',400);
  // Screen labels are always upright. Light, the tapered edge and the
  // triangle all point in the actual viewing direction.
  function tv(id,x,y,dir) {
    const vert=dir==='right'||dir==='left';
    // Screens 7 and 8 share the original wide TV 8 dimensions, enlarged by 20%.
    const wide=id===7||id===8;
    const wid=vert?clamp(s*25,22,31):clamp(52*s,46,60)*(wide?1.27*1.2:1);
    const ht=vert?clamp(v*44,36,51):clamp(v*21,16,24)*(wide?1.2:1);
    const face=vert?wid/2:ht/2;
    const length=vert?ht/2:wid/2;
    c.save();c.translate(x,y);
    c.save();c.rotate(({right:-Math.PI/2,left:Math.PI/2,up:Math.PI,down:0})[dir]);
    const shine=c.createLinearGradient(0,face,0,face+19*t);shine.addColorStop(0,'rgba(106,186,255,.16)');shine.addColorStop(1,'rgba(98,180,251,0)');
    c.fillStyle=shine;c.beginPath();c.moveTo(-length+2,face);c.lineTo(-length-7,face+19*t);c.lineTo(length+7,face+19*t);c.lineTo(length-2,face);c.fill();
    c.restore();
    rect(-wid/2,-ht/2,wid,ht,5*t,'#1c3447','#436780',1);
    c.save();c.rotate(({right:-Math.PI/2,left:Math.PI/2,up:Math.PI,down:0})[dir]);
    line([[-length+4,face],[length-4,face]],1.9*t,'#84cbff');
    c.fillStyle='#84cbff';c.beginPath();c.moveTo(-4*t,face+2);c.lineTo(4*t,face+2);c.lineTo(0,face+6*t);c.closePath();c.fill();
    c.restore();
    if(vert) {
      text('ТВ',0,-7*t,clamp(11.9*s,11.6,13),'#a2d4f7');
      text(id,0,8*t,clamp(14.5*s,13.5,17),'#e0f1ff');
    } else text('ТВ '+id,0,0,clamp(12.2*s,12,14),'#c4e6ff');
    c.restore();
  }
  [6,5,4].forEach((n,i)=>tv(n,X(0),Y([.33,.536,.741][i]),'right'));
  [1,2,3].forEach((n,i)=>tv(n,X(1),Y([.33,.536,.741][i]),'left'));
  tv(9,X(.207),Y(0),'down');
  tv(8,X(.5),Y(.146),'down');
  tv(7,X(height<410?.37:.354),Y(height<360?.87:.865),'up');
  const ix=X(.256),iy=Y(.935);
  text('Вход',ix-8,iy,clamp(15*s,14,18),'#e0e4dd');
  const ax=ix+22*s;
  line([[ax,iy+7],[ax,iy-6]],1.7,'#e0e4dd');line([[ax-5,iy-1],[ax,iy-6],[ax+5,iy-1]],1.7,'#e0e4dd');
  // Buttons include the chairs. On short screens we reduce the empty space
  // and chair depth, keeping a 48px minimum tap target and large numbers.
  hallTables.forEach(info=>{
    const button=root.querySelector('[data-table="'+info.id+'"]');
    const is3=info.id===3, small=info.cap===2;
    const tw=info.cap===6?width*.269:info.cap===4?width*.215:small?width*.145:width*.16;
    const th=is3?height*.181:small?Math.min(tw,Math.max(35,height*.089)):Math.max(35,Math.min(width*.158,height*.101));
    const sw=clamp((is3?th*.258:small?tw*.49:info.cap===4?tw*.352:tw*.255),13,31);
    const sh=clamp(height*.0245,8,17);
    const gap=clamp(height*.007,2.2,4.7);
    const padSeat=gap+sh;
    const bw=tw+(is3?2*padSeat+8:Math.min(11,width*.03));
    const bh=th+2*padSeat+(is3?0:Math.min(6,height*.008));
    // The asymmetric placement of chairs on #3 needs more space below.
    button.style.left=X(info.x)+'px';button.style.top=Y(info.y-(height<360 && info.id===4?.009:0))+'px';
    button.style.width=bw+'px';button.style.height=bh+'px';
    button.style.setProperty('--tw',tw+'px');button.style.setProperty('--th',th+'px');
    button.style.setProperty('--sw',sw+'px');button.style.setProperty('--sh',sh+'px');
    button.style.setProperty('--gap',gap+'px');
    button.style.setProperty('--number',clamp((small?23:26)*Math.min(s,v+.22),20,31)/16+'rem');
  });
}

;
'use strict';
// Times are always local to the bar, even if the guest is travelling.
const derbyVisit = (() => {
  const day = 86400000;
  const visitKey='derby:plan:v1';
  function now(at = new Date()){
    const vals=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Moscow',year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(at);
    const p=Object.fromEntries(vals.map(v=>[v.type,+v.value]));
    return {date:Date.UTC(p.year,p.month-1,p.day),mins:p.hour*60+p.minute};
  }
  function iso(date) {return new Date(date).toISOString().slice(0,10)}
  function fmt(date,options){return new Date(date).toLocaleDateString('ru-RU',{timeZone:'UTC',...options}).replace(/\.$/,'')}
  function readable(date){return fmt(date,{day:'numeric',month:'long'})}
  function future(date,start,clock=now()) {return date>clock.date||date===clock.date && start>clock.mins}
  function parseRequest(url,clock){
    const params=new URLSearchParams(url);
    const date=Date.parse(params.get('date')||'');
    const start=Number(params.get('time'));
    const offset=(date-clock.date)/day;
    if(!Number.isInteger(offset)||offset<0||offset>15||!bookingDemo.startOptions.includes(start)||!future(date,start,clock))return null;
    return {day:offset,start,selected:null};
  }
  const validParty=(n,film=false)=>Number.isInteger(n)&&n>=1&&n<=(film?38:8);
  function guestOptions(selected,film=false){
    const grid=(first,count)=>'<div class="choices party-options">'+Array.from({length:count},(_,i)=>{
      const n=first+i;
      return '<button type="button" data-party-size="'+n+'" aria-pressed="'+(selected===n)+'" aria-label="'+bookingDemo.guestLabel(n)+'">'+n+'</button>';
    }).join('')+'</div>';
    return '<p class="party-intro">Укажите общее число гостей, включая себя.</p>'+
      grid(1,8)+(film?'<details class="party-more" '+(selected>8?'open':'')+'><summary>Больше 8 гостей</summary>'+grid(9,30)+'</details>':'');
  }
  function readDraft() {
    try {
      const d=JSON.parse(demoStorage.getItem(visitKey));
      if(!d || !Number.isSafeInteger(d.date) || d.date%day || Math.abs(d.date)>8640000000000000 ||
         !bookingDemo.startOptions.includes(d.start)||(!bookingDemo.lengths.includes(d.duration)&&
            !(d.screening===d.date+d.start*60000&&Number.isInteger(d.duration)&&d.duration>=90&&d.duration<=720))||
         ![d.guests,d.selected].every(n=>Number.isInteger(n)&&n>=1&&n<=8))return null;
      const room=d.room===2?2:1;
      if(room===2&&d.selected>5)return null;
      return {date:d.date,start:d.start,duration:d.duration,guests:d.partyChosen===true?d.guests:null,selected:d.selected,room,screening:d.screening===d.date+d.start*60000?d.screening:null};
    }catch{return null}
  }
  function save(d) {
    try{
      if(d&&!validParty(d.guests))return false;
      if(d) demoStorage.setItem(visitKey,JSON.stringify({...d,partyChosen:true}));else demoStorage.removeItem(visitKey);
      return true;
    } catch {return false}
  }
  return {day,now,fmt,readable,future,iso,parseRequest,validParty,guestOptions,readDraft,save};
})();
if(typeof module!=='undefined')module.exports=derbyVisit;

;
'use strict';
const visits=(()=>{
  let snapshot,req=0;
  const send=ask;
  function load(date,room,refresh,force=false){
    if(!force&&snapshot?.date===date&&snapshot.room===room)return snapshot;
    const token=++req;
    snapshot={date,room,pending:true};
    send('slots',{date,room}).then(data=>{
      if(token!==req)return;
      snapshot={date,room,...data};refresh();
    },e=>{
      if(token!==req)return;
      snapshot={date,room,error:e.message};refresh();
    });
    return snapshot;
  }
  function restriction(){return ''}
  function table(t,date,room,start,duration,guests=1){
    const s=snapshot;
    if(!s||s.date!==date||s.room!==room||!s.tables)return 'waiting';
    if(!s.tables.includes(t.id))return 'unmapped';
    if(restriction(s,start)==='unverified')return 'unverified';
    return bookingDemo.available(t,{start,duration,guests},s.busy);
  }
  const posNumber=(room,id)=>room===2?20+id:id;
  const posTables=v=>v.tables.map(n=>posNumber(v.room,n));
  return {send,load,table,restriction,posNumber,posTables,reset(){req++;snapshot=null},
   label:()=> 'Только тест'};
})();

;
'use strict';
// Derby, 24 December 2026. Row format: photo ID, category, display name,
// iiko price in RUB, optional flag for a generated serving illustration.
const categories=['Закуски','Горячее','На компанию','Супы и салаты','Гарниры','Десерты','Соусы и хлеб'];
const menuItems=[
  [0,0,"Крылья барбекю",480],
  [3,1,"Бургер «Мономах»",575],
  [101,0,"Жареные лангустины",850,true],
  [104,2,"Морской сет",1495,true],
  [1,0,"Чесночные гренки",365],
  [24,0,"Жареные креветки",730],
  [107,1,"Бургер «Епископ»",575,true],
  [105,1,"Паста «Нори»",490,true],
  [10,2,"Баварская тарелка",1295],
  [23,2,"Пивная тарелка",1345],
  [108,2,"Пивная тарелка «Годзилла»",1595,true],
  [118,1,"Пикантные колбаски",695,true],
  [16,3,"Цезарь с креветками",650],
  [18,3,"Цезарь с курицей",570],
  [91,3,"Салат с рукколой и беконом",545],
  [125,3,"Салат «Вест Хэм Юнайтед»",470,true],
  [2,1,"Фахитос с курицей",595],
  [4,1,"Спагетти карбонара",540],
  [9,1,"Карбонад по-ольстерски",565],
  [113,1,"Бефстроганов",650,true],
  [5,0,"Сырные шарики",495],
  [7,0,"Луковые кольца фри",410],
  [111,0,"Сыр в панировке «Шайба»",510,true],
  [112,0,"Бородинские гренки",380,true],
  [8,3,"Харчо",330],
  [119,3,"Борщ со сметаной",380,true],
  [120,3,"Куриный бульон с яйцом",290,true],
  [121,3,"Том ям",480,true],
  [11,0,"Кольца кальмара",710],
  [103,0,"Креветки в кляре",570,true],
  [102,0,"Мидии в сливочном соусе",645,true],
  [106,0,"Мидии в бразильском соусе",645,true],
  [12,1,"Яичница с беконом",320],
  [62,1,"Омлет с ветчиной и томатами",345],
  [17,1,"Фиш-энд-чипс",450],
  [109,0,"Кесадилья с курицей",545,true],
  [19,0,"Крылья в медово-горчичном соусе",480],
  [131,0,"Крылышки в соусе сладкий чили",480,true],
  [20,0,"Отварные креветки",655],
  [90,0,"Королевские креветки в беконе",650],
  [21,1,"Мюнхенские колбаски",540],
  [22,1,"Ирландский ужин",595],
  [25,0,"Острые крылышки",480],
  [32,0,"Куриные стрипсы",420],
  [30,1,"Буррито с курицей",495],
  [110,0,"Сэндвич с курицей",410,true],
  [31,1,"Сёмга",945],
  [114,1,"Говяжья вырезка",1090,true],
  [79,1,"Рёбра по-бразильски",790],
  [117,1,"Язык на гриле «Астон-Вилла»",650,true],
  [115,1,"Цыплёнок на гриле с беби-картофелем",595,true],
  [116,1,"Цыплёнок на гриле с картофелем фри",595,true],
  [123,1,"Пельмени по-корниловски с бульоном",340,true],
  [124,1,"Жареные пельмени",380,true],
  [44,3,"Салат «Динамо-Тбилиси»",410],
  [29,3,"Салат из говяжьего языка",460],
  [127,3,"Салат с кальмаром",445,true],
  [128,3,"Салат «Буратто»",490,true],
  [126,3,"Летний салат",295,true],
  [122,3,"Окрошка",345,true],
  [46,0,"Селёдочка с картофелем",445],
  [129,0,"Завтрак Овечкина",390,true],
  [130,0,"Маринованные огурцы",350,true],
  [132,0,"Тортилья с сыром",390,true],
  [141,0,"Начос «Мехико Сити»",345,true],
  [142,0,"Фисташки",420,true],
  [143,0,"Сыр чечил",595,true],
  [144,0,"Картофельные чипсы",265,true],
  [33,4,"Картофель по-деревенски",315],
  [34,4,"Овощи на гриле",380],
  [36,4,"Картофель фри",335],
  [133,4,"Батат фри",395,true],
  [134,4,"Беби-картофель",315,true],
  [135,4,"Рис с овощами",305,true],
  [49,2,"Сырная тарелка",695],
  [136,1,"Филе цыплёнка на пару",490,true],
  [137,5,"Чизкейк «Нью-Йорк»",360,true],
  [138,5,"Торт «Захер»",445,true],
  [139,5,"Мороженое с сиропом",230,true],
  [140,5,"Молочный коктейль",250,true],
  [145,6,"Белый хлеб",20,true],
  [146,6,"Чёрный хлеб",20,true],
  [147,6,"Фирменный чесночный соус",80,true],
  [148,6,"Сырный соус",80,true],
  [149,6,"Сладкий чили",80,true],
  [150,6,"Горчичный соус",80,true],
  [151,6,"Соус карри",80,true],
  [152,6,"Кетчуп",80,true],
  [153,6,"Соус Red Evil",80,true],
  [154,6,"Соус барбекю",80,true],
  [155,6,"Майонез",80,true],
  [156,6,"Сметана",80,true],
  [157,6,"Острый кетчуп",80,true],
  [158,6,"Аджика",95,true],
  [159,6,"Соус блю чиз",95,true],
  [160,6,"Соус к фиш-энд-чипс",80,true]
].map(([id,category,name,price,illustrated=false])=>({id,category,name,price,illustrated}));

// Alternative spellings on the printed menu and in the till.
const aliases={
  9:'карбонат',17:'fish chips',29:'язык',31:'лосось',91:'руккола',
  105:'черная паста',111:'жареный сыр',115:'бэби картофель',120:'яйцо',128:'буррата',
  134:'бэби картофель',137:'new york rangers',138:'zaхер zaher sacher',159:'blue cheese'
};
const soupIds=new Set([8,119,120,121,122]);
function searchCategory(d){
  if(d.category===3)return soupIds.has(d.id)?'супы':'салаты';
  if(d.category===6)return d.name.includes('хлеб')?'хлеб':'соусы';
  return categories[d.category];
}
function findDishes(term,category=-1){
  const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]+/g,' ').trim();
  const words=norm(term).split(' ').map(word=>word
    .replace(/^крыл(ья|ышки|ышек|о)$/,'крыл')
    .replace(/^кревет(ка|ки|ок|ками)$/,'кревет')
    .replace(/^куриц(а|ей|ы)$/,'куриц')
    .replace(/^картоф(ель|елем|еля)$/,'картоф'));
  return menuItems.filter(d=>{
    if(category>=0&&category!==d.category)return false;
    const label=norm(d.name+' '+searchCategory(d)+' '+(aliases[d.id]||''));
    return words.every(w=>label.includes(w));
  });
}

;
'use strict';
// Display data only. Reservations and demo film requests use their own backend.
const derbyProgramme=(()=>{
  const cacheKey='derby:published:v1';
  const rooms=['Зал 1','Зал 2','Оба зала'];
  const labels={football:'Футбол',hockey:'Хоккей',basketball:'Баскетбол',nba:'НБА',
    volleyball:'Волейбол',formula1:'Формула-1',mma:'ММА',handball:'Гандбол',baseball:'Бейсбол',
    nfl:'Американский футбол',afl:'Австралийский футбол'};
  const names={'Niznekamsk':'Нефтехимик','Bars Kazan':'Ак Барс','Hull City':'Халл Сити',Newcastle:'Ньюкасл',
    Coventry:'Ковентри','Nottingham Forest':'Ноттингем Форест','Crystal Palace':'Кристал Пэлас',
    'Minnesota Wild':'Миннесота Уайлд','Vegas Golden Knights':'Вегас Голден Найтс',Everton:'Эвертон',
    Fulham:'Фулхэм','Columbus Blue Jackets':'Коламбус Блю Джекетс','Washington Capitals':'Вашингтон Кэпиталз',Leeds:'Лидс Юнайтед'};
  const club=x=>Object.hasOwn(names,x)?names[x]:x;
  const text=(x,max=100)=>typeof x==='string' ? x.trim().slice(0,max) : '';
  function parse(raw){
    if(!Array.isArray(raw?.movies)||!Array.isArray(raw.games))throw Error('Missing programme');
    const games=[],seen=new Set();
    for(const row of raw.games.slice(0,300)){
      const start=Date.parse(row?.start),home=text(row?.home),away=text(row?.away);
      const kind=text(row?.sport),room=text(row?.room),id=text(row?.id);
      if(!Number.isFinite(start)||!rooms.includes(room)||!home||!/^[-a-zA-Z0-9_:]+$/.test(id)||seen.has(id))continue;
      if(row.auto||['finished','cancelled','postponed'].includes(row.status)||kind==='rugby')continue;
      if(kind==='football'&&/спартак|spartak|spartac/i.test(home+' '+away))continue;
      const t=derbyVisit.now(new Date(start)),teams=[club(home),club(away)].filter(Boolean);
      const title=teams.join(' — '),darts=/дартс|darts|\bpdc\b/i.test(title+' '+text(row.league));
      const sport=darts?'darts':kind==='formula1'?'race':['football','hockey'].includes(kind)?kind:'event';
      const label=Object.hasOwn(labels,kind)?labels[kind]:'';
      const competition=[...new Set([label,text(row.league),room].filter(Boolean))].join(' · ');
      games.push({date:t.date,time:t.mins,id,title,sport,teams,competition,room,hall:rooms.indexOf(room)+1,
        end:t.date+(t.mins+(Number.isInteger(row.minutes)&&row.minutes>0&&row.minutes<=600?row.minutes:120))*60000});
      seen.add(id);
    }
    const movies=filmPlan.parseShows(raw.movies.filter(m=>rooms.includes(m?.room))).map(m=>({...m,id:'tv-'+m.id,published:true}));
    return {games:games.sort((a,b)=>a.date-b.date||a.time-b.time),movies};
  }
  // Only the guest projection is public. The TV screen itself rolls over
  // nightly and includes suggestions that are not scheduled in a room.
  const source='https://derby-tv.gansant7510.chatgpt.site/api/schedule';
  async function read(url){
    const c=new AbortController(),timer=setTimeout(()=>c.abort(),5000);
    try{
      const response=await fetch(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:c.signal});
      if(!response.ok)throw Error('Schedule unavailable');
      return await response.json();
    }finally{clearTimeout(timer)}
  }
  let latest=null;
  function saved(){
    try{
      const item=JSON.parse(demoStorage.getItem(cacheKey));
      if(item&&(!latest||item.stamp>latest.stamp)){
        parse(item);
        latest=item;
      }
    }catch{}
    return latest;
  }
  function display(raw,state){
    const data=parse(raw),clock=derbyVisit.now(),now=clock.date+clock.mins*60000;
    return {games:data.games.filter(g=>g.end>now),movies:data.movies.filter(m=>m.end>now),state};
  }
  async function load(){
    try{
      const raw=await read(source);
      if(!Number.isSafeInteger(raw?.stamp)||raw.stamp<=0)throw Error('Invalid schedule');
      const current=saved();
      if(current?.stamp>raw.stamp)return display(current,'cached');
      const result=display(raw,'ready');
      // Keep empty arrays too: a cancelled show must not return from the backup.
      latest=raw;
      try{demoStorage.setItem(cacheKey,JSON.stringify(raw))}catch{}
      return result;
    }catch{
      let current=saved();
      if(current?.stamp)return display(current,'cached');
      try{
        const backup=await read('./schedule.json');
        current=saved();
        if(current?.stamp>=(backup?.stamp||0))return display(current,'cached');
        const result=display(backup,'cached');
        latest=backup;
        try{demoStorage.setItem(cacheKey,JSON.stringify(backup))}catch{}
        return result;
      }catch{
        return current?display(current,'cached'):{games:[],movies:[],state:'failed'};
      }
    }
  }
  function merge(published,tests){
    // Test requests may never replace or obscure the published programme.
    return [...published,...tests.filter(t=>!published.some(p=>
      (!p.hall||!t.hall||t.hall===p.hall)&&t.start<p.end&&p.start<t.end))]
      .sort((a,b)=>a.start-b.start);
  }
  return {load,parse,merge};
})();

// Подборка Derby. Идентификатор Кинопоиска, название, год, минуты, жанр и страны производства.
const filmCatalogue=[
  [326,"Побег из Шоушенка",1994,142,"драма","США"],
  [258687,"Интерстеллар",2014,169,"фантастика","США, Великобритания, Канада"],
  [435,"Зеленая миля",1999,189,"драма","США"],
  [3498,"Властелин колец: Возвращение короля",2003,201,"фэнтези","Новая Зеландия, США"],
  [535341,"1+1",2011,112,"драма","Франция"],
  [361,"Бойцовский клуб",1999,139,"триллер","США, Германия"],
  [312,"Властелин колец: Две крепости",2002,179,"фэнтези","Новая Зеландия, США"],
  [448,"Форрест Гамп",1994,142,"драма","США"],
  [397667,"Остров проклятых",2009,138,"триллер","США"],
  [328,"Властелин колец: Братство кольца",2001,178,"фэнтези","Новая Зеландия, США"],
  [444,"Терминатор 2: Судный день",1991,137,"фантастика","США, Франция"],
  [456,"Унесённые ветром",1939,222,"мелодрама","США"],
  [342,"Криминальное чтиво",1994,154,"криминал","США"],
  [447301,"Начало",2010,148,"фантастика","США, Великобритания"],
  [370,"Унесённые призраками",2001,124,"аниме","Япония"],
  [111543,"Темный рыцарь",2008,152,"фантастика","США, Великобритания"],
  [329,"Список Шиндлера",1993,195,"биография","США"],
  [474,"Гладиатор",2000,155,"история","США, Великобритания, Мальта, Марокко"],
  [8472578,"Я ругаюсь",2025,120,"биография","Великобритания"],
  [430,"Шрэк",2001,90,"мультфильм","США"],
  [325,"Крестный отец",1972,175,"драма","США"],
  [679486,"Тайна Коко",2017,105,"мультфильм","США, Мексика"],
  [476,"Назад в будущее",1985,116,"фантастика","США"],
  [689,"Гарри Поттер и философский камень",2001,152,"фэнтези","Великобритания, США"],
  [301,"Матрица",1999,136,"фантастика","США, Австралия"],
  [1382256,"Проект «Конец света»",2026,156,"фантастика","США"],
  [4374,"Пираты Карибского моря: Проклятие Черной жемчужины",2003,143,"фэнтези","США"],
  [526,"Большой куш",2000,104,"криминал","Великобритания, США"],
  [3442,"Троя",2004,163,"боевик","США, Мальта, Великобритания"],
  [461939,"Линкольн для адвоката",2011,114,"криминал","США"],
  [195334,"Престиж",2006,130,"триллер","Великобритания, США"],
  [81314,"Отступники",2006,151,"криминал","США, Гонконг"],
  [2213,"Титаник",1997,194,"мелодрама","США, Мексика"],
  [324,"Поймай меня, если сможешь",2002,141,"криминал","США, Канада"],
  [2656,"Пятый элемент",1997,126,"фантастика","Франция, Великобритания, США"],
  [389,"Леон",1994,133,"боевик","Франция, США"],
  [522,"Карты, деньги, два ствола",1998,107,"боевик","Великобритания, США"],
  [586397,"Джанго освобожденный",2012,165,"вестерн","США"],
  [377,"Семь",1995,127,"триллер","США"],
  [251733,"Аватар",2009,162,"фантастика","США, Великобритания"],
  [725190,"Одержимость",2013,106,"драма","США"],
  [567118,"Деревья на асфальте",1984,74,"драма","СССР"],
  [336,"Пролетая над гнездом кукушки",1975,133,"драма","США"],
  [5273,"Шрэк 2",2004,93,"мультфильм","США"],
  [322,"Гарри Поттер и узник Азкабана",2004,142,"фэнтези","Великобритания, США"],
  [32898,"Достучаться до небес",1997,87,"драма","Германия"],
  [957887,"Клаус",2019,96,"мультфильм","Испания, Великобритания, США, Австрия, Канада, Франция"],
  [81297,"Малышка на миллион",2004,132,"драма","США"],
  [160977,"Апокалипсис",2006,139,"боевик","США, Мексика"],
  [8124,"Один дома",1990,103,"комедия","США"],
  [819101,"Омерзительная восьмерка",2015,168,"вестерн","США"],
  [345,"Молчание ягнят",1990,118,"триллер","США"],
  [63912,"Укрощение строптивого",1980,107,"мелодрама","Италия"],
  [3797,"Адвокат дьявола",1997,144,"триллер","США, Германия"],
  [803422,"Пеле: Рождение легенды",2015,107,"биография","США"],
  [346,"12 разгневанных мужчин",1956,96,"драма","США"],
  [1000020,"Убить Билла: Кровавое дело целиком",2004,253,"боевик","США"],
  [4541,"Шоу Трумана",1998,103,"драма","США"],
  [367,"Реквием по мечте",2000,102,"драма","США"],
  [649917,"По соображениям совести",2016,139,"биография","США"],
  [571,"Схватка",1995,171,"боевик","США"],
  [843649,"Мстители: Война бесконечности",2018,149,"фантастика","США"],
  [688,"Гарри Поттер и Тайная комната",2002,161,"фэнтези","Великобритания, США"],
  [5619,"Звёздные войны: Эпизод 3 – Месть ситхов",2005,140,"фантастика","США, Италия, Швейцария, Таиланд, Великобритания"],
  [848894,"Вторая жизнь Уве",2015,116,"драма","Швеция"],
  [3563,"Трасса 60",2001,116,"фэнтези","Канада, США"],
  [843650,"Мстители: Финал",2019,181,"фантастика","США"],
  [51481,"Хористы",2004,95,"драма","Франция, Швейцария, Германия"],
  [530,"Игры разума",2001,135,"биография","США"],
  [407636,"Гарри Поттер и Дары Смерти: Часть II",2011,130,"фэнтези","Великобритания, США"],
  [406408,"Законопослушный гражданин",2009,108,"боевик","США"],
  [522941,"Выживший",2015,156,"приключения","США"],
  [2717,"Убить Билла",2003,111,"боевик","США, Япония"],
  [86326,"Счастливое число Слевина",2005,110,"триллер","США, Канада, Великобритания, Германия"],
  [681849,"Лучшее предложение",2012,131,"триллер","Италия"],
  [838,"Человек-паук",2002,121,"фантастика","США"],
  [4996,"Общество мертвых поэтов",1989,128,"драма","США"],
  [596125,"Гонка",2013,123,"спорт","Великобритания, США"],
  [63991,"Пираты Карибского моря: Сундук мертвеца",2006,151,"фэнтези","США"],
  [664,"Семьянин",2000,125,"фэнтези","США"],
  [7226,"Догвилль",2003,171,"триллер","Дания, Нидерланды, Швеция, Германия, Великобритания, Франция, Финляндия, Норвегия, Италия"],
  [5502,"Назад в будущее 2",1989,108,"фантастика","США"],
  [14349,"Такси",1998,89,"боевик","Франция"],
  [692861,"Исчезнувшая",2014,149,"триллер","США"],
  [3707,"Страсти Христовы",2004,127,"драма","США"],
  [6889,"Гнев",2004,146,"боевик","США, Великобритания"],
  [738,"Жизнь Дэвида Гейла",2002,130,"триллер","Великобритания, Германия, Испания, США"],
  [61237,"Железный человек",2008,126,"фантастика","США, Канада"],
  [469,"Однажды в Америке",1983,229,"драма","Италия, США"],
  [327,"Крестный отец 2",1974,202,"драма","США"],
  [5430477,"Человек-бензопила. Фильм: История Резе",2025,100,"аниме","Япония"],
  [437410,"Темный рыцарь: Возрождение легенды",2012,165,"фантастика","США, Великобритания"],
  [3561,"Дневник памяти",2004,124,"мелодрама","США"],
  [5457899,"Дикий робот",2024,102,"мультфильм","США, Япония"],
  [386,"Чужой",1979,116,"ужасы","Великобритания, США"],
  [6385370,"Одиссея",2026,173,"фэнтези","США, Великобритания, Новая Зеландия, Канада, Исландия"],
  [195434,"Старикам тут не место",2007,122,"триллер","США"],
  [104938,"В погоне за счастьем",2006,117,"драма","США"],
  [970882,"Дангал",2016,161,"драма","Индия"],
  [81555,"Загадочная история Бенджамина Баттона",2008,166,"драма","США"],
  [12198,"Игра",1997,129,"триллер","США"],
  [1965,"Время убивать",1996,150,"триллер","США"],
  [6006,"Мадагаскар",2005,86,"мультфильм","США, Канада, Великобритания"],
  [8228,"Призрак в доспехах",1995,82,"аниме","Япония"],
  [627,"Изгой",2000,143,"драма","США"],
  [5003510,"F1",2025,155,"драма","США"],
  [455194,"Пленницы",2013,153,"триллер","США"],
  [395,"Шестое чувство",1999,107,"детектив","США"],
  [8408,"Гарри Поттер и Кубок огня",2005,157,"фэнтези","Великобритания, США"],
  [278522,"Хоббит: Нежданное путешествие",2012,169,"фэнтези","Новая Зеландия, США"],
  [841081,"Ла-Ла Ленд",2016,128,"мюзикл","США, Гонконг"],
  [5167,"Эффект бабочки",2003,113,"фантастика","США, Канада"],
  [371,"Спасти рядового Райана",1998,169,"военный","США"],
  [4695,"Лицо со шрамом",1983,170,"драма","США"],
  [470553,"Прислуга",2011,146,"драма","США, Индия"],
  [350,"Славные парни",1990,140,"драма","США"],
  [775276,"Зверополис",2016,108,"мультфильм","США"],
  [723,"Планета Ка-Пэкс",2001,120,"фантастика","Германия, США"],
  [7144323,"Боб Тревино поставил лайк",2024,101,"драма","США"],
  [441,"Принцесса Мононоке",1997,133,"аниме","Япония"],
  [647671,"Охота",2012,115,"драма","Дания, Швеция"],
  [1091,"Люди в чёрном",1997,98,"фантастика","США"],
  [102124,"Пираты Карибского моря: На краю света",2007,169,"приключения","США"],
  [86621,"Бесподобный мистер Фокс",2009,87,"мультфильм","США"],
  [944098,"Три билборда на границе Эббинга, Миссури",2017,115,"драма","Великобритания, США"],
  [399,"Храброе сердце",1995,178,"история","США"],
  [8366,"Нечто",1982,109,"ужасы","США, Канада"],
  [382,"Американская история X",1998,119,"драма","США"],
  [539,"Умница Уилл Хантинг",1997,126,"драма","США"],
  [89515,"Гарри Поттер и Принц-полукровка",2009,153,"фэнтези","Великобритания, США"],
  [5582129,"Рокки — это я",2026,128,"биография","США"],
  [835086,"Ford против Ferrari",2019,152,"биография","США"],
  [485311,"Король говорит!",2010,118,"драма","США, Великобритания"],
  [233084,"Творение Господне",2004,110,"драма","США"],
  [47015,"Убить Билла 2",2004,137,"боевик","США"],
  [406,"Чужие",1986,137,"ужасы","Великобритания, США"],
  [683999,"Отель «Гранд Будапешт»",2014,100,"комедия","США, Германия"],
  [5059,"Знакомьтесь, Джо Блэк",1998,178,"мелодрама","США"],
  [75871,"Олдбой",2003,120,"триллер","Корея Южная"],
  [628328,"Ведьмин лес",2026,130,"мультфильм","Великобритания, США, Канада"],
  [394,"Бешеные псы",1991,100,"криминал","США"],
  [5928,"Один дома 2: Затерянный в Нью-Йорке",1992,119,"комедия","США"],
  [81512,"Самый быстрый Indian",2005,127,"драма","Новая Зеландия, Япония, США"],
  [409,"Сияние",1980,144,"триллер","США, Великобритания"],
  [355,"Пианист",2002,149,"драма","Франция, Польша, Великобритания, Германия"],
  [4540126,"Дюна: Часть вторая",2024,166,"фантастика","США, Канада, ОАЭ, Венгрия, Италия, Новая Зеландия, Иордания, Гамбия"],
  [5105855,"Одна жизнь",2023,109,"драма","Великобритания, Чехия, Австралия, США"],
  [81733,"Гордость и предубеждение",2005,129,"драма","Великобритания, Франция, США"],
  [864138,"Лев",2016,118,"драма","Австралия, Великобритания, США, Индия"],
  [4384109,"Белая птица: Новое чудо",2023,121,"драма","США"],
  [645276,"Лекарь: Ученик Авиценны",2013,155,"приключения","Германия"],
  [1402937,"Артур, ты король",2024,107,"драма","США, Канада"],
  [4502606,"Поток",2024,85,"мультфильм","Латвия, Бельгия, Франция"],
  [722951,"Чудо",2017,113,"драма","США, Гонконг, Канада"],
  [260162,"Далласский клуб покупателей",2013,118,"драма","США"],
  [1048334,"Джокер",2019,122,"драма","США, Канада, Австралия"],
  [610,"Билли Эллиот",2000,110,"драма","Великобритания, Франция"],
  [6144,"Реальная любовь",2003,129,"мелодрама","Великобритания, Франция, США"],
  [102198,"Иллюзионист",2005,110,"драма","США, Чехия"],
  [1103852,"Укрась прощальное утро цветами обещания",2018,115,"аниме","Япония"],
  [354,"Апокалипсис сегодня",1979,194,"военный","США"],
  [5452393,"Граф Монте-Кристо",2024,178,"триллер","Франция, Бельгия"],
  [5492,"Вечное сияние чистого разума",2004,108,"мелодрама","США"],
  [958722,"Твоё имя",2016,110,"аниме","Япония"],
  [635772,"Игра в имитацию",2014,114,"биография","США"],
  [666,"Форсаж",2001,106,"боевик","США, Германия"],
  [7466,"Бронкская история",1993,121,"драма","США"],
  [645118,"Головоломка",2015,95,"мультфильм","США"],
  [494,"Другие",2001,101,"ужасы","Испания, Франция, США"],
  [351,"Красота по-американски",1999,122,"драма","США"],
  [57004,"Игрушка",1976,95,"драма","Франция"],
  [495518,"Один день",2011,103,"драма","США, Великобритания"],
  [2494,"Казино",1995,171,"драма","США, Франция"],
  [348,"Эта замечательная жизнь",1947,130,"фэнтези","США"],
  [442568,"Воин",2011,140,"драма","США"],
  [589290,"Бегущий по лезвию 2049",2017,164,"фантастика","США, Канада, Испания"],
  [463694,"Землетрясение",2010,139,"драма","Китай, Гонконг"],
  [126196,"Жизнь других",2006,137,"драма","Германия, Франция"],
  [1134493,"Звук свободы",2023,131,"драма","Мексика, США"],
  [880,"Чего хотят женщины",2000,127,"мелодрама","США"],
  [485261,"Убойные каникулы",2010,89,"комедия","Канада, Великобритания, США, Индия"],
  [507,"Терминатор",1984,108,"фантастика","США, Великобритания"],
  [527,"День сурка",1993,101,"фэнтези","США"],
  [3793,"Константин: Повелитель тьмы",2005,121,"фэнтези","США, Германия"],
  [439,"Город бога",2002,130,"драма","Бразилия, Франция"],
  [39259,"Профессионал",1981,108,"боевик","Франция"],
  [1219177,"Человек-паук: Паутина вселенных",2023,140,"мультфильм","США"],
  [281251,"Мальчик в полосатой пижаме",2008,94,"драма","Великобритания, США"],
  [4871,"Запах женщины",1992,156,"драма","США"],
  [252641,"Хранители",2009,162,"фантастика","США"],
  [14288,"Васаби",2001,94,"криминал","Франция, Япония"],
  [694633,"Хоббит: Битва пяти воинств",2014,144,"фэнтези","Новая Зеландия, США"],
  [4948870,"Сплетение судеб",2023,121,"драма","Франция, Канада, Италия, Бельгия"],
  [335,"Мементо",2000,113,"триллер","США"],
  [276762,"Гарри Поттер и Дары Смерти: Часть I",2010,146,"фэнтези","Великобритания, США"],
  [505851,"Грань будущего",2014,113,"фантастика","США, Канада"],
  [568289,"Богемская рапсодия",2018,134,"биография","Великобритания, США"],
  [409424,"Дюна",2021,155,"фантастика","США, Канада, Венгрия"],
  [330,"Касабланка",1942,103,"драма","США"],
  [344,"Психо",1960,109,"триллер","США"],
  [358,"Таксист",1976,114,"триллер","США"],
  [403,"Бегущий по лезвию",1982,117,"фантастика","США, Великобритания"],
  [397,"Амадей",1984,160,"драма","США, Франция"],
  [391,"Заводной апельсин",1971,137,"фантастика","Великобритания, США"],
  [8125,"Красотка",1990,115,"мелодрама","США"],
  [8221,"Мой сосед Тоторо",1988,86,"аниме","Япония"],
  [49684,"Ходячий замок",2004,119,"аниме","Япония"],
  [8335,"Легенда о пианисте",1998,120,"драма","Италия"],
  [2443,"Вспомнить всё",1990,113,"фантастика","США, Мексика"],
  [263531,"Мстители",2012,137,"фантастика","США"],
  [1309570,"Человек-паук: Нет пути домой",2021,148,"фантастика","США"],
  [1047883,"Однажды в… Голливуде",2019,161,"драма","США, Великобритания, Китай"],
  [1236063,"Довод",2020,150,"фантастика","Великобритания, США"],
  [1199100,"Главный герой",2021,115,"фантастика","США, Канада"],
  [2441,"Основной инстинкт",1992,127,"триллер","Франция, США, Великобритания"],
  [414,"Огни большого города",1931,87,"комедия","США"],
  [431,"Великий диктатор",1940,125,"драма","США"],
  [515,"На игле",1995,93,"драма","Великобритания, США"],
  [2950,"Пробуждение",1990,121,"драма","США"],
  [1990,"На гребне волны",1991,117,"боевик","Япония, США"],
  [461,"Разговор",1974,113,"триллер","США"],
  [5198,"Кошмар на улице Вязов",1984,92,"ужасы","США"],
  [1267348,"Джон Уик 4",2023,169,"боевик","США, Германия"],
  [590286,"Бэтмен",2022,176,"детектив","США"],
  [822709,"Тор: Рагнарёк",2017,130,"фантастика","США"],
  [470178,"Аквамен",2018,143,"фэнтези","США"],
  [686898,"Оно 2",2019,169,"ужасы","США, Канада"],
  [1071383,"Мальчик и птица",2023,124,"аниме","Япония"],
  [804662,"Круэлла",2021,134,"комедия","США, Великобритания, Канада, Ирландия"],
  [807339,"Маленькие женщины",2019,135,"драма","США"],
  [627299,"Рокетмен",2019,121,"биография","Великобритания, США, Канада"],
  [1007049,"Аладдин",2019,128,"мюзикл","США, Великобритания, Австралия"],
  [903831,"Холодное сердце 2",2019,103,"мультфильм","США"],
  [920265,"Человек-паук: Через вселенные",2018,117,"мультфильм","Канада, США"],
  [988782,"Ральф против интернета",2018,112,"мультфильм","США, Сингапур"],
  [88173,"Алита: Боевой ангел",2019,121,"фантастика","США, Япония"],
  [1347949,"Истребитель демонов: Поезд «Бесконечный»",2020,117,"аниме","Япония"],
  [1846,"Небесный замок Лапута",1986,124,"аниме","Япония"],
  [408,"Новые времена",1936,87,"драма","США"],
  [6466,"Лабиринт",1986,101,"мюзикл","Великобритания, США"],
  [656,"Любовное настроение",2000,98,"драма","Гонконг"],
  [17475,"Горец",1986,116,"фэнтези","Великобритания, США"],
  [772380,"Рождественские хроники",2018,104,"комедия","США"],
  [104927,"Отпуск по обмену",2006,136,"мелодрама","США"],
  [38905,"Чарли и шоколадная фабрика",2005,115,"фэнтези","США"],
  [453406,"Безумный Макс: Дорога ярости",2015,120,"боевик","Австралия, США"],
  [146421,"Особые приметы: красавчик",1983,95,"комедия","Италия"],
  [232785,"Господин Никто",2009,138,"фантастика","Бельгия, Германия, Канада, Франция, Великобритания, Люксембург, США"],
  [464484,"Облачный атлас",2012,172,"фантастика","США, Германия, Гонконг, Сингапур"],
  [489414,"Zомбилэнд: Контрольный выстрел",2019,99,"ужасы","США"],
  [496849,"Малефисента",2014,97,"фэнтези","США, Канада, Великобритания"],
  [504465,"Полночь в Париже",2011,94,"фэнтези","США, Испания"],
  [577673,"Место под соснами",2012,140,"триллер","США"],
  [585340,"Римские приключения",2012,112,"мелодрама","США, Италия, Испания"],
  [768561,"К звёздам",2019,123,"фантастика","США, Китай, Бразилия"],
  [780470,"Инферно",2016,121,"боевик","Венгрия, США"],
  [826373,"Дело Ричарда Джуэлла",2019,131,"драма","США"],
  [837737,"Сиротский Бруклин",2019,144,"драма","США"],
  [840372,"Шазам!",2019,132,"фэнтези","США, Канада"],
  [841636,"Дамбо",2019,112,"фэнтези","Великобритания, Канада, Австралия, США"],
  [843479,"Фантастические твари: Преступления Грин-де-Вальда",2018,134,"фэнтези","Великобритания, США"],
  [846824,"История игрушек 4",2019,100,"мультфильм","США"],
  [843859,"Капитан Марвел",2019,123,"фантастика","США, Австралия"],
  [916498,"Малефисента: Владычица тьмы",2019,119,"фэнтези","США"],
  [925389,"Арахисовый сокол",2019,97,"драма","США"],
  [938644,"Фаворитка",2018,119,"драма","Великобритания, Ирландия, США"],
  [957883,"Звук металла",2019,120,"драма","США, Бельгия"],
  [952241,"Бамблби",2018,114,"фантастика","США, Китай"],
  [994864,"Покемон. Детектив Пикачу",2019,104,"фантастика","США, Япония"],
  [1005878,"Король Лев",2019,118,"мультфильм","США, Великобритания, Кения"],
  [1008445,"Человек-паук: Вдали от дома",2019,129,"фантастика","США, Чехия, Австралия, Канада, Италия"],
  [1009784,"Апгрейд",2018,100,"фантастика","Австралия, США"],
  [1025082,"Терминатор: Тёмные судьбы",2019,128,"фантастика","США, Китай"],
  [1043955,"Крид 2",2018,130,"боевик","США"],
  [1044601,"Стекло",2019,129,"фантастика","США, Китай"],
  [1048255,"Доктор Сон",2019,152,"триллер","Канада, США"],
  [1080513,"Вперёд",2019,102,"мультфильм","США, Япония"],
  [1108494,"Семья по-быстрому",2018,118,"драма","США"],
  [1108556,"Просто помиловать",2019,137,"биография","США"],
  [1112539,"Джуманджи: Новый уровень",2019,123,"фэнтези","США, Канада, Великобритания"],
  [1142526,"Наркокурьер",2018,116,"триллер","США, Канада"],
  [693730,"Люди в чёрном: Интернэшнл",2019,114,"фантастика","США, Китай"],
  [718222,"Звёздные войны: Скайуокер. Восход",2019,141,"фантастика","США, Великобритания"],
  [726805,"Красивый, плохой, злой",2018,110,"триллер","США"],
  [829407,"ЛЕГО Фильм 2",2019,107,"мультфильм","Дания, Норвегия, Австралия, США"],
  [840045,"Годзилла 2: Король монстров",2019,132,"фантастика","США, Япония, Китай"],
  [922029,"Щегол",2019,149,"драма","США"],
  [934282,"Ангелы Чарли",2019,118,"боевик","США, Китай, Германия"],
  [958464,"Опасные секреты",2019,112,"триллер","Великобритания, США, Китай, Канада"],
  [975292,"Щелкунчик и четыре королевства",2018,99,"фэнтези","Канада, США, Великобритания"],
  [1008408,"Камуфляж и шпионаж",2019,102,"мультфильм","США"],
  [1012431,"Люди Икс: Тёмный Феникс",2019,113,"фантастика","США"],
  [1040441,"Angry Birds 2 в кино",2019,97,"мультфильм","США, Финляндия"],
  [1041723,"Волшебный парк Джун",2019,85,"мультфильм","США, Испания"],
  [1044981,"Рождённый стать королём",2019,120,"фэнтези","Великобритания, США"],
  [1108415,"Дора и Затерянный город",2019,102,"фэнтези","США, Австралия, Великобритания"],
  [1115125,"Хороший лжец",2019,109,"драма","Великобритания, США"],
  [1118427,"Потерянное звено",2019,93,"мультфильм","США, Канада, Нидерланды, Япония"],
  [1143927,"Али, рули!",2019,93,"боевик","США"],
  [1209736,"Жил-был Дэдпул",2018,124,"комедия","США"]
].filter(([, ,year, , ,country])=>country&&Number.isInteger(year)&&
    (year<=1990||!/(росси|рф|russia)/i.test(country)))
  .map(([id,title,year,minutes,genre,country],i)=>({id,title,year,minutes,genre,country,rank:i+1,
    keywords:id===409?'Стивен Кинг Стэнли Кубрик The Shining Stephen King Stanley Kubrick':''}));

;
'use strict';
// Drafts stay on this device until explicit submission. The TV feed supplies published screenings.
const filmPlan=(()=>{
  const {day,now}=derbyVisit;
  const minute=60000, minimum=5000, key='derby:cinema-plan:v1';
  const times=[{room:2,first:780,last:1320},{room:1,first:1260,last:1260},
    null,null,null,{room:2,first:960,last:1320},{room:2,first:780,last:1320}];
  function inWindow(room,date,time){
    const window=times[new Date(date).getUTCDay()];
    return !!window&&window.room===room&&time>=window.first&&time<=window.last&&time%30===0;
  }
  const normal=value=>String(value||'').toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9+]+/g,' ').trim();
  const byId=id=>filmCatalogue.find(f=>f.id===id);
  // Holds from the TV feed or an earlier booking still occupy a slot.
  const pausedTitles=new Set(["зеленаякнига","джентльмены","приключенияпаддингтона2","волксуоллстрит","достатьножи","делохрабрых","паразиты","пожары","отельмумбаипротивостояние","какпрогулятьшколуспользой","опаснаяиграслоун","амели","приключенияреми","мотылек","работабезавторства","невидимыйгость","большаяигра","ученикчудовища","иллюзияобмана","невремяумирать","семейкакрудсновоселье","хатикосамыйверныйдруг","12летрабства","областитьмы","невозможное","векадалин","девчата","собачьесердце","операцияыидругиеприключенияшурика","бриллиантоваярука","бесславныеублюдки","кавказскаяпленницаилиновыеприключенияшурика","идиисмотри","приключенияшерлокахолмсаидоктораватсонасобакабаскервилей","азориздесьтихие","12стульев","шерлокхолмсидокторватсонзнакомство","киндзадза","летятжуравли","холодноелетопятьдесяттретьего","шерлокхолмсидокторватсонкроваваянадпись","мимино","вечеранахутореблиздиканьки","неможетбыть","судьбачеловека","самаяобаятельнаяипривлекательная","белоесолнцепустыни","приключенияшерлокахолмсаидоктораватсонаохотанатигра","жестокийроманс","афоня","вокзалдлядвоих","приключенияшерлокахолмсаидоктораватсонакорольшантажа","ваминеснилось","1917","какприручитьдракона3"]);
  const titleIndex=new Map(filmCatalogue.map(f=>[normal(f.title),f]));
  const stamp=t=>t.date+t.mins*minute;
  const toText=(s,len)=>typeof s==='string'?s.trim().slice(0,len):'';
  function hallNumber(label){
    const digits=label.match(/\d+/g);
    return digits?.length===1 && [1,2].includes(+digits[0])? +digits[0]:0;
  }
  function parseShows(rows){
    if(!Array.isArray(rows))throw Error('Missing screenings');
    const shows=[];
    for(const r of rows.slice(0,300)){
      const title=toText(r?.title,130),start=Date.parse(r?.start),minutes=Number(r?.minutes);
      if(!(r?.enabled===true||r?.enabled===1)||!title||!Number.isFinite(start)||!Number.isSafeInteger(minutes)||minutes<=0||minutes>720)continue;
      const t=now(new Date(start)),room=toText(r.room,50),film=titleIndex.get(normal(title));
      const begins=stamp(t);
      const hidden=!film&&pausedTitles.has(normal(title).replace(/ /g,''));
      const id='m'+begins+'-'+hallNumber(room)+'-'+shows.length;
      shows.push({id,title:hidden?'':title,...(hidden?{hidden:true}:{}),date:t.date,time:t.mins,start:begins,end:begins+minutes*minute,minutes,room,
        hall:hallNumber(room),filmId:film?.id,info:hidden?'':toText(r.info,220)});
    }
    return shows.sort((a,b)=>a.start-b.start);
  }
  function visible(shows,clock){
    const upcoming=shows.filter(s=>!s.hidden&&s.end>stamp(clock)&&s.date>=clock.date);
    return upcoming.filter(s=>s.date===upcoming[0]?.date);
  }
  function activeGames(games,clock,saved){
    const list=games.filter(g=>g.date>=clock.date&&g.end>stamp(clock));
    if(!list.length)return [];
    const nearest=list.filter(g=>g.date===list[0].date);
    return nearest.filter(g=>saved.has(g.id)).concat(nearest.filter(g=>!saved.has(g.id)));
  }
  function options(film,clock,shows,room=0){
    const out=[];
    for(let d=0;d<=15;d++){
      const date=clock.date+d*day,window=times[new Date(date).getUTCDay()];
      if(!window || room&&room!==window.room)continue;
      const slots=[];
      for(let time=window.first;time<=window.last;time+=30){
        if(!derbyVisit.future(date,time,clock))continue;
        const start=date+time*minute,end=start+duration(film)*minute;
        if(shows.some(s=>(!s.hall||s.hall===window.room) && s.start<end && start<s.end))continue;
        slots.push(time);
      }
      if(slots.length)out.push({room:window.room,date,slots});
    }
    return out;
  }
  function cleanCart(cart){
    const result={};
    for(const dish of menuItems){
      const qty=cart?.[dish.id];
      if(Number.isSafeInteger(qty)&&qty>0&&qty<=99)result[dish.id]=qty;
    }
    return result;
  }
  const total=cart=>menuItems.reduce((sum,d)=>sum+(cart?.[d.id]||0)*d.price,0);
  const duration=film=>Math.max(90,film.minutes);
  function selectedTables(d){
    const hall=d.room===1?hallTables:hallTwoTables;
    const valid=new Set(Array.isArray(d.tables)?d.tables:[]);
    const ids=hall.filter(t=>valid.has(t.id)&&(!d.guests||d.guests>4||!t.cap||t.cap>=d.guests)).map(t=>t.id);
    // Migrate old drafts too, including a party reduced from 5+ to 1–4.
    return d.guests>4?ids:ids.slice(0,1);
  }
  function clean(d){
    if(!d||!byId(d.filmId)||![1,2].includes(d.room)||!Number.isInteger(d.date)||d.date%day||
       !Number.isInteger(d.time)||(d.guests!==null&&!derbyVisit.validParty(d.guests,true)))return null;
    if(!inWindow(d.room,d.date,d.time))return null;
    return {filmId:d.filmId,room:d.room,date:d.date,time:d.time,guests:d.guests,
      tables:selectedTables(d),
      tableDuration:bookingDemo.lengths.includes(d.tableDuration)?d.tableDuration:null,
      cart:cleanCart(d.cart)};
  }
  function read(){
    try{
      const data=JSON.parse(demoStorage.getItem(key));
      const d=clean(data);
      if(d&&data.partyChosen!==true)d.guests=null;
      return d;
    }catch{return null}
  }
  function save(d){
    try{
      if(!d)demoStorage.removeItem(key);
      else{
        const safe=clean(d);
        if(!safe)return false;
        demoStorage.setItem(key,JSON.stringify({...safe,partyChosen:derbyVisit.validParty(safe.guests,true)}));
      }
      return true;
    }catch{return false}
  }
  function timeFits(d,clock,shows){
    return options(byId(d.filmId),clock,shows,d.room).some(v=>v.date===d.date&&v.slots.includes(d.time));
  }
  function tableList(d,clock){
    return (d.room===1?hallTables:hallTwoTables).map(t=>({...t,
      free:visits.table(t,d.date,d.room,d.time,duration(byId(d.filmId)),d.guests<=4?d.guests:1)==='free'}));
  }
  function review(d,clock,shows){
    const due=total(d.cart),remaining=Math.max(0,minimum-due);
    const available=tableList(d,clock).filter(t=>t.free&&d.tables.includes(t.id));
    const seats=available.reduce((s,t)=>s+t.cap,0);
    const tables=derbyVisit.validParty(d.guests,true)&&available.length>0&&(d.guests>4||d.tables.length===1)&&available.length===d.tables.length&&(d.room===2||seats>=d.guests);
    const validTime=timeFits(d,clock,shows);
    return {seats,tables,due,remaining,validTime,complete:tables&&validTime&&!remaining};
  }
  return {byId,inWindow,normal,parseShows,visible,activeGames,options,cleanCart,minimum,duration,total,timeFits,review,tableList,read,save};
})();

;
'use strict';
let shows=[], feedState='loading', readingScreen=false, programmeType='all', rotation=0;
let filmTerm='', genre='', nextChoice=null, filmScroll=0, cartTerm='',orderGroup=-1;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const runtime=m=>(m>=60?Math.floor(m/60)+' ч ':'')+(m%60?m%60+' мин':'');
const artwork=(id,lazy=true)=>imageFor(id?'f'+id:'cine',240,360,lazy);
const filmLink=(day,type)=>'#schedule/'+day+(type==='all'?'':'/'+type);
const cinemaLink='#schedule/0/cinema',catalogueLink='#films';
const localTime=(s,t)=>future(s.date,s.time,t)?timeText(s.time):'Идёт';
function programmeRows(){
  const list=filmPlan.activeGames(games,clock,starred),films=filmPlan.visible(shows,clock);
  const g=list[rotation%list.length],s=films[rotation%films.length];
  const sport=g?'<div class="strip-game"><a class="strip" href="'+filmLink((g.date-clock.date)/day,'sport')+'" aria-label="Спорт, '+esc(whenGame(g))+', '+esc(g.title)+'">'+
    '<span class="strip-art arena '+g.sport+'"></span><span class="strip-time">'+(g.date===clock.date?'':"<small>"+when(g.date)+"</small>")+localTime(g,clock)+'</span>'+
    '<strong>'+esc(g.title)+'</strong></a>'+favorite(g)+'</div>':'';
  const cinema=s?'<a class="strip strip-film" href="'+cinemaLink+'" aria-label="Кино, '+timeText(s.time)+', '+esc(s.title)+'">'+
    '<span class="strip-art">'+artwork(s.filmId,false)+'</span><span class="strip-time">'+(s.date===clock.date?'':'<small>'+when(s.date)+'</small>')+localTime(s,clock)+'</span>'+
    '<strong>'+esc(s.title)+'</strong><span class="cine-type">Кино</span></a>':'';
  return (sport+cinema||'<p class="guide">'+emptyProgramme()+'</p>')+(feedState==='cached'?'<small class="programme-copy">Сохранённая афиша</small>':'');
}
function rotateProgramme(){
  if(page!=='home'||document.hidden||modal.open||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const rows=byId('programme');
  if(!rows||rows.matches(':focus-within,:active')||rows.matches(':hover')&&matchMedia('(hover:hover)').matches)return;
  if(filmPlan.activeGames(games,clock,starred).length<2 && filmPlan.visible(shows,clock).length<2)return;
  rotation++;
  rows.innerHTML=programmeRows();
  drawIcons(rows);
}
function agendaTabs(){
  return '<div class="view-tabs" aria-label="Разделы афиши">'+[['all','Все'],['sport','Спорт'],['cinema','Кино']].map(([value,label])=>
    '<a href="'+filmLink(filter,value)+'" '+(value===programmeType?'aria-current="page"':'')+'>'+label+'</a>').join('')+'</div>';
}
function showRow(s){
  return '<button class="screening" type="button" aria-haspopup="dialog" data-show="'+s.id+'">'+artwork(s.filmId)+
    '<span><small>'+(s.published?'Кино':'Пробный сеанс')+' · '+(s.date===clock.date?localTime(s,clock):readable(s.date)+', '+timeText(s.time))+'</small><strong>'+esc(s.title)+'</strong>'+
    '<span>'+[esc(s.room),runtime(s.minutes)].filter(Boolean).join(' · ')+'</span></span></button>';
}
function showScreening(s){
  if(!s||s.hidden)return render(true);
  const planned=future(s.date,s.time);
  if(!s.published)try{demoStorage.setItem('derby:screening:v1',JSON.stringify({start:s.start,duration:filmPlan.duration(s),hall:s.hall}))}catch{}
  const link=s.published?eventBooking(s):planned&&[1,2].includes(s.hall)&&bookingDemo.startOptions.includes(s.time)?
    book('Выбрать стол к '+timeText(s.time),{...s,duration:filmPlan.duration(s),screening:true}):'';
  showDialog(s.title,'<div class="show-poster">'+artwork(s.filmId,false)+'</div>'+
    (s.info?'<p>'+esc(s.info)+'</p>':'')+
    '<div class="facts"><div><span>'+readable(s.date)+'</span><strong>'+timeText(s.time)+' · '+runtime(s.minutes)+'</strong></div>'+
    (s.room?'<div><span>Где</span><strong>'+esc(s.room)+'</strong></div>':'')+'</div>'+link);
}
function cinemaListings(){
  const screenings=shows.filter(s=>!s.hidden&&s.end>clock.date+clock.mins*60000&&s.date>=clock.date);
  const notice=feedState==='failed'?'Расписание показов сейчас недоступно.':feedState==='loading'?'Обновляем расписание…':'Пока нет запланированных показов.';
  return screenings.length?'<h2 class="day-name">Ближайшие показы</h2>'+screenings.map(showRow).join(''):'<p class="cinema-note" role="status">'+notice+'</p>';
}
function catalogueAction(){
  const v=derbyVisit.readDraft();
  const link=v&&v.guests&&!v.screening&&future(v.date,v.start,clock)?visitFilms:catalogueLink;
  return '<a class="cinema-cta" href="'+link+'"><strong>Выбрать фильм</strong><span>'+filmCatalogue.length+' фильмов · Залы №1 и №2</span></a>';
}
// The offer is part of the current draft. It never submits or changes the start time.
const visitFilms='#films/visit';
function visitStrip(v,back,label){
  if(!v)return '';
  const tables=visits.posTables(v),start=v.start??v.time;
  return '<a class="visit-strip" href="'+back+'"><span><strong>'+readable(v.date)+' · '+timeText(start)+' – '+endText({start,duration:v.duration})+'</strong>'+
    '<small>Зал №'+v.room+(tables.length?(tables.length===1?' · Стол №':' · Столы №')+tables.join(', '):'')+
    (v.guests?' · '+guestLabel(v.guests):'')+'</small></span><b>'+label+'</b></a>';
}
function filmFitsVisit(f,v,cur=now()){
  const start=v.date+v.start*60000,end=start+filmPlan.duration(f)*60000;
  return !v.screening&&future(v.date,v.start,cur)&&v.date<=cur.date+15*day&&filmPlan.inWindow(v.room,v.date,v.start)&&
    !shows.some(s=>(!s.hall||s.hall===v.room)&&s.start<end&&s.end>start);
}
function visitOffer(v,compact=false,hasFood=false){
  const at=v.date+v.start*60000;
  const assigned=shows.find(s=>(!s.hall||s.hall===v.room)&&s.end>at&&s.start<at+90*60000);
  const allow=!v.screening&&!assigned&&filmPlan.inWindow(v.room,v.date,v.start);
  const hours=v.room===1?'В зале №1 свой фильм можно заказать в понедельник в 21:00.':
    'В зале №2 свой фильм можно заказать в пятницу с 16:00, в субботу и воскресенье с 13:00. Последнее начало в 22:00.';
  const booked=assigned?.hidden?'В это время зал занят для показа.':assigned?'В '+timeText(assigned.time)+' запланирован показ «'+esc(assigned.title)+'».':v.screening?'Стол выбран к сеансу.':'';
  const hint=allow?'Свой фильм — при предзаказе от 5 000 ₽ на компанию.':
    (booked||hours)+' Выберите фильм, чтобы посмотреть другие часы и залы.';
  const small=allow?'Для своего фильма нужен предзаказ от 5 000 ₽.':
    (booked||'Для фильма нужно другое время или зал.');
  const action=(path,attr,text,icon)=>{
    const label=symbol(icon)+'<span>'+text+'</span>';
    return compact?'<button type="button" class="outlined" '+attr+'>'+label+'</button>':
      '<a class="outlined" href="'+path+'" '+attr+'>'+label+'</a>';
  };
  return '<div class="visit-offer">'+(compact?'':'<h3>Хотите выбрать фильм и заказать блюда?</h3>')+
    '<div class="visit-actions">'+action(visitFilms,'data-visit-films','Выбрать фильм','screen')+
    action('#food','data-visit-food',hasFood?'Добавить блюда':'Выбрать блюда','cutlery')+
    '</div><p>'+(compact?small:hint)+'</p></div>';
}
function visitContext(){return route===visitFilms?checkout.draft():null}
function cataloguePlan(){
  return filmPlan.read()?'<a href="#filmplan">План визита</a>':'<small class="film-rule">Предзаказ от 5&nbsp;000&nbsp;₽</small>';
}
function filmCataloguePage(){
  const v=visitContext();
  if(route===visitFilms&&!v)return '<a class="gold action" href="'+(filmPlan.read()?'#filmplan':'#preorder')+'">Вернуться к заказу</a>';
  const genres=[...new Set(filmCatalogue.map(f=>f.genre))].sort((a,b)=>a.localeCompare(b,'ru'));
  return '<div class="section-title page-heading"><h1>Выбрать фильм</h1>'+(v?'<a href="#preorder">Без фильма</a>':'<a href="'+cinemaLink+'">Киноафиша</a>')+'</div>'+
    (v?visitStrip(v,'#preorder','К столу')+'<p class="film-rule visit-min" id="visit-availability"></p>':'')+
    '<div class="film-tools"><label class="find">'+symbol('search')+'<input type="search" id="film-search" aria-label="Найти фильм" placeholder="Найти фильм" maxlength="80" value="'+esc(filmTerm)+'"></label>'+
    '<label class="genre"><select id="genre" aria-label="Жанр"><option value="">Все жанры</option>'+genres.map(g=>'<option value="'+esc(g)+'" '+(genre===g?'selected':'')+'>'+esc(g[0].toUpperCase()+g.slice(1))+'</option>').join('')+'</select></label></div>'+
    '<div class="section-title catalogue"><span id="film-count" aria-live="polite"></span><span id="catalogue-draft">'+(v?'<a href="#reserve?from=preorder&amp;draft=1">Изменить время</a>':cataloguePlan())+'</span></div>'+
    '<div class="films" id="film-grid"></div><p class="guide credits">Подборка Derby · 300 фильмов. Информация о фильмах и постеры — <a href="https://www.kinopoisk.ru/" target="_blank" rel="noopener noreferrer">Кинопоиск</a>. Наличие фильма в каталоге не гарантирует показ.</p>';
}
function fillFilms(){
  const v=visitContext(),cur=now();
  if(route===visitFilms&&!v)return;
  const words=filmPlan.normal(filmTerm).split(' ');
  const fits=v?filmCatalogue.filter(f=>filmFitsVisit(f,v,cur)):filmCatalogue;
  const pool=fits.length?fits:filmCatalogue;
  if(v)byId('visit-availability').textContent=fits.length?
    'Предзаказ от 5 000 ₽ на компанию. Длительность брони зависит от фильма.':
    'На это время свой фильм заказать нельзя. Выберите фильм и посмотрите свободные часы в обоих залах. Стол и время сохранятся до подтверждения переноса.';
  const filmList=pool.filter(f=>(!genre||f.genre===genre)&&words.every(w=>filmPlan.normal(f.title+' '+f.year+' '+(f.keywords||'')).includes(w)));
  byId('film-count').textContent=filmList.length+' из '+pool.length;
  byId('film-grid').innerHTML=filmList.length?filmList.map(f=>
    '<button type="button" class="tile" data-film="'+f.id+'" aria-haspopup="dialog">'+
    '<span class="poster">'+artwork(f.id)+'<span>'+f.rank+'</span></span><strong>'+esc(f.title)+'</strong><small>'+f.year+' · '+runtime(f.minutes)+'</small></button>').join(''):
    '<div class="no-results"><p>Фильмы не найдены.</p><button class="draft-action" type="button" data-clear-films>Сбросить фильтры</button></div>';
}
function showFilm(id,edit=false){
  const film=filmPlan.byId(id);
  if(!film)return;
  const v=visitContext(),d=filmPlan.read();
  const note=film.id===409?'<p>Стэнли Кубрик · По роману Стивена Кинга</p>':'';
  if(route===visitFilms&&!v)return render();
  if(v&&filmFitsVisit(film,v)){
    const until=endText({start:v.start,duration:filmPlan.duration(film)});
    nextChoice={film,room:v.room,date:v.date,time:v.start,visit:v};
    return showDialog(film.title,'<div class="film-head">'+artwork(id,false)+'<div><strong>'+film.year+' · '+runtime(film.minutes)+'</strong>'+note+
      '<p>'+readable(v.date)+' · '+timeText(v.start)+' – '+until+'</p><p>Зал №'+v.room+' · Стол №'+visits.posTables(v)[0]+'</p><p>'+guestLabel(v.guests)+'</p></div></div>'+
      (until!==endText(v)?'<p class="visit-end">С фильмом бронь закончится в '+until+' вместо '+endText(v)+'.</p>':'')+
      '<p class="sub">Для своего фильма нужен предзаказ от 5 000 ₽ на компанию.'+(v.total?' Уже выбрано на '+money(v.total)+'.':'')+'</p>'+
      '<button class="gold" type="button" data-build-plan>Добавить фильм к столу</button><button type="button" class="order-alt" data-close>Выбрать другой фильм</button>');
  }
  const list=filmPlan.options(film,now(),shows,v?.room);
  const current=!v&&d&&list.find(row=>row.date===d.date&&row.slots.includes(d.time));
  const first=current||list.find(row=>row.date===v?.date)||list[0];
  nextChoice={film,room:v?.room||first?.room||2,date:first?.date,time:current?d.time:null,edit,visit:v};
  showDialog(film.title,'<div class="film-head">'+artwork(id,false)+'<div><strong>'+film.year+' · '+runtime(film.minutes)+'</strong>'+note+'<p>'+esc(film.genre)+'</p>'+
    '<a class="source" href="https://www.kinopoisk.ru/film/'+id+'/" target="_blank" rel="noopener noreferrer">О фильме на Кинопоиске</a></div></div>'+
    (v?'<p class="visit-end">Сейчас выбран стол №'+visits.posTables(v)[0]+' в зале №'+v.room+' на '+readable(v.date)+', '+timeText(v.start)+'. Для фильма выберите другое время или зал.</p>':'')+
    '<p class="film-rule">Для показа нужны бронь стола и предзаказ от&nbsp;5&nbsp;000&nbsp;₽ на компанию.</p>'+
    (film.minutes>180?'<p class="phone">На этот фильм можно выбрать стол на весь сеанс, дольше трёх часов.</p>':'')+
    '<div id="show-picker"></div>'+(v?'<button type="button" class="order-alt" data-close>Оставить прежнее время</button>':'<p class="sub">Дальше выберите стол и блюда. Заказ отправится по кнопке «Оформить заказ».</p>'));
  updatePicker();
}
function updatePicker(){
  const {film,room,visit}=nextChoice;
  const options=filmPlan.options(film,now(),shows,room);
  if(visit?.screening&&room===visit.room){
    const same=options.find(o=>o.date===visit.date);
    if(same){
      same.slots=same.slots.filter(t=>t!==visit.start);
      if(!same.slots.length)options.splice(options.indexOf(same),1);
    }
  }
  const dayChoice=options.find(o=>o.date===nextChoice.date)||options[0];
  nextChoice.date=dayChoice?.date;
  if(!dayChoice?.slots.includes(nextChoice.time))nextChoice.time=null;
  const time=nextChoice.time;
  const days=options.map(o=>'<button type="button" data-mday="'+o.date+'" aria-pressed="'+(o===dayChoice)+'"><small>'+
    fmt(o.date,{weekday:'short'})+'</small>'+fmt(o.date,{day:'numeric',month:'short'})+'</button>').join('');
  const times=dayChoice?.slots.map(t=>'<button type="button" data-mtime="'+t+'" aria-pressed="'+(time===t)+'">'+timeText(t)+'</button>').join('')||'';
  const end=time===null?'':endText({start:time,duration:filmPlan.duration(film)});
  const differentHall=visit&&visit.room!==room;
  const action=visit?(time===null?'Выберите время':differentHall?'В зал №'+room+' · '+readable(nextChoice.date)+', '+timeText(time):'Перенести на '+readable(nextChoice.date)+', '+timeText(time)):'Выбрать стол и блюда';
  byId('show-picker').innerHTML=('<div class="view-tabs">'+[1,2].map(n=>'<button type="button" data-mroom="'+n+'" aria-pressed="'+(n===room)+'">Зал №'+n+'</button>').join('')+'</div>')+
    '<p class="picker-window">'+(room===1?'Понедельник · начало в 21:00':'Пятница с 16:00 · Суббота и воскресенье с 13:00. Последнее начало в 22:00.')+'</p>'+
    (differentHall?'<p class="visit-end">В другом зале выберите новый стол. Число гостей и блюда сохранятся.</p>':'')+
    (dayChoice?'<div class="choices movie-days">'+days+'</div>'+
      '<div class="time-label"><strong>Начало · МСК</strong><span aria-live="polite">'+(end?'До '+end:'')+'</span></div>'+
      '<div class="choices movie-times">'+times+'</div>':'<p class="guide">Нет подходящего времени в ближайшие 16 дней.</p>')+
    '<button type="button" class="gold" data-build-plan '+(time===null?'disabled':'')+'>'+action+'</button>';
}
function chooseShow(){
  const {film,room,date,time}=nextChoice;
  const v=nextChoice.visit,old=filmPlan.read();
  const changingHall=v&&v.room!==room;
  if(v&&((v.screening&&!changingHall&&v.date===date&&v.start===time)||
     !filmFitsVisit(film,{...v,room,date,start:time,screening:null})||JSON.stringify(v)!==JSON.stringify(checkout.draft()))){
    modal.close();render();return notify('Выбор изменился. Проверьте стол и время.');
  }
  const sameSlot=old?.room===room&&old.date===date&&old.time===time;
  const d={filmId:film.id,room,date,time,guests:v?.guests??old?.guests??null,
    tables:v?(changingHall?[]:v.tables):sameSlot?old.tables:[],
    tableDuration:v?(changingHall||v.screening?null:v.duration):sameSlot?old.tableDuration:null,
    cart:v?v.cart:old?.cart||(!derbyVisit.readDraft()?checkout.basket():{})};
  if(!filmPlan.timeFits(d,now(),shows))return v?render():updatePicker();
  if(old&&(v||!sameSlot||old.filmId!==film.id)&&!nextChoice.edit){
    const note=changingHall?'Заменить черновик? Сохраним число гостей и блюда. В другом зале нужно выбрать стол.':
      v?'Заменить его выбранным столом, фильмом и блюдами из текущего предзаказа?':
      sameSlot?'Заменить фильм, сохранив время, столы и блюда?':'Сохраним гостей и блюда. Для другого времени нужно заново выбрать стол.';
    showDialog('Изменить план визита?','<p>У вас есть черновик на фильм «'+esc(filmPlan.byId(old.filmId).title)+'». '+note+'</p>'+
      '<button class="gold" type="button" data-replace-plan>Изменить черновик</button><button type="button" class="draft-action" data-close>Отмена</button>');
    return;
  }
  if(!filmPlan.save(d))return notify('Не удалось сохранить черновик на устройстве');
  if(v){derbyVisit.save(null);checkout.save({})}
  else if(!old&&!derbyVisit.readDraft()&&filmPlan.total(d.cart))checkout.save({});
  modal.close();if(page==='filmplan')render();else switchView('#filmplan',!!v);
}
function filmSummary(d){
  const f=filmPlan.byId(d.filmId);
  return '<a class="show-draft" href="#filmplan">'+artwork(f.id)+'<span><small>Кино · Черновик</small><strong>'+esc(f.title)+'</strong><span>'+readable(d.date)+', '+timeText(d.time)+' · Зал №'+d.room+'</span></span>'+symbol('date')+'</a>';
}
function movieEmpty(){return '<div class="empty-state"><h2>Выберите фильм</h2><p class="guide">Здесь будет ваш черновик.</p></div><a class="gold action" href="'+catalogueLink+'">Выбрать фильм</a>'}
function movieGuests(){
  const d=filmPlan.read();
  if(d)showDialog('Сколько вас будет?',derbyVisit.guestOptions(d.guests,true)+
    '<p class="sub">До 4 гостей включительно — один стол. От 5 гостей можно выбрать несколько.</p>');
}
function canDropFilm(d){
  return d.tables.length===1&&derbyVisit.validParty(d.guests)&&!derbyVisit.readDraft()&&!checkout.hasFood()&&
    (d.room===2||hallTables.find(t=>t.id===d.tables[0])?.cap>=d.guests);
}
function moviePlanPage(){
  const d=filmPlan.read();
  if(!d)return movieEmpty();
  const f=filmPlan.byId(d.filmId);
  const canDrop=canDropFilm(d);
  const intro='<div class="section-title page-heading"><h1>План визита</h1><a href="'+catalogueLink+'">К фильмам</a></div>'+
    '<div class="film-head plan-head">'+artwork(f.id,false)+'<div><strong>'+esc(f.title)+'</strong><p>Зал №'+d.room+' · '+readable(d.date)+'</p>'+
    '<p>'+timeText(d.time)+' – '+timeText(d.time+f.minutes)+(d.time+f.minutes>=1440?' (+1)':'')+' · '+runtime(f.minutes)+'</p>'+
    (f.minutes<90?'<p>Столы до '+timeText(d.time+90)+' · минимум 1 ч 30 мин</p>':'')+
    '<button type="button" class="draft-action" data-edit-show>Изменить сеанс</button></div></div>'+
    (canDrop?'<button type="button" class="v-link" data-no-film>Оставить стол без фильма</button>':'');
  if(!d.guests)return intro+'<p class="guide">Укажите число гостей, затем выберите стол и блюда.</p>'+
    '<button class="gold action" type="button" data-film-party>Указать число гостей</button>'+
    '<button class="erase" type="button" data-remove-plan>Удалить черновик</button>';
  return intro+
    '<section class="plan-block"><div class="section-title"><h2>Столы</h2>'+
    '<button type="button" class="party-edit" aria-haspopup="dialog" data-film-party>'+symbol('people')+guestLabel(d.guests)+'<i aria-hidden="true"></i></button></div>'+
    '<div id="plan-tables"></div></section><section class="plan-block"><div class="section-title"><h2>Предзаказ</h2><strong id="cart-value"></strong></div>'+
    '<p class="film-rule" id="cart-tip"></p>'+
    '<a href="#filmfood" class="outlined action">'+symbol('cutlery')+(filmPlan.total(d.cart)?'Добавить блюда':'Выбрать блюда')+'</a><div id="cart-contents"></div></section>'+
    '<div id="review-plan"></div><button class="erase" type="button" data-remove-plan>Удалить черновик</button>';
}
function filmFoodPage(){
  if(!filmPlan.read())return movieEmpty();
  return '<div class="section-title page-heading"><h1>К сеансу</h1><a href="#filmplan">План визита</a></div>'+
    visitStrip(checkout.draft(true),'#filmplan','К фильму')+
    '<label class="find">'+symbol('search')+'<input type="search" id="cart-term" placeholder="Найти блюдо" aria-label="Поиск по меню" value="'+esc(cartTerm)+'"></label>'+
    '<div class="categories">'+['Все',...categories].map((c,i)=>'<button type="button" data-group="'+(i-1)+'" aria-pressed="'+(i-1===orderGroup)+'">'+c+'</button>').join('')+'</div>'+
    '<div id="food-list"></div><div class="basket"><a class="gold action" href="#filmplan" id="basket-price"></a></div>';
}
function cartRows(dishes,cart){
  return dishes.map(f=>'<div class="food-line">'+
    '<button type="button" aria-label="Фото и цена, '+esc(f.name)+'" data-food-picture="'+f.id+'">'+picture(f)+'</button>'+
    '<span><strong>'+esc(f.name)+'</strong><small>'+money(f.price)+'</small></span>'+
    '<div class="counter" data-qty="'+f.id+'">'+buttonsFor(f,cart[f.id]||0)+'</div></div>').join('');
}
function buttonsFor(f,n){
  return (n?'<button type="button" data-less="'+f.id+'" aria-label="Убрать порцию, '+esc(f.name)+'">−</button><strong>'+n+'</strong>':'')+
    '<button type="button" data-more="'+f.id+'" aria-label="Добавить порцию, '+esc(f.name)+'" '+(n>=99?'disabled':'')+'>+</button>';
}
function paintPlan(){
  const d=filmPlan.read();if(!d)return;
  if(page==='filmfood'){
    const found=findDishes(cartTerm,orderGroup);
    byId('food-list').innerHTML=found.length?cartRows(found,d.cart):'<p class="guide">Блюд по этому запросу нет.</p>';
    updateBasket(d);
    return;
  }
  if(!d.guests||!byId('plan-tables'))return;
  const live=visits.load(d.date,d.room,()=>{if(page==='filmplan')paintPlan()});
  const clock=now(),check=filmPlan.review(d,clock,shows);
  const one=d.guests<=4;
  const rule=one?'До 4 гостей — один стол. Нажмите на другой, чтобы сменить.':'Можно выбрать несколько столов.';
  const restricted=visits.restriction(live,d.time)==='unverified';
  if(live.events?.some(e=>e.start<d.time+filmPlan.duration(filmPlan.byId(d.filmId))&&e.end>d.time)){
    check.validTime=false;check.complete=false;
  }
  const choices=live.tables?filmPlan.tableList(d,clock):[];
  if(live.tables&&d.tables.some(id=>!choices.some(t=>t.id===id&&t.free))){
    d.tables=choices.filter(t=>t.free&&d.tables.includes(t.id)).map(t=>t.id);
    if(filmPlan.save(d)){notify('Стол недоступен на весь сеанс. Выберите другой.');return render(true)}
  }
  if(!live.tables){
    byId('plan-tables').innerHTML=live.pending?'<p class="film-rule">Проверяем столы…</p>':'<p class="v-alert">'+esc(live.error)+'</p><button class="v-link" data-retry-slots>Повторить</button>';
  }else if(restricted){
    byId('plan-tables').innerHTML='<p class="v-alert">Не удалось проверить открытые счета. На ближайшие 3 часа бронь только по телефону. Выберите более поздний сеанс.</p>';
    check.complete=false;
  }else byId('plan-tables').innerHTML=d.room===1?'<div class="choices table-choices">'+choices.map(t=>
      '<button type="button" data-pick-table="'+t.id+'" aria-pressed="'+d.tables.includes(t.id)+'" '+(t.free?'':'disabled')+'>№'+t.id+
      '<small>'+(one&&t.cap<d.guests?'Мало мест':t.free?bookingDemo.seatsLabel(t.cap):'Занят')+'</small></button>').join('')+'</div>'+
      '<p class="film-rule">'+rule+(one?'':' Мест — '+check.seats+', гостей — '+d.guests+'.')+'</p>':
    '<div class="table-line" role="group" aria-label="Столы зала №2">'+choices.map(t=>
      '<button type="button" aria-label="Стол №'+(20+t.id)+'" data-pick-table="'+t.id+'" aria-pressed="'+d.tables.includes(t.id)+'" '+(t.free?'':'disabled')+'>№'+(20+t.id)+'</button>').join('')+'</div>'+
    '<p class="film-rule">'+rule+' Вместимость уточнит администратор.</p>';
  byId('cart-value').textContent=money(check.due);
  byId('cart-tip').textContent=check.remaining?'До минимума 5 000 ₽ осталось '+money(check.remaining)+'.':'Минимум 5 000 ₽ набран.';
  byId('cart-contents').innerHTML=cartRows(menuItems.filter(f=>d.cart[f.id]),d.cart);
  const status=restricted?'Выберите другой сеанс.':!check.validTime?'Время уже недоступно. Выберите другой сеанс.':
    !check.tables?(one?'Выберите один свободный стол.':'Выберите столы для всей компании.'):check.remaining?'Добавьте блюда до суммы предзаказа.':'Всё готово к оформлению.';
  byId('review-plan').innerHTML='<p class="check-status" role="status">'+status+'</p>'+
    '<button type="button" class="gold action" data-review '+(check.complete?'':'disabled')+'>Оформить заказ</button>'+
    '<p class="film-rule">Тест без оплаты. Фильм появится только в пробной афише.</p>';
}
function updateBasket(d){
  const total=filmPlan.total(d.cart),rest=filmPlan.minimum-total;
  byId('basket-price').textContent=money(total)+(rest>0?' · Ещё '+money(rest):' · К плану визита');
}
function showReview(d,btn){
  if(!filmPlan.review(d,now(),shows).complete)return render(true);
  return checkout.review(true,btn);
}

function cinemaAction(btn){
  const data=btn.dataset;
  if('film' in data)return showFilm(+data.film);
  if(data.show)return showScreening(shows.find(s=>s.id===data.show));
  if('clearFilms' in data){genre='';filmTerm='';return render()}
  if('mroom' in data||'mday' in data||'mtime' in data){
    if(data.mroom){
      nextChoice.room=+data.mroom;nextChoice.time=null;
      if(nextChoice.visit)nextChoice.date=nextChoice.visit.date;
    }
    if(data.mday){nextChoice.date=+data.mday;nextChoice.time=null}
    if(data.mtime)nextChoice.time=+data.mtime;
    updatePicker();
    return;
  }
  if('buildPlan' in data||'replacePlan' in data){
    if('replacePlan' in data)nextChoice.edit=true;
    return chooseShow();
  }
  if(!['filmplan','filmfood'].includes(page))return;
  const d=filmPlan.read();
  if(!d)return;
  if('noFilm' in data){
    if(!canDropFilm(d))return render(true);
    const duration=d.tableDuration||bookingDemo.lengths.find(n=>n>=filmPlan.duration(filmPlan.byId(d.filmId)))||180;
    if(!derbyVisit.save({date:d.date,start:d.time,duration,guests:d.guests,selected:d.tables[0],room:d.room,screening:null}))return notify('Не удалось сохранить стол');
    checkout.save(d.cart);filmPlan.save(null);switchView('#preorder',true);return;
  }
  if('filmParty' in data)return movieGuests();
  if('partySize' in data){
    const n=Number(data.partySize);
    if(!derbyVisit.validParty(n,true))return;
    d.guests=n;
    if(!filmPlan.save(d))return notify('Не удалось сохранить выбор');
    modal.close();render(true);
    if(n<=4&&d.tables.length>1)notify(filmPlan.read().tables.length?'Для компании до 4 гостей оставили один стол':'Выберите один стол по числу гостей');
    return;
  }
  if('editShow' in data)return showFilm(d.filmId,true);
  if('retrySlots' in data){visits.reset();return paintPlan()}
  if('review' in data)return showReview(d,btn);
  if('removePlan' in data)return showDialog('Удалить черновик кино?',
    '<p class="sub">С этого устройства удалятся выбранный сеанс, столы и блюда. Отдельный черновик брони стола сохранится.</p>'+
    '<button type="button" class="gold" data-clear-plan>Удалить черновик кино</button><button type="button" class="draft-action" data-close>Отмена</button>');
  if('clearPlan' in data){
    if(!filmPlan.save(null))return notify('Не удалось удалить черновик');
    cartTerm='';orderGroup=-1;switchView('#mine');return;
  }
  if('foodPicture' in data){
    const food=dish(+data.foodPicture);
    return showDialog(food.name,'<div class="dish-big">'+picture(food,'eager')+'</div><strong>'+money(food.price)+'</strong>'+
      (food.illustrated?'<p class="sub">Пример подачи создан с помощью ИИ.</p>':'')+'<button type="button" class="gold" data-close>К блюдам</button>');
  }
  if('group' in data){
    orderGroup=+data.group;
    for(const c of content.querySelectorAll('[data-group]'))c.setAttribute('aria-pressed',String(c===btn));
    return paintPlan();
  }
  if(data.pickTable){
    const id=+data.pickTable;
    if(btn.disabled||!derbyVisit.validParty(d.guests,true))return;
    d.tables=d.tables.includes(id)?d.tables.filter(n=>n!==id):d.guests<=4?[id]:[...d.tables,id].sort((a,b)=>a-b);
  }else if('more' in data||'less' in data){
    const id=+(data.more??data.less);
    d.cart[id]=Math.min(99,Math.max(0,(d.cart[id]||0)+('more' in data?1:-1)));
    if(!filmPlan.save(d))return notify('Не удалось сохранить черновик');
    if(page==='filmfood'){
      btn.closest('.counter').innerHTML=buttonsFor(dish(id),d.cart[id]);
      return updateBasket(d);
    }
    return paintPlan();
  }else return;
  if(filmPlan.save(d))render(true);else notify('Не удалось сохранить черновик');
}
function movieEvents(){
  content.addEventListener('input',e=>{
    if(e.target.id==='film-search'){filmTerm=e.target.value;fillFilms()}
    if(e.target.id==='cart-term'){cartTerm=e.target.value;paintPlan()}
  });
  content.addEventListener('change',e=>{
    if(e.target.id==='genre'){genre=e.target.value;fillFilms()}
  });
  setInterval(rotateProgramme,8500);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden){updateProgramme();readScreen()}
  });
  addEventListener('online',()=>readScreen(true));
  setInterval(readScreen,60000);
  readScreen();
}
function updateProgramme(){
  if(document.hidden||modal.open)return;
  if(page==='home'){
    clock=now();rotation=0;
    const rows=byId('programme');
    if(rows){rows.innerHTML=programmeRows();drawIcons(rows)}
  }
  if(page==='schedule'){
    if(programmeType==='cinema'&&byId('screenings')){
      clock=now();
      const fallback=byId('programme-status');if(fallback)fallback.hidden=feedState!=='cached';
      byId('screenings').innerHTML=cinemaListings();
    }else render(true);
  }
  if(page==='filmplan')paintPlan();
  if(page==='films'&&route===visitFilms)fillFilms();
  if(page==='preorder')render(true);
  if(page==='reserve'&&roomOffer)roomOffer();
}

let liveRead=0, trialShows=[],publishedShows=[];
function emptyProgramme(){
  return feedState==='loading'?'Загружаем афишу…':feedState==='failed'?'Не удалось обновить афишу. Проверьте подключение.':'На эту дату событий пока нет.';
}
function refreshRows(){
  if(modal.open)modal.addEventListener('close',updateProgramme,{once:true});else updateProgramme();
}
async function readScreen(force=false){
  if((readingScreen||document.hidden)&&!force)return;
  readingScreen=true;
  const my=++liveRead;
  // A slow demo reservation service must not hold back the actual listings.
  function apply(next){
    if(my!==liveRead)return;
    const entries=derbyProgramme.merge(publishedShows,trialShows);
    if(next.state===feedState&&JSON.stringify(entries)===JSON.stringify(shows)&&JSON.stringify(next.games)===JSON.stringify(games))return;
    shows=entries;games=next.games;feedState=next.state;
    refreshRows();
  }
  await Promise.allSettled([
    derbyProgramme.load().then(data=>{
      if(my!==liveRead)return;
      publishedShows=data.movies;apply(data);
    }),
    ask('shows').then(d=>{
      if(my!==liveRead)return;
      trialShows=filmPlan.parseShows(d.movies);apply({games,state:feedState});
    })
  ]);
  if(my===liveRead)readingScreen=false;
}

;
'use strict';
const checkout=(()=>{
 const cartKey='derby:ordinary:cart:v1',attemptKey='derby:inflight:v1';
 let actionDraft=null,inFlight=false,group=-1,term='',version=0,mode='',refreshed=0,updated=0,edit=null;
 function basket(){
  try{return filmPlan.cleanCart(JSON.parse(demoStorage.getItem(cartKey)))}catch{return {}}
 }
 function save(cart){try{demoStorage.setItem(cartKey,JSON.stringify(filmPlan.cleanCart(cart)));return true}catch{notify('Не удалось сохранить корзину');return false}}
 function draft(cinema=false){
  if(cinema){
   const f=filmPlan.read();if(!f)return null;
   return {...f,start:f.time,duration:filmPlan.duration(filmPlan.byId(f.filmId)),total:filmPlan.total(f.cart)};
  }
  const d=derbyVisit.readDraft(),cart=basket();
  if(!d)return null;
  return {...d,tables:[d.selected],cart,total:filmPlan.total(cart)};
 }
 const heading=(name,link,label)=>'<div class="section-title page-heading"><h1>'+name+'</h1><a href="'+link+'">'+label+'</a></div>';
 const summary=v=>'<div class="v-title">'+fmt(v.date,{day:'numeric',month:'long',year:'numeric'})+' · '+timeText(v.start)+' – '+endText(v)+'</div><p class="v-small">Зал №'+v.room+
   (v.tables.length===1?' · Стол №':' · Столы №')+visits.posTables(v).join(', ')+' · '+guestLabel(v.guests)+'</p>'+
   (v.title?'<p class="v-film">'+esc(v.title)+'</p>':'');
 const rows=v=>v.dishes.length?'<ul class="v-items">'+v.dishes.map(d=>'<li><span>'+esc(d.name)+'</span><b>× '+d.qty+'</b></li>').join('')+'</ul><div class="v-total"><span>Предзаказ</span><strong>'+money(v.total)+'</strong></div>':'<p class="v-small">Только стол, без блюд</p>';
 function progress(hasTable,hasFood){
  const step=hasTable?(hasFood?3:2):1;
  return '<ol class="order-steps" aria-label="Оформление предзаказа">'+
   ['Стол','Блюда','Заказ'].map((title,i)=>{
    const done=i===0?hasTable:i===1&&hasFood;
    return '<li '+(done?'class="done"':step===i+1?'aria-current="step"':'')+'>'+
      '<span aria-hidden="true">'+(done?'':i+1)+'</span>'+title+(done?'<span class="sr-check">, выбрано</span>':'')+'</li>';
   }).join('')+'</ol>';
 }
 function pageOrder(){
  const v=draft(),cart=v?.cart||basket(),total=filmPlan.total(cart);
  const hasTime=!!v&&future(v.date,v.start,now());
  const ready=hasTime&&derbyVisit.validParty(v.guests);
  const url='#reserve?from=preorder'+(hasTime?'&amp;draft=1':'');
  let intro,primary,alternative='';
  if(!ready){
    const stale=!!v&&!hasTime,party=hasTime&&!v.guests;
    const title=stale?'Выбранное время прошло':party?'Сколько вас будет?':total?'К какому столу подать заказ?':'Начните с выбора стола';
    const note=party?'Укажите число гостей и проверьте, всем ли хватит мест.':
      stale?'Выберите новую дату и время.'+(total?' Блюда останутся в корзине.':''):
      total?'Выберите стол, дату и время. Блюда останутся в корзине.':
      'Укажите число гостей и время визита. Затем выберите свободный стол на схеме.';
    intro='<h2>'+title+'</h2><p>'+note+'</p>';
    primary='<a class="gold action" href="'+url+'">'+symbol(party?'people':'table')+
      (party?'Указать число гостей':stale?'Изменить дату и время':'Выбрать стол и время')+'</a>';
    if(!total)alternative='<a class="order-alt" href="#food">Сначала выбрать блюда</a>';
  }else{
    intro='<div class="order-place"><h2>Зал №'+v.room+' · Стол №'+visits.posTables(v)[0]+'</h2>'+
      '<a class="v-link" href="'+url+'" aria-label="Изменить стол, время или число гостей">Изменить</a></div>'+
      '<p>'+readable(v.date)+' · '+timeText(v.start)+' – '+endText(v)+'</p>'+
      '<p class="order-party">'+symbol('people')+guestLabel(v.guests)+'</p>';
    primary='<button class="gold action" data-checkout type="button">'+(total?'Оформить заказ':'Забронировать только стол')+'</button>';
  }
  return '<div class="order-flow"><div class="section-title page-heading"><h1>'+(ready?'Ваш визит':'Предзаказ')+'</h1><span>Без оплаты</span></div>'+
    (ready?'':progress(ready,total>0))+'<section class="order-info">'+intro+'</section>'+
    (ready?visitOffer(v,false,!!total):'')+
    (total?'<section class="order-cart"><div class="section-title"><h2>Блюда</h2>'+(ready?'':'<a href="#food">Добавить ещё</a>')+'</div>'+
      cartRows(menuItems.filter(f=>cart[f.id]),cart)+
      '<div class="order-sum"><span>Итого</span><strong aria-live="polite">'+money(total)+'</strong></div></section>':
      ready?'':'<p class="order-help">После выбора стола можно выбрать фильм, добавить блюда или забронировать только стол.</p>')+
    (filmPlan.read()?'<a class="v-link" href="#filmplan">К предзаказу на фильм</a>':'')+
    '<div class="order-next">'+primary+alternative+modeNote()+'</div></div>';
 }
 function foodPage(){
  const v=draft();
  const link=v&&v.guests&&future(v.date,v.start,now())?
    '<a class="outlined" href="'+visitFilms+'" data-visit-films>'+symbol('screen')+'Выбрать фильм</a>':'';
  return heading('К столу','#preorder','К предзаказу')+visitStrip(v,'#preorder','К столу')+
   '<label class="find">'+symbol('search')+'<input type="search" id="food-term" aria-label="Поиск по меню" placeholder="Найти блюдо" value="'+esc(term)+'"></label>'+
   '<div class="categories">'+['Все',...categories].map((c,i)=>'<button data-regular-group="'+(i-1)+'" type="button" aria-pressed="'+(i-1===group)+'">'+c+'</button>').join('')+'</div>'+
   '<div id="food-list"></div><div class="basket food-actions">'+link+'<button class="gold action" id="basket-price" data-food-submit></button></div>';
 }
 function paintFood(){
  const found=findDishes(term,group),cart=basket();
  byId('food-list').innerHTML=found.length?cartRows(found,cart):'<p class="guide">Блюд по этому запросу нет.</p>';
  const total=filmPlan.total(cart);
  byId('basket-price').textContent=total?(draft()?'Оформить заказ · ':'Выбрать стол · ')+money(total):'Вернуться к заказу';
 }
 const modeNote=()=>'<span class="v-mode" data-mode>Пробная бронь · без передачи в бар</span>';
 function listPage(){
  return heading('Мои брони','#preorder','К предзаказу')+
    '<div class="v-head">'+modeNote()+'<button type="button" class="v-link" data-refresh>Обновить</button></div>'+
    '<div id="records" aria-live="polite"><p class="guide">Загружаем заявки…</p></div>';
 }
 function wire(v){
   const {date,start,room,tables,guests,duration,filmId,cart,total,screening}=v;
   return {date,start,room,tables,guests,partyChosen:derbyVisit.validParty(guests,!!filmId),duration,filmId,cart,total,screening};
 }
 async function review(cinema,btn){
  const v=draft(cinema);if(!v||inFlight)return;
  if(!derbyVisit.validParty(v.guests,cinema))return cinema?movieGuests():render();
  if((!cinema||v.guests<=4)&&v.tables.length!==1)return notify('Выберите один стол');
  if(cinema&&!filmPlan.review(v,now(),shows).complete)return render(true);
  if(outstanding()){switchView('#mine');return}
  actionDraft={visit:wire(v),id:freshID(),channel:'demo',cinema};
  return send(btn||document.querySelector('[data-checkout],[data-review]'));
 }
 function finish(sent,r){
  const current=draft(sent.cinema);
  if(current&&JSON.stringify(wire(current))===JSON.stringify(sent.visit)){
   if(sent.cinema)filmPlan.save(null);else{derbyVisit.save(null);save({})}
  }
  demoStorage.removeItem(attemptKey);visits.reset();actionDraft=null;modal.close();switchView('#mine');readScreen(true);
 }
 async function send(btn){
  const s=actionDraft;if(inFlight||!s)return;
  const current=draft(s.cinema);
  if(!current||JSON.stringify(wire(current))!==JSON.stringify(s.visit)){modal.close();render();return notify('Выбор изменился. Проверьте бронь заново.')}
  inFlight=true;if(btn){btn.disabled=true;btn.textContent='Оформляем…';}
  let started=false;
  try{
   const old=demoStorage.getItem(attemptKey);
   if(old&&old!==JSON.stringify(s))throw Error('Проверьте последнюю заявку в «Моих бронях».');
   demoStorage.setItem(attemptKey,JSON.stringify(s));started=true;
   const res=await visits.send('submit',{...s,confirm:'GOOGLE_DEMO_ONLY'});
   finish(s,res.record);
  }catch(e){
   if(started&&e.status&&e.status<500)demoStorage.removeItem(attemptKey);
   visits.reset();
   if(page==='reserve')return;
   showDialog('Проверьте статус','<p class="sub">'+esc(e.message)+'</p><a class="gold action" href="#mine">Мои брони</a>');
  }finally{inFlight=false;if(btn?.isConnected){btn.disabled=false;btn.textContent=s.visit.total?'Оформить заказ':'Забронировать стол';}}
 }
 const ongoing=r=>r.state==='confirmed'&&(!r.persistent||r.until>Date.now());
 // The visit stores a Moscow wall clock on a UTC calendar day. Compare instants in ms.
 const startsAt=v=>v.date+(v.start-180)*60000;
 const editable=(r,film)=>ongoing(r)&&(film?!!r.visit.filmId&&startsAt(r.visit)-Date.now()>=180*60000:startsAt(r.visit)-Date.now()>120*60000);
 const expiredText=film=>film?'Заменить фильм можно не позднее чем за 3 часа до показа.':'Изменить блюда можно, когда до визита остаётся больше 2 часов.';
 const foodLabel=r=>r.visit.dishes.length?'Изменить блюда':'Добавить блюда';
 function editActions(r){
  const id=esc(r.id);
  return (editable(r,false)?'<button type="button" class="gold action" data-add-order="'+id+'">'+foodLabel(r)+'</button>':'<p class="edit-limit">'+expiredText(false)+'</p>')+
   (r.visit.filmId?(editable(r,true)?'<button type="button" class="outlined action" data-replace-film="'+id+'">Заменить фильм</button>':'<p class="edit-limit">'+expiredText(true)+'</p>'):'');
 }
 function card(r){
   const open=ongoing(r),cancelUntil=r.cancelUntil||r.created+300000;
   return '<article class="v-panel"><div class="v-head"><span class="v-status '+(open?'ok':'')+'">'+
     (open?'Заказ оформлен':r.state==='closed'?'Заказ отменён':'Визит завершён')+'</span><b>№ '+esc(r.id.slice(0,6).toUpperCase())+'</b></div>'+
     summary(r.visit)+rows(r.visit)+
     (open?'<div data-edit-actions="'+esc(r.id)+'">'+editActions(r)+'</div>'+
       '<div data-cancel-deadline="'+cancelUntil+'">'+(Date.now()<cancelUntil?'<button class="draft-action" data-end-test="'+esc(r.id)+'">Отменить заказ</button>':'<p class="v-small">К сожалению, мы уже начали готовить. Отмена невозможна.</p>')+'</div>':'')+'</article>';
 }
 const cartOf=v=>Object.fromEntries(v.dishes.map(d=>[d.code,d.qty]));
 // Existing items keep their original price even if today's menu has changed.
 const editPrice=(a,f)=>a.prices[f.id]??f.price;
 const editTotal=a=>menuItems.reduce((sum,f)=>sum+(a.cart[f.id]||0)*editPrice(a,f),0);
 const sameCart=(a,b)=>Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>a[k]===b[k]);
 function clashes(v,f){
  const start=v.date+v.start*60000,end=start+filmPlan.duration(f)*60000;
  return shows.some(s=>s.published&&(!s.hall||s.hall===v.room)&&s.start<end&&s.end>start);
 }
 function editStatus(){
  const a=edit,fields=byId('edit-fields'),status=byId('edit-status');
  if(!a||!fields||!status)return false;
  const v=a.r.visit,late=!editable(a.r,a.film);
  fields.disabled=a.sending||a.uncertain||late;
  let reason=late?expiredText(a.film):'',label='',changed=false;
  if(a.film){
   const f=filmPlan.byId(a.filmId);
   if(f&&clashes(v,f))reason=reason||'Фильм пересекается с показом в афише. Выберите другой.';
   label='Заменить фильм';changed=!!f&&f.id!==v.filmId;
  }else{
   const total=editTotal(a),due=v.filmId?filmPlan.minimum-total:0;
   if(due>0&&!a.legacy)reason=reason||'Для показа нужно от '+money(filmPlan.minimum)+'. Добавьте ещё на '+money(due)+'.';
   label='Сохранить · '+money(total);changed=!sameCart(a.cart,cartOf(v));
  }
  const btn=byId(a.film?'save-film':'save-addition');
  const message=reason||a.error||(a.uncertain?'Ответ не получен. Повторите отправку без изменения заказа.':'');
  if(status.textContent!==message)status.textContent=message;
  if(!btn)return false;
  btn.disabled=a.sending||!!reason||(!changed&&!a.uncertain);
  btn.textContent=a.sending?'Сохраняем…':a.uncertain?'Повторить отправку':label;
  return !btn.disabled;
 }
 const statusRow='<p id="edit-status" role="status"></p>';
 function openEditor(r,film){
  if(edit?.sending)return notify('Сохраняем изменения…');
  if(!editable(r,film)){showList(false);return notify(expiredText(film))}
  const v=r.visit,key=(film?'film-edit:':'addition:')+r.id;
  let saved;try{saved=JSON.parse(demoStorage.getItem(key))}catch{}
  // A later server revision supersedes a response lost on the way back.
  if(saved&&saved.revision<(r.revision||0)){demoStorage.removeItem(key);saved=null}
  edit={r,film,key,term:'',swap:null,cart:saved?.cart||cartOf(v),filmId:saved?.filmId,
    prices:Object.fromEntries(v.dishes.map(d=>[d.code,d.price])),
    revision:saved?.revision??(r.revision||0),operation:saved?.operation||freshID(),
    legacy:!!saved&&!film&&saved.revision===undefined,uncertain:!!saved,sending:false};
  if(film){
   if(saved?.filmId&&filmPlan.byId(saved.filmId))confirmFilm(saved.filmId);
   else chooseFilm();
   const a=edit;
   readScreen(true).then(()=>{
    if(edit!==a||!modal.open||!byId('edit-fields'))return;
    if(byId('replace-film-list'))paintFilms();
    editStatus();
   });
   return;
  }
  showDialog(edit.legacy?'Дополнение к заказу':foodLabel(r),
   '<fieldset id="edit-fields"><div id="selected-food-list"></div>'+
   '<div id="swap-food"></div><label class="find">'+symbol('search')+
   '<input type="search" id="add-food-term" placeholder="Найти блюдо" aria-label="Найти блюдо"></label>'+
   '<div id="add-food-list"></div></fieldset><div class="edit-save">'+statusRow+
   '<button type="button" class="gold action" id="save-addition" data-save-addition>Сохранить</button></div>');
  paintFoodEdit();
 }
 function paintFoodEdit(){
  const a=edit,selected=menuItems.filter(f=>a.cart[f.id]);
  byId('selected-food-list').innerHTML=selected.map(f=>'<div class="food-line">'+picture(f)+
   '<span><strong>'+esc(f.name)+'</strong><small>'+money(editPrice(a,f))+'</small>'+
   '<button type="button" class="swap-link" data-swap-food="'+f.id+'">Заменить</button></span>'+
   '<div class="counter" data-qty="'+f.id+'">'+buttonsFor(f,a.cart[f.id])+'</div></div>').join('')||
   '<p class="sub">В предзаказе пока нет блюд.</p>';
  byId('swap-food').innerHTML=a.swap===null?'':'<p class="sub">Выберите замену для «'+esc(dish(a.swap).name)+'» × '+a.cart[a.swap]+'.</p>'+
   '<button type="button" class="v-link" data-stop-swap>Отменить замену</button>';
  paintFoodResults();editStatus();
 }
 function paintFoodResults(){
  const a=edit,found=findDishes(a.term).filter(f=>!a.cart[f.id]);
  byId('add-food-list').innerHTML=found.map(f=>'<div class="food-line">'+picture(f)+
   '<span><strong>'+esc(f.name)+'</strong><small>'+money(editPrice(a,f))+'</small></span>'+
   '<div class="counter">'+buttonsFor(f,0)+'</div></div>').join('')||
   '<p class="guide">Других блюд по этому запросу нет.</p>';
 }
 function changeFood(d){
  const a=edit;
  if(!editable(a.r,false)||a.sending||a.uncertain)return editStatus();
  a.error='';
  if('swapFood' in d||'stopSwap' in d){
   a.swap='swapFood' in d?+d.swapFood:null;
   byId('add-food-term').value=a.term='';
   paintFoodEdit();
   if(a.swap!==null){byId('swap-food').scrollIntoView({block:'start'});byId('add-food-term').focus({preventScroll:true})}
   return;
  }
  const id=+(d.more??d.less);
  if(a.swap!==null&&!a.cart[id]){
   a.cart[id]=a.cart[a.swap];delete a.cart[a.swap];
  }else{
   a.cart[id]=Math.min(99,Math.max(0,(a.cart[id]||0)+(d.more!==undefined?1:-1)));
   if(!a.cart[id])delete a.cart[id];
  }
  a.swap=null;paintFoodEdit();
 }
 function chooseFilm(){
  const a=edit,v=a.r.visit;a.filmId=null;a.error='';
  showDialog('Заменить фильм','<p class="sub">Сейчас выбран «'+esc(v.title)+'». Начало останется в '+timeText(v.start)+', '+readable(v.date)+'.</p>'+
    statusRow+'<fieldset id="edit-fields"><label class="find">'+symbol('search')+
    '<input type="search" id="replace-film-term" maxlength="80" placeholder="Найти фильм" aria-label="Найти фильм" value="'+esc(a.term)+'"></label>'+
    '<div id="replace-film-list"></div></fieldset>');
  paintFilms();editStatus();
 }
 function paintFilms(){
  const a=edit,v=a.r.visit,words=filmPlan.normal(a.term).split(' ');
  const found=filmCatalogue.filter(f=>f.id!==v.filmId&&words.every(w=>filmPlan.normal([f.title,f.year,f.keywords].join(' ')).includes(w)));
  byId('replace-film-list').innerHTML=found.map(f=>{
   const conflict=clashes(v,f);
   return '<button type="button" class="screening" data-pick-film="'+f.id+'" '+(conflict?'disabled':'')+'>'+artwork(f.id)+
    '<span><strong>'+esc(f.title)+'</strong><span>'+f.year+' · '+runtime(f.minutes)+'</span>'+
    (conflict?'<small>Пересекается с показом в афише</small>':'')+'</span></button>';
  }).join('')||'<p class="guide">Фильмы не найдены.</p>';
 }
 function confirmFilm(id){
  const a=edit,v=a.r.visit,f=filmPlan.byId(id);
  if(!f||id===v.filmId||!editable(a.r,true))return editStatus();
  a.filmId=id;
  showDialog('Заменить фильм?', '<fieldset id="edit-fields"><div class="film-head">'+artwork(id,false)+
    '<div><strong>'+esc(f.title)+'</strong><p>'+f.year+' · '+runtime(f.minutes)+'</p>'+
    '<p>Вместо «'+esc(v.title)+'»</p></div></div>'+
    '<p class="visit-end">'+readable(v.date)+' · '+timeText(v.start)+' – '+endText({start:v.start,duration:filmPlan.duration(f)})+'</p>'+
    '<p class="sub">Зал №'+v.room+' · '+(v.tables.length===1?'Стол №':'Столы №')+visits.posTables(v).join(', ')+'. Предзаказ останется прежним.</p>'+
    '<button type="button" class="v-link" data-other-film>Выбрать другой фильм</button></fieldset>'+
    statusRow+'<button type="button" class="gold action" id="save-film" data-save-film>Заменить фильм</button>');
  editStatus();
 }
 async function saveEdit(){
  const a=edit;
  if(!a||!modal.open||!editStatus())return;
  const operation=a.operation,id=a.r.id;
  const payload={id,operation,...(a.legacy?{}:{revision:a.revision}),...(a.film?{filmId:a.filmId}:{cart:a.cart})};
  const action=a.film?'replaceFilm':a.legacy?'addDishes':'replaceDishes';
  a.sending=true;a.error='';editStatus();
  demoStorage.setItem(a.key,JSON.stringify(payload));
  try{
   const result=await visits.send(action,payload);
   if(result.record?.id!==id)throw Error('Не получено подтверждение изменения.');
  }catch(e){
   a.sending=false;
   if(e.status&&e.status<500){
    demoStorage.removeItem(a.key);a.uncertain=false;
    if(a.legacy||[404,409].includes(e.status)){
     visits.reset();readScreen(true);
     if(page==='mine'&&(!modal.open||byId('edit-fields'))){render(true);showDialog('Изменения не сохранены','<p class="sub">'+esc(e.message)+'</p><button class="outlined" data-close>К моим броням</button>')}
     return;
    }
    a.operation=freshID();a.error=e.message;
   }else a.uncertain=true;
   if(edit===a&&modal.open)editStatus();
   return;
  }
  demoStorage.removeItem(a.key);edit=null;visits.reset();readScreen(true);
  if(page==='mine'){
   if(!modal.open||byId('edit-fields'))render(true);
   else showList(false);
   notify(a.film?'Фильм заменён':'Предзаказ обновлён');
  }
 }
 setInterval(()=>{
  if(page!=='mine')return;
  for(const el of document.querySelectorAll('[data-cancel-deadline]')){
   if(Date.now()>=Number(el.dataset.cancelDeadline)&&el.querySelector('button'))el.innerHTML='<p class="v-small">К сожалению, мы уже начали готовить. Отмена невозможна.</p>';
  }
  const records=byId('records')?.historyRows;
  for(const el of document.querySelectorAll('[data-edit-actions]')){
   const r=records?.find(row=>row.id===el.dataset.editActions);
   if(r&&(!!el.querySelector('[data-add-order]')!==editable(r,false)||!!el.querySelector('[data-replace-film]')!==editable(r,true)))el.innerHTML=editActions(r);
  }
  if(edit&&modal.open&&byId('edit-fields')&&!editable(edit.r,edit.film))editStatus();
 },1000);
 function outstanding(){try{return JSON.parse(demoStorage.getItem(attemptKey))}catch{return null}}
 const historySize=10;
 let historyLimit=historySize;
 function renderList(container,records,pending){
   const active=[],past=[];
   for(const r of records)(ongoing(r)?active:past).push(r);
   const html=pending+active.map(card).join('')+
    (past.length?'<div class="section-title"><h2>История</h2></div>'+past.slice(0,historyLimit).map(card).join(''):'')+
    (past.length>historyLimit?'<button class="outlined" type="button" data-older>Показать ещё</button>':'')+
    (!records.length&&!derbyVisit.readDraft()&&!filmPlan.read()&&!pending?'<p class="guide">Пробных броней пока нет.'+(container.savedHistory?' Здесь останется история ваших визитов с этого устройства.':'')+'</p>'+book('Выбрать стол'):'');
   if(container.lastHtml!==html){container.innerHTML=html;container.lastHtml=html;drawIcons(container)}
   container.historyRows=records;
   container.pendingNote=pending;
 }
 async function showList(k,manual=false){
   const container=byId('records');
   if(!container||container.dataset.loading)return;
   const seq=++refreshed;
   container.dataset.loading='1';
   try{
    const list=await visits.send('list');
    if(seq!==refreshed||!container.isConnected)return;
    const waiting=outstanding();
    const found=waiting&&list.rows.find(r=>r.id===waiting.id);
    if(found&&!inFlight){finish(waiting,found);return}
    const pending=waiting&&!found?'<div class="v-no-cook"><strong>Отправка № '+esc(waiting.id.slice(0,6))+'</strong><p>Ответ не получен. Проверьте заявку.</p><button class="v-link" data-reconcile>Проверить отправку</button></div>':'';
    container.savedHistory=list.persistent===true;
    renderList(container,list.rows,pending);
    if(manual)notify('Список обновлён');
   }catch(e){if(container.isConnected){container.lastHtml='';container.historyRows=null;container.textContent=e.message}}
   finally{delete container.dataset.loading}
 }
 async function reconcile(){
  const w=outstanding();if(!w)return;
  try{const res=await visits.send('status',{id:w.id});finish(w,res.record)}catch(e){
   if(e.status===404){demoStorage.removeItem(attemptKey);render();notify('Пробной брони нет. Проверьте выбор и повторите.')}
   else notify(e.message)
  }
 }
 function init(){
   if(page==='food')paintFood();
   if(page==='mine'){updated=Date.now();showList(false)}
 }
 function use(btn){
   const d=btn.dataset;
   if('foodSubmit' in d){if(draft()&&filmPlan.total(basket()))review(false,btn);else switchView('#preorder')}
   else if('checkout' in d)review(false,btn);
   else if('sendVisit' in d)send(btn);
   else if('older' in d){
    const container=byId('records');
    if(container?.historyRows){
     historyLimit+=historySize;
     renderList(container,container.historyRows,container.pendingNote);
    }
   }else if('refresh' in d)showList(false,true);
   else if('reconcile' in d)reconcile();
   else if(d.addOrder||d.replaceFilm){
    const r=byId('records')?.historyRows?.find(row=>row.id===(d.addOrder||d.replaceFilm));
    if(r&&ongoing(r))openEditor(r,!!d.replaceFilm);else showList(false);
   }
   else if(edit&&modal.open&&byId('edit-fields')){
    if('saveAddition' in d||'saveFilm' in d)saveEdit();
    else if(!edit.sending&&!edit.uncertain){
     if(edit.film&&d.pickFilm)confirmFilm(+d.pickFilm);
     else if(edit.film&&'otherFilm' in d)chooseFilm();
     else if(!edit.film&&['more','less','swapFood','stopSwap'].some(k=>k in d))changeFood(d);
    }
   }
   else if(d.endTest)showDialog('Отменить заказ?','<p class="sub">В демо столы снова станут доступны.</p><button class="gold" data-cancel-internal="'+esc(d.endTest)+'">Отменить заказ</button><button class="draft-action" data-close>Оставить</button>');
   else if(d.cancelInternal){
     btn.disabled=true;
     visits.send('cancelInternal',{id:d.cancelInternal}).then(()=>{
       modal.close();visits.reset();readScreen(true);if(page==='mine')render(true);
     }).catch(e=>{btn.disabled=false;if(e.status===409){modal.close();render(true)}notify(e.message)});
   }
   else if('quickAdd' in d){
    const plan=filmPlan.read(),id=+d.quickAdd;
    if(plan&&!derbyVisit.readDraft()&&!filmPlan.total(basket())){
      plan.cart[id]=Math.min(99,(plan.cart[id]||0)+1);
      if(filmPlan.save(plan))switchView('#filmplan');else notify('Не удалось добавить блюдо');
      return true;
    }
    const c=basket();c[id]=Math.min(99,(c[id]||0)+1);
    if(save(c)){modal.close();if(page==='preorder')render(true);else switchView('#preorder')}
   }else if(['preorder','food'].includes(page)&&'foodPicture' in d)dishSheet(dish(+d.foodPicture));
   else if('regularGroup' in d){group=+d.regularGroup;render(true)}
   else if(['preorder','food'].includes(page)&&('more' in d||'less' in d)){
     const id=+(d.more??d.less),c=basket();c[id]=Math.min(99,Math.max(0,(c[id]||0)+(d.more!==undefined?1:-1)));
     if(save(c)){if(page==='food')paintFood();else render(true)}
   }else return false;
   return true;
 }
 document.addEventListener('input',e=>{
   if(e.target.id==='food-term'){term=e.target.value;paintFood()}
   else if(e.target.id==='add-food-term'&&edit){edit.term=e.target.value;paintFoodResults()}
   else if(e.target.id==='replace-film-term'&&edit){edit.term=e.target.value;paintFilms()}
 });
 setInterval(()=>{
   if(!document.hidden&&!inFlight&&!document.querySelector('dialog[open]')&&page==='mine'&&Date.now()-updated>28500){
    updated=Date.now();showList(false);
   }
 },30000);
 return {draft,basket,save,pageOrder,foodPage,review,listPage,card,init,use,hasFood:()=>filmPlan.total(basket())>0};
})();

;
function startRoom(root,params){
'use strict';
const $=q=>document.querySelector(q);
const {lengths,startOptions,timeText,lengthText,endText,guestLabel,seatsLabel}=bookingDemo;
const mosNow=derbyVisit.now;
const initial=mosNow(), baseDay=initial.mins>=19*60?1:0;
const state={room:1,screening:null,day:baseDay,start:19*60,duration:lengths[0],guests:null,selected:null,view:'room'};
const query=new URLSearchParams(params);
const source=query.get('from');
if(query.get('room')==='2'){state.room=2;state.selected=null}
const closeRoom=document.querySelector('.exit-room');
if(['schedule','menu','preorder','mine','films','filmplan','filmfood'].includes(source)){
  const filter=query.get('filter'),kind=query.get('type');
  closeRoom.href='#'+source+(source==='schedule'&&/^(saved|[0-9]|[12][0-9]|30)$/.test(filter)?'/'+filter+(['sport','cinema'].includes(kind)?'/'+kind:''):'');
}
const preset=derbyVisit.parseRequest(params,initial);
if(preset){
  Object.assign(state,preset);
  const duration=Number(query.get('duration'));
  if(lengths.includes(duration))state.duration=duration;
  if(query.has('screening')){
    try{
      const data=JSON.parse(demoStorage.getItem('derby:screening:v1'));
      if(data?.start===Number(query.get('screening'))&&data.start===initial.date+preset.day*derbyVisit.day+preset.start*60000&&
        data.hall===state.room&&data.duration===duration&&Number.isInteger(duration)&&duration>=90&&duration<=720){
        state.screening=data.start;state.duration=duration;
      }
    }catch{}
  }
}
if(query.has('draft')){
  const draft=derbyVisit.readDraft();
  if(draft && draft.date<=initial.date+15*derbyVisit.day && derbyVisit.future(draft.date,draft.start,initial)){
    Object.assign(state,{room:draft.room,screening:draft.screening,day:(draft.date-initial.date)/derbyVisit.day,start:draft.start,guests:draft.guests,duration:draft.duration,selected:draft.selected});
  }
}
const dateAt=day=>new Date(initial.date+day*86400000);
function dayText(day,format='short'){
  const d=dateAt(day);
  if(format==='short'&&day<=1)return ['Сегодня','Завтра'][day];
  const options={timeZone:'UTC'};
  if(format==='week')options.weekday='short';
  else {options.day='numeric';options.month=format==='long'?'long':'short'}
  return d.toLocaleDateString('ru-RU',options).replace(/\.$/,'');
}
function startsFor(day){
  const cur=mosNow(),difference=(dateAt(day).getTime()-cur.date)/86400000;
  return startOptions.filter(m=>difference>0 || (difference===0 && m>cur.mins));
}
const statusText={unverified:'Уточните у бармена',waiting:'Проверяем',unmapped:'Недоступен',small:'Мало мест',free:'Свободен',chosen:'Выбран',busy:'Занят'};
const getStatus=table=>visits.table(table,dateAt(state.day).getTime(),state.room,state.start,state.duration,state.guests);
let live;
const offer=document.createElement('div');
let noteTimer;
function notify(msg){
  clearTimeout(noteTimer);
  const el=$('#note');el.textContent=msg;el.classList.add('visible');
  noteTimer=setTimeout(()=>{el.classList.remove('visible');el.textContent=''},2600);
}
function setFilter(key,text,descr){
  const btn=$('#'+key);btn.querySelector('span').textContent=text;btn.setAttribute('aria-label',descr);
}
function buttonState(button,t,status){
  button.classList.remove('free','chosen','busy','small');button.classList.add(status==='unverified'?'small':['waiting','unmapped'].includes(status)?'busy':status);
  button.setAttribute('aria-label','Стол №'+t.id+', '+seatsLabel(t.cap)+'. '+statusText[status]);
  button.setAttribute('aria-pressed',status==='chosen'?'true':'false');
  button.setAttribute('aria-disabled',!['free','chosen'].includes(status)?'true':'false');
  if(button.classList.contains('table'))button.querySelector('.mark').hidden=status!=='chosen';
  else button.querySelector('.desc').textContent=statusText[status];
}
function refresh(){
  if(!root.isConnected)return;
  live=visits.load(dateAt(state.day).getTime(),state.room,refresh);
  const retry=!!live.error;
  const restriction=visits.restriction(live,state.start),unverified=restriction==='unverified';
  const notice=$('#account-note');
  notice.hidden=!restriction;
  notice.textContent=unverified?'Не удалось проверить открытые счета. На ближайшие 3 часа столы можно забронировать по телефону.':
   restriction?'Столы с открытым счётом недоступны на ближайшие 3 часа.':'';
  $('#legend').hidden=state.room===2||state.view==='list'||unverified;
  const note=retry?'Ошибка связи':live.pending?'Проверяем столы':visits.label(live.channel);
  let picked=(state.room===2?hallTwoTables:hallTables).find(t=>t.id===state.selected);
  if(picked&&!live.pending&&!live.error&&getStatus(picked)!=='free'){
    const msg='Стол №'+visits.posNumber(state.room,picked.id)+' · '+statusText[getStatus(picked)];
    state.selected=null;picked=null;notify(msg);
  }
  if(live.pending||retry)picked=null;
  const needsParty=!derbyVisit.validParty(state.guests);
  const label=needsParty?'Указать гостей':retry?'Повторить':unverified?'Другая дата':'Продолжить';
  $('#next').textContent=label;
  $('#next').disabled=!needsParty&&!retry&&!unverified&&!picked;
  $('#next').setAttribute('aria-label',label+(!needsParty&&picked?', зал №'+state.room+', стол №'+visits.posNumber(state.room,picked.id):''));
  $('#party').classList.toggle('needs-party',needsParty);
  setFilter('day',dayText(state.day),'Дата, '+dayText(state.day,'long'));
  setFilter('time',timeText(state.start),'Начало в '+timeText(state.start));
  setFilter('party',guestLabel(state.guests),needsParty?'Сколько вас будет?':'Изменить число гостей, '+guestLabel(state.guests));
  $('#duration').disabled=!!state.screening;
  $('#duration strong').textContent=lengthText(state.duration);
  $('#duration span').textContent='до '+endText(state);
  $('#duration').setAttribute('aria-label','Длительность '+lengthText(state.duration)+', до '+endText(state)+(state.screening?'. На весь сеанс':'. Изменить длительность'));
  const second=state.room===2;
  $('#stage').hidden=second;
  $('#second').hidden=!second;
  $('#view').hidden=second;
  // Both halls, the floor plan and list share one fixed pair of actions.
  const visible=!!picked&&!needsParty&&!unverified;
  offer.hidden=!visible;
  const html=visible?visitOffer({...state,date:dateAt(state.day).getTime()},true,checkout.hasFood()):'';
  if(offer.offerHTML!==html){offer.offerHTML=html;offer.innerHTML=html;if(visible)drawIcons(offer)}
  if(unverified&&!needsParty){
    $('#selection-title').textContent='Только по телефону';
    $('#selection-cap').textContent='Или выберите позже';
  }
  $('#info span').textContent='Зал №'+state.room;
  $('#info').setAttribute('aria-label','Зал №'+state.room+'. Сменить зал или посмотреть обозначения');
  if(second){
    for(const b of document.querySelectorAll('[data-second]')){
      const status=getStatus(hallTwoTables[+b.dataset.second-1]);
      b.disabled=status!=='free';
      b.setAttribute('aria-pressed',String(!b.disabled&&+b.dataset.second===state.selected));
      b.setAttribute('aria-label','Стол №'+(20+Number(b.dataset.second))+(b.disabled?', '+statusText[status]:''));
    }
    if(unverified&&!needsParty)return;
    $('#selection-title').textContent=needsParty?'Сколько вас?':picked?'Стол №'+visits.posNumber(state.room,picked.id):'Выберите стол';
    $('#selection-cap').textContent=note;
    return;
  }
  let freeCount=0;
  for(const t of hallTables){
    let status=getStatus(t);
    if(status==='free')freeCount++;
    if(t.id===picked?.id)status='chosen';
    document.querySelectorAll('[data-table="'+t.id+'"]').forEach(button=>buttonState(button,t,status));
  }
  if(unverified&&!needsParty)return;
  $('#selection-title').textContent=needsParty?'Сколько вас?':picked?'Стол №'+visits.posNumber(state.room,picked.id):freeCount||retry||live.pending?'Выберите стол':'Нет столов';
  $('#selection-cap').textContent=note;

}
function chooseTable(event){
  const button=event.target.closest('button[data-table]');
  if(!button)return;
  if(!state.guests)return partySheet();
  const t=hallTables.find(v=>v.id===Number(button.dataset.table));
  const status=getStatus(t);
  if(status==='waiting'||status==='unmapped')return notify(live.error||statusText[status]);
  if(status==='unverified')return notify('Выберите более позднее время или уточните у бармена');
  if(status==='busy')return notify('Стол №'+t.id+' занят в это время');
  if(status==='small')return notify('За столом №'+t.id+' только '+seatsLabel(t.cap));
  clearTimeout(noteTimer);$('#note').classList.remove('visible');
  state.selected=state.selected===t.id?null:t.id;
  refresh();
}
function toggleView(){
  const listMode=state.view==='room';
  state.view=listMode?'list':'room';$('#room').hidden=listMode;$('#list').hidden=!listMode;
  $('#legend').hidden=listMode||visits.restriction(live,state.start)==='unverified';
  $('#view span').textContent=listMode?'Схема':'Список';
  $('#view canvas').dataset.icon=listMode?'map':'list';
  icon($('#view canvas'));
  if(!listMode){drawRoom();return}
  const picked=$('#list .chosen');
  $('#list').scrollTop=picked?Math.max(0,picked.offsetTop-$('#list').clientHeight/2+picked.offsetHeight/2):0;
}
const modal=$('#dialog');
const phoneHint='<p class="phone"><canvas data-icon="phone" aria-hidden="true"></canvas><span>Бронь дольше 3 часов — только по телефону.</span></p>';
function showDialog(title,html){
  $('#note').classList.remove('visible');
  $('#modal-heading').textContent=title;
  $('#modal-body').innerHTML=html;
  modal.showModal(); modal.scrollTop=0;drawIcons(modal);
  const focusChoice=modal.querySelector('.times [aria-pressed=true]');
  if(focusChoice)focusChoice.parentElement.scrollTop=focusChoice.offsetTop-focusChoice.parentElement.offsetTop-90;
}
function choices(key,title,options,extra='',gridClass=''){
  const list=options.map(({value,label,sub,disabled})=>
    '<button type="button" data-key="'+key+'" data-value="'+value+'" aria-pressed="'+(value===state[key])+'" '+(disabled?'disabled':'')+'>'+label+(sub?'<small>'+sub+'</small>':'')+'</button>').join('');
  showDialog(title,'<div class="choices '+gridClass+'">'+list+'</div>'+extra);
}
function durationSheet(){
  choices('duration','Длительность брони',lengths.map(value=>({value,label:lengthText(value),sub:'до '+endText({...state,duration:value})})),phoneHint,'lengths');
}
function dateSheet(){
  const now=mosNow();const today=Math.max(0,Math.round((now.date-initial.date)/86400000));
  const options=Array.from({length:16},(_,i)=>{const value=today+i;return {value,label:dayText(value,'month'),sub:i===0?'Сегодня':i===1?'Завтра':dayText(value,'week'),disabled:startsFor(value).length===0}});
  choices('day','Дата визита',options,'','days');
}
function timeSheet(){
  const starts=startsFor(state.day);
  if(!starts.length)return dateSheet();
  choices('start','Начало визита',starts.map(value=>({value,label:timeText(value)})),'<p class="sub">'+dayText(state.day,'long')+' · время московское</p>','times');
}
function partySheet(){
  showDialog('Сколько вас будет?',derbyVisit.guestOptions(state.guests)+
    '<p class="sub">'+(state.room===2?'Вместимость столов второго зала уточнит администратор.':'Подсветим свободные столы, за которыми все поместятся.')+'</p>');
}
function showInfo(){
  const selector='<div class="hall-options">'+[1,2].map(n=>'<button type="button" data-hall="'+n+'" aria-pressed="'+(state.room===n)+'">Зал №'+n+'<small>'+(n===1?'8 столов':'5 столов')+'</small></button>').join('')+'</div>';
  showDialog('Выберите зал',selector+(state.room===1?
    '<p class="hint"><canvas data-icon="seat" aria-hidden="true"></canvas><span>8 столов на 38 мест. Нажмите на стол или его стулья, чтобы выбрать весь стол.</span></p>'+
    '<p class="hint tv"><canvas data-icon="screen" aria-hidden="true"></canvas><span>Синие метки показывают все 9 телевизоров. Треугольник указывает, куда обращён экран.</span></p>'+
    '<p class="hint"><canvas data-icon="bar" aria-hidden="true"></canvas><span>Вход внизу слева. Места у барной стойки не бронируются.</span></p>'+
    '':'<p class="sub">Столы №21–25 стоят в один ряд. Количество мест уточнит администратор.</p>')+
    (state.screening?'<p class="sub">При смене зала начнётся выбор обычного стола.</p>':phoneHint)+'<p class="sub">'+(live.channel==='iiko'?'Данные о бронях поступают из iiko.':'Проверка внутри Derby. Реальная занятость iiko не учитывается.')+'</p><button class="gold" type="button" data-close>Понятно</button>');
}
function continueVisit(dest='#preorder'){
  if(!derbyVisit.validParty(state.guests))return partySheet();
  if(visits.restriction(live,state.start)==='unverified')return dateSheet();
  if(live.error){notify(live.error);visits.reset();return refresh()}
  const table=(state.room===2?hallTwoTables:hallTables).find(t=>t.id===state.selected);
  if(!table||getStatus(table)!=='free')return refresh();
  if(!startsFor(state.day).includes(state.start))return notify('Выберите будущее время визита');
  const {start,duration,guests,selected,room,screening}=state;
  if(!derbyVisit.save({date:dateAt(state.day).getTime(),start,duration,guests,selected,room,screening}))return notify('Не удалось сохранить выбор');
  switchView('#preorder',true);
  if(dest!=='#preorder')switchView(dest);
}
function ordinaryVisit(){
  if(!state.screening)return;
  state.screening=null;state.duration=lengths[0];state.selected=null;
}
modal.addEventListener('click',e=>{
  const hall=e.target.closest('[data-hall]');
  if(hall){
    const room=+hall.dataset.hall;
    if(state.room!==room){
      ordinaryVisit();
      state.selected=null;state.room=room;
      if(state.view==='list')toggleView();
    }
    modal.close();refresh();
    if(room===1)drawRoom();
    return;
  }
  if(e.target===modal||e.target.closest('[data-close], .close'))return modal.close();
  const party=e.target.closest('[data-party-size]');
  if(party){
    const n=Number(party.dataset.partySize);
    if(!derbyVisit.validParty(n))return;
    state.guests=n;
    modal.close();refresh();
    return;
  }
  const button=e.target.closest('button[data-key]');
  if(!button||button.disabled)return;
  const {key,value}=button.dataset;
  if(!['duration','day','start'].includes(key))return;
  if(key==='duration' && !lengths.includes(Number(value)))return;
  if(['day','start'].includes(key)&&state[key]!==Number(value))ordinaryVisit();
  state[key]=Number(value);
  let note='';
  if(key==='day' && !startsFor(state.day).includes(state.start)){
    state.start=startsFor(state.day)[0];note='Ближайшее время на эту дату — '+timeText(state.start);
  }
  modal.close();refresh();
  if(note)notify(note);
  if(key==='duration' && state.duration===180 && !$('#note').classList.contains('visible'))notify('Бронь дольше 3 часов — только по телефону');
});
function init(){
  makeTables();
  $('#second-line').innerHTML=hallTwoTables.map(t=>'<button type="button" aria-label="Стол №'+(20+t.id)+'" data-second="'+t.id+'">№'+(20+t.id)+'</button>').join('');
  $('#second-line').addEventListener('click',event=>{
    const row=event.target.closest('[data-second]');
    if(!row||row.disabled||visits.restriction(live,state.start)==='unverified')return;
    if(!state.guests)return partySheet();
    const id=+row.dataset.second;state.selected=state.selected===id?null:id;refresh();
  });
  $('#list').innerHTML=hallTables.map(t=>'<button type="button" data-table="'+t.id+'"><span class="num" aria-hidden="true"><i class="mini mini-'+t.cap+'"><i></i></i></span>'+
    '<span class="name">Стол №'+t.id+'<small>'+seatsLabel(t.cap)+'</small></span><span class="desc"></span></button>').join('');
  $('#stage').addEventListener('click',chooseTable);
  $('#view').addEventListener('click',toggleView);
  $('#info').addEventListener('click',showInfo);
  $('#day').addEventListener('click',dateSheet);
  $('#time').addEventListener('click',timeSheet);
  $('#party').addEventListener('click',partySheet);
  $('#duration').addEventListener('click',durationSheet);
  offer.id='table-offer';offer.hidden=true;
  $('footer').before(offer);
  offer.addEventListener('click',e=>{
    if(e.target.closest('[data-visit-films]'))continueVisit(visitFilms);
    else if(e.target.closest('[data-visit-food]'))continueVisit('#food');
  });
  roomOffer=()=>{if(state.selected)refresh()};
  $('#next').removeAttribute('aria-haspopup');
  $('#next').addEventListener('click',()=>continueVisit());
  refresh();
  const paint=()=>{if(root.isConnected){drawRoom();drawIcons()}};
  paint();if(!state.guests)partySheet();
  document.fonts.ready.then(paint);
  const observer=new ResizeObserver(paint);observer.observe($('#room'));
  window.addEventListener('resize',paint);
  const timer=setInterval(()=>{if(!document.hidden&&!modal.open&&!live.pending){visits.reset();refresh()}},60000);
  return ()=>{clearInterval(timer);clearTimeout(noteTimer);modal.close();observer.disconnect();window.removeEventListener('resize',paint);root.replaceWith(demoMain)};
}
return init();

}
;
'use strict';
const byId=id=>document.getElementById(id);
const content=byId('content'), modal=byId('dialog');
const {fmt,readable,day,iso,future,now}=derbyVisit;
const {timeText,endText,guestLabel}=bookingDemo;
const symbol=name=>'<canvas data-icon="'+name+'" aria-hidden="true"></canvas>';
const money=price=>price.toLocaleString('ru-RU')+' ₽';
const picture=(d,load='lazy')=>imageFor('d'+d.id,640,480,load==='lazy');
const dish=id=>menuItems.find(d=>d.id===id);
const schedulesKey='derby:games:v1';
let clock=now(), games=[], page='home',filter='0',category=-1,searchTerm='',timer;
let starred=new Set();
try{
  const keys=JSON.parse(demoStorage.getItem(schedulesKey)||'[]');
  if(Array.isArray(keys))starred=new Set(keys.filter(k=>typeof k==='string'&&/^[-a-zA-Z0-9_:]{1,100}$/.test(k)));
}catch{}
function notify(text){
  clearTimeout(timer);
  byId('note').textContent=text;
  byId('note').classList.add('visible');
  timer=setTimeout(()=>byId('note').classList.remove('visible'),1900);
}
function when(date){
  const n=(date-clock.date)/day;
  return n===0?'Сегодня':n===1?'Завтра':readable(date);
}
function whenGame(g){return when(g.date)+' в '+timeText(g.time)}
function showDialog(title,body){
  byId('modal-heading').textContent=title;
  byId('modal-body').innerHTML=body;
  modal.showModal();
  modal.scrollTop=0;drawIcons(modal);
}
function info(){
  showDialog('Проверка Derby',
    '<p class="hint">'+symbol('screen')+'<span>Матчи и сеансы из афиши Derby. Пробные показы отмечены отдельно. Акции приведены для примера. Время московское.</span></p>'+
    '<p class="hint">'+symbol('cutlery')+'<span>В меню Derby '+menuItems.length+' позиций. Цены из iiko на 24 декабря 2026 года. В карточках отмечены изображения, созданные с помощью ИИ.</span></p>'+
    '<p class="hint">'+symbol('table')+'<span>Столы первого зала показаны по схеме. Во втором зале временно указан один ряд из пяти столов. Пробные заявки смотрите в разделе «Мои брони» на этом устройстве. В бар и iiko они не передаются. Оплаты нет.</span></p>'+
    '<button class="gold" type="button" data-close>Понятно</button>');
}
function book(label,g){
  let args=new URLSearchParams();
  if(g){args.set('date',iso(g.date));args.set('time',g.time)}
  if(page!=='home')args.set('from',page);
  if(page==='schedule'){args.set('filter',filter);args.set('type',programmeType)}
  if(g?.duration)args.set('duration',g.duration);
  if(g?.hall===2)args.set('room',2);
  if(g?.screening)args.set('screening',g.start);
  return '<a class="gold action" href="#reserve'+(args.size?'?'+args.toString():'')+'">'+symbol('date')+label+'</a>';
}
// The demo reservation API accepts half-hour slots only. Never change the advertised start.
function eventBooking(g){
  if(!g||!future(g.date,g.time)||g.date>now().date+15*day)return '';
  const time=bookingDemo.startOptions.filter(t=>t<=g.time&&future(g.date,t)).at(-1);
  if(time===undefined)return '';
  const duration=bookingDemo.lengths.find(n=>n*60000>=g.end-(g.date+time*60000))||180;
  return book('Выбрать стол к '+timeText(time),{...g,time,duration});
}
function favorite(g){
  const saved=starred.has(g.id);
  return '<button class="save-game" type="button" data-save-game="'+g.id+'" aria-label="'+
    (saved?'Убрать из сохранённых, ':'Сохранить, ')+esc(g.title)+'" aria-pressed="'+saved+'">'+symbol(saved?'bookmarked':'bookmark')+'</button>';
}
function gameRow(g,markDay=false){
  const past=g.end<=clock.date+clock.mins*60000;
  return '<div class="game-row'+(past?' past':'')+'">'+
    '<button class="game" type="button" data-event="'+g.id+'" aria-haspopup="dialog">'+
    '<span class="slot">'+(!past&&!future(g.date,g.time,clock)?'Идёт':timeText(g.time))+'</span>'+
    '<span class="game-label"><strong>'+esc(g.title)+'</strong><span>'+
    (markDay?when(g.date)+' · ':'')+esc(g.competition)+'</span></span></button>'+favorite(g)+'</div>';
}
function gameSheet(g){
  if(!g)return;
  const active=future(g.date,g.time);
  showDialog(g.title,'<div class="arena scene '+g.sport+'"></div>'+
    '<div class="facts"><div><span>'+esc(g.competition)+'</span><strong>'+timeText(g.time)+' МСК</strong></div>'+
    '<div><span>Дата</span><strong>'+readable(g.date)+'</strong></div></div>'+
    (active?'<p class="sub">Время брони можно изменить на схеме зала.</p>'+
      eventBooking(g):
      '<p class="sub">Время начала уже прошло. Для визита можно выбрать другое время.</p>'+book('Выбрать другое время')));
}
function setFavorite(id){
  if(starred.has(id))starred.delete(id);else starred.add(id);
  try{demoStorage.setItem(schedulesKey,JSON.stringify([...starred]))}catch{notify('Закладки доступны до закрытия страницы')}
  if(page==='schedule'&&filter==='saved'){render(true);return}
  const elem=content.querySelector('[data-save-game="'+id+'"]');
  const g=games.find(v=>v.id===id);
  if(elem&&g){
    elem.outerHTML=favorite(g);
    const btn=content.querySelector('[data-save-game="'+id+'"]');
    icon(btn.querySelector('canvas'));
    btn.focus({preventScroll:true});
  }
  if(page==='home'&&starred.has(id))notify('Сохранено в афише');
}
const promos=[
  {id:0,badge:'Акция',title:'Крылья 2 + 1',blurb:'При заказе двух порций крыльев барбекю третья в подарок.',example:'Условия приведены для примера. Действующие акции уточняйте в баре.'},
  {id:3,badge:'Новинка',title:'Бургер «Мономах»',blurb:'',example:'Отметка «Новинка» показана для примера.'}
];
function promoCard(p,index){
  const d=dish(p.id);
  return '<button class="story" type="button" data-story="'+index+'" aria-haspopup="dialog"><span class="dish-picture">'+
    picture(d,'eager')+'<span class="tag">'+p.badge+'</span></span><strong>'+p.title+'</strong></button>';
}
function dishSheet(d,p){
  showDialog(p?p.title:d.name,
    '<div class="dish-big">'+picture(d,'eager')+'</div>'+
    (d.illustrated?'<p class="sub">Пример подачи создан с помощью ИИ. В баре блюдо может выглядеть иначе.</p>':'')+
    (p&&p.blurb?'<p>'+p.blurb+'</p>':'')+
    '<div class="dish-price"><span>'+(p&&p.id===0?'Порция крыльев барбекю':categories[d.category])+'</span><strong>'+money(d.price)+'</strong></div>'+
    (p?'<p class="sub">'+p.example+'</p>':'')+
    '<button class="gold action" data-quick-add="'+d.id+'">Добавить в предзаказ</button>'+(p?'<a class="draft-action center" href="#menu">Открыть меню</a>':''));
}
function home(){
  rotation=0;
  const draft=derbyVisit.readDraft();
  const cinema=filmPlan.read();
  const banner=cinema&&future(cinema.date,cinema.time,clock)&&!draft?
    '<a class="saved-visit" href="#filmplan">'+symbol('calendar')+'Зал №'+cinema.room+(cinema.tables.length?' · №'+visits.posTables(cinema).join(', '):' · Кино')+'<strong>'+when(cinema.date)+', '+timeText(cinema.time)+'</strong></a>':
    draft&&future(draft.date,draft.start,clock)?
    '<a class="saved-visit" href="#preorder">'+symbol('calendar')+'Зал №'+draft.room+' · Стол №'+visits.posNumber(draft.room,draft.selected)+'<strong>'+when(draft.date)+', '+timeText(draft.start)+'</strong></a>':'';
  return '<h1>Главная Derby</h1>'+banner+
    '<div class="main-book">'+book('Забронировать стол')+'</div>'+
    '<section class="block headline-board"><div class="section-title"><h2>Афиша</h2><a href="#schedule">Вся афиша</a></div>'+
    '<div id="programme">'+programmeRows()+'</div></section>'+
    '<section class="block offers"><div class="section-title"><h2>Акции и новинки</h2><a href="#menu">Всё меню</a></div>'+
    '<div class="stories">'+promos.map(promoCard).join('')+'</div></section>';
}
function schedule(){
  const saved=filter==='saved', idx=saved?0:Number(filter);
  const title='<div class="section-title page-heading"><h1>Афиша</h1><a class="bookmarks" href="#schedule/'+(saved?'0':'saved')+'">'+
    symbol(saved?'date':'bookmark')+(saved?'Все даты':'Сохранённые')+'</a></div>';
  const status='<p class="guide" id="programme-status" '+(feedState==='cached'?'':'hidden')+'>Не удалось обновить афишу. Показана сохранённая версия.</p>';
  const header=title+(!saved?agendaTabs():'')+(!saved&&programmeType!=='sport'?catalogueAction():'')+status;
  if(!saved&&programmeType==='cinema')return header+'<div id="screenings">'+cinemaListings()+'</div>';
  const upcoming=games.filter(g=>saved?starred.has(g.id):g.date===clock.date+idx*day);
  const eventDates=new Set([...games,...(programmeType==='all'?shows.filter(s=>!s.hidden):[])].map(item=>item.date));
  const last=Math.max(clock.date,...eventDates);
  const count=Math.max(7,idx+1,Math.min(31,1+Math.round((last-clock.date)/day)));
  const days=Array.from({length:count},(_,i)=>{
    const date=clock.date+i*day;
    return '<a href="'+filmLink(i,programmeType)+'" class="day-link'+(eventDates.has(date)?' has-programme':'')+'" aria-label="'+readable(date)+'" '+(idx===i?'aria-current="date"':'')+'>'+
      '<span>'+fmt(date,{weekday:'short'})+'</span><strong>'+new Date(date).getUTCDate()+'</strong></a>';
  });
  const movies=!saved&&programmeType==='all'?shows.filter(s=>!s.hidden&&s.date===clock.date+idx*day&&s.end>clock.date+clock.mins*60000):[];
  const items=[...upcoming,...movies].sort((a,b)=>a.date-b.date||a.time-b.time);
  return header+(!saved?'<div class="dates">'+days.join('')+'</div>':'')+
    '<h2 class="day-name">'+(saved?'Сохранённые':(idx<2?when(clock.date+idx*day)+', ':'')+readable(clock.date+idx*day))+'</h2>'+
    (items.length?'<div class="game-list">'+items.map(g=>g.teams?gameRow(g,saved):showRow(g)).join('')+'</div>'+
      '<p class="guide">Время московское.</p>':
      '<p class="guide">'+(saved?'Здесь появятся трансляции, которые вы отметите закладкой.':emptyProgramme())+'</p>')+
    '<div class="lower-action">'+(eventBooking(items.find(v=>future(v.date,v.time,clock)))||book('Забронировать стол'))+'</div>';
}
function menu(){
  return '<div class="section-title page-heading"><h1>Меню</h1><span id="item-count" aria-live="polite"></span></div>'+
    '<label class="find">'+symbol('search')+'<input type="search" autocapitalize="off" placeholder="Найти блюдо" aria-label="Найти блюдо" maxlength="60" id="search"></label>'+
    '<div class="categories" aria-label="Категории блюд">'+['Все',...categories].map((c,i)=>
      '<button data-category="'+(i-1)+'" type="button" aria-pressed="'+(category===i-1)+'">'+c+'</button>').join('')+'</div>'+
    '<div id="dishes"></div><p class="guide">Цены на 24 декабря 2026 года. Часть изображений создана с помощью ИИ.</p>';
}
function fillDishes(){
  const rows=findDishes(searchTerm,category);
  byId('item-count').textContent=rows.length+' из '+menuItems.length;
  byId('dishes').innerHTML=rows.length?rows.map(d=>
    '<button class="dish" type="button" data-dish="'+d.id+'" aria-haspopup="dialog"><span class="dish-picture">'+
    picture(d)+'</span><strong>'+d.name+'</strong><span>'+money(d.price)+'</span></button>').join(''):
    '<div class="no-results"><p>Блюд по этому запросу нет.</p><button class="draft-action" type="button" data-reset>Сбросить фильтры</button></div>';
}
function preorder(){return checkout.pageOrder()}
function mine(){
  const d=derbyVisit.readDraft(),film=filmPlan.read();
  return checkout.listPage(false)+(film||d?'<div class="section-title"><h2>Черновики</h2></div>':'')+
    (film?filmSummary(film)+'<a href="#filmplan" class="v-link">К плану визита</a>':'')+
    (d?'<div class="visit-card"><div class="overline">'+symbol('calendar')+'Выбор стола</div><h2>Стол №'+visits.posNumber(d.room,d.selected)+' · Зал №'+d.room+'</h2>'+
      '<p class="v-small">'+readable(d.date)+' · '+timeText(d.start)+' – '+endText(d)+'</p><a class="v-link" href="#preorder">К оформлению</a>'+
      '<button class="erase" id="erase">Удалить черновик</button></div>':'');
}
function render(preserve=false){
  if(!demoMain.isConnected)return;
  const [,dest,f,kind]=(route===visitFilms?'#films':route).match(/^#([a-z]+)(?:\/([0-9]|[12][0-9]|30|saved)(?:\/(cinema|sport))?)?$/)||[];
  const returnToFilms=dest==='films'&&(page==='filmplan'||page==='reserve');
  programmeType=kind||'all';
  page=['schedule','menu','preorder','mine','films','filmplan','filmfood','food'].includes(dest)?dest:'home';
  demoMain.dataset.screen=page;
  clock=now();
  filter=f||'0';
  if(modal.open)modal.close();
  const top=preserve?content.scrollTop:returnToFilms?filmScroll:0;
  content.innerHTML=({home,schedule,menu,preorder,mine,films:filmCataloguePage,filmplan:moviePlanPage,filmfood:filmFoodPage,food:checkout.foodPage})[page]();
  checkout.init();
  if(page==='menu'){byId('search').value=searchTerm;fillDishes()}
  if(page==='films')fillFilms();
  if(page==='filmplan'||page==='filmfood')paintPlan();
  if(page==='filmplan'&&!preserve&&filmPlan.read()?.guests===null)movieGuests();
  document.title='Derby · '+({home:'Спортбар',schedule:'Афиша',menu:'Меню',preorder:'Предзаказ',mine:'Мои брони',films:'Выбрать фильм',filmplan:'План визита',filmfood:'Предзаказ к сеансу',food:'К столу'})[page];
  for(const a of document.querySelectorAll('a[data-page]')){
    if(a.dataset.page===(page.startsWith('film')?'schedule':page))a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  const filmStep=['filmplan','filmfood'].includes(page)&&filmPlan.read();
  byId('nav').querySelector('[data-page="reserve"]').href=filmStep?'#filmplan':'#reserve'+(page==='home'?'':'?from='+page+(page==='schedule'?'&filter='+filter+'&type='+programmeType:''));
  content.scrollTop=top;
  drawIcons();
}
document.addEventListener('click',event=>{
  if(page==='reserve')return;
  const btn=event.target.closest('button,a');
  if(event.target===modal||btn?.matches('[data-close],.close')){modal.close();return}
  if(!btn)return;
  const data=btn.dataset;
  if(checkout.use(btn))return;
  if(btn.id==='about')return info();
  if(data.event)return gameSheet(games.find(g=>g.id===data.event));
  if(data.saveGame)return setFavorite(data.saveGame);
  if(data.dish)return dishSheet(dish(+data.dish));
  if(data.story){const p=promos[+data.story];return dishSheet(dish(p.id),p)}
  if(data.category){
    category=+data.category;
    for(const c of content.querySelectorAll('[data-category]'))c.setAttribute('aria-pressed',String(c===btn));
    fillDishes();return;
  }
  if('reset' in data){category=-1;searchTerm='';return render()}
  if(btn.id==='erase')return showDialog('Удалить черновик?',
    '<p class="sub">С этого устройства удалятся выбранный стол, дата и время.</p>'+
    '<button type="button" class="gold" id="confirm-erase">Удалить</button><button type="button" class="draft-action" data-close>Оставить</button>');
  if(btn.id==='confirm-erase'){
    if(derbyVisit.save(null))return render();
    modal.close();notify('Не удалось удалить черновик');return;
  }
  if(btn.hasAttribute('href')&&btn.getAttribute('href')===route){
    event.preventDefault();
    if(page==='menu'&&data.page==='menu'){category=-1;searchTerm=''}
    render();return;
  }
  cinemaAction(btn);
});
content.addEventListener('input',e=>{if(e.target.id==='search'){searchTerm=e.target.value;fillDishes()}});
window.addEventListener('resize',()=>drawIcons());
window.addEventListener('storage',e=>{
  if(page==='reserve'||!e.key?.startsWith('db.gas.2.'))return;
  const key=e.key.slice(9);
  if(key==='derby:cinema-plan:v1'&&page==='films'){
    if(route===visitFilms){if(!modal.open)render(true)}else byId('catalogue-draft').innerHTML=cataloguePlan();
  }
  if(key==='derby:cinema-plan:v1'&&['filmplan','filmfood','mine'].includes(page)&&!modal.open)render(true);
  if(key==='derby:plan:v1'&&(['home','mine','preorder','food'].includes(page)||route===visitFilms)&&!modal.open)render(true);
  if(key==='derby:ordinary:cart:v1'&&['preorder','food'].includes(page)&&!modal.open)render(true);
  if(key===schedulesKey){
    try{
      const keys=JSON.parse(e.newValue||'[]');
      if(Array.isArray(keys))starred=new Set(keys.filter(k=>typeof k==='string'&&/^[-a-zA-Z0-9_:]{1,100}$/.test(k)));
    }catch{return}
    if(['home','schedule'].includes(page)&&!modal.open)render(true);
  }
});
setInterval(()=>{
  if(document.hidden||modal.open)return;
  const t=now();
  if(page==='preorder'){
    const d=derbyVisit.readDraft();
    if(d&&future(d.date,d.start,clock)&&!future(d.date,d.start,t))render(true);
    return;
  }
  if(!['home','schedule','filmplan'].includes(page))return;
  if(t.date!==clock.date||games.some(g=>future(g.date,g.time,clock)!==future(g.date,g.time,t)))return render(true);
  if(t.mins!==clock.mins){
    clock=t;
    if(games.length||shows.length||page==='filmplan')updateProgramme();
  }
},5000);
render();
movieEvents();
if(location.hash&&location.hash!=='#home')switchView(location.hash,true,true);
