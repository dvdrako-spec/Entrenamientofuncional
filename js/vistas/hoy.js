/* Pantalla de inicio: qué toca hoy y botón de empezar */
import{$,poner,boton,enfocar}from'./dom.js';
import{MUSCULOS,ENFOQUES,RITMOS,LIMITES}from'../datos/ejercicios.js';
import{datos,guardarCfg,menuDeLaSemana}from'../nucleo/almacen.js';
import{detectarEnfoque,ejercicio,activos,tiempos,planificar}from'../nucleo/rutina.js';
import{dia,lunes,limitar}from'../nucleo/formato.js';
import{interruptores,montarInterruptores}from'./controles.js';
import{registrar,pintar as repintar}from'./navegacion.js';
import{empezar}from'./entreno.js';

function pintar(){
  const{cfg}=datos,[w,r,n]=tiempos(cfg),on=activos(cfg),enfoque=detectarEnfoque(cfg.off);
  poner('ttl',`Entreno de ${Math.round(planificar(cfg).duracion/6e4)} minutos`);
  poner('desc',`${on.length} ${on.length===1?'ejercicio':'ejercicios'}, ${w} s de trabajo y ${r} s de cambio, ${n} ${n>1?'vueltas':'vuelta'}.`);

  $('modes').innerHTML=Object.entries(RITMOS).map(([k,m])=>`<button data-k="${k}" aria-pressed="${cfg.mode===k}">${m[0]}</button>`).join('');
  $('cust').hidden=cfg.mode!=='custom';
  $('cust').innerHTML=Object.entries(LIMITES).map(([k,[,,,nombre,unidad]])=>`<div class="st"><span>${nombre}</span><div><button data-k="${k}" data-d="-1" aria-label="Menos ${nombre.toLowerCase()}">−</button><b class="n">${cfg[k]}${unidad}</b><button data-k="${k}" data-d="1" aria-label="Más ${nombre.toLowerCase()}">+</button></div></div>`).join('');

  $('focus').innerHTML=Object.entries(ENFOQUES).map(([k,[nombre]])=>`<button data-f="${k}" aria-pressed="${enfoque===k}">${nombre}</button>`).join('')
    +(cfg.mine.length?`<button data-f="mine" aria-pressed="${enfoque==='custom'}">Mi rutina (${activos({off:cfg.mine}).length})</button>`:'');
  $('focus-info').innerHTML=[...new Set(on.flatMap(i=>ejercicio(i,cfg).m))].map(m=>`<span class="m-pill">${MUSCULOS[m]}</span>`).join('');

  $('sw1').innerHTML=interruptores([['warm','Calentar antes','3 movimientos, casi 2 minutos'],['cool','Estirar al final','3 estiramientos, casi 2 minutos'],['low','Sin saltos','Más suave para rodillas y vecinos']]);
  pintarMenu();
}

/* Lo que toca hoy según el menú semanal (menu/), que comparte navegador con esta página */
function pintarMenu(){
  if(window.claude)return;
  const d=new Date(),s=menuDeLaSemana(dia(lunes(d))),i=(d.getDay()+6)%7*2;
  $('hm').hidden=false;
  poner('hmt',s?'Hoy en el menú':'Menú de la semana');
  poner('hma',s?'Ver semana':'Elegir');
  poner('hmp',s?`Comida: ${s.n[i]}. Cena: ${s.n[i+1]}.`:'Ya viene pensado: cambia lo que no os apetezca y mándalo por WhatsApp.');
}

function montar(){
  const cambiar=(caja,q)=>{guardarCfg();repintar();enfocar(caja,q)};
  $('start').onclick=()=>empezar();
  $('modes').onclick=e=>{const k=boton(e)?.dataset.k;if(k){datos.cfg.mode=k;cambiar('modes',`[data-k=${k}]`)}};
  $('focus').onclick=e=>{const f=boton(e)?.dataset.f;if(f){datos.cfg.off=[...(f==='mine'?datos.cfg.mine:ENFOQUES[f][1])];cambiar('focus',`[data-f=${f}]`)}};
  $('cust').onclick=e=>{
    const b=boton(e);if(!b)return;
    const{k,d}=b.dataset,[min,max,paso]=LIMITES[k];
    datos.cfg[k]=limitar(datos.cfg[k]+d*paso,min,max);cambiar('cust',`[data-k=${k}][data-d="${d}"]`);
  };
  montarInterruptores('sw1');
}
registrar('hoy',{pintar,montar});
