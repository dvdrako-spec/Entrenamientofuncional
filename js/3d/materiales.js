/* Piel, tela, pelo y ojos. Sobre los materiales de THREE se añade: sombra propia, músculos encendidos y tela con vuelo.
   Cada vértice trae `detalle` (x: sombra propia, y: cuánto vuela la tela) y, donde hay músculo, dos grupos de cuatro máscaras. */
import*as THREE from'../../vendor/three.module.min.js';

export function crearMateriales(){
  const mus=new Float32Array(8),U={mus:{value:mus},pulso:{value:0},vuelo:{value:new THREE.Vector3()},hot:{value:new THREE.Color('#ff3408')}};
  function material(o,{conMusculo=false,piel=0,suela=false,tela=0}={}){
    const m=new THREE.MeshStandardMaterial({metalness:0,...o});
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
      s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 detalle;uniform vec3 vuelo;varying float vSombra;varying vec3 vRep;
${conMusculo?'attribute vec4 musA;attribute vec4 musB;uniform float mus[8];varying float vMus;':''}`)
      .replace('#include <skinning_vertex>',`#include <skinning_vertex>
transformed+=vuelo*detalle.y;vSombra=detalle.x;vRep=position;
${conMusculo?'vMus=max(max(max(musA.x*mus[0],musA.y*mus[1]),max(musA.z*mus[2],musA.w*mus[3])),max(max(musB.x*mus[4],musB.y*mus[5]),max(musB.z*mus[6],musB.w*mus[7])));':''}`);
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying float vSombra;varying vec3 vRep;uniform float pulso;uniform vec3 hot;${conMusculo?'varying float vMus;':''}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
${suela?'diffuseColor.rgb=mix(vec3(.86,.87,.88),diffuseColor.rgb,smoothstep(.024,.027,vRep.y));':''}
${conMusculo?'float mu=vMus*vMus*(3.-2.*vMus);diffuseColor.rgb=mix(diffuseColor.rgb,hot*(.42+.30*dot(diffuseColor.rgb,vec3(.33))),mu*.92);':''}
float oc=mix(${piel?'.42':tela?'.74':'.35'},1.,smoothstep(.05,.95,vSombra));
${piel?'diffuseColor.rgb*=pow(vec3(oc),vec3(.82,1.,1.08));':'diffuseColor.rgb*=oc;'}`)
      // Piel: un poco de luz roja que atraviesa los bordes. Músculo: brilla más cuanto más esfuerzo
      .replace('#include <opaque_fragment>',`
${piel?`float borde=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=diffuseColor.rgb*vec3(.34,.11,.05)*borde*oc;`:''}
${conMusculo?'outgoingLight+=hot*mu*(.10+.30*pulso);':''}
#include <opaque_fragment>`)};
    m.customProgramCacheKey=()=>['atleta',conMusculo,piel,suela,tela].join();return m}
  const mat={
    cabeza:material({roughness:.52},{piel:1}),cuerpo:material({roughness:.50},{piel:1,conMusculo:true}),
    camiseta:material({roughness:.88,side:THREE.DoubleSide},{conMusculo:true,tela:1}),
    zapatos:material({roughness:.7,side:THREE.DoubleSide},{suela:true}),
    pelo:material({roughness:.5,envMapIntensity:.5,side:THREE.DoubleSide,alphaTest:.4,alphaToCoverage:true}),
    ojos:material({roughness:.08}),
    cejas:material({roughness:.8,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),
    pestanas:material({roughness:.8,transparent:true,depthWrite:false,side:THREE.DoubleSide})};
  mat.pantalon=mat.camiseta;
  const carga=new THREE.TextureLoader();
  // Cuando se cumple, todas las imágenes están en su sitio
  async function vestir(carpeta){
    const pide=async(n,color=true)=>{const t=await carga.loadAsync(carpeta+n+'.webp');if(color)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
    const[piel,ropa,ropaN,zapato,pelo,ojo,ceja,pestana]=await Promise.all([pide('piel'),pide('ropa'),pide('ropa-n',false),pide('zapato'),pide('pelo'),pide('ojo'),pide('ceja'),pide('pestana')]);
    mat.cabeza.map=mat.cuerpo.map=piel;mat.camiseta.map=ropa;mat.camiseta.normalMap=ropaN;mat.camiseta.normalScale.set(1.1,1.1);
    mat.zapatos.map=zapato;mat.pelo.map=pelo;mat.ojos.map=ojo;mat.cejas.map=ceja;mat.pestanas.map=pestana;
    for(const m of Object.values(mat))m.needsUpdate=true;
  }
  return{mat,mus,U,vestir}}
