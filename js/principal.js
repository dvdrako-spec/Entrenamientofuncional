/* Arranque de la app */
import{cargar}from'./nucleo/almacen.js';
import{mantenerAlDia}from'./nucleo/actualizar.js';
import{montar,mostrar,pintar,vista}from'./vistas/navegacion.js';
import{iniciar}from'./nucleo/nube.js';
import{montarAjustes,alSincronizar}from'./vistas/ajustes.js';
import{montarEntrenador}from'./vistas/entrenador.js';
import{sesion,recuperar}from'./vistas/entreno.js';
import'./vistas/hoy.js';
import'./vistas/preparar.js';
import'./vistas/ejercicios.js';
import'./vistas/comida.js';
import'./vistas/progreso.js';
import'./vistas/cuerpo.js';
import'./vistas/final.js';

const NORMALES=['hoy','prep','ejer','comida','prog','cuerpo','ajus'];

function arrancar(guardado){ // guardado: lo que conserva la página de Claude entre versiones
  if(guardado?.view==='train'?recuperar({ts:Date.now(),...guardado}):recuperar())return;
  mostrar(NORMALES.includes(guardado?.view)?guardado.view:'hoy');
}

cargar();
montar();
montarAjustes();
const caliente=window.claude?.hot;
caliente?.snapshot?.(()=>({view:vista,...sesion?.estado()}));
if(caliente?.ready)caliente.ready(arrancar);else arrancar(caliente?.data??recordada());
montarEntrenador();
iniciar({alCambiar:alSincronizar,puede:()=>vista!=='train'});
// Al volver atrás desde el menú, el iPhone enseña la página tal como estaba: hay que repintarla
addEventListener('pageshow',e=>{if(e.persisted&&NORMALES.includes(vista))pintar()});

/* Al pasar a una versión nueva la página se recarga sola: vuelve a la misma pantalla, y nunca en mitad de un entreno */
function recordada(){try{const v=sessionStorage.getItem('vista');sessionStorage.removeItem('vista');return v&&{view:v}}catch{return null}}
mantenerAlDia(()=>{
  if(!NORMALES.includes(vista)||document.querySelector('dialog[open]'))return false;
  try{sessionStorage.setItem('vista',vista)}catch{}
  return true;
});
