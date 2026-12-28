const C='mico-d620c5a904',F=["./", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-mask.png", "apple-touch-icon.png", "lilita.woff2", "nunito-600.woff2", "nunito-800.woff2"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mico-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// página: rede primeiro, para receber atualização; sem internet, usa a cópia salva
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.mode==='navigate')e.respondWith(fetch(r.url,{cache:'no-store'}).catch(()=>new URL(r.url).pathname!==new URL(registration.scope).pathname?Response.redirect(registration.scope):caches.match('./',{cacheName:C})));
 else e.respondWith(caches.match(r,{cacheName:C}).then(m=>m||fetch(r)))});
