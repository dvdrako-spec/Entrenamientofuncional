/* Lista de ejercicios y ficha de cada uno, con el entrenador 3D */
import{$,poner,boton}from'./dom.js';
import{EJERCICIOS,MUSCULOS}from'../datos/ejercicios.js';
import{datos,guardarCfg}from'../nucleo/almacen.js';
import{detectarEnfoque,ejercicio,activos}from'../nucleo/rutina.js';
import{registrar,mostrar}from'./navegacion.js';
import{empezar}from'./entreno.js';

/* Ejercicio de la ficha: es el que enseña el entrenador 3D */
export let elegido=0;
let alElegir=()=>{};
export const cuandoSeElija=f=>{alElegir=f};
const musculos=e=>e.m.map(q=>MUSCULOS[q]).join(', ');

function pintar(){
  const{cfg}=datos;
  poner('sub',`${activos(cfg).length} en tu rutina. Toca uno para verlo en 3D.`);
  $('list').innerHTML=EJERCICIOS.map((_,i)=>{
    const e=ejercicio(i,cfg),off=cfg.off.includes(i),m=musculos(e);
    return`<li${off?' class="off"':''}><button data-i="${i}"><b class="n" aria-hidden="true">${i+1}</b><span>${e.n}<small>${off?'Fuera de tu rutina':m[0].toUpperCase()+m.slice(1)}</small></span><svg class="i" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></li>`;
  }).join('');
}

function pintarFicha(){
  const{cfg}=datos,e=ejercicio(elegido,cfg),off=cfg.off.includes(elegido);
  poner('fn',e.n);poner('fm',musculos(e));
  $('fd').innerHTML=[['Técnica',e.c],['Respiración',e.r],['Error típico',e.x],['Versión fácil',e.e]].map(([t,d])=>`<dt>${t}</dt><dd>${d}</dd>`).join('');
  $('fgo').hidden=off;poner('foff',off?'Añadir a la rutina':'Quitar de la rutina');
  $('foff').disabled=!off&&cfg.off.length>=EJERCICIOS.length-1; // siempre queda al menos uno
}
function abrir(i){elegido=(i+EJERCICIOS.length)%EJERCICIOS.length;alElegir();mostrar('ficha')}

function quitarOPoner(){
  const{cfg}=datos,k=elegido;
  cfg.off=cfg.off.includes(k)?cfg.off.filter(x=>x!==k):[...cfg.off,k];
  if(detectarEnfoque(cfg.off)==='custom')cfg.mine=[...cfg.off];
  guardarCfg();pintarFicha();
}

registrar('ejer',{pintar,montar(){$('list').onclick=e=>{const b=boton(e);if(b)abrir(+b.dataset.i)}}});
registrar('ficha',{pintar:pintarFicha,montar(){
  $('fant').onclick=()=>abrir(elegido-1);$('fsig').onclick=()=>abrir(elegido+1);
  $('fgo').onclick=()=>empezar(elegido);$('foff').onclick=quitarOPoner;
}});
