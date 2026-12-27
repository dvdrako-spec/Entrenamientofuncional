/* Uso sin conexión. Guarda la web entera como una sola versión: se abre al instante desde la copia
   y nunca mezcla archivos de versiones distintas. js/nucleo/actualizar.js decide cuándo se pasa a la nueva. */
/* preparado: lo escribe npm run preparar, no lo edites a mano */
const VERSION='63c0889e3b',ARCHIVOS=[
  './',
  'menu/',
  'manifest.json',
  'iconos/icono.svg',
  'iconos/icono-192.png',
  'css/estilos.css',
  'css/tema.css',
  'js/3d/anatomia.js',
  'js/3d/cinematica.js',
  'js/3d/cuerpo.js',
  'js/3d/curvas.js',
  'js/3d/escena.js',
  'js/3d/materiales.js',
  'js/3d/modelo.js',
  'js/3d/movimientos/burpees.js',
  'js/3d/movimientos/calentar-estirar.js',
  'js/3d/movimientos/index.js',
  'js/3d/movimientos/pie.js',
  'js/3d/movimientos/plancha.js',
  'js/3d/movimientos/suelo.js',
  'js/3d/transiciones.js',
  'js/datos/comida.js',
  'js/datos/ejercicios.js',
  'js/nucleo/actualizar.js',
  'js/nucleo/almacen.js',
  'js/nucleo/avisos.js',
  'js/nucleo/formato.js',
  'js/nucleo/nube.js',
  'js/nucleo/progreso.js',
  'js/nucleo/rutina.js',
  'js/nucleo/salud.js',
  'js/nucleo/sesion.js',
  'js/principal.js',
  'js/vistas/ajustes.js',
  'js/vistas/comida.js',
  'js/vistas/controles.js',
  'js/vistas/cuerpo.js',
  'js/vistas/dom.js',
  'js/vistas/ejercicios.js',
  'js/vistas/entrenador.js',
  'js/vistas/entreno.js',
  'js/vistas/final.js',
  'js/vistas/hoy.js',
  'js/vistas/navegacion.js',
  'js/vistas/preparar.js',
  'js/vistas/progreso.js',
  'vendor/three.module.min.js',
  'modelos/atleta.bin',
  'modelos/atleta.json',
  'texturas/ceja.webp',
  'texturas/ojo.webp',
  'texturas/pelo.webp',
  'texturas/pestana.webp',
  'texturas/piel.webp',
  'texturas/ropa-n.webp',
  'texturas/ropa.webp',
  'texturas/zapato.webp',
  'fuentes/inter-latin-wght-normal.woff2',
  'fuentes/manrope-latin-wght-normal.woff2',
  'menu/icono.svg',
  'menu/manifest.json',
  'menu/menu.css',
  'menu/menu.js',
  'menu/platos.js',
  'menu/icono-192.png'
];
/* fin preparado */
const CACHE='entreno15-'+VERSION;

self.addEventListener('install',e=>e.waitUntil(
  // no-cache: pregunta al servidor si cada archivo ha cambiado, sin volver a bajar los que siguen igual
  caches.open(CACHE).then(c=>c.addAll(ARCHIVOS.map(u=>new Request(u,{cache:'no-cache'}))))
));
self.addEventListener('message',e=>{if(e.data==='activar')e.waitUntil(self.skipWaiting())});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('entreno15-')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),guardado=await c.match(e.request,{ignoreSearch:true});
    if(guardado)return guardado;
    try{return await fetch(e.request)}
    catch{return e.request.mode==='navigate'&&await c.match('./')||Response.error()}
  })());
});
