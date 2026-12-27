// Comprueba el cuerpo 3D sin navegador: superficie cerrada y apoyos firmes en cada movimiento.
const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
global.THREE=require('../vendor/three.min.js');
vm.runInThisContext(leer('js/cuerpo.js'));
const B=crearCuerpo();

test('las mallas generadas no tienen agujeros',()=>{
  for(const p of B.parts){
    const g=p.geometry,ix=g.index.array;if(g.attributes.uv)continue; // ojos y cejas: formas de la biblioteca
    const lados=new Map();
    for(let i=0;i<ix.length;i+=3)for(let k=0;k<3;k++){const a=ix[i+k],b=ix[i+(k+1)%3],q=a<b?a+'_'+b:b+'_'+a;lados.set(q,(lados.get(q)||0)+1)}
    const abiertos=[...lados.values()].filter(n=>n%2).length;
    assert.equal(abiertos,0,`${abiertos} lados abiertos en una malla de ${g.attributes.position.count} vértices`);
  }
});
for(const[n,m]of Object.entries(B.M))test(`${n}: apoyos firmes y nada bajo el suelo`,()=>{
  for(let i=0;i<120;i++){const c=m.at(i/120);assert.ok(c.every(Number.isFinite));B.pose(c);
    assert.ok(B.info.err<.03,`apoyo a ${(B.info.err*100).toFixed(1)} cm en ${i/120}`);assert.ok(B.info.low>-.02,`articulación a ${B.info.low.toFixed(3)} m`)}
});
test('los cambios entre ejercicios no atraviesan el suelo ni dan saltos',()=>{
  for(const a in B.M)for(const b in B.M)if(a!==b){const de=B.M[a].at(.3),fin=B.M[b].at(0),C=B.cambio(de,fin);let y=null;
    for(let i=0;i<=60;i++){const v=C.at(i/60,fin);assert.ok(v.every(Number.isFinite));B.pose(v);assert.ok(B.info.low>-.02,`${a} > ${b}: articulación a ${B.info.low.toFixed(3)} m`);
      if(y!==null)assert.ok(Math.abs(v[1]-y)<.09,`${a} > ${b}: salto de cadera de ${(v[1]-y).toFixed(3)} m`);y=v[1]}
    fin.forEach((x,i)=>assert.ok(Math.abs(C.at(1,fin)[i]-x)<.02,`${a} > ${b}: canal ${i}`))}
});
test('cada ejercicio de la app tiene su movimiento',()=>{for(const[,v]of leer('js/app.js').matchAll(/v:'(\w+)',m:\[/g))assert.ok(B.M[v],v)});
test('cada plato del menú tiene su consejo en la app',()=>{const app=leer('js/app.js').match(/const TIP=\{(.*?)\};\n/s)[1];
  for(const[,c]of leer('menu/menu.js').matchAll(/(?:^|,)([a-z]{2}):\['/gm))assert.match(app,new RegExp('(^|,)'+c+":'"),c)});
