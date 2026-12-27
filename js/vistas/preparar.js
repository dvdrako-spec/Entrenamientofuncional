/* Preparar la sesión: ritmo, zona y extras */
import{$,poner,boton,enfocar}from'./dom.js';
import{MUSCULOS,ENFOQUES,RITMOS,LIMITES}from'../datos/ejercicios.js';
import{datos,guardarCfg}from'../nucleo/almacen.js';
import{detectarEnfoque,ejercicio,activos,tiempos,planificar}from'../nucleo/rutina.js';
import{limitar}from'../nucleo/formato.js';
import{interruptores,montarInterruptores}from'./controles.js';
import{registrar,pintar as repintar}from'./navegacion.js';
import{empezar}from'./entreno.js';

export const minutos=cfg=>Math.round(planificar(cfg).duracion/6e4);
/* Los músculos que más se repiten, para saber qué se trabaja sin abrir cada ejercicio */
function musculosDe(off){
  const c=MUSCULOS.map(()=>0);
  for(const i of activos({off}))ejercicio(i,datos.cfg).m.forEach((q,j)=>c[q]+=j<2?2:1);
  return c.map((v,i)=>[v,i]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>MUSCULOS[x[1]]).join(', ');
}
const opcion=(atr,on,nombre,nota,dato='')=>`<button ${atr} aria-pressed="${on}"><span>${nombre}</span>${dato&&`<b>${dato}</b>`}<small>${nota}</small></button>`;

function pintar(){
  const{cfg}=datos,enfoque=detectarEnfoque(cfg.off);
  $('modes').innerHTML=Object.entries(RITMOS).map(([k,m])=>{const c={...cfg,mode:k},[a,b,n]=tiempos(c);return opcion(`data-k="${k}"`,cfg.mode===k,m[0],`${a} s y ${b} s de cambio${n===1?', 1 vuelta':''}`,minutos(c)+' min')}).join('');
  $('cust').hidden=cfg.mode!=='custom';
  $('cust').innerHTML=Object.entries(LIMITES).map(([k,[,,,nombre,unidad]])=>`<div class="st"><span>${nombre}</span><div><button data-k="${k}" data-d="-1" aria-label="Menos ${nombre.toLowerCase()}">−</button><b class="n">${cfg[k]}${unidad}</b><button data-k="${k}" data-d="1" aria-label="Más ${nombre.toLowerCase()}">+</button></div></div>`).join('');
  $('focus').innerHTML=Object.entries(ENFOQUES).map(([k,[nombre,quita]])=>opcion(`data-f="${k}"`,enfoque===k,nombre,musculosDe(quita))).join('')
    +(cfg.mine.length?opcion('data-f="mine"',enfoque==='custom','Mi rutina',`${activos({off:cfg.mine}).length} ejercicios elegidos por ti`):'');
  $('sw1').innerHTML=interruptores([['warm','Calentar antes','3 movimientos, casi 2 minutos'],['cool','Estirar al final','3 estiramientos, casi 2 minutos'],['low','Sin saltos','Más suave para rodillas y vecinos']]);
  poner('start2',`Empezar, ${minutos(cfg)} minutos`);
}

function montar(){
  const cambiar=(caja,q)=>{guardarCfg();repintar();enfocar(caja,q)};
  $('start2').onclick=()=>empezar();
  $('modes').onclick=e=>{const k=boton(e)?.dataset.k;if(k){datos.cfg.mode=k;cambiar('modes',`[data-k=${k}]`)}};
  $('focus').onclick=e=>{const f=boton(e)?.dataset.f;if(f){datos.cfg.off=[...(f==='mine'?datos.cfg.mine:ENFOQUES[f][1])];cambiar('focus',`[data-f=${f}]`)}};
  $('cust').onclick=e=>{
    const b=boton(e);if(!b)return;
    const{k,d}=b.dataset,[min,max,paso]=LIMITES[k];
    datos.cfg[k]=limitar(datos.cfg[k]+d*paso,min,max);cambiar('cust',`[data-k=${k}][data-d="${d}"]`);
  };
  montarInterruptores('sw1');
}
registrar('prep',{pintar,montar});
