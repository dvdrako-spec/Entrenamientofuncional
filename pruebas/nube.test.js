// Comprueba la hoja de Google con el código real de hoja/codigo.gs y una hoja simulada
import test from'node:test';
import assert from'node:assert/strict';
import{crearHoja}from'./hoja-simulada.js';

let guardado={},hoja,red=true,envios=0;
globalThis.localStorage={getItem:k=>guardado[k]??null,setItem:(k,v)=>{guardado[k]=String(v)},removeItem:k=>{delete guardado[k]}};
globalThis.window={};globalThis.document={addEventListener(){},hidden:false};globalThis.addEventListener=()=>{};
globalThis.fetch=async(_,o)=>{envios++;if(!red)throw new TypeError('sin red');const t=hoja.post(o.body);return{json:async()=>JSON.parse(t)}};
const nube=await import('../js/nucleo/nube.js');
const a=await import('../js/nucleo/almacen.js');
nube.iniciar({alCambiar:({datos})=>datos&&a.cargar()});

const URL_='https://script.google.com/macros/s/AKfy_c-1/exec',aparatos={};
const usar=n=>{guardado=aparatos[n]??={};a.datos.hist=[];a.datos.total=0;a.cargar()};
const nuevo=()=>{for(const k in aparatos)delete aparatos[k];hoja=crearHoja();red=true;usar('movil')};
const e=(ts,ms=9e5)=>({ts,ms,mode:'suave',n:20,N:20,m:[1]});
const menu=(o)=>({m:Array(14).fill('le'),n:Array(14).fill('Lentejas'),f:[],x:[],...o});
const ponMenu=(s,g={})=>{a.escribir('menu_v1',{sem:s,gusto:g});nube.cambio()};
const cerca=(a,b,e=1)=>assert.ok(Math.abs(a-b)<=e,`${a} no es ${b}`);
const verMenu=k=>a.leer('menu_v1').sem[k];
async function dos(){assert.equal(await nube.conectar(URL_),'');const c=nube.codigo();usar('pc');assert.equal(await nube.conectar(c),'')}
const ir=async n=>{usar(n);await nube.sincronizar();assert.equal(nube.estado.error,'')};

test('interpreta la dirección y rechaza otras',()=>{
  assert.equal(nube.interpretar(' https://script.google.com/macros/u/1/s/abc/exec ').url,'https://script.google.com/macros/s/abc/exec');
  for(const m of['https://script.google.com/macros/s/abc/dev','https://malo.com/macros/s/abc/exec','https://script.google.com.malo.com/macros/s/a/exec','hola'])assert.equal(nube.interpretar(m),null);
});
test('al conectar no se pierde nada y el segundo aparato lo recibe todo',async()=>{
  nuevo();
  Object.assign(a.datos.cfg,{peso:'88,5',goal:4,dark:true,dia:{'2026-12-20':[0,2]},kgs:[{d:'2026-12-20',kg:89}]});a.guardarCfg();
  a.datos.hist=[e(3),e(2)];a.datos.total=9;a.guardarHist();ponMenu({'2026-12-28':menu({ok:true})},{le:2});
  const antes=structuredClone([a.leerCfg(),a.leerHist(),a.leer('menu_v1')]);
  await dos();
  const c=a.leerCfg();
  assert.deepEqual([c.peso,c.goal,c.dark,c.dia,c.kgs],['88,5',4,false,{'2026-12-20':[0,2]},[{d:'2026-12-20',kg:89}]]);
  assert.deepEqual([a.leerHist(),a.leer('menu_v1')],antes.slice(1));
  usar('movil');assert.deepEqual([a.leerCfg(),a.leerHist(),a.leer('menu_v1')],antes);
});
test('un aparato vacío conectado antes no pisa los datos del que los tiene',async()=>{
  nuevo();usar('pc');ponMenu({'2026-12-28':menu()});await nube.conectar(URL_);const c=nube.codigo();
  usar('movil');a.datos.cfg.peso='88';a.guardarCfg();a.anotarEntreno(e(5));ponMenu({'2026-12-28':menu({m:Array(14).fill('fu'),ok:true})});
  await nube.conectar(c);assert.equal(a.leerCfg().peso,'88');
  await ir('pc');assert.equal(a.leerCfg().peso,'88');assert.equal(a.leerHist().total,1);assert.equal(verMenu('2026-12-28').ok,true);
});
test('entrenos sin conexión en los dos aparatos se suman',async()=>{
  nuevo();await dos();red=false;
  a.anotarEntreno(e(10));await nube.sincronizar();assert.match(nube.estado.error,/guardados aquí/);assert.ok(nube.pendientes());
  usar('movil');a.anotarEntreno(e(11));a.datos.hist[0].rpe=2;a.guardarHist();red=true;
  await ir('movil');await ir('pc');await ir('movil');
  for(const n of['movil','pc']){usar(n);const h=a.leerHist();assert.deepEqual([h.total,h.list.map(x=>x.ts),h.list[0].rpe],[2,[11,10],2])}
  assert.ok(!nube.pendientes());
});
test('gana el cambio más reciente, y lo borrado se borra pero se conserva en la hoja',async()=>{
  nuevo();a.datos.cfg.kgs=[{d:'2026-12-20',kg:89}];a.guardarCfg();a.anotarEntreno(e(1));await dos();
  a.datos.cfg.peso='80';a.guardarCfg();a.datos.cfg.kgs=[];a.guardarCfg();a.borrarHist();await ir('pc');
  await ir('movil');assert.deepEqual([a.leerCfg().peso,a.leerCfg().kgs,a.leerHist().total],['80',[],0]);
  assert.equal(hoja.filas('Datos (no tocar)').find(f=>f[0]==='p.2026-12-20')[1],'89');
});
test('más de 200 entrenos: los que no caben no se borran',async()=>{
  nuevo();for(let i=1;i<=205;i++)a.anotarEntreno(e(i));await nube.conectar(URL_);
  a.anotarEntreno(e(206));a.guardarHist();await nube.sincronizar();
  assert.deepEqual([a.leerHist().total,a.leerHist().list.length],[206,200]);
  assert.equal(hoja.filas('Datos (no tocar)').filter(f=>f[4]==='sí').length,0);
  usar('movil');assert.equal(a.leerHist().total,206);
});
test('una propuesta de menú sin tocar no pisa el confirmado, y «Volver a elegir» sí llega',async()=>{
  nuevo();await dos();const k='2026-12-28';
  ponMenu({[k]:menu()});ponMenu({[k]:menu({m:Array(14).fill('so')})}); // en el PC, dos propuestas sin conexión
  usar('movil');ponMenu({[k]:menu({ok:true})});await ir('movil');await ir('pc');assert.equal(verMenu(k).ok,true);
  ponMenu({[k]:menu({ok:false})});await ir('pc');await ir('movil');assert.equal(verMenu(k).ok,false);
});
test('sin la clave no se lee ni se escribe',async()=>{
  nuevo();await nube.conectar(URL_);const bien=nube.codigo().split('clave=')[1];
  for(const clave of['','x'.repeat(40),'a'.repeat(48),undefined])assert.deepEqual(JSON.parse(hoja.post(JSON.stringify({clave,cambios:{'a.peso':['1',9e15]}}))),{error:'clave'});
  assert.deepEqual(JSON.parse(hoja.post(JSON.stringify({clave:'b'.repeat(48),pasos:5}))),{error:'clave'});
  usar('pc');assert.match(await nube.conectar(URL_),/ya está conectada/);assert.equal(nube.conectada(),false);assert.ok(bien.length===48);
});
test('si se borra la pestaña de datos, se vuelve a llenar',async()=>{
  nuevo();a.anotarEntreno(e(7));await nube.conectar(URL_);hoja.borrar('Datos (no tocar)');
  await nube.sincronizar();await nube.sincronizar();
  assert.ok(hoja.filas('Datos (no tocar)').some(f=>f[0]==='e.7'));assert.equal(a.leerHist().total,1);
});
test('desconectar conserva los datos y al volver gana lo último',async()=>{
  nuevo();a.datos.cfg.peso='90';a.guardarCfg();await nube.conectar(URL_);nube.desconectar();
  a.datos.cfg.peso='85';a.guardarCfg();const n=envios;await nube.sincronizar();assert.equal(envios,n);
  assert.equal(await nube.conectar(URL_),'');assert.equal(a.leerCfg().peso,'85');
});
test('las pestañas se leen bien y un plato no se ejecuta como fórmula',async()=>{
  nuevo();a.anotarEntreno({...e(+new Date(2026,11,27,10)),rpe:2});
  ponMenu({'2026-12-28':menu({n:['=IMPORTXML("http://malo")',...Array(13).fill('Lentejas')],ok:true})});
  await nube.conectar(URL_);
  assert.deepEqual(hoja.filas('Entrenos')[1].slice(1),['Suave',15,20,20,'Bien']);
  assert.equal(hoja.filas('Menús')[1][2],"'=IMPORTXML(\"http://malo\")");assert.equal(hoja.filas('Menús').length,8);
});
const conClave=async()=>{nuevo();await nube.conectar(URL_);const c=nube.codigo().split('clave=')[1];return o=>JSON.parse(hoja.post(JSON.stringify(o),c))};
test('Salud con el atajo: un registro por día, sin duplicados, y el peso llega a la web',async()=>{
  const enviar=await conClave();
  assert.match(enviar({pasos:'8.532',peso:'82,45 kg',pulso:'61'}).mensaje,/pasos 8532, peso 82,5, pulso 61/);
  enviar({pasos:9000});enviar({pasos:12});
  assert.deepEqual(hoja.filas('Salud').slice(1).map(f=>f.slice(1)),[[9000,82.5,61]]);
  assert.match(enviar({pasos:''}).mensaje,/ningún dato/);
  await nube.sincronizar();assert.deepEqual(a.leerCfg().kgs.map(k=>k.kg),[82.5]);
  a.datos.cfg.kgs[0].kg=81;a.guardarCfg();await nube.sincronizar();enviar({peso:'83'});await nube.sincronizar();
  assert.equal(a.leerCfg().kgs[0].kg,81,'manda lo escrito a mano');
});
test('Salud con la app: guarda el entreno del reloj entero y no lo duplica',async()=>{
  const enviar=await conClave(),q=(qty,units)=>({qty,units}),hora=s=>new Date(Date.UTC(2026,11,27,17,46,5+s)).toISOString().slice(0,19).replace('T',' ')+' +0100';
  // 2,02 km en línea recta: el primero en 10:19 y el segundo en 7:03, como en la captura de Dany
  const metros=s=>s<=619?s/619*1000:1000+(s-619)/423*1000,route=[],heartRateData=[];
  for(let s=0;s<=1051;s+=5){route.push({latitude:43.2+metros(s)/111194.9,longitude:-2.88,timestamp:hora(s)});heartRateData.push({date:hora(s),qty:s<619?141:170,units:'bpm'})}
  const w={id:'x',name:'Correr',start:hora(0),end:hora(1057),duration:1057,distance:q(2.02,'km'),activeEnergyBurned:q(719.6,'kJ'),totalEnergy:q(205,'kcal'),elevationUp:q(52.5,'ft'),
    stepCadence:q(142,'count/min'),avgHeartRate:q(152,'bpm'),heartRate:{min:q(100),avg:q(152),max:q(178)},effortScore:q(5,'appleEffortScore'),runningPower:[q(180,'W'),q(200,'W')],heartRateData,route};
  const envio={data:{workouts:[w],metrics:[{name:'step_count',units:'count',data:[{date:hora(0),qty:4000},{date:hora(60),qty:500.4}]},{name:'weight_body_mass',units:'lb',data:[{date:hora(0),qty:180}]}]}};
  assert.equal(enviar(envio).mensaje,'Guardado: días 1, entrenos 1');
  const f=hoja.filas('Entrenos del reloj')[1],antes=hoja.filas('Datos (no tocar)').length;
  assert.equal(f[1],'Correr');cerca(f[2]*86400,1057);cerca(f[4]*86400,523);
  assert.deepEqual([f[3],...f.slice(5,13)],[2.02,172,205,16,190,142,152,178,5]);
  const seg=[...f[13].matchAll(/(\d+):(\d+), (\d+) lpm/g)].map(m=>[m[1]*60+ +m[2],+m[3]]);
  assert.equal(seg.length,2);cerca(seg[0][0],619,8);cerca(seg[1][0],423,8);cerca(seg[0][1],141);cerca(seg[1][1],170);
  assert.deepEqual(hoja.filas('Salud')[1].slice(1),[4500,81.6,'']);
  assert.ok(!JSON.stringify(hoja.filas('Datos (no tocar)')).includes('43.2'),'no guarda el recorrido');
  // Un segundo envío con menos campos no borra los que ya estaban
  enviar({data:{workouts:[{name:'Correr',start:w.start,end:w.end,duration:1057}]}});
  assert.equal(hoja.filas('Datos (no tocar)').length,antes);assert.equal(hoja.filas('Entrenos del reloj')[1][8],190);
});
