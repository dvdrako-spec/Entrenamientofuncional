/* Copia de los datos en una hoja de Google de la propia persona (hoja/codigo.gs). Opcional: sin conectar, no hace nada.
   La app sigue leyendo y escribiendo en este navegador; aquí se apunta qué ha cambiado, se envía y se trae lo de otros dispositivos.

   Cada dato va por separado como dato:[valor, cuándo], y entre dos versiones gana la más reciente:
   a.<ajuste>  h.<día> hábitos  p.<día> peso  e.<momento> entreno  m.<lunes> menú  g.gustos  b.base entrenos sin ficha
   s.<día> y w.<momento> vienen de Salud de Apple y aquí solo se conservan.
   null es un borrado. `regs` guarda [valor, cuándo, 1 si falta por enviar] de lo último que se sabe. */
import{AJUSTES_DEFECTO,CLAVES,MAX_HIST,leer,escribir,leerCfg,leerHist,alGuardar}from'./almacen.js';
import{RITMOS}from'../datos/ejercicios.js';
import{HABITOS}from'../datos/comida.js';

const CLAVE='entreno15_nube',ANTES='entreno15_antes_de_la_hoja',MAX_SEM=12;
/* Cosas de cada aparato, que no se comparten */
const LOCALES=['dark','vol','voice','vibe'],APARTE=['dia','kgs'];
const TEXTOS={
  ritmos:Object.fromEntries(Object.entries(RITMOS).map(([k,v])=>[k,v[0]])),habitos:HABITOS,
  ajustes:{peso:'Peso (kg)',alt:'Altura (cm)',cin:'Cintura (cm)',edad:'Edad',goal:'Días de entreno por semana'}
};
const j=JSON.stringify;

/* --- De los datos de la app a registros, y al revés --- */
const claveEntreno=h=>'e.'+(h.ts||'x'+encodeURIComponent([h.txt,h.ms,h.n].join('_')).slice(0,150));
const vivos=(regs,t)=>Object.keys(regs).filter(k=>k.startsWith(t+'.')&&regs[k][0]!==null);

function registros(){
  const r={},cfg=leerCfg(),{list}=leerHist(),menu=leer(CLAVES.menu);
  for(const k in cfg)if(!LOCALES.includes(k)&&!APARTE.includes(k))r['a.'+k]=cfg[k];
  for(const k in cfg.dia)r['h.'+k]=cfg.dia[k];
  for(const k of cfg.kgs)r['p.'+k.d]=k.kg;
  for(const h of list)r[claveEntreno(h)]=h;
  for(const[k,s]of Object.entries(menu?.sem||{}))if(Array.isArray(s?.m))r['m.'+k]=s;
  r['g.gustos']=menu?.gusto||{};
  return r;
}

/* Lo que sale solo, sin que nadie lo haya elegido, nunca pisa algo elegido en otro aparato */
function sinElegir(k,v){
  if(k[0]==='a')return j(v)===j(AJUSTES_DEFECTO()[k.slice(2)]);
  if(k[0]==='m')return!v.ok&&!v.f?.length&&!v.x?.length;
  return k==='g.gustos'?!Object.keys(v).length:k==='b.base'?!v:false;
}

/* Apunta en `n` lo que ha cambiado aquí. Al conectar por primera vez no se sabe cuándo se hizo cada cosa:
   lleva un momento muy antiguo, para que mande lo que ya hay en la hoja y lo demás se sume. */
function apuntar(n,primera=false){
  const r=registros(),{list,total}=leerHist(),{regs}=n,ahora=Date.now();
  const poner=(k,v)=>{
    const a=regs[k];
    if(a&&j(a[0])===j(v))return;
    // Una propuesta de menú que nadie ha tocado sigue siendo antigua aunque se pida otra
    const t=!a&&sinElegir(k,v)?0:k[0]==='m'&&sinElegir(k,v)&&a[0]&&sinElegir(k,a[0])?a[1]+1:primera?(v?.ok?2:1):Math.max(ahora,(a?.[1]||0)+1);
    regs[k]=[v,t,1];
  };
  for(const k in r)poner(k,r[k]);
  // Falta un peso o un entreno que estaba: se ha borrado. Los entrenos que no caben en la lista no cuentan como borrados
  const tope=list.length>=MAX_HIST?Math.min(...list.map(h=>h.ts||0)):0;
  for(const k of vivos(regs,'p'))if(!(k in r))poner(k,null);
  for(const k of vivos(regs,'e'))if(!(k in r)&&!(tope&&(regs[k][0].ts||0)<=tope))poner(k,null);
  poner('b.base',Math.max(0,total-vivos(regs,'e').length));
}

/* Escribe en el navegador lo que dicen los registros. Devuelve true si algo ha cambiado */
function aplicar({regs}){
  const antes=j([leerCfg(),leerHist(),leer(CLAVES.menu)]),cfg={...leerCfg()};
  const de=t=>vivos(regs,t).sort().map(k=>[k.slice(2),regs[k][0]]);
  for(const[k,v]of de('a'))if(k in cfg&&!LOCALES.includes(k))cfg[k]=v;
  cfg.dia=Object.fromEntries(de('h'));
  cfg.kgs=de('p').map(([d,kg])=>({d,kg}));
  const list=de('e').map(e=>e[1]).sort((a,b)=>(b.ts||0)-(a.ts||0));
  escribir(CLAVES.cfg,leerCfg(cfg));
  escribir(CLAVES.hist,{list:list.slice(0,MAX_HIST),total:list.length+(regs['b.base']?.[0]||0)});
  const sem=de('m'),gusto=regs['g.gustos']?.[0]||{};
  if(sem.length||Object.keys(gusto).length)escribir(CLAVES.menu,{...leer(CLAVES.menu),sem:Object.fromEntries(sem.slice(-MAX_SEM)),gusto});
  return antes!==j([leerCfg(),leerHist(),leer(CLAVES.menu)]);
}

/* --- Conexión --- */
const nube=()=>{const n=leer(CLAVE);return n?.url&&n.regs?n:null};
export const conectada=()=>!!nube()?.activa;
/* Dirección de la aplicación web y, desde otro dispositivo, su clave: https://script.google.com/macros/s/…/exec?clave=…
   El mismo código sirve para el atajo y las apps de Salud, que solo admiten una dirección */
export function interpretar(texto){
  const m=/^https:\/\/script\.google\.com\/((?:a\/)?macros\/(?:[\w.-]+\/)?)(?:u\/\d+\/)?s\/([\w-]+)\/exec(?:\?clave=([0-9a-f]{32,64}))?$/.exec(String(texto).trim());
  return m&&{url:`https://script.google.com/${m[1]}s/${m[2]}/exec`,clave:m[3]};
}
export const codigo=()=>{const n=nube();return n?n.url+'?clave='+n.clave:''};
export const estado={error:'',ocupada:false};
let alCambiar=()=>{},puede=()=>true,espera=0,enCurso=null;
const avisar=datos=>alCambiar({datos});

const MENSAJES={
  clave:'Esta hoja ya está conectada a otro dispositivo. En él, abre Ajustes, toca «Copiar código de conexión» y pégalo aquí.',
  red:'No se puede llegar a la hoja ahora. Tus datos están guardados aquí y se enviarán solos.',
  fallo:'La hoja ha dado un error. Tus datos están guardados aquí y se volverá a intentar.'
};

async function pedir(n,cuerpo,salir){
  let r;
  // Sin cabeceras propias: Apps Script no responde a la consulta previa que harían falta
  try{r=await(await fetch(n.url,{method:'POST',body:j(cuerpo),credentials:'omit',keepalive:salir,signal:salir?undefined:AbortSignal.timeout(40000)})).json()}
  catch(e){throw Object.assign(new Error('red'),{cause:e})}
  if(!r?.ok)throw new Error(r?.error==='clave'?'clave':'fallo');
  return r;
}

async function vuelta(salir){
  let n=nube();
  const enviados=Object.fromEntries(Object.entries(n.regs).filter(([,r])=>r[2]).map(([k,[v,t]])=>[k,[v,t]]));
  const cuerpo={clave:n.clave,hoja:n.hoja,desde:n.desde,cambios:enviados,textos:TEXTOS};
  // El navegador no deja enviar más de 64 KB al cerrar la página: se enviará al volver
  if(salir&&new Blob([j(cuerpo)]).size>6e4)return false;
  const r=await pedir(n,cuerpo,salir);
  const url=n.url;n=nube(); // mientras tanto puede haber cambiado algo
  if(!n?.activa||n.url!==url)return false;
  const otra=n.hoja&&n.hoja!==r.hoja; // la hoja se ha vaciado o es otra: hay que volver a enviarlo todo
  apuntar(n);
  for(const[k,[,t]]of Object.entries(enviados))if(n.regs[k]?.[1]===t)n.regs[k][2]=0;
  if(otra)for(const k in n.regs)n.regs[k][2]=1;
  for(const[k,[v,t]]of Object.entries(r.cambios))if(!n.regs[k]||t>=n.regs[k][1])n.regs[k]=[v,t,0];
  Object.assign(n,{hoja:r.hoja,desde:r.hasta,ultima:Date.now()});
  escribir(CLAVE,n);
  avisar(aplicar(n));
  return otra;
}

/* Envía y trae. Si ya se está haciendo, espera a esa vez */
export function sincronizar(salir=false){
  if(!conectada()||!puede())return Promise.resolve();
  return enCurso??=(async()=>{
    estado.ocupada=true;avisar(false);
    try{if(await vuelta(salir))await vuelta(false);estado.error=''}
    catch(e){estado.error=MENSAJES[e.message]??MENSAJES.fallo}
    finally{
      enCurso=null;estado.ocupada=false;avisar(false);
      if(!estado.error&&pendientes())programar();
    }
  })();
}
export const pendientes=()=>Object.values(nube()?.regs||{}).some(r=>r[2]);
export const ultima=()=>nube()?.ultima||0;
const programar=()=>{clearTimeout(espera);espera=setTimeout(sincronizar,2500)};

/* Se llama cada vez que se guarda algo */
export function cambio(){
  const n=nube();if(!n?.activa)return;
  apuntar(n);escribir(CLAVE,n);
  if(pendientes())programar();
}

/* Devuelve '' si ha ido bien, o qué ha pasado */
export async function conectar(texto){
  const d=interpretar(texto);
  if(!d)return'Esa no es la dirección de la aplicación web. Empieza por https://script.google.com y termina en /exec.';
  const previa=nube();
  let n=previa?.url===d.url?{...previa,clave:d.clave||previa.clave}:null;
  if(!n){
    n={url:d.url,clave:d.clave||[...crypto.getRandomValues(new Uint8Array(24))].map(b=>b.toString(16).padStart(2,'0')).join(''),hoja:'',desde:0,regs:{}};
    // Por si acaso: cómo estaba todo justo antes de conectar
    escribir(ANTES,{ts:Date.now(),cfg:leerCfg(),hist:leerHist(),menu:leer(CLAVES.menu)});
    apuntar(n,true);
  }else apuntar(n);
  n.activa=true;
  if(!escribir(CLAVE,n))return'El navegador no deja guardar más datos.';
  await enCurso;await sincronizar();
  if(!estado.error)return'';
  // Sin una primera conexión buena no se da por conectada, para que se vea el fallo
  const error=estado.error===MENSAJES.red?'No puedo llegar a la hoja. Comprueba la conexión y que en «Quién tiene acceso» esté elegido «Cualquier usuario».':estado.error;
  if(previa)escribir(CLAVE,{...previa,activa:false});else try{localStorage.removeItem(CLAVE)}catch{}
  estado.error='';avisar(false);
  return error;
}
/* Los datos siguen aquí y en la hoja; solo deja de sincronizar */
export function desconectar(){
  const n=nube();if(!n)return;
  apuntar(n);n.activa=false;escribir(CLAVE,n);clearTimeout(espera);estado.error='';avisar(false);
}

/* alCambiar({datos}): datos es true si hay que volver a leerlos. puede(): false mientras no convenga tocar nada */
export function iniciar(o){
  if(window.claude)return;
  ({alCambiar,puede=()=>true}=o);
  alGuardar(cambio);
  addEventListener('online',()=>sincronizar());
  addEventListener('storage',e=>{if(e.key===null||Object.values(CLAVES).includes(e.key))avisar(true)}); // otra pestaña
  addEventListener('pageshow',e=>{if(e.persisted)avisar(true)});
  document.addEventListener('visibilitychange',()=>document.hidden?pendientes()&&sincronizar(true):sincronizar());
  cambio();
  return sincronizar();
}
