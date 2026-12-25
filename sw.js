const prefix='derby-demo-v3:'+self.registration.scope+':';
const release=prefix+'v4-3-agenda';
const files=["./","derby.css","derby.js","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","maskable-512.png","art-1.json"];
const url=name=>new URL(name,self.registration.scope).href;
const shell=files.map(url),home=url('./');
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
   const cache=await caches.open(release);
   await cache.addAll(shell.map(uri=>new Request(uri,{cache:'reload',credentials:'omit'})));
   await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
   for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==release)await caches.delete(name);
   await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 const full=String(u.origin)+u.pathname;
 const isHome=req.mode==='navigate'&&(full===home||full===url('index.html'));
 if(!isHome&&!shell.includes(full)&&!/^art-[a-z0-9-]+\.json$/.test(full.slice(self.registration.scope.length)))return;
 event.respondWith((async()=>{
   const cache=await caches.open(release),key=isHome?home:full,hit=await cache.match(key);
   if(hit)return hit;
   const ans=await fetch(req);
   if(ans.ok&&ans.type==='basic'&&!ans.redirected&&!isHome&&ans.headers.get('content-type')?.includes('json')){
     try{await cache.put(key,ans.clone())}catch{}
   }
   return ans;
 })());
});
