/* Pantallas de la app. Cada vista se registra con sus funciones y aquí se decide cuál se ve:
   montar() se llama una vez, para los eventos; pintar() cada vez que se enseña o cambian los datos. */
import{$}from'./dom.js';

const vistas={},comunes=[];
/* Vistas que comparten botón en la barra */
const PESTANA={cuerpo:'prog',ficha:'ejer'};
export let vista='hoy';
export const registrar=(id,v)=>{vistas[id]=v};
export const alPintar=f=>comunes.push(f);

export function montar(){
  for(const v of Object.values(vistas))v.montar?.();
  document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(b)mostrar(b.dataset.v)};
  // data-ir lleva a otra vista, esté donde esté
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-ir]');if(!b)return;
    const{ir}=b.dataset;
    if(ir!==vista){mostrar(ir);$(ir).querySelector(`[data-ir="${ir}"]`)?.focus({preventScroll:true})}
  });
  for(const d of document.querySelectorAll('dialog'))d.onclick=e=>{if(e.target===d)d.close()};
}

/* Solo se pinta la pantalla que se ve */
export function pintar(){for(const f of comunes)f();vistas[vista].pintar?.()}

export function mostrar(v){
  vista=v;
  $('app').dataset.v=v;
  for(const k in vistas)$(k).hidden=k!==v;
  for(const b of document.querySelectorAll('nav button'))b.dataset.v===(PESTANA[v]??v)?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');
  // El entrenador 3D es uno solo: se muda al hueco de la pantalla que lo enseña
  $(v).querySelector('.hueco')?.append($('stage'));
  scrollTo(0,0);
  pintar();
}
