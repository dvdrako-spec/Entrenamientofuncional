/* Resumen del historial. Funciones puras. */
import{MUSCULOS}from'../datos/ejercicios.js';
import{dia,lunes,masDias}from'./formato.js';

/* Días entrenados, cuántos van esta semana y semanas seguidas cumpliendo el objetivo */
export function semana(hist,objetivo,hoy=new Date()){
  const dias=new Set(hist.filter(h=>h.ts).map(h=>dia(new Date(h.ts))));
  const cuenta=o=>{let c=0;for(let i=0;i<7;i++)if(dias.has(dia(lunes(hoy,o+i))))c++;return c};
  const van=cuenta(0);
  let racha=van>=objetivo?1:0;
  for(let o=-7;o>-700&&cuenta(o)>=objetivo;o-=7)racha++;
  return{dias,van,racha};
}

/* Ejercicios hechos de cada músculo en los últimos 7 días */
export function musculos(hist,hoy=new Date()){
  const desde=+masDias(hoy,-6),c=MUSCULOS.map(()=>0);
  for(const h of hist)if(h.ts>=desde&&Array.isArray(h.m))for(const q of h.m)if(q in c)c[q]++;
  return c;
}

export const totales=hist=>({
  minutos:Math.round(hist.reduce((a,h)=>a+(h.ms||0),0)/6e4),
  ejercicios:hist.reduce((a,h)=>a+(h.n||0),0)
});
