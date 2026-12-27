/* Progreso, cuerpo: medidas, evolución del peso, IMC, cintura y calorías, con la explicación de cada número */
import{$,poner}from'./dom.js';
import{datos,guardarCfg,valor}from'../nucleo/almacen.js';
import{planificar}from'../nucleo/rutina.js';
import{CATEGORIAS,imc,kcalSesion}from'../nucleo/salud.js';
import{num,dia,limitar}from'../nucleo/formato.js';
import{rellenar}from'./controles.js';
import{registrar,vista}from'./navegacion.js';

const fecha=(d,o)=>d.toLocaleDateString('es-ES',o);
export const CAMPOS=['alt','peso','cin'];

function pintarImc(alt,peso){
  const r=imc(alt,peso),c=r?r.categoria:-1,m=num(alt/100,2);
  $('noimc').hidden=!!r;$('c1').hidden=!r;
  $('itab').innerHTML=CATEGORIAS.map((q,i)=>`<tr${i===c?' aria-current="true"':''}><td>${q[0]}${i===c?' (tú)':''}</td><td class="n">${q[1]}</td></tr>`).join('');
  poner('ieq',r?`${num(peso)} kg ÷ (${m} m × ${m} m) = ${num(r.valor)}`:'peso en kg ÷ (altura en m × altura en m)');
  if(!r)return;
  poner('imc',num(r.valor));
  const x=v=>limitar((v-15)/27*100,0,100),nombre=CATEGORIAS[c][0];
  $('scale').innerHTML=`<em style="left:${x(18.5)}%;width:${x(25)-x(18.5)}%"></em>`+[18.5,25,30,35,40].map(v=>`<span class="n" style="left:${x(v)}%">${String(v).replace('.',',')}</span>`).join('')+`<b style="left:${x(r.valor)}%"></b>`;
  poner('icat',`La OMS clasifica ${num(r.valor)} como ${nombre[0].toLowerCase()+nombre.slice(1)}. ${c===0?'Si no es habitual en ti o has perdido peso sin buscarlo, coméntalo con tu médico.':c===1?'La franja marca ese rango.':'La franja marca el rango normal.'}`);
  poner('irng',`Para ${m} m, el rango normal va de ${Math.round(r.min)} a ${Math.round(r.max)} kg, y cada punto de IMC son unos ${num(r.porPunto)} kg.${c>1?` No hace falta llegar ahí para notar mejoras: perder un 5 % (unos ${Math.round(peso*.05)} kg) y moverte más ya suele ayudar.`:''}`);
}

function pintarCintura(alt,cin){
  $('c3').hidden=!(cin&&alt);
  if(!cin||!alt)return;
  const r=cin/alt,mitad=num(alt/2);
  poner('ica',num(r,2));
  poner('ictx',r<.4?'Por debajo de 0,40, el inicio del rango de referencia.'
    :r<.5?`Tu cintura mide menos de la mitad que tu altura (${mitad} cm). Es lo recomendado.`
    :`La referencia es menos de 0,50. Para tu altura, una cintura por debajo de ${mitad} cm. ${r<.6?'Entre 0,50 y 0,59 el riesgo para la salud aumenta.':'A partir de 0,60 el riesgo es alto: merece la pena consultarlo.'}`);
}

function pintarCalorias(peso){
  $('c2').hidden=!peso;
  if(peso){
    const p=planificar(datos.cfg),k=kcalSesion(peso,p.principal,p.duracion-p.principal);
    poner('kc',k[0]+' a '+k[1]);
    poner('kctx',`Para la sesión de ${Math.round(p.duracion/6e4)} minutos que tienes elegida, de ritmo moderado a intenso.`);
  }
  const w=peso||70;
  poner('keq',`8 MET × ${num(w)} kg × 0,25 horas = ${Math.round(8*w*.25)} kcal${peso?'':' (ejemplo)'}`);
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
  svg.innerHTML=`<path d="M0 ${h-26}H${w}" stroke="var(--line)"/><path d="M${K.map(k=>X(k).toFixed(1)+' '+Y(k).toFixed(1)).join('L')}" fill="none" stroke="var(--barra)" stroke-width="3" stroke-linejoin="round"/>${K.map(k=>`<circle cx="${X(k)}" cy="${Y(k)}" r="4.5" fill="var(--barra)"/>`).join('')}<text x="2" y="${Y(a)-10}">${num(a.kg)}</text><text x="${w-2}" y="${Y(b)-10}" text-anchor="end">${num(b.kg)}</text><text x="2" y="${h-7}">${f(a)}</text><text x="${w-2}" y="${h-7}" text-anchor="end">${f(b)}</text>`;
}

function pintar(){
  const[alt,peso,cin]=CAMPOS.map(k=>valor(k));
  for(const k of CAMPOS)$(k).setAttribute('aria-invalid',!!datos.cfg[k]&&!valor(k));
  pintarImc(alt,peso);pintarCintura(alt,cin);pintarCalorias(peso);pintarPeso();
}

function guardarPeso(){
  const kg=valor('peso'),{cfg}=datos;
  if(!kg){$('peso').focus();return}
  const d=dia(new Date());
  cfg.kgs=[...cfg.kgs.filter(k=>k.d!==d),{d,kg}];guardarCfg();pintarPeso();
  if(cfg.kgs.length===1)poner('wt',`Guardado: ${num(kg)} kg. Cuando te vuelvas a pesar, cambia tu peso arriba y guárdalo.`);
}

function montar(){
  rellenar(CAMPOS);
  $('me').oninput=()=>{for(const k of CAMPOS)datos.cfg[k]=$(k).value.trim();guardarCfg();pintar()};
  $('ws').onclick=guardarPeso;
  $('wd').onclick=()=>{datos.cfg.kgs.pop();guardarCfg();pintarPeso()};
  new ResizeObserver(()=>{if(vista==='cuerpo')pintarPeso()}).observe($('chart').parentElement);
  $('me').onsubmit=e=>{e.preventDefault();document.activeElement.blur()};
}
registrar('cuerpo',{pintar,montar});
