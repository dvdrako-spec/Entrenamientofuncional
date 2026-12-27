/* Progreso: objetivo semanal, músculos, totales, peso e historial */
import{$,poner}from'./dom.js';
import{MUSCULOS,RITMOS}from'../datos/ejercicios.js';
import{datos,guardarCfg,borrarHist,valor}from'../nucleo/almacen.js';
import{semana,musculos,totales}from'../nucleo/progreso.js';
import{esc,num,mmss,dia,lunes,limitar}from'../nucleo/formato.js';
import{registrar,mostrar,vista}from'./navegacion.js';

const fecha=(d,o)=>d.toLocaleDateString('es-ES',o);

function pintarSemana(){
  const hoy=new Date(),{goal}=datos.cfg,{dias,van,racha}=semana(datos.hist,goal,hoy),faltan=goal-van;
  poner('gt',`${van} de ${goal} ${goal===1?'día':'días'} esta semana`);
  $('week').innerHTML=[...'LMXJVSD'].map((d,i)=>{const x=lunes(hoy,i);return`<li class="${dias.has(dia(x))?'on ':''}${dia(x)===dia(hoy)?'now':''}">${d}<b class="n">${x.getDate()}</b></li>`}).join('');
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

function pintarPeso(){
  const K=datos.cfg.kgs.slice(-30),a=K[0],b=K.at(-1),svg=$('chart');
  svg.style.display=K.length>1?'block':'none';$('wd').hidden=!K.length;
  if(!K.length)return poner('wt','Guarda tu peso de vez en cuando, mejor por la mañana y una vez por semana, y verás aquí la evolución.');
  if(K.length===1)return poner('wt',`${num(b.kg)} kg guardados. Con otro registro aparecerá la gráfica.`);
  const D=k=>+new Date(k.d+'T12:00'),dif=Math.abs(b.kg-a.kg);
  poner('wt',`${num(b.kg)} kg. ${dif<.05?'Igual que':`${num(dif)} kg ${b.kg<a.kg?'menos':'más'} que`} el ${fecha(new Date(D(a)),{day:'numeric',month:'long'})}.`);

  const w=svg.clientWidth||320,h=170,v=K.map(k=>k.kg),lo=Math.min(...v)-1,hi=Math.max(...v)+1;
  const X=k=>12+(D(k)-D(a))/((D(b)-D(a))||1)*(w-24),Y=k=>24+(hi-k.kg)/(hi-lo)*(h-62),f=k=>fecha(new Date(D(k)),{day:'numeric',month:'short'});
  svg.innerHTML=`<path d="M0 ${h-26}H${w}" stroke="var(--line)"/><path d="M${K.map(k=>X(k).toFixed(1)+' '+Y(k).toFixed(1)).join('L')}" fill="none" stroke="var(--act)" stroke-width="3" stroke-linejoin="round"/>${K.map(k=>`<circle cx="${X(k)}" cy="${Y(k)}" r="4.5" fill="var(--act)"/>`).join('')}<text x="2" y="${Y(a)-10}">${num(a.kg)}</text><text x="${w-2}" y="${Y(b)-10}" text-anchor="end">${num(b.kg)}</text><text x="2" y="${h-7}">${f(a)}</text><text x="${w-2}" y="${h-7}" text-anchor="end">${f(b)}</text>`;
}

function pintar(){pintarSemana();pintarMusculos();pintarHistorial();pintarPeso()}

function guardarPeso(){
  const kg=valor('peso'),{cfg}=datos;
  if(!kg){mostrar('cuerpo');$('peso').focus();return}
  const d=dia(new Date());
  cfg.kgs=[...cfg.kgs.filter(k=>k.d!==d),{d,kg}];guardarCfg();pintarPeso();
  if(cfg.kgs.length===1)poner('wt',`Guardado: ${num(kg)} kg. Cambia tu peso en Cuerpo cuando te vuelvas a pesar.`);
}

function montar(){
  for(const[i,d]of[['gm',-1],['gp',1]])$(i).onclick=()=>{datos.cfg.goal=limitar(datos.cfg.goal+d,1,7);guardarCfg();pintarSemana()};
  $('ws').onclick=guardarPeso;
  $('wd').onclick=()=>{datos.cfg.kgs.pop();guardarCfg();pintarPeso()};
  let espera=0;
  $('clr').onclick=()=>{ // pide un segundo toque
    if($('clr').textContent!=='Borrar historial'){clearTimeout(espera);borrarHist();return pintar()}
    poner('clr','Toca otra vez para borrar');espera=setTimeout(()=>poner('clr','Borrar historial'),3000);
  };
  new ResizeObserver(()=>{if(vista==='prog')pintarPeso()}).observe($('chart').parentElement);
}
registrar('prog',{pintar,montar});
