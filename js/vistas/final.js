/* Resumen al terminar el entreno */
import{$,poner,pulsado,boton}from'./dom.js';
import{datos,anotarEntreno,guardarCfg,guardarHist,valor}from'../nucleo/almacen.js';
import{kcalSesion}from'../nucleo/salud.js';
import{mmss}from'../nucleo/formato.js';
import{pintarSemana}from'./controles.js';
import{registrar,mostrar}from'./navegacion.js';

export function resumir(s){
  const{plan,hecho}=s,n=s.terminados.size,ms=s.tiempo,k=kcalSesion(valor('peso'),hecho.main,hecho.soft);
  const cuenta=ms>=6e4; // con menos de un minuto no se guarda
  if(cuenta)anotarEntreno({ts:Date.now(),mode:datos.cfg.mode,ms:Math.round(ms),n,N:plan.ejercicios,m:[...s.terminados].flatMap(i=>plan.tramos[i].d.m)});
  poner('dt',n===plan.ejercicios?'Sesión completada':'Sesión terminada');
  poner('d1',mmss(ms));poner('d2',n+' de '+plan.ejercicios);
  poner('d3',k?k[0]===k[1]?String(k[0]):k[0]+' a '+k[1]:'–');
  poner('d3l',k?'kcal aproximadas':'kcal: añade tu peso en Progreso');
  $('rc').hidden=!cuenta;poner('adv','');$('apl').hidden=true;$('dsem').hidden=!cuenta;{const s=pintarSemana('dsl');poner('dst',s.titulo);poner('dsn',s.nota)}
  for(const b of document.querySelectorAll('#rpe button'))pulsado(b,false);
  mostrar('done');
}

/* Qué decir según lo dura que haya sido, y el cambio que se puede dejar hecho para la próxima: [texto, botón, ajustes] */
function consejo(k){
  const{mode,low}=datos.cfg;
  if(k===2)return['Ese es el punto. Repite este ritmo un par de sesiones más.'];
  if(k===1)return mode==='intenso'||mode==='custom'
    ?['La próxima puedes alargar el trabajo.','Poner 50 s de trabajo y 10 s de cambio',{mode:'custom',cWork:50,cRest:10,cRounds:2}]
    :['La próxima puedes subir a Intenso.','Cambiar a Intenso',{mode:'intenso'}];
  return mode!=='suave'?['Es normal si estás empezando. La próxima, con más descanso.','Cambiar a Suave',{mode:'suave'}]
    :low?['Es normal si estás empezando. Usa la versión fácil de cada ejercicio cuando lo necesites.']
    :['Es normal si estás empezando. La próxima, sin saltos.','Activar Sin saltos',{low:true}];
}

function montar(){
  $('rpe').onclick=e=>{
    const b=boton(e);if(!b)return;
    const k=+b.dataset.k;datos.hist[0].rpe=k;guardarHist();
    for(const x of document.querySelectorAll('#rpe button'))pulsado(x,x===b);
    const[texto,titulo,cambio]=consejo(k);
    poner('adv',texto);$('apl').hidden=!cambio;
    if(cambio){poner('apl',titulo);$('apl').onclick=()=>{Object.assign(datos.cfg,cambio);guardarCfg();$('apl').hidden=true;poner('adv','Hecho. Lo tendrás puesto en tu próximo entreno.')}}
  };
  $('home2').onclick=()=>mostrar('hoy');
}
registrar('done',{montar});
