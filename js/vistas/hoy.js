/* Pantalla de inicio: qué toca hoy y botón de empezar */
import{$,poner,boton,enfocar}from'./dom.js';
import{MUSCULOS,ENFOQUES,RITMOS,LIMITES}from'../datos/ejercicios.js';
import{datos,guardarCfg,menuVigente}from'../nucleo/almacen.js';
import{detectarEnfoque,ejercicio,activos,tiempos,planificar}from'../nucleo/rutina.js';
import{limitar}from'../nucleo/formato.js';
import{interruptores,montarInterruptores,pintarSemana}from'./controles.js';
import{registrar,mostrar,pintar as repintar}from'./navegacion.js';
import{empezar}from'./entreno.js';
import{BOTON_MENU}from'./comida.js';

const minutos=cfg=>Math.round(planificar(cfg).duracion/6e4);
/* Los músculos que más se repiten, para saber qué se trabaja sin abrir cada ejercicio */
function musculosDe(off){
  const c=MUSCULOS.map(()=>0);
  for(const i of activos({off}))ejercicio(i,datos.cfg).m.forEach((q,j)=>c[q]+=j<2?2:1);
  return c.map((v,i)=>[v,i]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>MUSCULOS[x[1]]).join(', ');
}
const opcion=(atr,on,nombre,nota,dato='')=>`<button ${atr} aria-pressed="${on}"><span>${nombre}<small>${nota}</small></span><b>${dato}</b></button>`;

function pintar(){
  const{cfg}=datos,[w,r,n]=tiempos(cfg),on=activos(cfg),enfoque=detectarEnfoque(cfg.off);
  const zona=ENFOQUES[enfoque]?.[0]??'Mi rutina',cuantos=`${on.length} ${on.length===1?'ejercicio':'ejercicios'}`;
  poner('ttl',minutos(cfg)+' minutos');
  poner('desc',`${zona}. ${cuantos}, ${n} ${n>1?'vueltas':'vuelta'}.`);
  poner('fr',`${RITMOS[cfg.mode][0]}: ${w} s de trabajo y ${r} s de cambio`);
  poner('fe',`${zona}: ${musculosDe(cfg.off)}`);
  poner('hs',pintarSemana('hsem').titulo);

  $('modes').innerHTML=Object.entries(RITMOS).map(([k,m])=>{const c={...cfg,mode:k},[a,b]=tiempos(c);return opcion(`data-k="${k}"`,cfg.mode===k,m[0],`${a} s de trabajo y ${b} s de cambio`,minutos(c)+' min')}).join('');
  $('cust').hidden=cfg.mode!=='custom';
  $('cust').innerHTML=Object.entries(LIMITES).map(([k,[,,,nombre,unidad]])=>`<div class="st"><span>${nombre}</span><div><button data-k="${k}" data-d="-1" aria-label="Menos ${nombre.toLowerCase()}">−</button><b class="n">${cfg[k]}${unidad}</b><button data-k="${k}" data-d="1" aria-label="Más ${nombre.toLowerCase()}">+</button></div></div>`).join('');

  $('focus').innerHTML=Object.entries(ENFOQUES).map(([k,[nombre,quita]])=>opcion(`data-f="${k}"`,enfoque===k,nombre,musculosDe(quita))).join('')
    +(cfg.mine.length?opcion('data-f="mine"',enfoque==='custom','Mi rutina',`${activos({off:cfg.mine}).length} ejercicios elegidos por ti`):'');

  $('sw1').innerHTML=interruptores([['warm','Calentar antes','3 movimientos, casi 2 minutos'],['cool','Estirar al final','3 estiramientos, casi 2 minutos'],['low','Sin saltos','Más suave para rodillas y vecinos']]);
  pintarMenu();
}

/* Lo que toca hoy según el menú semanal (menu/), que comparte navegador con esta página */
function pintarMenu(){
  if(window.claude)return;
  const d=new Date(),{estado,clave,menu:s}=menuVigente(d),i=estado==='hoy'?(d.getDay()+6)%7*2:0;
  $('hm').hidden=false;
  poner('hmt',estado==='hoy'?'Hoy en el menú':estado==='proxima'?'Menú confirmado':'Menú de la semana');
  poner('hma',BOTON_MENU[estado]);$('hma').href='menu/'+(clave?'#'+clave:'');
  poner('hmp',s?.ok?`${estado==='proxima'?'El lunes. ':''}Comida: ${s.n[i]}. Cena: ${s.n[i+1]}.`:estado==='borrador'?'Tienes un menú sin confirmar.':'Ya viene pensado: cambia lo que no os apetezca y mándalo por WhatsApp.');
}

function montar(){
  const cambiar=(caja,q)=>{guardarCfg();repintar();enfocar(caja,q)};
  $('start').onclick=()=>empezar();
  $('modes').onclick=e=>{const k=boton(e)?.dataset.k;if(k){datos.cfg.mode=k;cambiar('modes',`[data-k=${k}]`);if(k!=='custom')$('dr').close()}};
  $('focus').onclick=e=>{const f=boton(e)?.dataset.f;if(f){datos.cfg.off=[...(f==='mine'?datos.cfg.mine:ENFOQUES[f][1])];cambiar('focus',`[data-f=${f}]`);$('de').close()}};
  $('cust').onclick=e=>{
    const b=boton(e);if(!b)return;
    const{k,d}=b.dataset,[min,max,paso]=LIMITES[k];
    datos.cfg[k]=limitar(datos.cfg[k]+d*paso,min,max);cambiar('cust',`[data-k=${k}][data-d="${d}"]`);
  };
  $('aejer').onclick=()=>{$('de').close();mostrar('ejer')};
  montarInterruptores('sw1');
}
registrar('hoy',{pintar,montar});
