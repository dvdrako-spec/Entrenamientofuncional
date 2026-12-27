/* Qué ejercicios tocan y en qué orden. Funciones puras sobre los ajustes. */
import{EJERCICIOS,CALENTAR,ESTIRAR,ENFOQUES,RITMOS}from'../datos/ejercicios.js';

const orden=l=>[...l].sort((a,b)=>a-b).join();
export const detectarEnfoque=off=>Object.keys(ENFOQUES).find(k=>orden(ENFOQUES[k][1])===orden(off))??'custom';

/* Ficha del ejercicio `i`, o su variante sin saltos */
export const ejercicio=(i,cfg)=>cfg.low&&EJERCICIOS[i].low?{...EJERCICIOS[i],...EJERCICIOS[i].low}:EJERCICIOS[i];
export const activos=cfg=>EJERCICIOS.map((_,i)=>i).filter(i=>!cfg.off.includes(i));

/* [segundos de trabajo, segundos de cambio, vueltas]. Los enfoques por zona tienen la mitad de ejercicios y dan el doble de vueltas */
export function tiempos(cfg){
  if(cfg.mode==='custom')return[cfg.cWork,cfg.cRest,cfg.cRounds];
  const[,w,r,n]=RITMOS[cfg.mode];
  return[w,r,n*(['upper','lower','core'].includes(detectarEnfoque(cfg.off))?2:1)];
}

/* La sesión es una lista de tramos: calentar, trabajo y estirar.
   Cada tramo: k tipo, d ficha, i ejercicio, pre preparación, dur trabajo y t inicio, en milisegundos */
export function planificar(cfg){
  const[w,r,n]=tiempos(cfg),on=activos(cfg),suave=k=>d=>({k,d,pre:5e3,dur:3e4});
  const tramos=[];
  if(cfg.warm)tramos.push(...CALENTAR.map(suave('warm')));
  for(let q=1;q<=n;q++)for(const i of on)tramos.push({k:'work',i,d:ejercicio(i,cfg),pre:r*1e3,dur:w*1e3,q,n});
  if(cfg.cool)tramos.push(...ESTIRAR.map(suave('cool')));
  let t=0;for(const s of tramos){s.t=t;t+=s.pre+s.dur}
  return{
    tramos,
    duracion:t,
    principal:tramos.reduce((a,s)=>s.k==='work'?a+s.pre+s.dur:a,0),
    ejercicios:n*on.length,
    firma:tramos.map(s=>s.k[0]+(s.i??'')+s.pre+s.dur).join()
  };
}
