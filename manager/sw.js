// Only static UI may be served offline. Never handle credentials, orders or POST requests.
const prefix='derby-manager:'+self.registration.scope+':';
const release=prefix+'v1.4.0';
const url=name=>new URL(name,self.registration.scope).href;
const shell=['./','style.css?v=exit-2','app.js?v=exit-2','updates.js?v=1.4.0','updates.css?v=1.4.0','store.js','install.js','manifest.webmanifest','icon-192.png','icon-512.png'].map(url);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(release);
 await cache.addAll(shell.map(uri=>new Request(uri,{cache:'reload',credentials:'omit'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==release)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==self.location.origin)return;
 let path=u.origin+u.pathname;
 if(path===url('index.html'))path=url('./');
 const asset=shell.find(uri=>uri.split('?')[0]===path);
 if(!asset)return;
 event.respondWith((async()=>{
   try{return await fetch(req)}
   catch(error){
     const fallback=await (await caches.open(release)).match(asset);
     if(!fallback)throw error;
     return fallback;
   }
 })());
});
