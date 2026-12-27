/* Pantalla de inicio: qué toca hoy y botón de empezar */
import{$,poner}from'./dom.js';
import{ENFOQUES,RITMOS}from'../datos/ejercicios.js';
import{datos,menuVigente}from'../nucleo/almacen.js';
import{detectarEnfoque,activos,tiempos}from'../nucleo/rutina.js';
import{esc}from'../nucleo/formato.js';
import{pintarSemana}from'./controles.js';
import{registrar}from'./navegacion.js';
import{empezar}from'./entreno.js';
import{minutos}from'./preparar.js';
import{BOTON_MENU}from'./comida.js';

function pintar(){
  const{cfg}=datos,[,,n]=tiempos(cfg),on=activos(cfg).length,f=new Date().toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});
  poner('fecha',f[0].toUpperCase()+f.slice(1));
  $('ttl').innerHTML=`<span>${minutos(cfg)} minutos.</span> <span>${ENFOQUES[detectarEnfoque(cfg.off)]?.[0]??'Mi rutina'}.</span>`;
  poner('desc',`${on} ${on===1?'ejercicio':'ejercicios'}, ${n} ${n>1?'vueltas':'vuelta'}. Ritmo ${RITMOS[cfg.mode][0].toLowerCase()}.`);
  const s=pintarSemana('hsem');poner('hs',s.titulo);poner('hsn',s.nota);
  pintarMenu();
}

/* Lo que toca hoy según el menú semanal (menu/), que comparte navegador con esta página */
function pintarMenu(){
  if(window.claude)return;
  const d=new Date(),{estado,clave,menu:s}=menuVigente(d),i=estado==='hoy'?(d.getDay()+6)%7*2:0;
  $('hm').hidden=false;
  poner('hmt',estado==='hoy'?'Hoy en el menú':estado==='proxima'?'El lunes empieza':'Menú de la semana');
  poner('hma',BOTON_MENU[estado]);$('hma').href='menu/'+(clave?'#'+clave:'');
  $('hmp').innerHTML=s?.ok?[0,1].map(t=>`<div><span class="s sm">${t?'Cena':'Comida'}</span><b>${esc(s.n[i+t])}</b></div>`).join('')
    :`<p class="s">${estado==='borrador'?'Tienes un menú sin confirmar.':'Ya viene pensado: cambia lo que no os apetezca y mándalo por WhatsApp.'}</p>`;
}

function montar(){$('start').onclick=()=>empezar()}
registrar('hoy',{pintar,montar});
