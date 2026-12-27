/* Uso sin conexión y versiones nuevas. sw.js guarda la web entera; cuando hay otra versión, la descarga aparte
   y aquí se decide cuándo cambiar, para no mezclar archivos ni cortar un entreno.
   puedeRecargar(): true si ahora no molesta. Si no, la versión nueva se ve al volver a abrir. */
export async function mantenerAlDia(puedeRecargar){
  if(window.claude||location.protocol!=='https:'||!navigator.serviceWorker)return;
  const sw=navigator.serviceWorker,habia=!!sw.controller;
  let pedido=false;
  sw.addEventListener('controllerchange',()=>{if(habia&&pedido&&puedeRecargar())location.reload()});
  const activar=w=>{if(w&&habia&&puedeRecargar()){pedido=true;w.postMessage('activar')}};
  try{
    const reg=await sw.register(new URL('../../sw.js',import.meta.url),{updateViaCache:'none'});
    activar(reg.waiting);
    reg.addEventListener('updatefound',()=>{const w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')activar(w)})});
  }catch{}
}
