// Comprueba el cuerpo 3D sin navegador: superficie cerrada y apoyos firmes en cada movimiento
import test from'node:test';
import assert from'node:assert/strict';
import{crearCuerpo}from'../js/3d/cuerpo.js';
import{EJERCICIOS,CALENTAR,ESTIRAR,MUSCULOS}from'../js/datos/ejercicios.js';
const B=crearCuerpo();

test('las mallas generadas no tienen agujeros',()=>{
  for(const p of B.parts){
    const ix=p.geometry.index.array,lados=new Map();
    for(let i=0;i<ix.length;i+=3)for(let k=0;k<3;k++){const a=ix[i+k],b=ix[i+(k+1)%3],q=a<b?a+'_'+b:b+'_'+a;lados.set(q,(lados.get(q)||0)+1)}
    const abiertos=[...lados.values()].filter(n=>n%2).length;
    assert.equal(abiertos,0,`${abiertos} lados abiertos en ${p.name}`);
  }
});
for(const[n,m]of Object.entries(B.M))test(`${n}: apoyos firmes y nada bajo el suelo`,()=>{
  assert.ok(m.T>0&&m.cam.length===2&&m.box.length===3,'faltan datos de cámara');
  for(let i=0;i<120;i++){
    const c=m.at(i/120);assert.ok(c.every(Number.isFinite));B.pose(c);
    assert.ok(B.info.err<.03,`apoyo a ${(B.info.err*100).toFixed(1)} cm en ${i/120}`);
    assert.ok(B.info.low>-.02,`articulación a ${B.info.low.toFixed(3)} m`);
  }
});
test('cada ejercicio tiene su movimiento y músculos que existen',()=>{
  for(const e of[...EJERCICIOS,...EJERCICIOS.flatMap(e=>e.low?[{...e,...e.low}]:[]),...CALENTAR,...ESTIRAR]){
    assert.ok(B.M[e.v],e.n);
    for(const k of['n','c','e'])assert.ok(e[k],`${e.n}: falta ${k}`);
    assert.ok(e.m.length&&e.m.every(i=>MUSCULOS[i]),e.n);
  }
});
test('los cambios entre ejercicios no atraviesan el suelo ni dan saltos',()=>{
  for(const a in B.M)for(const b in B.M)if(a!==b){const de=B.M[a].at(.3),fin=B.M[b].at(0),C=B.cambio(de,fin);let y=null;
    for(let i=0;i<=60;i++){const v=C.at(i/60,fin);assert.ok(v.every(Number.isFinite));B.pose(v);assert.ok(B.info.low>-.02,`${a} > ${b}: articulación a ${B.info.low.toFixed(3)} m`);
      if(y!==null)assert.ok(Math.abs(v[1]-y)<.09,`${a} > ${b}: salto de cadera de ${(v[1]-y).toFixed(3)} m`);y=v[1]}
    fin.forEach((x,i)=>assert.ok(Math.abs(C.at(1,fin)[i]-x)<.02,`${a} > ${b}: canal ${i}`))}
});
