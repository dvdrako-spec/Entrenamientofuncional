/* Uso sin conexión y versiones nuevas. sw.js guarda la web entera; cuando hay otra versión, la descarga aparte
   y aquí se decide cuándo cambiar, para no mezclar archivos ni cortar un entreno.
   puedeRecargar(): true si ahora no molesta. Si no, la versión nueva se ve al volver a abrir. */
export async function mantenerAlDia(puedeRecargar){
  if(window.claude||location.protocol!=='https:'||!navigator.serviceWorker)return;
  const sw=navigator.serviceWorker,habia=!!sw.controller;
  let pedido=false;
  sw.addEventListener('controllerchange',()=>{if(habia&&pedido&&puedeRecargar())location.reload()});
  // Se repite unas veces: el navegador puede dejar el cambio en espera mientras la versión anterior sirve archivos
  const activar=(w,veces=4)=>{
    if(!w||w.state!=='installed'||!habia||!puedeRecargar())return;
    pedido=true;w.postMessage('activar');
    if(veces>1)setTimeout(()=>activar(w,veces-1),2000);
  };
  try{
    const reg=await sw.register(new URL('../../sw.js',import.meta.url),{updateViaCache:'none'});
    const vigilar=w=>w?.addEventListener('statechange',()=>{if(w.state==='installed')activar(w)});
    activar(reg.waiting);
    vigilar(reg.installing); // puede haber empezado a bajar en una visita anterior
    reg.addEventListener('updatefound',()=>vigilar(reg.installing));
  }catch{}
}
