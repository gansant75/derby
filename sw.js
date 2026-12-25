const scope=self.registration.scope;
const prefix='derby-demo-v3:'+scope+':';
const release=prefix+'v3.11.0';
const url=file=>new URL(file,scope).href;
const shell=['','install.html','shortcut.html','shortcut.js','derby.css','derby.js','manifest.webmanifest','pwa.js','pwa.css','updates.js','updates.css'];
const images=['icon-180.png','icon-192.png','icon-512.png','maskable-512.png','art-1.json'];

// Only cache complete, same-origin files. A temporary HTML error page must
// never replace a working script, icon or manifest for the next offline run.
function usable(file,response){
 if(response.status!==200||response.type!=='basic'||response.redirected)return false;
 const mime=(response.headers.get('content-type')||'').split(';')[0].trim();
 if(file===''||file.endsWith('.html'))return mime==='text/html';
 if(file.endsWith('.js'))return /^(application|text)\/(x-)?javascript$/i.test(mime);
 if(file.endsWith('.css'))return mime==='text/css';
 if(file.endsWith('.png'))return mime==='image/png';
 if(file.endsWith('.webmanifest'))return mime!=='text/html';
 return mime.includes('json');
}
async function preload(cache,file,optional){
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),optional?2500:15000);
 try{
   const src=['updates.js','updates.css','derby.js','derby.css'].includes(file)?file+'?v=3.11.0':
     file==='pwa.js'?file+'?v=8':['pwa.css','shortcut.js'].includes(file)?file+'?v=7':file;
   const response=await fetch(url(src),{cache:'reload',credentials:'omit',redirect:'error',signal:controller.signal});
   if(!usable(file,response))throw Error('Missing guest resource: '+file);
   await cache.put(url(file),response);
 }finally{clearTimeout(timeout)}
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(release);
 // The previous worker stays active if a required file cannot be refreshed.
 await Promise.all([
   Promise.all(shell.map(file=>preload(cache,file,false))),
   Promise.allSettled(images.map(file=>preload(cache,file,true)))
 ]);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==release)await caches.delete(key);
})()));

async function serve(request,file,immutable){
 const key=url(file);
 const cache=await caches.open(release).catch(()=>null);
 const cached=cache?await cache.match(key).catch(()=>null):null;
 if(immutable&&cached)return cached;
 // Use the real request including version parameters. Only the local cache
 // key is canonical, so different short-link IDs share the offline shell.
 const controller=new AbortController();
 const timeout=cached?setTimeout(()=>controller.abort(),3500):null;
 try{
   const response=await fetch(request,{cache:immutable?'default':'no-cache',signal:controller.signal});
   if(!usable(file,response))return cached||response;
   if(cache)try{await cache.put(key,response.clone())}catch{
     if(cached&&controller.signal.aborted)return cached;
   }
   return response;
 }catch(error){
   if(cached)return cached;
   throw error;
 }finally{clearTimeout(timeout)}
}
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(scope)||req.headers?.has('range'))return;
 let file=u.pathname.slice(new URL(scope).pathname.length);
 if(file==='index.html')file='';
 if((file===''||file.endsWith('.html'))&&req.mode!=='navigate')return;
 const immutable=images.includes(file)||/^art-[a-z0-9-]+\.json$/.test(file);
 if(!immutable&&!shell.includes(file))return;
 event.respondWith(serve(req,file,immutable));
});
