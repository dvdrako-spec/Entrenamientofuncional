/* Atajos para trabajar con la página */
export const $=i=>document.getElementById(i);
/* Cambia un texto solo si es distinto, para no repintar sin motivo */
export const poner=(i,v)=>{const e=$(i);if(e.textContent!==v)e.textContent=v};
export const pulsado=(e,v)=>e.setAttribute('aria-pressed',v);
export const boton=e=>e.target.closest('button');
/* Devuelve el foco a un botón que se acaba de volver a pintar */
export const enfocar=(caja,q)=>document.querySelector(`#${caja} ${q}`)?.focus({preventScroll:true});
