/* Color de la lámina proyectado de frente, de lado y por detrás, con los músculos por encima */
import*as THREE from'../../vendor/three.module.min.js';
import{A0}from'./anatomia.js';

export function crearMateriales(textura){
const mus=new Float32Array(8);
const vacio=new THREE.DataTexture(new Uint8Array([200,200,200,255]),1,1);vacio.needsUpdate=true;
const U={mus:{value:mus},hot:{value:new THREE.Color('#ee3d1f')},atlas:{value:vacio},listo:{value:0},ojo:{value:0}};
if(textura)new THREE.TextureLoader().load(textura,t=>{t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.anisotropy=4;U.atlas.value=t;U.listo.value=1},undefined,()=>{});
// modo 0: color liso, 1: frente y espalda, 2: cabeza (frente, lado y espalda), 3: zapatilla (de lado)
function material(color,modo,extra='',rough=.7){const m=new THREE.MeshStandardMaterial({roughness:rough,metalness:0,color});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 uvF;attribute vec2 uvB;attribute vec2 uvS;varying vec2 vF;varying vec2 vB;varying vec2 vS;varying vec3 vR;varying vec3 vNo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;vNo=normal;vF=uvF;vB=uvB;vS=uvS;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vF;varying vec2 vB;varying vec2 vS;varying vec3 vR;varying vec3 vNo;uniform float mus[8];uniform vec3 hot;uniform sampler2D atlas;uniform float listo;uniform float ojo;
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 u=b-a;float t=clamp(dot(p-a,u)/dot(u,u),0.,1.);return 1.-smoothstep(r*.60,r*1.08,length(p-a-u*t));}`).replace('#include <color_fragment>',`
vec3 q=vec3(abs(vR.x),vR.yz);vec3 A=vec3(${A0[0].toFixed(4)},${A0[1].toFixed(4)},0.);vec3 S=vec3(.18,1.40,0.);
float al=dot(q-S,A);float pe=(q.x-S.x)*.6428+(q.y-S.y)*.766;bool arm=al>.0&&pe>-.085;vec3 nr=normalize(vNo);vec3 c=diffuseColor.rgb;
${modo===1?'c=mix(c,mix(texture2D(atlas,vB).rgb,texture2D(atlas,vF).rgb,smoothstep(-.25,.25,nr.z)),listo*(1.-smoothstep(.72,.97,abs(nr.x))));':modo===2?`float zf=smoothstep(.020,.062,vR.z+max(0.,vR.y-1.60)*.10);vec3 cf=texture2D(atlas,vF).rgb,cs=texture2D(atlas,vS).rgb,cb=texture2D(atlas,vB).rgb,ca=mix(cs,cf,zf);
float sien=smoothstep(1.628,1.65,vR.y)*zf*smoothstep(.052,.062,q.x);ca=mix(ca,min(cf,cs),sien);
float at=smoothstep(-.30,-.62,nr.z);ca=mix(ca,cb,at);ca=mix(ca,vec3(.045,.028,.020),smoothstep(.55,.85,nr.y)*smoothstep(1.70,1.725,vR.y));
float ct=smoothstep(.10,.30,dot(ca,vec3(.33)));ca=mix(ca,mix(ca,vec3(.66,.42,.30),.34)*vec3(1.10,1.0,.95),ct);
vec2 oj=vec2(q.x-.0312,vR.y-1.6232)/vec2(.0150,.0088);float ol=dot(oj,oj);float bj=oj.y-(1.15-2.1*ojo);float pa=step(.03,vR.z)*(1.-smoothstep(.85,1.15,ol))*step(.02,ojo);
ca=mix(ca,vec3(.60,.36,.25),pa*smoothstep(-.10,.10,bj));ca=mix(ca,vec3(.05,.03,.02),pa*(1.-smoothstep(.0,.28,abs(bj))));c=mix(c,ca,listo);`:modo===3?'c=mix(c,texture2D(atlas,vS).rgb,listo);':''}
${extra}
float m=0.;
m=max(m,mus[0]*cap(q,vec3(.055,1.325,.11),vec3(.11,1.34,.09),.066)*step(.0,q.z));
m=max(m,mus[1]*cap(q,S+A*.0,S+A*.07,.088));
m=max(m,mus[2]*cap(q,S+A*.13,S+A*.23,.072)*step(.09,al));
m=max(m,mus[3]*cap(q,vec3(.0,1.02,.12),vec3(.0,1.21,.12),.088)*step(.0,q.z));
m=max(m,mus[4]*max(cap(q,vec3(.075,1.20,-.12),vec3(.09,1.32,-.12),.082),cap(q,vec3(.035,1.0,-.12),vec3(.05,1.18,-.12),.056))*step(q.z,.0));
m=max(m,mus[5]*cap(q,vec3(.085,.86,-.11),vec3(.09,.83,-.11),.085)*step(q.z,.0));
m=max(m,mus[6]*cap(q,vec3(.10,.80,.085),vec3(.092,.60,.075),.075)*step(-.02,q.z));
m=max(m,mus[7]*cap(q,vec3(.097,.41,-.055),vec3(.09,.29,-.04),.058)*step(q.z,.01));
diffuseColor.rgb=mix(c,hot,m*${modo===2||modo===3?'0.':'.8'});`)};
  m.customProgramCacheKey=()=>'atleta'+modo+extra.length;return m}
const PIEL='#d3a585',CALC='if(q.y<.166)c=vec3(.80,.80,.80)*(.94+.06*sin(q.x*900.+q.z*900.));';
const piel=material(PIEL,0),mat={
  piel:material(PIEL,0,CALC),
  camiseta:material('#e2e2e2',1,'float ma=smoothstep(-.07,.04,al)*smoothstep(-.11,-.06,pe);c=mix(c,vec3(.77),ma);if(arm&&abs(al-.140)<.0014)c*=.90;if(length(vec3(q.x,(q.y-1.490)*1.15,(q.z-.028)*.8))<.090)c*=.93;',.85),
  pantalon:material('#2d4e60',1,'',.85),
  cabeza:material(PIEL,2,'c=mix(diffuseColor.rgb,c,smoothstep(1.475,1.51,q.y));',.62),
  zapatillaL:material('#2f5668',3,'',.75),
  manoL:piel,manoR:piel};
mat.zapatillaR=mat.zapatillaL;
return{mat,mus,U}}
