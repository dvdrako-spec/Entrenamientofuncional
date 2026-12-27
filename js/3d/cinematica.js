/* Esqueleto y postura: los movimientos dicen dónde se apoyan manos y pies; codos y rodillas se calculan (cinemática inversa) */
import*as THREE from'../../vendor/three.module.min.js';
import{R,HIP,HX,THI,SHI,SX,UA,FA,A0,clamp,sm}from'./anatomia.js';

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qn=()=>new THREE.Quaternion();
const basis=(d,n)=>new THREE.Matrix4().makeBasis(n,d,n.clone().cross(d)),qb=(d,n)=>Qn().setFromRotationMatrix(basis(d,n));
const perp=(d,p)=>d.clone().cross(p).normalize();
const LEG0=qb(V(0,-1,0),perp(V(0,-1,0),V(0,0,1))).invert(),ARM0={};
for(const[s,k]of[['L',1],['R',-1]]){const d=V(A0[0]*k,A0[1],0);ARM0[s]=qb(d,perp(d,V(0,0,-1))).invert()}
const HANDL={};for(const[s,k]of[['L',1],['R',-1]])HANDL[s]=Qn().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0,0,-k),V(A0[0]*k,A0[1],0),V(-.6428*k,-.766,0))).invert();
const eu=(x,y,z,o='YXZ')=>Qn().setFromEuler(new THREE.Euler(x*R,y*R,z*R,o));
function ik(a,t,pole,l1,l2){const d=t.clone().sub(a),D=clamp(d.length(),.08,l1+l2-.0008);d.normalize();const n=perp(d,pole),u=n.clone().cross(d),c=(l1*l1+D*D-l2*l2)/(2*l1*D),s=Math.sqrt(Math.max(0,1-c*c));
  const j=a.clone().addScaledVector(d,l1*c).addScaledVector(u,l1*s),e=a.clone().addScaledVector(d,D);return{j,e,n,d1:j.clone().sub(a).normalize(),d2:e.clone().sub(j).normalize()}}
/* Canales de una postura: 11 del tronco y 15 por lado (el último cierra la mano: 0 abierta, 1 puño) */
export const NT=11,NS=15;
export const torso=c=>{const qp=eu(c[3],c[4],c[5]),qs=qp.clone().multiply(eu(c[6]*.45,c[7]*.45,c[8]*.45)),qc=qp.clone().multiply(eu(c[6],c[7],c[8])),p=V(c[0],c[1],c[2]);
  const a=p.clone().add(V(0,.10,0).applyQuaternion(qp)),b=a.clone().add(V(0,.17,0).applyQuaternion(qs));return{qp,qs,qc,p,a,b}};
// Altura y fondo de los hombros para una postura del tronco
export const hombros=c=>{const t=torso(c);return t.b.add(V(0,.20,0).applyQuaternion(t.qc))};

/* Ejes de la mano en reposo: X a lo ancho, Y hacia los dedos, Z hacia la palma. Los dedos se cierran alrededor de X */
const EJE={};for(const[s,k]of[['L',1],['R',-1]]){const Y=V(A0[0]*k,A0[1],0),Z=V(-.6428*k,-.766,0),X=Y.clone().cross(Z);EJE[s]=[X,X.clone().multiplyScalar(.25*k).addScaledVector(Y,.75).addScaledVector(Z,.6).normalize()]}
// Cuánto gira cada falange al cerrar la mano, en radianes: nudillo, segunda y punta
const CIERRE=[[.30,.55,.75],[1.25,1.55,.80],[1.32,1.58,.80],[1.38,1.58,.80],[1.42,1.52,.80]];

/* huesos y reposo: los de modelos/atleta.json. Son planos: cada hueso recibe posición y giro absolutos */
export function crearEsqueleto({huesos:NAMES,reposo:REST}){
const BI=Object.fromEntries(NAMES.map((n,i)=>[n,i])),dif=(a,b)=>V(REST[a][0]-REST[b][0],REST[a][1]-REST[b][1],REST[a][2]-REST[b][2]);
const CUELLO=dif('neck','chest'),CABEZA=dif('head','neck');
const bones=NAMES.map(()=>new THREE.Bone()),info={},vida={aire:0};
const inv=NAMES.map(n=>new THREE.Matrix4().makeTranslation(-REST[n][0],-REST[n][1],-REST[n][2])),skel=new THREE.Skeleton(bones,inv);
const root=new THREE.Group();bones.forEach((b,i)=>{b.position.set(...REST[NAMES[i]]);root.add(b)});
const put=(n,p,q)=>{const b=bones[BI[n]];b.position.copy(p);b.quaternion.copy(q)};
// Hueso intermedio: gira la mitad que la articulación, así el doblez no se aplasta
const medio=(n,p,a,b)=>put(n,p,a.clone().slerp(b,.5));
function dedos(s,p,q,g){
  for(let f=1;f<6;f++){let a=p,qa=q,antes='hand'+s;const eje=EJE[s][f===1?1:0];
    for(let i=0;i<3;i++){const n='d'+f+(i+1)+s;a=dif(n,antes).applyQuaternion(qa).add(a);qa=qa.clone().multiply(Qn().setFromAxisAngle(eje,CIERRE[f-1][i]*g));put(n,a,qa);antes=n}}
}
function pose(c){
  const{qp,qs,qc,p,a,b}=torso(c);put('pelvis',p,qp);put('spine',a,qs);put('chest',b,qc);bones[BI.chest].scale.set(1+.010*vida.aire,1,1+.028*vida.aire);
  const n=b.clone().add(CUELLO.clone().applyQuaternion(qc)),qn=qc.clone().multiply(eu(c[9]*.45,c[10]*.45,0)),h=n.clone().add(CABEZA.clone().applyQuaternion(qn));put('neck',n,qn);put('head',h,qc.clone().multiply(eu(c[9],c[10],0)));
  let err=0,low=9;
  for(const[s,k,o]of[['L',1,NT],['R',-1,NT+NS]]){
    const[fx,fy,fz,fp,fw,tb,kn,wx,wy,wz,ab,fl,re,mo,gr]=c.slice(o,o+NS);
    const qf=eu(fp,fw*k,0),ball=V(fx*k,fy,fz),ank=ball.clone().sub(V(0,-.06,.115).applyQuaternion(qf)),H=p.clone().add(V(HX*k,0,0).applyQuaternion(qp));
    const back=-ank.clone().sub(H).normalize().applyQuaternion(qp.clone().invert()).z; // pierna atrás: la rodilla apunta al suelo
    const L=ik(H,ank,V(kn*k,.6-.9*sm(.15,.6,back),1).applyQuaternion(qp),THI,SHI);
    put('th'+s,H,qb(L.d1,L.n).multiply(LEG0));put('sh'+s,L.j,qb(L.d2,L.n).multiply(LEG0));medio('glu'+s,H,qp,bones[BI['th'+s]].quaternion);medio('rod'+s,L.j,bones[BI['th'+s]].quaternion,bones[BI['sh'+s]].quaternion);put('ft'+s,L.e,qf);
    put('toe'+s,L.e.clone().add(V(0,-.06,.115).applyQuaternion(qf)),qf.clone().multiply(eu(-clamp(fp,0,82)*tb,0,0)));
    err=Math.max(err,L.e.distanceTo(ank));low=Math.min(low,L.j.y);
    const sh=b.clone().add(V(SX*k,.20,0).applyQuaternion(qc)),ca=Math.cos(ab*R),dir=V(Math.sin(ab*R)*Math.cos(fl*R)*k,-ca*Math.cos(fl*R),Math.sin(fl*R));
    const free=sh.clone().add(dir.multiplyScalar(re*(1+.10*clamp(-ca*Math.cos(fl*R),0,1))).applyQuaternion(qc)),T=free.lerp(V(wx*k,wy,wz),mo);
    const ld=T.clone().sub(sh).applyQuaternion(qc.clone().invert()).normalize(),up=clamp((Math.asin(clamp(ld.y,-1,1))+.62)*.24+vida.aire*.012,-.13,.44),fw2=clamp(ld.z,-.4,1)*.17;
    const C=b.clone().add(V(.03*k,.195,0).applyQuaternion(qc)),qk=qc.clone().multiply(Qn().setFromEuler(new THREE.Euler(0,-fw2*k,up*k)));put('clav'+s,C,qk);
    const S=C.clone().add(V((SX-.03)*k,.005,0).applyQuaternion(qk)),A=ik(S,T,V(.6*k,-.5,-.6).applyQuaternion(qc),UA,FA);
    const qa=qb(A.d2,A.n).multiply(ARM0[s]);const qg=qb(A.d1,A.n).multiply(ARM0[s]);
    // El hombro solo se inclina; el giro del brazo sobre sí mismo se reparte hasta el codo para que la manga no se retuerza
    const qi=Qn().setFromUnitVectors(V(A0[0]*k,A0[1],0).applyQuaternion(qk),A.d1).multiply(qk);
    put('ua'+s,S,qi.clone().slerp(qg,.35));put('fa'+s,A.j,qa);medio('del'+s,S,qk,qi);medio('cod'+s,A.j,qg,qa);
    const flat=Qn().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(1,0,0),V(0,0,1),V(0,-1,0))).multiply(HANDL[s]);
    const qm=qa.clone().slerp(flat,clamp(mo,0,1));put('hand'+s,A.e,qm);
    // La muñeca reparte su giro por el antebrazo, como el radio sobre el cúbito
    const gm=qa.clone().invert().multiply(qm),eje=V(A0[0]*k,A0[1],0),se=gm.x*eje.x+gm.y*eje.y+gm.z*eje.z,gi=Qn().set(eje.x*se,eje.y*se,eje.z*se,gm.w).normalize();
    put('mu'+s,A.j.clone().lerp(A.e,.5),qa.clone().multiply(Qn().slerp(gi,.55)));dedos(s,A.e,qm,gr*(1-clamp(mo,0,1))-.10*clamp(mo,0,1));if(mo>.99)err=Math.max(err,A.e.distanceTo(T));low=Math.min(low,A.j.y);
  }
  info.err=err;info.low=Math.min(low,h.y-.02)}
return{root,skel,pose,info,vida}}
