// Primero la red (siempre la última versión); si no hay conexión, la copia guardada.
const CACHE='entreno15-3';
const FILES=['./','css/estilos.css','js/cuerpo.js','js/app.js','vendor/three.min.js','texturas/atleta.jpg','fuentes/plus-jakarta-sans-latin-wght-normal.woff2','fuentes/jetbrains-mono-latin-wght-normal.woff2','iconos/icono.svg','iconos/icono-192.png','manifest.json','menu/','menu/menu.css','menu/menu.js','menu/manifest.json','menu/icono.svg','menu/icono-192.png','fuentes/gabarito-latin-wght-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('entreno15-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(CACHE).then(k=>k.put(e.request,c)))}return r})
    .catch(async()=>await caches.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?caches.match('./'):undefined)||Response.error()));
});
