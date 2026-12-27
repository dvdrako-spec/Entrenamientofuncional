/* Resumen al terminar el entreno */
import{$,poner,pulsado,boton}from'./dom.js';
import{datos,anotarEntreno,guardarHist,valor}from'../nucleo/almacen.js';
import{kcalSesion}from'../nucleo/salud.js';
import{mmss}from'../nucleo/formato.js';
import{registrar,mostrar}from'./navegacion.js';

export function resumir(s){
  const{plan,hecho}=s,n=s.terminados.size,ms=s.tiempo,k=kcalSesion(valor('peso'),hecho.main,hecho.soft);
  const cuenta=ms>=6e4; // con menos de un minuto no se guarda
  if(cuenta)anotarEntreno({ts:Date.now(),mode:datos.cfg.mode,ms:Math.round(ms),n,N:plan.ejercicios,m:[...s.terminados].flatMap(i=>plan.tramos[i].d.m)});
  poner('dt',n===plan.ejercicios?'Sesión completada':'Sesión terminada');
  poner('d1',mmss(ms));poner('d2',n+' de '+plan.ejercicios);
  poner('d3',k?k[0]===k[1]?String(k[0]):k[0]+' a '+k[1]:'–');
  poner('d3l',k?'kcal aproximadas':'kcal: añade tu peso en Cuerpo');
  $('rc').hidden=!cuenta;poner('adv','');
  for(const b of document.querySelectorAll('#rpe button'))pulsado(b,false);
  mostrar('done');
}

const consejo=k=>k===1?(datos.cfg.mode==='intenso'?'La próxima, prueba el ritmo A tu medida con 50 s de trabajo.':'La próxima vez puedes subir a Intenso.')
  :k===2?'Ese es el punto. Repite este ritmo un par de sesiones más.'
  :'Normal si estás empezando. La próxima, prueba Suave o activa Sin saltos.';

function montar(){
  $('rpe').onclick=e=>{
    const b=boton(e);if(!b)return;
    const k=+b.dataset.k;datos.hist[0].rpe=k;guardarHist();
    for(const x of document.querySelectorAll('#rpe button'))pulsado(x,x===b);
    poner('adv',consejo(k));
  };
  $('home2').onclick=()=>mostrar('hoy');
}
registrar('done',{montar});
