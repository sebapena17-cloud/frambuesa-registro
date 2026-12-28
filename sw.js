const VERSION='frambuesa-v238';const BASE=['./','index.html','fruta108.jpg','icon-192.png','icon-512.png','apple-touch-icon.png','manifest.json','icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(BASE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// La página: se espera la red 4 segundos; con mala señal parte con la copia guardada y la nueva queda lista para la próxima
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
const red=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok||r.type==='opaque'){const c=r.clone();e.waitUntil(caches.open(VERSION).then(x=>x.put(e.request,c)))}return r});
if(e.request.mode!=='navigate'){e.respondWith(red.catch(()=>caches.match(e.request).then(r=>r||Response.error())));return}
e.waitUntil(red.catch(()=>{}));
const copia=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'));
e.respondWith(new Promise(ok=>{let ya=false;const da=r=>{if(!ya&&r){ya=true;ok(r)}};setTimeout(()=>copia().then(da),4000);red.then(r=>r.ok?da(r):copia().then(c=>da(c||r))).catch(()=>copia().then(c=>da(c||Response.error())))}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{for(const c of L){if('focus' in c)return c.focus()}return clients.openWindow('./')}))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(d.t||'Cambió el tiempo',{body:d.c||'Abre la app para ver si se puede cosechar.',icon:'icon-192.png',tag:d.t||'tiempo',renotify:true}))});
