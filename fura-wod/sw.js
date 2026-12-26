// Rede primeiro, para receber sempre a versão nova; sem internet, usa a cópia salva (dá para treinar com bots).
const C='fura-wod',F=['./','estilo.css','app.js','mapa.js','partida.js','arte.js','missoes.js','peerjs.min.js','qrcode.js','lilita.woff2','nunito-600.woff2','nunito-800.woff2','manifest.webmanifest','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r.url,{cache:'no-cache'}).then(x=>{if(x.ok){const y=x.clone(),k=r.mode==='navigate'?'./':r;e.waitUntil(caches.open(C).then(c=>c.put(k,y)))}return x}).catch(()=>caches.match(r.mode==='navigate'?'./':r,{ignoreSearch:true})))});
