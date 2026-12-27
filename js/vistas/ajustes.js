/* Panel de ajustes y copia de seguridad */
import{$,poner,boton,enfocar}from'./dom.js';
import{VOLUMENES}from'../datos/ejercicios.js';
import{datos,guardarCfg,exportar,restaurar}from'../nucleo/almacen.js';
import{abrirSonido,sonar,decir,vibrar}from'../nucleo/avisos.js';
import{interruptores,montarInterruptores,rellenar}from'./controles.js';
import{alPintar,pintar as repintar}from'./navegacion.js';
import{CAMPOS as CUERPO}from'./cuerpo.js';
import{CAMPOS as COMIDA}from'./comida.js';

function pintar(){
  const{cfg}=datos;
  document.documentElement.classList.toggle('dark',cfg.dark);
  $('sw2').innerHTML=interruptores([['voice','Voz que anuncia los ejercicios','En algunos móviles baja o pausa la música'],...(navigator.vibrate?[['vibe','Vibración','En los cambios de fase']]:[]),['dark','Modo oscuro','']]);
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

export function montarAjustes(){
  alPintar(pintar);
  document.querySelector('[data-set]').onclick=()=>{$('set').showModal();$('set').scrollTop=0};
  montarInterruptores('sw2',k=>{if(k==='voice')decir('Voz activada');if(k==='vibe')vibrar(80)});
  $('vol').onclick=e=>{
    const k=boton(e)?.dataset.k;if(k===undefined)return;
    datos.cfg.vol=+k;guardarCfg();repintar();abrirSonido();sonar('prueba');enfocar('vol',`[data-k="${k}"]`);
  };
  $('bcopy').onclick=copiar;
  $('bopen').onclick=()=>{const on=$('bbox').hidden;abrirCaja(on);if(on){$('btext').value='';$('btext').focus()}};
  $('brest').onclick=pegar;
}
