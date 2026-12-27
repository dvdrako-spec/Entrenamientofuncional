/* Monta el personaje: piezas + materiales + esqueleto, y lo que lo hace parecer vivo */
import*as THREE from'../../vendor/three.module.min.js';
import{crearMateriales}from'./materiales.js';
import{crearEsqueleto}from'./cinematica.js';
import{crearCambio}from'./transiciones.js';
import{M}from'./movimientos/index.js';

function geometria(m){
  const g=new THREE.BufferGeometry(),pon=(k,a,n,norm)=>g.setAttribute(k,new THREE.BufferAttribute(a,n,norm));
  pon('position',m.position,3);pon('normal',m.normal,4,true);pon('uv',m.uv,2,true);pon('skinIndex',m.skinIndex,4);pon('skinWeight',m.skinWeight,4,true);pon('detalle',m.detalle,4,true);
  if(m.musculo){const b=new THREE.InterleavedBuffer(m.musculo,8);g.setAttribute('musA',new THREE.InterleavedBufferAttribute(b,4,0,true));g.setAttribute('musB',new THREE.InterleavedBufferAttribute(b,4,4,true))}
  if(m.gestos.length){g.morphTargetsRelative=true;g.morphAttributes.position=m.gestos.map(a=>new THREE.BufferAttribute(a,3))}
  g.setIndex(new THREE.BufferAttribute(m.index,1));return g}

/* modelo: lo que devuelve leerModelo() o pedirModelo() */
export function crearCuerpo(modelo){
  const{mat,mus,U,vestir}=crearMateriales(),{root,skel,pose:colocar,info,vida}=crearEsqueleto(modelo);
  const parts=modelo.piezas.map(m=>{const o=new THREE.SkinnedMesh(geometria(m),mat[m.id]);o.name=m.id;o.bind(skel,new THREE.Matrix4());o.castShadow=!/cejas|pestanas|ojos/.test(m.id);o.receiveShadow=true;o.frustumCulled=false;root.add(o);return o});
  const cara=parts.filter(o=>o.morphTargetInfluences);
  let ultima=null;
  const pose=c=>{ultima=c;colocar(c)};
  // Señales de vida: respira, parpadea, aprieta la cara con el esfuerzo y la tela sigue al cuerpo con retraso
  let resp=0,ojos=2,brio=0,antes=null;
  const vel=new THREE.Vector3(),tela=new THREE.Vector3(),telaV=new THREE.Vector3(),fuerza=new THREE.Vector3();
  function vivir(dt,esfuerzo=0){
    resp+=dt*(.24+.30*esfuerzo);vida.aire=Math.sin(resp*2*Math.PI)*(.7+.5*esfuerzo);
    ojos-=dt;if(ojos<-.16)ojos=1.8+Math.random()*3.4;
    if(dt>0&&ultima){
      const c=ultima,a=antes||c;let e=Math.abs(c[1]-a[1])*2.2+Math.abs(c[2]-a[2]);for(let i=3;i<9;i++)e+=Math.abs(c[i]-a[i])*.006;for(const o of[11,26]){for(let i=0;i<3;i++)e+=Math.abs(c[o+i]-a[o+i])*.45;for(let i=10;i<12;i++)e+=Math.abs(c[o+i]-a[o+i])*.0022}
      brio+=(Math.min(1,e/dt*.55)-brio)*(1-Math.exp(-dt*7));
      vel.set((c[0]-a[0])/dt,(c[1]-a[1])/dt,(c[2]-a[2])/dt).clampLength(0,3);antes=c;
      // Muelle: la tela tarda en seguir a la cadera
      for(let q=Math.min(.05,dt),n=Math.ceil(dt/.016)||1,i=0,h=q/n;i<n;i++){fuerza.copy(vel).multiplyScalar(-.030).sub(tela).multiplyScalar(260);telaV.addScaledVector(fuerza,h).multiplyScalar(Math.exp(-h*15));tela.addScaledVector(telaV,h)}
      U.vuelo.value.copy(tela).clampLength(0,.05);
    }
    U.pulso.value=brio;
    const p=ojos<0?Math.sin(-ojos/.16*Math.PI):0,g=Math.min(1,brio*1.1)*esfuerzo;
    for(const o of cara){o.morphTargetInfluences[0]=p;o.morphTargetInfluences[1]=g}
  }
  pose(M.rest.at(0));
  // Sitio actual de un hueso
  const donde=n=>skel.bones[modelo.huesos.indexOf(n)].position;
  return{root,M,pose,donde,info,mus,U,parts,vestir,cambio:crearCambio(pose,info),vivir}}
