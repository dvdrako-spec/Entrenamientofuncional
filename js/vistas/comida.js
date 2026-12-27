/* Comida: plato de hoy, hábitos y necesidades */
import{$,poner,boton,enfocar}from'./dom.js';
import{CONSEJOS,HABITOS}from'../datos/comida.js';
import{datos,guardarCfg,valor,menuVigente}from'../nucleo/almacen.js';
import{necesidades}from'../nucleo/salud.js';
import{esc,num,dia,masDias}from'../nucleo/formato.js';
import{rellenar}from'./controles.js';
import{registrar}from'./navegacion.js';

export const CAMPOS=['edad','sexo','obj','activ'];

const TITULO_MENU={hoy:'Hoy en tu plato',proxima:'Próxima semana',borrador:'Menú de la semana',nada:'Menú de la semana'};
export const BOTON_MENU={hoy:'Ver semana',proxima:'Ver semana',borrador:'Confirmar',nada:'Elegir'};
function pintarPlato(hoy){
  const{estado,clave,menu}=window.claude?{estado:'nada'}:menuVigente(hoy),s=menu?.ok?menu:null,i=estado==='hoy'?(hoy.getDay()+6)%7*2:0;
  poner('ch',TITULO_MENU[estado]);
  $('ca').hidden=!!window.claude;poner('ca',BOTON_MENU[estado]);$('ca').href='menu/'+(clave?'#'+clave:'');
  $('cc').hidden=!s;$('cc').href=`menu/#${clave}.compra`;
  $('cp').innerHTML=s?(estado==='proxima'?'<p class="s">Empieza el lunes con esto:</p>':'')+[0,1].map(t=>`<div><p><span class="s sm">${t?'Cena':'Comida'}</span><b>${esc(s.n[i+t])}</b></p><p class="s sm">${CONSEJOS[s.m[i+t]]||'Medio plato de verdura, un cuarto de proteína y un cuarto de hidratos.'}</p></div>`).join('')
    :estado==='borrador'?'<p class="s">Tienes un menú sin confirmar. Confírmalo y aquí verás la comida y la cena de cada día.</p>'
    :'<p class="s">Cuando confirméis el menú, aquí verás la comida y la cena de cada día y cómo ajustar tu plato sin cocinar dos veces.</p>';
}

function pintarHabitos(hoy){
  const cumplidos=d=>datos.cfg.dia[dia(d)]||[];
  $('hab').innerHTML=HABITOS.map((t,j)=>`<button data-h="${j}" aria-pressed="${cumplidos(hoy).includes(j)}">${t}</button>`).join('');
  $('habw').innerHTML=[6,5,4,3,2,1,0].map(o=>{const x=masDias(hoy,-o),n=cumplidos(x).length;return`<li><i><b style="height:${n/HABITOS.length*100}%"></b></i>${'DLMXJVS'[x.getDay()]} ${n}</li>`}).join('');
}

const NOTAS={
  ganar:'<p>Un poco por encima de lo que gastas, junto con entrenamiento de fuerza.</p>',
  mantener:'<p>Lo que gastas en un día normal.</p>',
  bajoPeso:'<p>Tu IMC está por debajo de 18,5, así que no te muestro un plan para perder peso. Consúltalo con tu médico.</p>'
};
function pintarNecesidades(){
  const{cfg}=datos,peso=valor('peso'),alt=valor('alt'),edad=valor('edad');
  $('edad').setAttribute('aria-invalid',!!cfg.edad&&!edad);
  const cuerpo='<button class="sec" data-ir="cuerpo">Escribir altura y peso</button>';
  const falta=edad&&edad<18?'Estos cálculos son solo para adultos.'
    :!peso||!alt?'Faltan tu altura y tu peso.'
    :!edad||!cfg.sexo?'Rellena tu edad y tu sexo.':'';
  if(falta){
    poner('neq','kcal en reposo × actividad = kcal al día');
    $('nec').innerHTML=`<p class="s">${falta}</p>${falta.startsWith('Faltan')?cuerpo:''}`;
    return;
  }
  const n=necesidades({peso,alt,edad,sexo:cfg.sexo,activ:+cfg.activ,obj:cfg.obj}),a50=v=>Math.round(v/50)*50,a5=v=>Math.round(v/5)*5;
  poner('neq',`${Math.round(n.reposo)} kcal en reposo × ${num(+cfg.activ,2)} = ${Math.round(n.gasto)} kcal`);
  $('nec').innerHTML=`<dl><div><dt class="big n">${a50(n.kcal-75)}–${a50(n.kcal+75)}</dt><dd>kcal al día</dd></div><div><dt class="big n">${a5(n.proteina[0])}–${a5(n.proteina[1])} g</dt><dd>de proteína al día</dd></div></dl>`
    +(n.bajoPeso?NOTAS.bajoPeso:n.objetivo==='perder'?`<p>Gastas unas ${a50(n.gasto)} kcal al día. Comiendo unas ${a50(n.recorte)} menos, lo normal es perder alrededor de ${num(n.kgSemana)} kg por semana, con altibajos.</p>`:NOTAS[n.objetivo])
    +'<p class="s sm">No hace falta contarlo. Sirve para hacerte una idea: el plato y los hábitos de arriba ya te acercan.</p>';
}

function pintar(){const hoy=new Date();pintarPlato(hoy);pintarHabitos(hoy);pintarNecesidades()}

function montar(){
  rellenar(CAMPOS);
  for(const k of CAMPOS)$(k).addEventListener(k==='edad'?'input':'change',()=>{datos.cfg[k]=$(k).value.trim();guardarCfg();pintarNecesidades()});
  $('hab').onclick=e=>{
    const j=boton(e)?.dataset.h;if(j===undefined)return;
    const hoy=new Date(),k=dia(hoy),h=datos.cfg.dia[k]||[];
    datos.cfg.dia[k]=h.includes(+j)?h.filter(x=>x!==+j):[...h,+j];
    guardarCfg();pintarHabitos(hoy);enfocar('hab',`[data-h="${j}"]`);
  };
}
registrar('comida',{pintar,montar});
