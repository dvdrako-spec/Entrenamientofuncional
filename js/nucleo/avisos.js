/* Pitidos, voz, vibración y pantalla encendida. Todo es opcional: si el móvil no lo permite, no pasa nada. */
import{datos}from'./almacen.js';

let ac=null;
/* El sonido solo se puede abrir tras un toque de la persona. «ambient» deja que suene a la vez que la música */
export function abrirSonido(){
  try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch{}
  try{ac??=new(window.AudioContext||window.webkitAudioContext)();despertar()}catch{}
}
const despertar=()=>{if(ac.state!=='running')ac.resume().catch(()=>{})};

/* Notas [frecuencia, duración, cuándo, fuerza] de cada aviso */
const TONOS={
  inicio:[[587,.14]],
  trabajo:[[1175,.42]],
  cambio:[[587,.14],[587,.14,.2]],
  cuenta:[[784,.11]],
  mitad:[[988,.08,0,.5],[988,.08,.12,.5]],
  fin:[[660,.18],[880,.18,.2],[1175,.5,.4]],
  prueba:[[784,.12],[1175,.2,.16]],
  activar:[[784,.12]]
};
export function sonar(aviso){
  const{vol}=datos.cfg;
  if(!ac||!vol)return;
  despertar();
  for(const[f,len,at=0,k=1]of TONOS[aviso]){
    const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at,v=vol*k;
    o.type='triangle';o.frequency.value=f;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);
    g.gain.setValueAtTime(v,t+len-.03);g.gain.linearRampToValueAtTime(0,t+len);
    o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len);
  }
}

export function decir(s){
  if(!datos.cfg.voice||!window.speechSynthesis)return;
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='es-ES';u.rate=1.05;speechSynthesis.speak(u)}catch{}
}
export const vibrar=p=>{if(datos.cfg.vibe)try{navigator.vibrate?.(p)}catch{}};

/* Mantiene la pantalla encendida. Devuelve false si el navegador no puede */
let bloqueo=null,quiere=false;
export async function pantallaEncendida(on){
  quiere=on;
  const soltar=()=>{bloqueo?.release().catch(()=>{});bloqueo=null};
  if(!on){soltar();return true}
  try{
    const l=await navigator.wakeLock.request('screen');
    if(!quiere){l.release();return true}
    soltar();bloqueo=l;return true;
  }catch{return false}
}
