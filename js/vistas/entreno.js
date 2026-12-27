/* Pantalla de entreno: une el motor (nucleo/sesion.js) con lo que se ve y se oye */
import{$,poner,pulsado}from'./dom.js';
import{datos,guardarCfg,sesionGuardada}from'../nucleo/almacen.js';
import{planificar}from'../nucleo/rutina.js';
import{Sesion}from'../nucleo/sesion.js';
import{abrirSonido,sonar,decir,vibrar,pantallaEncendida}from'../nucleo/avisos.js';
import{mmss}from'../nucleo/formato.js';
import{registrar,mostrar,vista,alPintar}from'./navegacion.js';
import{resumir}from'./final.js';

/* Sesión en marcha, o null */
export let sesion=null;
let facil=false,barras=[];

export function empezar(i=-1){
  abrirSonido();
  preparar();
  const b=i<0?0:sesion.plan.tramos.findIndex(s=>s.i===i);
  sesion.saltar(b);
  mostrar('train');
  sonar('inicio');decir('Prepárate. Primero, '+sesion.ahora().s.d.n);
  seguir();
}

/* Vuelve a una sesión a medias, en pausa. Solo vale si la rutina sigue siendo la misma y es de hace menos de una hora */
export function recuperar(d=sesionGuardada.leer()){
  if(!d||!(Date.now()-d.ts<36e5)||d.sig!==planificar(datos.cfg).firma){sesionGuardada.borrar();return false}
  preparar();
  if(!sesion.recuperar(d)){sesion=null;sesionGuardada.borrar();return false}
  mostrar('train');latido();
  return true;
}

function preparar(){
  sesion=new Sesion(planificar(datos.cfg));facil=false;
  const S=sesion.plan.tramos;
  $('bar').innerHTML=S.map((s,j)=>`<i${j&&(S[j-1].k!==s.k||S[j-1].q!==s.q)?' class="g"':''}><b></b></i>`).join('');
  barras=[...document.querySelectorAll('#bar b')];
}

async function sinApagar(on){
  const ok=await pantallaEncendida(on);
  if(on)poner('wl',ok?'':'Aquí no se puede evitar que se apague la pantalla: alarga el bloqueo automático del móvil.');
}
function seguir(){abrirSonido();sesion.seguir();sinApagar(true);latido()}
function pausar(){sesion.pausar();sinApagar(false);latido()}
function saltar(b){abrirSonido();facil=false;sesion.saltar(b);latido()}
function terminar(){
  sinApagar(false);sesionGuardada.borrar();
  const s=sesion;s.pausar();sesion=null;
  $('app').classList.remove('work','rest');
  resumir(s);
}

const AVISOS={
  trabajo(){vibrar(140);decir('¡Ya!')},
  cambio({s}){facil=false;vibrar([70,60,70]);decir('Cambio. Ahora, '+s.d.n+'. '+(s.pre>9e3?s.d.c:''))},
  cuenta(){const n=$('time');n.classList.remove('p');void n.offsetWidth;n.classList.add('p')},
  mitad({s}){decir(s.d.v==='hipL'?'Cambia de lado':'Mitad')},
  fin(){vibrar([120,80,120,80,260]);decir('Entreno terminado. Buen trabajo.')}
};
const FASES={warm:'Calentamiento',cool:'Estiramiento'};

export function latido(){
  if(!sesion||vista!=='train')return;
  const a=sesion.avanzar(),{b,s,w}=a,S=sesion.plan.tramos;
  for(const x of a.avisos){sonar(x);AVISOS[x](a)}
  if(a.avisos.includes('fin'))return terminar();
  if(a.nuevo)sesionGuardada.guardar(sesion.estado());

  const on=sesion.corriendo;
  // El color de la pantalla baja como un depósito: se ve lo que queda sin leer el número
  $('nivel').style.transform=`scaleY(${w?1-a.pos:Math.min(1,a.left/(s.pre||1))})`;
  $('app').classList.toggle('sig',!w);$('app').classList.toggle('work',on&&w);$('app').classList.toggle('rest',on&&!w);
  poner('left','Quedan '+mmss(sesion.restante));
  poner('phase',!on?'En pausa':!w?'Prepárate':FASES[s.k]??(s.n>1?`Vuelta ${s.q} de ${s.n}`:'Trabajo'));
  poner('name',s.d.n);poner('time',String(a.seg));poner('cue',facil?s.d.e:s.d.c);
  pulsado($('easy'),facil);
  poner('after',S[b+1]?'Después, '+S[b+1].d.n[0].toLowerCase()+S[b+1].d.n.slice(1):'Es el último');
  poner('go',on?'Pausa':'Seguir');
  barras.forEach((e,i)=>e.style.width=(i<b?100:i===b?a.pos*100:0)+'%');
}

function pintarMudo(){
  const on=datos.cfg.vol;
  $('mute').setAttribute('aria-label',on?'Silenciar pitidos':'Activar pitidos');
  $('mute').innerHTML=`<svg class="i" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="${on?'M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11':'M17 9.5l5 5M22 9.5l-5 5'}"/></svg>`;
}
function silenciar(){
  datos.cfg.vol=datos.cfg.vol?0:.8;guardarCfg();pintarMudo();
  if(datos.cfg.vol){abrirSonido();sonar('activar')}
}

function preguntar(){
  pausar();
  const n=sesion.terminados.size;
  poner('qs',`Llevas ${mmss(sesion.tiempo)} y ${n} ${n===1?'ejercicio terminado':'ejercicios terminados'}.`);
  $('ask').showModal();
}
function anterior(){const a=sesion.ahora();saltar(a.w?a.b:a.b-1)}
function siguiente(){const{b}=sesion.ahora();b<sesion.plan.tramos.length-1?saltar(b+1):preguntar()}

function montar(){
  $('stage').append($('hud'));
  alPintar(()=>{$('hud').hidden=vista!=='train'});
  $('go').onclick=()=>sesion.corriendo?pausar():seguir();
  $('prev').onclick=anterior;$('next').onclick=siguiente;$('quit').onclick=preguntar;
  $('easy').onclick=()=>{facil=!facil;latido()};
  $('mute').onclick=silenciar;
  $('qk').onclick=()=>{$('ask').close();seguir()};
  $('qf').onclick=()=>{$('ask').close();terminar()};
  addEventListener('keydown',e=>{
    if(vista!=='train'||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='Space'){if(!e.target.closest('button')){e.preventDefault();$('go').click()}}
    else if(e.key==='ArrowRight')siguiente();
    else if(e.key==='ArrowLeft')anterior();
    else if(e.key.toLowerCase()==='m')silenciar();
  });
  // El navegador suelta el bloqueo de pantalla al salir: se vuelve a pedir al regresar
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&sesion?.corriendo){sinApagar(true);sesion.olvidarAvisos();latido()}});
  setInterval(latido,100);
}
registrar('train',{pintar:pintarMudo,montar});
