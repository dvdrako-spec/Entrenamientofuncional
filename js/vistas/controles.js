/* Piezas que se repiten en varias pantallas */
import{$,boton,enfocar}from'./dom.js';
import{datos,guardarCfg}from'../nucleo/almacen.js';
import{pintar}from'./navegacion.js';

/* Interruptores: lista de [ajuste, título, explicación] */
export const interruptores=l=>l.map(([k,titulo,nota])=>`<button class="sw" role="switch" data-k="${k}" aria-checked="${datos.cfg[k]}"><span>${titulo}${nota?`<small>${nota}</small>`:''}</span><i></i></button>`).join('');
export function montarInterruptores(caja,alCambiar){
  $(caja).onclick=e=>{
    const k=boton(e)?.dataset.k;if(!k)return;
    datos.cfg[k]=!datos.cfg[k];guardarCfg();pintar();enfocar(caja,`[data-k=${k}]`);alCambiar?.(k);
  };
}

/* Campos de texto y listas unidos a un ajuste */
export const rellenar=campos=>{for(const k of campos)$(k).value=datos.cfg[k]};
