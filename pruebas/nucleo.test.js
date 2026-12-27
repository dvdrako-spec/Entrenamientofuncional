// Comprueba la lógica de la app sin navegador
import test from'node:test';
import assert from'node:assert/strict';
import{EJERCICIOS,ENFOQUES,RITMOS}from'../js/datos/ejercicios.js';
import{CONSEJOS}from'../js/datos/comida.js';
import{P,PASILLO}from'../menu/platos.js';
import{datos,cargar,limpiarCfg,valor,exportar,restaurar,anotarEntreno,menuDeLaSemana,menuVigente}from'../js/nucleo/almacen.js';
import{planificar,detectarEnfoque,tiempos}from'../js/nucleo/rutina.js';
import{Sesion}from'../js/nucleo/sesion.js';
import{kcalSesion,imc,necesidades,CATEGORIAS}from'../js/nucleo/salud.js';
import{semana,musculos}from'../js/nucleo/progreso.js';
import{mmss,num,dia,lunes,esc}from'../js/nucleo/formato.js';
import{pendientes}from'../herramientas/preparar.js';

const guardado={};
globalThis.localStorage={getItem:k=>guardado[k]??null,setItem:(k,v)=>{guardado[k]=String(v)},removeItem:k=>{delete guardado[k]}};
const vaciar=()=>{for(const k in guardado)delete guardado[k]};
const cerca=(a,b,e=1)=>assert.ok(Math.abs(a-b)<=e,`${a} no es ${b}`);

test('la rutina normal dura 15 minutos y los enfoques por zona también',()=>{
  const cfg=limpiarCfg({});
  assert.equal(planificar(cfg).duracion,15*6e4);
  for(const[k,[,off]]of Object.entries(ENFOQUES)){
    assert.equal(detectarEnfoque([...off].reverse()),k);
    assert.equal(planificar({...cfg,off}).duracion,15*6e4,k);
  }
  assert.equal(detectarEnfoque([0]),'custom');
  assert.equal(planificar({...cfg,warm:true,cool:true}).tramos.length,26);
});
test('«Sin saltos» cambia solo los ejercicios con variante',()=>{
  const a=planificar(limpiarCfg({low:true})).tramos.slice(0,10).map(s=>s.d.v);
  assert.deepEqual(a,EJERCICIOS.map(e=>e.low?.v??e.v));
});
test('los ajustes antiguos o estropeados se corrigen',()=>{
  const c=limpiarCfg({mode:'constructor',cWork:999,cRounds:'2',vol:3,goal:0,off:[1,1,99,'2'],mine:[0,1,2,3,4,5,6,7,8,9],lowImpact:true,dia:null,kgs:[{d:'2026-01-01',kg:80},{d:'x',kg:80},null],sexo:'z'});
  assert.deepEqual([c.mode,c.cWork,c.cRounds,c.vol,c.goal,c.off,c.mine,c.low,c.dia,c.kgs,c.sexo],['estandar',60,2,.8,3,[1],[],true,{},[{d:'2026-01-01',kg:80}],'']);
  assert.equal(limpiarCfg('nada').mode,'estandar');
});
test('lee los datos que ya había guardado la versión anterior',()=>{
  vaciar();
  guardado.entreno15_v4=JSON.stringify({mode:'intenso',peso:'88,5',alt:'169',off:[0],kgs:[{d:'2026-12-01',kg:89}],goal:4});
  guardado.entreno15_hist_v3=JSON.stringify({list:[{ts:1,mode:'suave',ms:9e5,n:20,N:20,m:[1]}],total:7});
  cargar();
  assert.deepEqual([datos.cfg.mode,datos.cfg.goal,datos.cfg.mine,datos.total,datos.hist.length],['intenso',4,[0],7,1]);
  assert.equal(valor('peso'),88.5);
});
test('la copia de seguridad se restaura entera y rechaza otros textos',()=>{
  const t=exportar(),antes=structuredClone(datos);
  datos.cfg=limpiarCfg({});datos.hist=[];datos.total=0;
  assert.equal(restaurar('hola'),false);assert.equal(restaurar('{"app":"otra"}'),false);
  assert.equal(restaurar(t),true);assert.deepEqual(datos,antes);
});
test('el historial guarda como mucho 200 entrenos y sigue contando',()=>{
  datos.hist=[];datos.total=0;for(let i=0;i<205;i++)anotarEntreno({ts:i+1,ms:6e4});
  assert.deepEqual([datos.hist.length,datos.total,datos.hist[0].ts],[200,205,205]);
});
test('lee el menú de la semana que guarda la página del menú',()=>{
  guardado.menu_v1=JSON.stringify({sem:{'2026-12-21':{m:Array(14).fill('le'),n:Array(14).fill('Lentejas')},'2026-12-28':{m:[]}}});
  assert.equal(menuDeLaSemana('2026-12-21').n[0],'Lentejas');
  assert.equal(menuDeLaSemana('2026-12-28'),null);assert.equal(menuDeLaSemana('2027-01-04'),null);
});

test('la app solo enseña como menú el que está confirmado',()=>{
  const s=ok=>({m:Array(14).fill('le'),n:Array(14).fill('Lentejas'),ok}),pon=sem=>{guardado.menu_v1=JSON.stringify({sem})};
  const domingo=new Date(2026,11,27),martes=new Date(2026,11,29),ver=d=>{const{estado,clave}=menuVigente(d);return[estado,clave]};
  pon({});assert.deepEqual(ver(domingo),['nada',undefined]);
  pon({'2026-12-28':s()});assert.deepEqual(ver(domingo),['borrador','2026-12-28']);assert.deepEqual(ver(martes),['borrador','2026-12-28']);
  pon({'2026-12-28':s(true)});assert.deepEqual(ver(domingo),['proxima','2026-12-28']);assert.deepEqual(ver(martes),['hoy','2026-12-28']);
  pon({'2026-12-21':s(true),'2026-12-28':s(true)});assert.deepEqual(ver(domingo),['hoy','2026-12-21']);
});

const nueva=cfg=>{const r={t:0},s=new Sesion(planificar(limpiarCfg(cfg)),()=>r.t);return{r,s,hasta(t){const l=[];while(r.t<t){r.t+=100;l.push(...s.avanzar().avisos)}return l}}};
test('una sesión entera cuenta todo el tiempo y avisa en cada fase',()=>{
  const{s,hasta}=nueva({mode:'expres'});s.seguir();
  const a=hasta(s.plan.duracion),n=k=>a.filter(x=>x===k).length;
  assert.deepEqual([n('trabajo'),n('cambio'),n('mitad'),n('fin'),a.at(-1)],[10,9,10,1,'fin']);
  assert.equal(s.terminados.size,10);cerca(s.tiempo,s.plan.duracion);assert.equal(s.corriendo,false);
});
test('saltar no cuenta como ejercicio hecho',()=>{
  const{s,hasta}=nueva({});s.seguir();hasta(2000);s.saltar(19);hasta(3000);
  assert.equal(s.terminados.size,0);cerca(s.tiempo,3000);assert.equal(s.ahora().b,19);
});
test('en pausa el tiempo no corre, y sigue donde estaba',()=>{
  const{r,s,hasta}=nueva({});s.seguir();hasta(12000);s.pausar();hasta(60000);
  cerca(s.el,12000);s.seguir();hasta(r.t+1000);cerca(s.el,13000);
});
test('si el móvil duerme la página, al volver ha contado el tiempo',()=>{
  const{r,s}=nueva({});s.seguir();s.avanzar();r.t=95e3;s.avanzar();
  assert.equal(s.terminados.size,2);cerca(s.tiempo,95e3);
});
test('una sesión a medias se recupera en pausa',()=>{
  const{s,hasta}=nueva({});s.seguir();hasta(1e5);
  const d=JSON.parse(JSON.stringify(s.estado())),b=nueva({}).s;
  assert.equal(b.recuperar(d),true);assert.deepEqual([b.el,b.corriendo,[...b.terminados]],[s.el,false,[0,1]]);
  assert.equal(b.recuperar({el:'x'}),false);assert.equal(d.sig,b.plan.firma);
});

test('IMC, calorías y necesidades',()=>{
  const r=imc(170,70);assert.equal(num(r.valor),'24,2');assert.equal(CATEGORIAS[r.categoria][0],'Peso normal');
  assert.equal(CATEGORIAS[imc(100,24.96).categoria][0],'Sobrepeso'); // se clasifica con el número que se enseña: 25,0
  assert.equal(imc(0,70),null);
  assert.deepEqual(kcalSesion(80,9e5,0),[75,160]);assert.equal(kcalSesion(0,9e5,0),null);
  const h={peso:80,alt:180,edad:30,sexo:'h',activ:1.5},n=necesidades({...h,obj:'perder'});
  assert.deepEqual([n.reposo,n.gasto,Math.round(n.kcal)],[1780,2670,2270]);
  assert.ok(necesidades({...h,activ:1,obj:'perder'}).kcal>=1780,'nunca por debajo del gasto en reposo');
  const d=necesidades({...h,peso:55,obj:'perder'});assert.ok(d.bajoPeso);assert.equal(d.kcal,d.gasto);
});
test('racha semanal y músculos de los últimos 7 días',()=>{
  const hoy=new Date(2026,11,27,12),e=(dias,m)=>({ts:+new Date(2026,11,27-dias,10),m});
  const h=[e(0,[0]),e(1,[0,2]),e(7,[5]),e(8,[5]),e(15,[5])],s=semana(h,2,hoy);
  assert.deepEqual([s.van,s.racha],[2,2]);
  // Tres semanas cumplidas hace tiempo cuentan como mejor racha aunque ahora no haya ninguna
  const lejos=[70,72,77,79,84,86].map(n=>({ts:+new Date(2026,11,25,12)-n*864e5}));
  assert.equal(semana(lejos,2,new Date(2026,11,25)).mejor,3);
  assert.equal(semana([],2,new Date(2026,11,25)).mejor,0);
  assert.deepEqual(musculos(h,hoy),[2,0,1,0,0,0,0,0]);
});
test('formatos',()=>{
  assert.deepEqual([mmss(61000),mmss(-5),num(1.25,1),dia(new Date(2026,0,5)),dia(lunes(new Date(2026,11,27))),esc('<b>')],['1:01','0:00','1,3','2026-01-05','2026-12-21','&#60;b&#62;']);
  assert.deepEqual(tiempos(limpiarCfg({mode:'suave'})),RITMOS.suave.slice(1));
});
test('cada plato tiene consejo y cada ingrediente su pasillo',()=>{
  const pasillo=new Set(PASILLO.flatMap(p=>p[1]));
  for(const[c,p]of Object.entries(P)){
    assert.ok(CONSEJOS[c],`falta el consejo de ${p[0]}`);
    for(const i of p[5].split('|').filter(Boolean))assert.ok(pasillo.has(i),`${i} no saldría en la compra`);
  }
});
test('sw.js e index.html están preparados',()=>assert.deepEqual(pendientes(),[],'ejecuta «npm run preparar»'));
