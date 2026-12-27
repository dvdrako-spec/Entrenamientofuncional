/* Pantalla de ajustes: sonido, aspecto, hoja de Google y copia de seguridad */
import{$,poner,boton,enfocar}from'./dom.js';
import{VOLUMENES}from'../datos/ejercicios.js';
import{datos,cargar,guardarCfg,exportar,restaurar}from'../nucleo/almacen.js';
import{abrirSonido,sonar,decir,vibrar}from'../nucleo/avisos.js';
import*as nube from'../nucleo/nube.js';
import{interruptores,montarInterruptores,rellenar}from'./controles.js';
import{alPintar,registrar,pintar as repintar}from'./navegacion.js';
import{CAMPOS as CUERPO}from'./cuerpo.js';
import{CAMPOS as COMIDA}from'./comida.js';

function pintar(){
  const{cfg}=datos;
  document.documentElement.classList.toggle('dark',cfg.dark);
  document.querySelector('meta[name=theme-color]').content=cfg.dark?'#111917':'#F5F4EF';
  $('sw2').innerHTML=interruptores([['voice','Voz que anuncia los ejercicios','En algunos móviles baja o pausa la música'],...(navigator.vibrate?[['vibe','Vibración','En los cambios de fase']]:[])]);
  $('sw3').innerHTML=interruptores([['dark','Modo oscuro','']]);
  $('vol').innerHTML=VOLUMENES.map(([v,n])=>`<button data-k="${v}" aria-pressed="${cfg.vol===v}">${n}</button>`).join('');
}

const abrirCaja=on=>{$('bbox').hidden=!on;$('bopen').setAttribute('aria-expanded',on)};
async function copiar(){
  const t=exportar();
  try{await navigator.clipboard.writeText(t);poner('bmsg','Datos copiados.')}
  catch{$('bbox').hidden=false;$('btext').value=t;$('btext').select();poner('bmsg','No se ha podido copiar solo: copia el texto a mano.')}
}
function pegar(){
  if(!restaurar($('btext').value))return poner('bmsg','Ese texto no es una copia de Entreno 15. Tus datos siguen igual.');
  rellenar([...CUERPO,...COMIDA]);repintar();abrirCaja(false);poner('bmsg','Datos restaurados.');
}

/* Hoja de Google */
export function pintarNube(){
  const on=nube.conectada(),{ocupada,error}=nube.estado,t=nube.ultima();
  $('nno').hidden=on;$('nsi').hidden=!on;$('ncon').disabled=$('nya').disabled=ocupada;
  poner('ncon',ocupada?'Conectando…':'Conectar');
  if(on)poner('nest',ocupada?'Sincronizando…':error||(t?`Conectada. Última vez: ${new Date(t).toLocaleString('es-ES',{weekday:'long',hour:'2-digit',minute:'2-digit'})}.`:'Conectada.'));
}
async function conectar(e){
  e.preventDefault();poner('nmsg','');
  const fallo=await nube.conectar($('nurl').value);
  poner('nmsg',fallo||'Listo. Tus datos ya están en la hoja.');
  if(!fallo)$('nurl').value='';
}
async function copiarCodigo(){
  try{await navigator.clipboard.writeText(nube.codigo());poner('nmsg','Código copiado. Pégalo en tu otro dispositivo o en el atajo de Salud, y no lo compartas: da acceso a tus datos.')}
  catch{poner('nmsg','El navegador no ha dejado copiar. Vuelve a intentarlo.')}
}

/* Vuelve a leer lo guardado cuando lo ha cambiado otro dispositivo u otra pestaña */
export function alSincronizar({datos:nuevos}){
  if(nuevos){cargar();rellenar([...CUERPO,...COMIDA].filter(k=>$(k)!==document.activeElement));repintar()}
  pintarNube();
}

export function montarAjustes(){
  $('nube').hidden=!!window.claude;
  $('nform').onsubmit=conectar;$('ncop').onclick=copiarCodigo;
  $('nya').onclick=()=>{poner('nmsg','');nube.sincronizar()};
  $('ndes').onclick=()=>{nube.desconectar();poner('nmsg','Desconectada. Tus datos siguen aquí y en la hoja.')};
  alPintar(pintarNube);
  alPintar(pintar);
  montarInterruptores('sw3');
  montarInterruptores('sw2',k=>{if(k==='voice')decir('Voz activada');if(k==='vibe')vibrar(80)});
  $('vol').onclick=e=>{
    const k=boton(e)?.dataset.k;if(k===undefined)return;
    datos.cfg.vol=+k;guardarCfg();repintar();abrirSonido();sonar('prueba');enfocar('vol',`[data-k="${k}"]`);
  };
  $('bcopy').onclick=copiar;
  $('bopen').onclick=()=>{const on=$('bbox').hidden;abrirCaja(on);if(on){$('btext').value='';$('btext').focus()}};
  $('brest').onclick=pegar;
}
registrar('ajus',{});
