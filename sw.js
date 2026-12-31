const cacheName='phrase-last-summer-personal-v2';
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','index.html','main.js','abc.js','personal.js','yin.js','mix.mp3','band.mp3','vocal.mp3','manifest.json','icon.png','small.png']))));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 e.respondWith((async()=>{
 const c=await caches.open(cacheName);
 if(new URL(e.request.url).pathname.endsWith('/personal.js')){
   try{const fresh=await fetch(e.request,{cache:'no-store'});if(fresh.ok){await c.put(e.request,fresh.clone());return fresh}}catch{}
 }
 const r=await c.match(e.request,{ignoreSearch:true});
 if(!r)return fetch(e.request);
 const range=e.request.headers.get('Range');
 if(!range)return r;
 const m=/^bytes=(\d+)-(\d*)$/.exec(range);
 if(!m)return fetch(e.request);
 const blob=await r.blob(),start=+m[1],end=m[2]?Math.min(+m[2],blob.size-1):blob.size-1;
 if(start>end)return new Response(null,{status:416});
 return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':'bytes '+start+'-'+end+'/'+blob.size,'Content-Length':end-start+1,'Accept-Ranges':'bytes'}})
 })())
});
