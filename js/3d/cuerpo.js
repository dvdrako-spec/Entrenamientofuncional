/* Monta el personaje: mallas + materiales + esqueleto */
import*as THREE from'../../vendor/three.module.min.js';
import{generarMallas}from'./malla.js';
import{crearMateriales}from'./materiales.js';
import{crearEsqueleto}from'./cinematica.js';
import{M}from'./movimientos/index.js';

const ATRIBUTOS={position:3,normal:3,skinIndex:4,skinWeight:4,uvF:2,uvB:2,uvS:2};
function geometria(m){const g=new THREE.BufferGeometry();for(const[k,n]of Object.entries(ATRIBUTOS))g.setAttribute(k,new THREE.BufferAttribute(m[k],n));g.setIndex(new THREE.BufferAttribute(m.index,1));return g}

/* textura: ruta del atlas de colores. mallas: las que calcula malla.worker.js; si no llegan, se calculan aquí */
export function crearCuerpo(textura,mallas=generarMallas()){
  const{mat,mus,U}=crearMateriales(textura),{root,skel,pose,info}=crearEsqueleto();
  const parts=mallas.map(m=>{const o=new THREE.SkinnedMesh(geometria(m),mat[m.id]);o.name=m.id;o.bind(skel,new THREE.Matrix4());o.castShadow=o.receiveShadow=true;o.frustumCulled=false;root.add(o);return o});
  pose(M.rest.at(0));
  return{root,M,pose,info,mus,U,parts}}
