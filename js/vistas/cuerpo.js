/* Cuerpo: IMC, cintura y calorías, con la explicación de cada número */
import{$,poner}from'./dom.js';
import{datos,guardarCfg,valor}from'../nucleo/almacen.js';
import{planificar}from'../nucleo/rutina.js';
import{CATEGORIAS,imc,kcalSesion}from'../nucleo/salud.js';
import{num,limitar}from'../nucleo/formato.js';
import{rellenar}from'./controles.js';
import{registrar}from'./navegacion.js';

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
  poner('icat',`La OMS clasifica ${num(r.valor)} como ${nombre[0].toLowerCase()+nombre.slice(1)}. ${c===0?'Si no es habitual en ti o has perdido peso sin buscarlo, coméntalo con tu médico.':c===1?'La franja verde marca ese rango.':'La franja verde marca el rango normal.'}`);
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

function pintar(){
  const[alt,peso,cin]=CAMPOS.map(k=>valor(k));
  for(const k of CAMPOS)$(k).setAttribute('aria-invalid',!!datos.cfg[k]&&!valor(k));
  pintarImc(alt,peso);pintarCintura(alt,cin);pintarCalorias(peso);
}

function montar(){
  rellenar(CAMPOS);
  $('me').oninput=()=>{for(const k of CAMPOS)datos.cfg[k]=$(k).value.trim();guardarCfg();pintar()};
  $('me').onsubmit=e=>{e.preventDefault();document.activeElement.blur()};
}
registrar('cuerpo',{pintar,montar});
