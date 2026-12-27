/* Textos, números y fechas. Funciones puras. */
export const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const num=(v,d=1)=>v.toFixed(d).replace('.',',');
export const mmss=ms=>{
  const s=Math.max(0,Math.ceil(ms/1000));
  return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
};
export const limitar=(v,a,b)=>Math.min(b,Math.max(a,v));

/* Día local como 2026-12-27, y lunes de su semana (más `o` días) */
export const dia=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
export const lunes=(d,o=0)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7+o);
/* Días que faltan o sobran respecto a `d`, sin que afecte el cambio de hora */
export const masDias=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
