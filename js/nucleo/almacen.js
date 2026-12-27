/* Datos de la persona. Viven en este navegador (localStorage) y, si la persona conecta su hoja de Google, también allí (nube.js).
   Las claves y el formato no pueden cambiar sin migrar lo que ya está guardado. */
import{EJERCICIOS,RITMOS,LIMITES,VOLUMENES}from'../datos/ejercicios.js';
import{HABITOS}from'../datos/comida.js';
import{detectarEnfoque}from'./rutina.js';
import{limitar,dia,lunes}from'./formato.js';

const CLAVE_CFG='entreno15_v4',CLAVES_ANTIGUAS=['entreno15_v3','entreno15_v2','entreno15'];
const CLAVE_HIST='entreno15_hist_v3',CLAVE_SESION='entreno15_sesion',CLAVE_MENU='menu_v1';
export const CLAVES={cfg:CLAVE_CFG,hist:CLAVE_HIST,menu:CLAVE_MENU};
export const MAX_HIST=200;
const FECHA=/^\d{4}-\d\d-\d\d$/;

export const leer=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
export const escribir=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const borrar=k=>{try{localStorage.removeItem(k)}catch{}};

export const AJUSTES_DEFECTO=()=>({
  mode:'estandar',cWork:40,cRest:10,cRounds:2,
  vol:.8,voice:false,vibe:true,low:false,mus:true,warm:false,cool:false,
  dark:!!globalThis.matchMedia?.('(prefers-color-scheme:dark)').matches,
  goal:3,alt:'',peso:'',cin:'',edad:'',sexo:'',obj:'perder',activ:'1.35',
  dia:{},   // hábitos cumplidos por fecha
  off:[],   // ejercicios fuera de la rutina
  mine:[],  // los que quita «Mi rutina»
  kgs:[]    // registros de peso {d,kg}
});

/* Acepta cualquier cosa guardada, copiada o antigua y devuelve ajustes válidos */
export function limpiarCfg(o,base=AJUSTES_DEFECTO()){
  o=o&&typeof o==='object'?{...o}:{};
  const c={...base};
  if('lowImpact' in o)o.low=o.lowImpact;
  for(const k in c)if(o[k]!==null&&typeof o[k]===typeof c[k]&&Array.isArray(o[k])===Array.isArray(c[k]))c[k]=o[k];
  if(!Object.hasOwn(RITMOS,c.mode))c.mode='estandar';
  if(!VOLUMENES.some(v=>v[0]===c.vol))c.vol=.8;
  for(const k in LIMITES)c[k]=limitar(Math.round(c[k])||0,LIMITES[k][0],LIMITES[k][1]);
  c.goal=limitar(Math.round(c.goal)||3,1,7);
  const n=EJERCICIOS.length;
  for(const k of['off','mine']){
    c[k]=[...new Set(c[k])].filter(i=>Number.isInteger(i)&&i>=0&&i<n);
    if(c[k].length>=n)c[k]=[];
  }
  if(!['','h','m'].includes(c.sexo))c.sexo='';
  if(!['perder','mantener','ganar'].includes(c.obj))c.obj='perder';
  if(!['1.35','1.5','1.7'].includes(c.activ))c.activ='1.35';
  c.dia=Object.fromEntries(Object.entries(c.dia).filter(([k,v])=>FECHA.test(k)&&Array.isArray(v)).sort().slice(-60)
    .map(([k,v])=>[k,[...new Set(v)].filter(i=>Number.isInteger(i)&&i>=0&&i<HABITOS.length)]));
  c.kgs=c.kgs.filter(k=>FECHA.test(k?.d)&&k.kg>=30&&k.kg<=250).map(k=>({d:k.d,kg:+k.kg}));
  return c;
}
export const limpiarHist=l=>l.filter(h=>h&&typeof h==='object'&&+h.ms>=0).slice(0,MAX_HIST);

/* Estado compartido por toda la app. Se modifica y después se guarda. */
export const datos={cfg:AJUSTES_DEFECTO(),hist:[],total:0};

/* Lo guardado, ya revisado, sin tocar `datos` */
export const leerCfg=(o=[CLAVE_CFG,...CLAVES_ANTIGUAS].map(leer).find(Boolean))=>limpiarCfg(o);
export function leerHist(){
  const h=leer(CLAVE_HIST),list=Array.isArray(h?.list)?limpiarHist(h.list):[];
  return{list,total:+h?.total||list.length};
}

export function cargar(){
  datos.cfg=leerCfg();
  if(detectarEnfoque(datos.cfg.off)==='custom'&&!datos.cfg.mine.length)datos.cfg.mine=[...datos.cfg.off];
  const h=leerHist();
  datos.hist=h.list;datos.total=h.total;
}
let guardado=()=>{};
/* Avisa a nube.js después de guardar */
export const alGuardar=f=>{guardado=f};
export const guardarCfg=()=>{const ok=escribir(CLAVE_CFG,datos.cfg);guardado();return ok};
export const guardarHist=()=>{const ok=escribir(CLAVE_HIST,{list:datos.hist,total:datos.total});guardado();return ok};

export function anotarEntreno(e){
  datos.hist.unshift(e);
  datos.hist.length=Math.min(datos.hist.length,MAX_HIST);
  datos.total++;
  guardarHist();
  // Pide al navegador que no borre los datos por falta de uso o de espacio
  globalThis.navigator?.storage?.persist?.().catch(()=>{});
}
export function borrarHist(){datos.hist=[];datos.total=0;guardarHist()}

/* Número escrito a mano («88,5»), o 0 si falta o no es creíble */
const RANGOS={peso:[30,250],alt:[100,230],cin:[40,220],edad:[1,100]};
export function valor(k,cfg=datos.cfg){
  const n=parseFloat(String(cfg[k]).replace(',','.')),[a,b]=RANGOS[k];
  return n>=a&&n<=b?n:0;
}

/* --- Copia de seguridad --- */
export const exportar=()=>JSON.stringify({app:'entreno15',cfg:datos.cfg,hist:{list:datos.hist,total:datos.total}});
export function restaurar(texto){
  let d;try{d=JSON.parse(texto)}catch{}
  if(d?.app!=='entreno15'||!d.cfg||!Array.isArray(d.hist?.list))return false;
  datos.cfg=limpiarCfg(d.cfg,datos.cfg);
  datos.hist=limpiarHist(d.hist.list);
  datos.total=Math.max(+d.hist.total||0,datos.hist.length);
  guardarCfg();guardarHist();
  return true;
}

/* --- Sesión a medias: el móvil puede cerrar la página al cambiar a Spotify --- */
export const sesionGuardada={
  leer:()=>leer(CLAVE_SESION),
  guardar:s=>escribir(CLAVE_SESION,{ts:Date.now(),...s}),
  borrar:()=>borrar(CLAVE_SESION)
};

/* --- Menú semanal: lo escribe menu/menu.js. m códigos y n nombres, comida y cena de lunes a domingo --- */
export function menuDeLaSemana(claveLunes){
  const s=leer(CLAVE_MENU)?.sem?.[claveLunes];
  return Array.isArray(s?.n)&&s.n.length===14&&Array.isArray(s.m)?s:null;
}
/* Qué menú enseñar hoy: el confirmado de esta semana; si no, el confirmado de la próxima; si no, avisa del que falta por confirmar */
export function menuVigente(hoy){
  const semanas=[0,7].map(o=>{const clave=dia(lunes(hoy,o));return{clave,menu:menuDeLaSemana(clave)}});
  if(semanas[0].menu?.ok)return{estado:'hoy',...semanas[0]};
  if(semanas[1].menu?.ok)return{estado:'proxima',...semanas[1]};
  const b=semanas[(hoy.getDay()+6)%7>=4?1:0]; // de viernes a domingo se planea la semana siguiente, como en menu.js
  return b.menu?{estado:'borrador',...b}:{estado:'nada'};
}
