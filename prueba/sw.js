// Guarda la app para abrirla sin internet. Primero pide la versión nueva; si no hay red, usa la guardada.
const CACHE='prueba-3.4-248',ARCHIVOS=["./", "index.html", "web.css", "manifest.webmanifest", "logo.png", "icons/180.png", "icons/192.png", "alimentos.js", "comida-iconos.js", "conocimiento.js", "cuerpo.js", "ejercicios-svg.js", "ejercicios.js", "escaner.js", "iconos-linea.js", "mexicanos.js", "micros.js", "platillos.js", "productos-mx.js", "recetario.js", "recetas-fotos.js", "sonidos.js", "tecnica.js", "version.js", "web.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARCHIVOS)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('prueba-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok&&r.status===200){const c=r.clone();e.waitUntil(caches.open(CACHE).then(k=>k.put(e.request,c)))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('index.html'):Response.error()))))});
