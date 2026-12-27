/* Lista de ejercicios con su ficha */
import{$,poner,boton,enfocar}from'./dom.js';
import{EJERCICIOS,MUSCULOS}from'../datos/ejercicios.js';
import{datos,guardarCfg}from'../nucleo/almacen.js';
import{detectarEnfoque,ejercicio,activos}from'../nucleo/rutina.js';
import{registrar}from'./navegacion.js';
import{empezar}from'./entreno.js';

/* Ejercicio abierto: es el que enseña el entrenador 3D */
export let elegido=0;
let alElegir=()=>{};
export const cuandoSeElija=f=>{alElegir=f};

const ficha=(e,i,off)=>`<div class="dt"><dl><dt>Técnica</dt><dd>${e.c}</dd><dt>Respiración</dt><dd>${e.r}</dd><dt>Error típico</dt><dd>${e.x}</dd><dt>Versión fácil</dt><dd>${e.e}</dd></dl><div class="ac">${off?'':`<button class="pri" data-go="${i}">Empezar desde aquí</button>`}<button class="sec" data-off="${i}">${off?'Añadir a la rutina':'Quitar de la rutina'}</button></div></div>`;

function pintar(){
  const{cfg}=datos;
  poner('sub',`${activos(cfg).length} en tu rutina. Toca uno para verlo en 3D.`);
  $('list').innerHTML=EJERCICIOS.map((_,i)=>{
    const e=ejercicio(i,cfg),off=cfg.off.includes(i),abierto=elegido===i,m=e.m.map(q=>MUSCULOS[q]).join(', ');
    return`<li class="${off?'off ':''}${abierto?'sel':''}"><button class="hd" data-i="${i}" aria-expanded="${abierto}"><b class="n">${i+1}</b><span>${e.n}<small>${off?'Fuera de tu rutina':m[0].toUpperCase()+m.slice(1)}</small></span></button>${abierto?ficha(e,i,off):''}</li>`;
  }).join('');
}

function quitarOPoner(k){
  const{cfg}=datos;
  if(cfg.off.includes(k))cfg.off=cfg.off.filter(x=>x!==k);
  else if(cfg.off.length<EJERCICIOS.length-1)cfg.off.push(k); // siempre queda al menos uno
  if(detectarEnfoque(cfg.off)==='custom')cfg.mine=[...cfg.off];
  guardarCfg();pintar();enfocar('list',`[data-off="${k}"]`);
}

function montar(){
  $('list').onclick=e=>{
    const b=boton(e);if(!b)return;
    const{i,go,off}=b.dataset;
    if(go)return empezar(+go);
    if(off)return quitarOPoner(+off);
    elegido=+i;alElegir();pintar();enfocar('list',`[data-i="${i}"]`);
    $('list').children[elegido].scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  };
}
registrar('ejer',{pintar,montar});
