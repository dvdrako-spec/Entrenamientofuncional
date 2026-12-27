/* Piezas que se repiten en varias pantallas */
import{$,boton,enfocar}from'./dom.js';
import{datos,guardarCfg}from'../nucleo/almacen.js';
import{semana}from'../nucleo/progreso.js';
import{dia,lunes}from'../nucleo/formato.js';
import{pintar}from'./navegacion.js';

/* Interruptores: lista de [ajuste, título, explicación] */
export const interruptores=l=>l.map(([k,titulo,nota])=>`<button class="sw" role="switch" data-k="${k}" aria-checked="${datos.cfg[k]}"><span>${titulo}${nota?`<small>${nota}</small>`:''}</span><i></i></button>`).join('');
export function montarInterruptores(caja,alCambiar){
  $(caja).onclick=e=>{
    const k=boton(e)?.dataset.k;if(!k)return;
    datos.cfg[k]=!datos.cfg[k];guardarCfg();pintar();enfocar(caja,`[data-k=${k}]`);alCambiar?.(k);
  };
}

/* La semana de un vistazo: rellena la lista `caja` y devuelve los días que van y lo que falta para el objetivo */
const DIAS=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
export function pintarSemana(caja){
  const hoy=new Date(),{goal}=datos.cfg,{dias,van,racha}=semana(datos.hist,goal,hoy);
  $(caja).innerHTML=DIAS.map((n,i)=>{
    const x=lunes(hoy,i),on=dias.has(dia(x)),es=dia(x)===dia(hoy);
    return`<li class="${on?'on ':''}${es?'now':''}"${es?' aria-current="date"':''}><span aria-hidden="true">${'LMXJVSD'[i]}</span><b aria-hidden="true">${x.getDate()}</b><span class="oculto">${n} ${x.getDate()}${on?', entrenado':''}</span></li>`;
  }).join('');
  return{goal,van,racha,faltan:goal-van,titulo:`${van} de ${goal} ${goal===1?'día':'días'} esta semana`};
}

/* Campos de texto y listas unidos a un ajuste */
export const rellenar=campos=>{for(const k of campos)$(k).value=datos.cfg[k]};
