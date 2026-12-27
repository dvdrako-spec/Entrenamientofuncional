/* Entrenador 3D dentro de la página: decide qué movimiento se enseña y maneja sus botones.
   La escena está en js/3d/escena.js y se carga después de que la app ya se pueda usar. */
import{$,poner,pulsado}from'./dom.js';
import{MUSCULOS}from'../datos/ejercicios.js';
import{datos,guardarCfg}from'../nucleo/almacen.js';
import{ejercicio,activos}from'../nucleo/rutina.js';
import{limitar}from'../nucleo/formato.js';
import{alPintar,vista}from'./navegacion.js';
import{sesion}from'./entreno.js';
import{elegido,cuandoSeElija}from'./ejercicios.js';

const calma=matchMedia('(prefers-reduced-motion:reduce)'),DESCANSO={v:'rest',n:'',m:[]};
/* Cámara: az giro (null = el propio del movimiento), tilt inclinación y base giro propio del movimiento actual */
const camara={az:null,tilt:0,base:30};
let lento=false,enInicio=0;

function queEnsenar(dt){
  if(vista==='train'&&sesion)return sesion.ahora().s.d;
  if(vista==='ficha')return ejercicio(elegido,datos.cfg);
  if(vista==='hoy'){ // va pasando por los ejercicios de la rutina
    enInicio+=dt;
    const on=activos(datos.cfg);
    return ejercicio(on[calma.matches?0:Math.floor(enInicio/6.5)%on.length],datos.cfg);
  }
  return DESCANSO;
}

/* Lo que la escena pregunta en cada fotograma. dt: segundos desde el anterior */
function estado(dt){
  const e=queEnsenar(dt),entrenando=vista==='train';
  return{
    movimiento:e.v,
    musculos:datos.cfg.mus?e.m:[],
    velocidad:entrenando&&!sesion?.corriendo?0:lento?.4:1,
    esfuerzo:entrenando&&sesion?.corriendo?.9:.3, // de 0 a 1: cuánto se le nota la respiración
    calma:calma.matches,          // la persona prefiere menos movimiento
    oscuro:datos.cfg.dark,
    margenArriba:vista==='hoy'?52:12, // píxeles que tapan los controles
    margenAbajo:vista==='hoy'?14:entrenando?34:56,
    camara,
    etiqueta:entrenando?'':e.n
  };
}
function alCambiar(movimiento){camara.base=movimiento.cam[0];if(vista!=='ficha')camara.az=null}
function rotular(e){
  poner('tn',e.etiqueta);
  poner('tm',vista==='train'?'':e.musculos.slice(0,3).map(q=>MUSCULOS[q]).join(', '));
}

function montarGiro(){
  const s=$('stage');let on=false,x=0,y=0;
  s.onpointerdown=e=>{if(e.target.closest('button'))return;on=true;x=e.clientX;y=e.clientY;s.setPointerCapture(e.pointerId)};
  s.onpointermove=e=>{
    if(!on)return;
    camara.az=(camara.az??camara.base)-(e.clientX-x)*.55;
    if(e.pointerType==='mouse')camara.tilt=limitar(camara.tilt+(e.clientY-y)*.3,-14,55);
    x=e.clientX;y=e.clientY;
  };
  s.onpointerup=s.onpointercancel=()=>{on=false};
}

export async function montarEntrenador(){
  alPintar(()=>pulsado($('cm'),datos.cfg.mus));
  $('cg').onclick=()=>{const b=camara.base;camara.az=(camara.az??b)+(Math.abs(b)<40?90:55);if(camara.az-b>330)camara.az=null};
  $('cl').onclick=()=>{lento=!lento;pulsado($('cl'),lento)};
  $('cm').onclick=()=>{datos.cfg.mus=!datos.cfg.mus;guardarCfg();pulsado($('cm'),datos.cfg.mus)};
  cuandoSeElija(()=>{camara.az=null});
  montarGiro();
  try{
    const{iniciarEscena}=await import('../3d/escena.js');
    await iniciarEscena($('stage'),{estado,alCambiar,alPintar:rotular,texturas:'texturas/'});
    $('msg').hidden=true;
  }catch(e){
    console.error(e);
    $('msg').hidden=false;poner('msg','No se ha podido cargar el entrenador 3D. Revisa la conexión y recarga; el temporizador funciona igual.');
  }
}
