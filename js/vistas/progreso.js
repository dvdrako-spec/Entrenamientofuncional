/* Progreso, entrenos: objetivo semanal, músculos, totales e historial */
import{$,poner}from'./dom.js';
import{MUSCULOS,RITMOS}from'../datos/ejercicios.js';
import{datos,guardarCfg,borrarHist}from'../nucleo/almacen.js';
import{musculos,totales}from'../nucleo/progreso.js';
import{esc,mmss,limitar}from'../nucleo/formato.js';
import{pintarSemana as tira}from'./controles.js';
import{registrar}from'./navegacion.js';

const fecha=(d,o)=>d.toLocaleDateString('es-ES',o);

function pintarSemana(){
  const{racha,faltan,titulo}=tira('week');
  poner('gt',titulo);
  poner('streak',faltan<=0?`Objetivo cumplido. ${racha>1?`Llevas ${racha} semanas seguidas.`:''}`
    :`Te ${faltan===1?'queda 1 día':`quedan ${faltan} días`} para tu objetivo.${racha?` Racha: ${racha} ${racha===1?'semana':'semanas'}.`:''}`);
}

function pintarMusculos(){
  const c=musculos(datos.hist),max=Math.max(1,...c),hay=c.some(Boolean),menos=c.indexOf(Math.min(...c));
  $('mheat').hidden=!hay;
  poner('mheat-sub',hay?`Ejercicios que has hecho de cada zona en los últimos 7 días. Lo que menos: ${MUSCULOS[menos]}.`:'Al terminar un entreno verás aquí qué zonas has trabajado y cuáles te faltan.');
  $('mheat').innerHTML=MUSCULOS.map((m,i)=>`<div class="mbar"><span>${m}</span><i><b style="width:${c[i]?Math.max(6,Math.round(c[i]/max*100)):0}%"></b></i><span class="n">${c[i]}</span></div>`).join('');
}

function pintarHistorial(){
  const{hist,total}=datos,t=totales(hist);
  poner('p1',String(total));poner('p2',String(t.minutos));poner('p3',String(t.ejercicios));
  $('hist').innerHTML=hist.length?hist.slice(0,8).map(h=>`<li><span>${esc(h.ts?fecha(new Date(h.ts),{weekday:'short',day:'numeric',month:'short'}):h.txt||'')}<br><span class="s sm">${esc(RITMOS[h.mode]?.[0]||h.mode)}${h.rpe?', '+(['','fácil','bien','muy duro'][h.rpe]||''):''}</span></span><span class="n">${mmss(h.ms)}${h.N?`<br><span class="s sm">${+h.n} de ${+h.N}</span>`:''}</span></li>`).join('')
    :'<li class="s">Tu primer entreno aparecerá aquí.</li>';
  $('clr').hidden=!hist.length;poner('clr','Borrar historial');
}

function pintar(){pintarSemana();pintarMusculos();pintarHistorial()}

function montar(){
  for(const[i,d]of[['gm',-1],['gp',1]])$(i).onclick=()=>{datos.cfg.goal=limitar(datos.cfg.goal+d,1,7);guardarCfg();pintarSemana()};
  let espera=0;
  $('clr').onclick=()=>{ // pide un segundo toque
    if($('clr').textContent!=='Borrar historial'){clearTimeout(espera);borrarHist();return pintar()}
    poner('clr','Toca otra vez para borrar');espera=setTimeout(()=>poner('clr','Borrar historial'),3000);
  };
}
registrar('prog',{pintar,montar});
