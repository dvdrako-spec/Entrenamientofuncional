/* ===== CUERPO 3D =====
   El cuerpo se genera como una superficie continua (no piezas sueltas) y se deforma con huesos.
   Los movimientos se definen por dónde se apoyan manos y pies; codos y rodillas se calculan (cinemática inversa).
   Unidades: metros. La figura mira hacia +Z; su izquierda es +X. */
function crearCuerpo(){
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qn=()=>new THREE.Quaternion(),R=Math.PI/180;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};

/* --- Medidas --- */
const HIP=.93,HX=.09,THI=.43,SHI=.42,SX=.18,SY=1.40,UA=.29,FA=.26,A0=[Math.sin(50*R),-Math.cos(50*R),0];
const S0=[SX,SY,0],E0=S0.map((v,i)=>v+A0[i]*UA),W0=E0.map((v,i)=>v+A0[i]*FA);
const on=(p,k,z=0)=>[p[0]+A0[0]*k,p[1]+A0[1]*k,p[2]+z];

/* --- Superficie: unión suave de cápsulas cónicas [a, b, radio a, radio b, suavizado] --- */
const BODY=[
 [[0,.96,0],[.065,.955,0],.108,.105,.04],[[.072,.905,-.045],[.075,.88,-.04],.088,.08,.04],
 [[.036,1.02,0],[.033,1.13,.002],.098,.094,.05],[[.05,1.17,0],[.078,1.32,-.008],.098,.097,.05],
 [[.045,1.335,.055],[.105,1.345,.045],.055,.05,.05],[[.085,1.18,-.03],[.115,1.31,-.035],.07,.066,.05],
 [[.02,1.455,-.02],[.15,1.405,-.012],.05,.05,.05],[[0,1.42,-.012],[0,1.56,.012],.056,.05,.04],
 [on(S0,-.01),on(S0,.05),.062,.055,.045],[on(S0,.03),E0,.052,.037,.03],[on(S0,.12,.016),on(S0,.20,.014),.037,.034,.03],[on(S0,.09,-.018),on(S0,.19,-.016),.038,.033,.03],
 [E0,on(E0,.09),.039,.041,.03],[on(E0,.08),W0,.039,.0265,.03],
 [[HX,.90,.004],[HX,.51,.006],.083,.052,.05],[[.098,.82,.03],[.094,.60,.03],.062,.045,.04],[[.088,.80,-.03],[.09,.58,-.022],.06,.042,.04],
 [[HX,.515,.016],[HX,.48,.014],.047,.043,.03],[[HX,.50,0],[HX,.06,0],.046,.031,.04],[[.097,.42,-.026],[.09,.27,-.018],.047,.032,.04]];
const HEAD=[[[0,1.665,-.012],[0,1.672,.012],.088,.084,.04],[[0,1.60,.035],[0,1.585,.052],.05,.034,.045],[[.03,1.615,.02],[.034,1.63,.03],.04,.038,.04],
 [[0,1.648,.088],[0,1.622,.101],.010,.0135,.018],[[0,1.60,.088],[0,1.594,.088],.013,.011,.02],[[.026,1.668,.082],[.045,1.664,.072],.010,.010,.02],
 [[.079,1.655,-.004],[.079,1.625,0],.017,.012,.012],[[0,1.60,-.012],[0,1.53,.008],.05,.048,.03]];
const HAND=[[[.022,.005,0],[.027,.078,0],.0165,.0145,.016],[[-.022,.005,0],[-.027,.078,0],.0165,.0145,.016],[[0,.0,0],[0,.08,0],.0175,.015,.016],
 ...[[-.031,.142,.0082],[-.0105,.163,.009],[.0105,.158,.009],[.031,.130,.008]].map((f,i)=>[[f[0]*.96,.082,0],[f[0],f[1],.010],.0100,f[2]-.0006,.007]),
 [[-.026,.022,.006],[-.054,.062,.014],.0145,.0115,.012],[[-.054,.062,.014],[-.061,.088,.017],.0115,.009,.006]];
const SHOE=[[[0,-.04,-.045],[0,-.045,.02],.039,.040,.03],[[0,.015,-.012],[0,-.035,-.004],.043,.042,.03],[[0,-.03,.01],[.004,-.05,.10],.040,.037,.04],[[.004,-.052,.10],[.002,-.056,.158],.041,.030,.03],[[-.012,-.054,.10],[-.012,-.056,.135],.036,.03,.02]];
function sdf(P,x,y,z){let d=9;
  for(const[a,b,r,s,k]of P){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2];
    let t=(px*ux+py*uy+pz*uz)/(ux*ux+uy*uy+uz*uz);t=t<0?0:t>1?1:t;const ex=px-ux*t,ey=py-uy*t,ez=pz-uz*t,q=Math.sqrt(ex*ex+ey*ey+ez*ez)-(r+(s-r)*t),h=k-Math.abs(d-q);
    d=Math.min(d,q)-(h>0?h*h/(4*k):0)}
  return d}
/* Malla a partir de la superficie ("surface nets") */
function mesh(f,lo,hi,c){
  const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/c)+1),[nx,ny,nz]=n,g=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)g[id(i,j,k)]=f(lo[0]+i*c,lo[1]+j*c,lo[2]+k*c);
  const vi=new Int32Array(nx*ny*nz).fill(-1),pos=[],nor=[],idx=[],C=[];for(let q=0;q<8;q++)C.push([q&1,q>>1&1,q>>2]);
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    const v=C.map(q=>g[id(i+q[0],j+q[1],k+q[2])]);let s=0;for(const x of v)if(x<0)s++;if(!s||s===8)continue;
    let m=0,x=0,y=0,z=0;for(let a=0;a<8;a++)for(const o of[1,2,4]){const b=a|o;if(b===a||v[a]<0===v[b]<0)continue;const t=v[a]/(v[a]-v[b]);m++;x+=C[a][0]+(C[b][0]-C[a][0])*t;y+=C[a][1]+(C[b][1]-C[a][1])*t;z+=C[a][2]+(C[b][2]-C[a][2])*t}
    const p=[lo[0]+(i+x/m)*c,lo[1]+(j+y/m)*c,lo[2]+(k+z/m)*c],e=.004;
    let nr=[f(p[0]+e,p[1],p[2])-f(p[0]-e,p[1],p[2]),f(p[0],p[1]+e,p[2])-f(p[0],p[1]-e,p[2]),f(p[0],p[1],p[2]+e)-f(p[0],p[1],p[2]-e)];const l=Math.hypot(...nr)||1;nr=nr.map(q=>q/l);
    const d=f(...p);vi[id(i,j,k)]=pos.length/3;pos.push(p[0]-nr[0]*d,p[1]-nr[1]*d,p[2]-nr[2]*d);nor.push(...nr)}
  const quad=(a,b,c,d,s)=>{if(a<0||b<0||c<0||d<0)return;s?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=g[id(i,j,k)]<0;
    if(a!==g[id(i+1,j,k)]<0)quad(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],a);
    if(a!==g[id(i,j+1,k)]<0)quad(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],a);
    if(a!==g[id(i,j,k+1)]<0)quad(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],a)}
  return{pos,nor,idx}}

/* --- Huesos (planos: cada uno recibe posición y giro absolutos) --- */
const REST={pelvis:[0,HIP,0],spine:[0,HIP+.10,0],chest:[0,HIP+.27,0],neck:[0,HIP+.50,-.01],head:[0,HIP+.61,.005]};
for(const[s,k]of[['L',1],['R',-1]]){const m=p=>[p[0]*k,p[1],p[2]];
  Object.assign(REST,{['clav'+s]:[.03*k,SY-.005,0],['ua'+s]:m(S0),['fa'+s]:m(E0),['hand'+s]:m(W0),['th'+s]:[HX*k,HIP,0],['sh'+s]:[HX*k,HIP-THI,0],['ft'+s]:[HX*k,.08,0],['toe'+s]:[HX*k,.02,.115]})}
const NAMES=Object.keys(REST),BI=Object.fromEntries(NAMES.map((n,i)=>[n,i])),bones=NAMES.map(()=>new THREE.Bone());
const inv=NAMES.map(n=>new THREE.Matrix4().makeTranslation(-REST[n][0],-REST[n][1],-REST[n][2])),skel=new THREE.Skeleton(bones,inv);
const root=new THREE.Group();bones.forEach((b,i)=>{b.position.set(...REST[NAMES[i]]);root.add(b)});

function weights(x,y,z){
  const s=x>=0?'L':'R',ax=Math.abs(x),w={},dx=ax-SX,dy=y-SY,al=dx*A0[0]+dy*A0[1],pe=dx*.6428+dy*.766;
  const arm=sm(-.035,.075,al)*sm(-.115,-.06,pe);
  if(arm>0){const e=sm(UA-.04,UA+.04,al);w['ua'+s]=arm*(1-e);w['fa'+s]=arm*e}
  let r=1-arm;
  const yc=.905-.06*(1-sm(.01,.07,ax)),leg=1-sm(yc-.085,yc+.075,y);
  if(leg>0){const k=1-sm(.455,.545,y);w['th'+s]=r*leg*(1-k);w['sh'+s]=r*leg*k;r*=1-leg}
  const a=sm(.97,1.10,y),b=sm(1.12,1.28,y),n=sm(1.45,1.50,y)*(1-sm(.05,.09,ax)),c=sm(.05,.16,ax)*sm(1.29,1.40,y)*(1-n);
  w.pelvis=r*(1-a);w.spine=r*a*(1-b);w.chest=r*b*(1-n)*(1-c);w['clav'+s]=(w['clav'+s]||0)+r*b*(1-n)*c;w.neck=r*n;return w}
function geometry(m,wf,rest){
  const n=m.pos.length/3,si=new Uint16Array(n*4),sw=new Float32Array(n*4),g=new THREE.BufferGeometry();
  for(let i=0;i<n;i++){const l=Object.entries(wf(m.pos[i*3],m.pos[i*3+1],m.pos[i*3+2])).filter(e=>e[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4),t=l.reduce((a,e)=>a+e[1],0);l.forEach((e,j)=>{si[i*4+j]=BI[e[0]];sw[i*4+j]=e[1]/t})}
  g.setAttribute('position',new THREE.Float32BufferAttribute(m.pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(m.nor,3));
  g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setIndex(m.idx);return g}

/* --- Materiales: la ropa y los músculos se pintan según la posición en reposo, con bordes limpios --- */
const mus=new Float32Array(8),U={mus:{value:mus},skin:{value:new THREE.Color('#c98a62')},top:{value:new THREE.Color('#f1ede4')},shorts:{value:new THREE.Color('#1c4450')},sock:{value:new THREE.Color('#f6f4ee')},hot:{value:new THREE.Color('#ee3d1f')}};
const bodyMat=new THREE.MeshStandardMaterial({roughness:.72,metalness:0});
bodyMat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vR;uniform float mus[8];uniform vec3 skin,top,short_,sock,hot;
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 u=b-a;float t=clamp(dot(p-a,u)/dot(u,u),0.,1.);return 1.-smoothstep(r*.72,r*1.08,length(p-a-u*t));}`.replace('short_','shorts')).replace('#include <color_fragment>',`
vec3 q=vec3(abs(vR.x),vR.yz);vec3 A=vec3(${A0[0].toFixed(4)},${A0[1].toFixed(4)},0.);vec3 S=vec3(.18,1.40,0.);
float al=dot(q-S,A);float pe=(q.x-S.x)*.6428+(q.y-S.y)*.766;bool arm=al>.0&&pe>-.085;
vec3 c=skin;float cloth=0.;
if(q.y<.150+.006*sin(q.y*900.))c=sock;
if(!arm||al<.125){if(q.y>.985&&length(q-vec3(0.,1.492,.03))>.094)c=top;}
if(!arm&&q.y<=.985&&q.y>.655)c=shorts;
if(!arm&&abs(q.y-.985)<.004)c*=.8;
if(arm&&abs(al-.122)<.003)c*=.85;
float m=0.;
m=max(m,mus[0]*cap(q,vec3(.055,1.335,.09),vec3(.11,1.35,.075),.066)*step(.0,q.z));
m=max(m,mus[1]*cap(q,S+A*.0,S+A*.06,.078));
m=max(m,mus[2]*cap(q,S+A*.12,S+A*.23,.062)*step(.09,al));
m=max(m,mus[3]*cap(q,vec3(.0,1.02,.10),vec3(.0,1.22,.10),.088)*step(.0,q.z));
m=max(m,mus[4]*max(cap(q,vec3(.075,1.22,-.09),vec3(.09,1.34,-.09),.082),cap(q,vec3(.035,1.03,-.09),vec3(.05,1.18,-.09),.052))*step(q.z,.0));
m=max(m,mus[5]*cap(q,vec3(.082,.90,-.11),vec3(.085,.87,-.10),.092)*step(q.z,.0));
m=max(m,mus[6]*cap(q,vec3(.10,.80,.07),vec3(.092,.59,.065),.072)*step(-.02,q.z));
m=max(m,mus[7]*cap(q,vec3(.097,.41,-.055),vec3(.09,.29,-.04),.056)*step(q.z,.01));
diffuseColor.rgb=mix(c,hot,m*.88);`)};
const skin=new THREE.MeshStandardMaterial({color:'#c98a62',roughness:.7}),hair=new THREE.MeshStandardMaterial({color:'#2c1c14',roughness:.9}),dark=new THREE.MeshStandardMaterial({color:'#1a1210',roughness:.35});
const shoeMat=new THREE.MeshStandardMaterial({roughness:.65});
shoeMat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vR;').replace('#include <color_fragment>','diffuseColor.rgb=vR.y<.026?vec3(.86,.85,.82):(abs(vR.z-.045-vR.y*.35)<.009&&vR.y<.085?vec3(.86,.85,.82):vec3(.055,.16,.19));')};
const abs3=f=>(x,y,z)=>f(Math.sqrt(x*x+.00016)-.004,y,z),parts=[];
const add=(g,m)=>{const o=new THREE.SkinnedMesh(g,m);o.bind(skel,new THREE.Matrix4());o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;root.add(o);parts.push(o);return o};
add(geometry(mesh(abs3((x,y,z)=>sdf(BODY,x,y,z)),[-.665,.005,-.18],[.665,1.64,.17],.0133),weights),bodyMat);
add(geometry(mesh(abs3((x,y,z)=>sdf(HEAD,x,y,z)),[-.115,1.465,-.13],[.115,1.79,.135],.0082),(x,y)=>({head:sm(1.52,1.57,y),neck:1-sm(1.52,1.57,y)})),skin);
{ // Pelo, ojos y cejas: rígidos con la cabeza
  const rigid=(g,m)=>{const n=g.attributes.position.count;g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint16Array(n*4).map((_,i)=>i%4?0:BI.head),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(new Float32Array(n*4).map((_,i)=>i%4?0:1),4));return add(g,m)};
  const h=mesh((x,y,z)=>{const d=sdf([[[0,1.668,-.016],[0,1.675,.008],.0945,.0905,.04]],x,y,z),cut=z>-.01?(1.712-y)+(z>.07?0:0):(1.60+(z+.09)*.3-y),side=Math.max(-z-.02,0);return Math.max(d,z>-.01?1.705-y+Math.max(0,.03-z)*-1.6:cut-side*0)},[-.12,1.55,-.13],[.12,1.80,.125],.0068);
  rigid(geometry(h,()=>({head:1})),hair);
  const cara=(x,y)=>{let z=.13;while(z>.04&&sdf(HEAD,Math.abs(x),y,z)>0)z-=.0005;return z};
  for(const k of[1,-1]){const e=new THREE.SphereGeometry(.0088,12,10);e.scale(1.25,.8,.55);e.translate(.031*k,1.651,cara(.031,1.651)+.0002);rigid(e,dark);
    const b=new THREE.CapsuleGeometry(.0036,.024,4,8);b.rotateZ(Math.PI/2+.03*k);b.rotateY(.32*k);b.translate(.034*k,1.6725,cara(.034,1.6725)+.0008);rigid(b,hair)}
}
function handGeo(k){const m=mesh((x,y,z)=>sdf(HAND,x*k,y,z),[-.085,-.03,-.03],[.085,.185,.04],.0048),w=REST['hand'+(k>0?'L':'R')];
  // de coordenadas de la mano a la postura de reposo
  const Y=V(A0[0]*k,A0[1],0),Z=V(-.6428*k,-.766,0),X=Y.clone().cross(Z),M=new THREE.Matrix4().makeBasis(X,Y,Z),p=V();
  for(let i=0;i<m.pos.length;i+=3){p.set(m.pos[i],m.pos[i+1],m.pos[i+2]).applyMatrix4(M);m.pos[i]=p.x+w[0];m.pos[i+1]=p.y+w[1];m.pos[i+2]=p.z+w[2];p.set(m.nor[i],m.nor[i+1],m.nor[i+2]).applyMatrix4(M);m.nor[i]=p.x;m.nor[i+1]=p.y;m.nor[i+2]=p.z}
  return geometry(m,()=>({['hand'+(k>0?'L':'R')]:1}))}
for(const[s,k]of[['L',1],['R',-1]]){add(handGeo(k),skin);
  const m=mesh((x,y,z)=>Math.max(sdf(SHOE,x*k,y,z),-(y+.079)),[-.07,-.095,-.10],[.07,.07,.205],.0072);
  for(let i=0;i<m.pos.length;i+=3){m.pos[i]+=HX*k;m.pos[i+1]+=.08}
  add(geometry(m,(x,y,z)=>{const t=sm(.095,.135,z);return{['ft'+s]:1-t,['toe'+s]:t}}),shoeMat)}

/* --- Colocar el cuerpo --- */
const basis=(d,n)=>new THREE.Matrix4().makeBasis(n,d,n.clone().cross(d)),qb=(d,n)=>Qn().setFromRotationMatrix(basis(d,n));
const perp=(d,p)=>d.clone().cross(p).normalize();
const LEG0=qb(V(0,-1,0),perp(V(0,-1,0),V(0,0,1))).invert(),ARM0={};
for(const[s,k]of[['L',1],['R',-1]]){const d=V(A0[0]*k,A0[1],0);ARM0[s]=qb(d,perp(d,V(0,0,-1))).invert()}
const HANDL={};for(const[s,k]of[['L',1],['R',-1]])HANDL[s]=Qn().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0,0,-k),V(A0[0]*k,A0[1],0),V(-.6428*k,-.766,0))).invert();
const eu=(x,y,z,o='YXZ')=>Qn().setFromEuler(new THREE.Euler(x*R,y*R,z*R,o));
const put=(n,p,q)=>{const b=bones[BI[n]];b.position.copy(p);b.quaternion.copy(q)};
function ik(a,t,pole,l1,l2){const d=t.clone().sub(a),D=clamp(d.length(),.08,l1+l2-.0008);d.normalize();const n=perp(d,pole),u=n.clone().cross(d),c=(l1*l1+D*D-l2*l2)/(2*l1*D),s=Math.sqrt(Math.max(0,1-c*c));
  const j=a.clone().addScaledVector(d,l1*c).addScaledVector(u,l1*s),e=a.clone().addScaledVector(d,D);return{j,e,n,d1:j.clone().sub(a).normalize(),d2:e.clone().sub(j).normalize()}}
/* Canales de una postura: 11 del tronco y 14 por lado */
const NT=11,NS=14,info={};
const torso=c=>{const qp=eu(c[3],c[4],c[5]),qs=qp.clone().multiply(eu(c[6]*.45,c[7]*.45,c[8]*.45)),qc=qp.clone().multiply(eu(c[6],c[7],c[8])),p=V(c[0],c[1],c[2]);
  const a=p.clone().add(V(0,.10,0).applyQuaternion(qp)),b=a.clone().add(V(0,.17,0).applyQuaternion(qs));return{qp,qs,qc,p,a,b}};
function pose(c){
  const{qp,qs,qc,p,a,b}=torso(c);put('pelvis',p,qp);put('spine',a,qs);put('chest',b,qc);
  const n=b.clone().add(V(0,.23,-.01).applyQuaternion(qc)),qn=qc.clone().multiply(eu(c[9]*.45,c[10]*.45,0)),h=n.clone().add(V(0,.11,.015).applyQuaternion(qn));put('neck',n,qn);put('head',h,qc.clone().multiply(eu(c[9],c[10],0)));
  let err=0,low=9;
  for(const[s,k,o]of[['L',1,NT],['R',-1,NT+NS]]){
    const[fx,fy,fz,fp,fw,tb,kn,wx,wy,wz,ab,fl,re,mo]=c.slice(o,o+NS);
    const qf=eu(fp,fw*k,0),ball=V(fx*k,fy,fz),ank=ball.clone().sub(V(0,-.06,.115).applyQuaternion(qf)),H=p.clone().add(V(HX*k,0,0).applyQuaternion(qp));
    const back=-ank.clone().sub(H).normalize().applyQuaternion(qp.clone().invert()).z; // pierna atrás: la rodilla apunta al suelo
    const L=ik(H,ank,V(kn*k,.6-.9*sm(.15,.6,back),1).applyQuaternion(qp),THI,SHI);
    put('th'+s,H,qb(L.d1,L.n).multiply(LEG0));put('sh'+s,L.j,qb(L.d2,L.n).multiply(LEG0));put('ft'+s,L.e,qf);
    put('toe'+s,L.e.clone().add(V(0,-.06,.115).applyQuaternion(qf)),qf.clone().multiply(eu(-clamp(fp,0,82)*tb,0,0)));
    err=Math.max(err,L.e.distanceTo(ank));low=Math.min(low,L.j.y);
    const sh=b.clone().add(V(SX*k,.20,0).applyQuaternion(qc)),ca=Math.cos(ab*R),dir=V(Math.sin(ab*R)*Math.cos(fl*R)*k,-ca*Math.cos(fl*R),Math.sin(fl*R));
    const free=sh.clone().add(dir.multiplyScalar(re*(1+.10*clamp(-ca*Math.cos(fl*R),0,1))).applyQuaternion(qc)),T=free.lerp(V(wx*k,wy,wz),mo);
    const ld=T.clone().sub(sh).applyQuaternion(qc.clone().invert()).normalize(),up=clamp((Math.asin(clamp(ld.y,-1,1))+.25)*.30,0,.44),fw2=clamp(ld.z,-.4,1)*.17;
    const C=b.clone().add(V(.03*k,.195,0).applyQuaternion(qc)),qk=qc.clone().multiply(Qn().setFromEuler(new THREE.Euler(0,-fw2*k,up*k)));put('clav'+s,C,qk);
    const S=C.clone().add(V((SX-.03)*k,.005,0).applyQuaternion(qk)),A=ik(S,T,V(.6*k,-.5,-.6).applyQuaternion(qc),UA,FA);
    const qa=qb(A.d2,A.n).multiply(ARM0[s]);put('ua'+s,S,qb(A.d1,A.n).multiply(ARM0[s]));put('fa'+s,A.j,qa);
    const flat=Qn().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(1,0,0),V(0,0,1),V(0,-1,0))).multiply(HANDL[s]);
    put('hand'+s,A.e,qa.clone().slerp(flat,mo));if(mo>.99)err=Math.max(err,A.e.distanceTo(T));low=Math.min(low,A.j.y);
  }
  info.err=err;info.low=Math.min(low,h.y-.02)}

/* ===== MOVIMIENTOS ===== */
const DEF={p:[0,.916,0],r:[0,0,0],s:[2,0,0],h:[0,0],f:[.10,.02,.11,0,7,1,.12],a:[9,8,.53],w:[.2,.024,.5],m:0};
// k(tiempo 0..1, cambios sobre la base). f/a/w/m valen para los dos lados; fL, fR, aL... para uno
const chan=o=>{const g=(k,s)=>o[k+s]||o[k],v=[...o.p,...o.r,...o.s,...o.h];for(const s of'LR'){v.push(...g('f',s),...g('w',s),...g('a',s),o['m'+s]??o.m)}return v};
const cart=(x,y,z)=>{const d=[x-SX,y-.20,z],r=Math.hypot(...d);return[Math.atan2(d[0],-d[1])/R,Math.asin(d[2]/r)/R,r]};
const ank=(x,y,z,p,w=0,tb=0,kn=.12)=>{const c=Math.cos(p*R),s=Math.sin(p*R);return[x,y-.06*c-.115*s,z-.06*s+.115*c,p,w,tb,kn]};
// Tronco colocado para que los hombros queden en un punto dado (y, z)
const byShoulder=(r,s,y,z)=>{const c=[0,0,0,...r,...s,0,0],t=torso(c),q=t.b.add(V(0,.20,0).applyQuaternion(t.qc));return[0,y-q.y,z-q.z]};
const mv=(T,base,keys,x={})=>{const B={...DEF,...base},k=keys.map(([t,o])=>[t,chan({...B,...o})]);
  // Curva cíclica monótona: pasa suave por cada postura y no se pasa de largo
  const n=k.length,ts=k.map(q=>q[0]),C=k[0][1].length,M=k.map(()=>new Float32Array(C));
  for(let i=0;i<n;i++)for(let c=0;c<C;c++){const a=(i+n-1)%n,b=(i+1)%n,h0=(ts[i]-ts[a]+1)%1||1,h1=(ts[b]-ts[i]+1)%1||1,d0=(k[i][1][c]-k[a][1][c])/h0,d1=(k[b][1][c]-k[i][1][c])/h1;
    M[i][c]=d0*d1<=0?0:3*(h0+h1)/((2*h1+h0)/d0+(h1+2*h0)/d1)}
  return{T,...x,ts,at(u){u=((u%1)+1)%1;let i=n-1;for(let j=0;j<n;j++)if(ts[j]<=u)i=j;const b=(i+1)%n,h=(ts[b]-ts[i]+1)%1||1,t=((u-ts[i]+1)%1)/h,t2=t*t,t3=t2*t,o=new Array(C);
    for(let c=0;c<C;c++)o[c]=(2*t3-3*t2+1)*k[i][1][c]+(t3-2*t2+t)*h*M[i][c]+(3*t2-2*t3)*k[b][1][c]+(t3-t2)*h*M[b][c];return o}}};
const swap=o=>{const q={...o};for(const k of['f','a','w','m']){const l=o[k+'L'],r=o[k+'R'];delete q[k+'L'];delete q[k+'R'];if(r!==undefined)q[k+'L']=r;if(l!==undefined)q[k+'R']=l}
  if(o.p)q.p=[-o.p[0],o.p[1],o.p[2]];if(o.r)q.r=[o.r[0],-o.r[1],-o.r[2]];if(o.s)q.s=[o.s[0],-o.s[1],-o.s[2]];if(o.h)q.h=[o.h[0],-o.h[1]];return q};
const twice=ks=>[...ks.map(([t,o])=>[t/2,o]),...ks.map(([t,o])=>[.5+t/2,swap(o)])];

// Plancha: apoyo en las puntas, cuerpo recto y hombros a la altura y
const plank=(y,z0=-.70,hip=0)=>{const ay=.145,az=z0+.035,L=THI+SHI+.47,s=(y-ay)/L,c=Math.sqrt(1-s*s);return{p:[0,ay+.85*s+hip,az+.85*c],r:[90-Math.asin(s)/R,0,0],s:[hip*60,0,0],h:[-22,0]}};
const PL={...plank(.585),f:[.10,.02,-.70,79,0,1,0],w:[.205,.024,.555],m:1,a:[8,85,.5]},PLb=(o={})=>({...PL,...o});
const LIE={p:[0,.105,0],r:[-90,0,0],s:[0,0,0],h:[8,0],f:[.11,.02,.50,0,3,0,.05],w:[.33,.03,.055],m:1};
const bri=(ang,s,f)=>{const r=[-90-ang,0,0],sp=[s,0,0];return{p:byShoulder(r,sp,.105,-.47),r,s:sp,h:[ang-s*.4+6,0],f}};
const PRO={p:[0,.115,-.02],r:[90,0,0],s:[0,0,0],h:[-14,0],f:ank(.10,.075,-.865,162,0,0,0),a:[7,178,.545]};
const HIPS=cart(.185,-.155,.045),EAR=cart(.115,.375,.035);
const M={
jack:mv(1.12,{f:[.085,.02,.11,0,7,1,.1]},[
 [0,{p:[0,.868,-.02],r:[7,0,0],a:[7,10,.51]}],
 [.13,{p:[0,.985,0],f:[.16,.075,.09,42,8,.3,.1],a:[60,8,.52]}],
 [.29,{p:[0,.895,0],f:[.33,.022,.10,14,14,1,.1],a:[152,6,.52]}],
 [.41,{p:[0,.818,-.02],r:[6,0,0],f:[.33,.02,.11,0,14,1,.3],a:[166,6,.54]}],
 [.56,{p:[0,.955,0],f:[.22,.07,.09,42,10,.3,.1],a:[112,6,.53]}],
 [.76,{p:[0,.925,0],f:[.09,.022,.10,16,7,1,.1],a:[20,8,.52]}]],{cam:[28,8],box:[1.0,2.15,1.0]}),
side:mv(2.6,{f:[.09,.02,.11,0,7,1,.1]},twice([
 [0,{}],[.22,{p:[.10,.905,0],fL:[.27,.07,.11,12,9,1,.1],a:[70,8,.53]}],
 [.46,{p:[.17,.855,-.02],r:[4,0,0],fL:[.42,.02,.11,0,12,1,.25],a:[160,6,.54]}],[.58,{p:[.17,.85,-.02],r:[4,0,0],fL:[.42,.02,.11,0,12,1,.25],a:[164,6,.54]}],
 [.80,{p:[.07,.90,0],fL:[.25,.06,.11,12,9,1,.1],a:[64,8,.53]}]]),{cam:[24,8],box:[1.3,2.1,1.0]}),
squat:mv(3.1,{f:[.165,.02,.11,0,14,1,.32],a:[6,22,.52]},[
 [0,{}],[.10,{p:[0,.90,-.03],r:[6,0,0],a:[6,40,.52]}],[.28,{p:[0,.68,-.18],r:[31,0,0],s:[-3,0,0],h:[-14,0],a:[6,95,.51]}],
 [.45,{p:[0,.475,-.235],r:[42,0,0],s:[-5,0,0],h:[-22,0],a:[6,124,.51]}],[.52,{p:[0,.472,-.235],r:[42,0,0],s:[-5,0,0],h:[-22,0],a:[6,124,.51]}],
 [.66,{p:[0,.68,-.17],r:[32,0,0],s:[-2,0,0],h:[-12,0],a:[6,92,.51]}],[.82,{p:[0,.912,-.005],r:[1,0,0],a:[6,26,.52]}]],{cam:[52,8],box:[1.3,1.85,1.2]}),
push:mv(2.8,PL,[
 [0,{}],[.10,{}],[.30,{...plank(.40)}],[.48,{...plank(.215),h:[-16,0]}],[.54,{...plank(.215),h:[-16,0]}],[.70,{...plank(.42)}],[.86,{}]],{cam:[62,15],box:[1.95,.9,1.95],y:.30}),
lunge:mv(5.4,{f:[.10,.02,.11,0,5,1,.06],a:HIPS},twice([
 [0,{}],[.16,{p:[-.045,.90,-.03],r:[4,0,0],fL:[.10,.10,-.18,30,3,.6,.05]}],[.34,{p:[-.015,.76,-.24],r:[7,0,0],fL:[.11,.022,-.80,48,2,1,.03]}],
 [.50,{p:[-.01,.545,-.345],r:[8,0,0],h:[-4,0],fL:[.11,.02,-.84,68,2,1,.02]}],[.56,{p:[-.01,.543,-.345],r:[8,0,0],h:[-4,0],fL:[.11,.02,-.84,68,2,1,.02]}],
 [.72,{p:[-.02,.76,-.22],r:[8,0,0],fL:[.11,.022,-.80,50,2,1,.03]}],[.86,{p:[-.045,.89,-.05],r:[4,0,0],fL:[.10,.10,-.24,32,3,.6,.05]}],[.97,{p:[-.01,.914,0]}]]),{cam:[62,8],box:[1.5,1.85,1.7],z:-.3}),
taps:mv(3.4,PLb({f:[.21,.02,-.70,79,0,1,0]}),twice([
 [0,{}],[.16,{p:[-.035,PL.p[1],PL.p[2]],r:[PL.r[0],0,-1.5]}],[.42,{p:[-.045,PL.p[1]+.006,PL.p[2]],r:[PL.r[0],0,-2.5],s:[0,-3,0],mL:0,aL:cart(-.105,.185,.15)}],
 [.56,{p:[-.045,PL.p[1]+.006,PL.p[2]],r:[PL.r[0],0,-2.5],s:[0,-3,0],mL:0,aL:cart(-.105,.185,.15)}],[.84,{p:[-.03,PL.p[1],PL.p[2]]}],[.94,{}]]),{cam:[42,15],box:[1.95,.95,1.95],y:.32}),
bridge:mv(3.2,{...LIE},[
 [0,{...bri(0,0)}],[.08,{...bri(0,0)}],[.24,{...bri(15,7)}],[.40,{...bri(26,11)}],[.56,{...bri(27,11)}],[.76,{...bri(13,6)}],[.92,{...bri(1,0)}]].map(([t,o])=>{delete o.f;return[t,o]}),{cam:[70,13],box:[1.75,.85,1.75],y:.25}),
climb:mv(1.05,PLb({}),twice([
 [0,{p:[0,PL.p[1]+.02,PL.p[2]],s:[5,0,0],fL:ank(.10,.19,.06,62,0,0,.12),fR:PL.f}],[.12,{p:[0,PL.p[1]+.022,PL.p[2]],s:[6,0,0],fL:ank(.10,.20,.08,62,0,0,.12)}],
 [.50,{p:[0,PL.p[1]+.035,PL.p[2]+.01],s:[6,0,0],fL:ank(.10,.19,-.30,72,0,.1,.08),fR:[.10,.045,-.56,72,0,.6,.02]}],
 [.80,{p:[0,PL.p[1]+.025,PL.p[2]+.015],s:[5,0,0],fL:ank(.10,.165,-.60,78,0,.8,.02),fR:ank(.10,.20,-.06,64,0,0,.12)}]]),{cam:[62,14],box:[1.95,.95,1.95],y:.32}),
superman:mv(3.4,PRO,[
 [0,{}],[.10,{}],[.36,{p:[0,.118,-.02],s:[-25,0,0],h:[-12,0],f:ank(.12,.265,-.825,168,0,0,0),a:[7,182,.55]}],[.60,{p:[0,.118,-.02],s:[-26,0,0],h:[-12,0],f:ank(.12,.275,-.82,168,0,0,0),a:[7,182,.55]}],[.90,{}]],{cam:[66,14],box:[2.25,.8,2.25],y:.18}),
bike:mv(3.0,{...LIE,p:[0,.115,-.02],s:[30,0,0],h:[16,0],m:0,a:EAR},[
 [0,{s:[33,23,0],h:[16,-6],fL:ank(.09,.44,.37,-20),fR:ank(.10,.27,.80,28)}],[.10,{s:[33,24,0],h:[16,-6],fL:ank(.09,.45,.38,-20),fR:ank(.10,.27,.80,28)}],
 [.27,{s:[29,0,0],fL:ank(.09,.48,.62,0),fR:ank(.10,.30,.58,8)}],[.50,{s:[33,-23,0],h:[16,6],fL:ank(.10,.27,.80,28),fR:ank(.09,.44,.37,-20)}],[.60,{s:[33,-24,0],h:[16,6],fL:ank(.10,.27,.80,28),fR:ank(.09,.45,.38,-20)}],
 [.77,{s:[29,0,0],fL:ank(.10,.30,.58,8),fR:ank(.09,.48,.62,0)}]],{cam:[58,20],box:[1.75,.95,1.75],y:.28,z:.1}),
burpee:(()=>{const hw=[.20,.024,.46],zf=-.79,pk={...plank(.585,zf),f:[.10,.02,zf,79,0,1,0],w:hw,m:1,a:[8,85,.5]};
 const cr={p:[0,.40,-.10],r:[68,0,0],s:[14,0,0],h:[-34,0],f:[.13,.02,.10,24,12,1,.35],w:hw,m:1,a:[8,95,.5]};
 return mv(4.4,{},[[0,{a:[9,10,.53]}],[.09,{p:[0,.70,-.13],r:[40,0,0],s:[8,0,0],h:[-14,0],f:[.12,.02,.11,6,10,1,.3],a:[8,75,.5],w:hw,m:.25}],[.17,cr],[.20,cr],
 [.245,{...pk,p:[0,.475,-.045],r:[72,0,0],s:[8,0,0],f:ank(.11,.24,-.45,64,2,.2,.1)}],[.30,{...pk,p:[0,pk.p[1]-.012,pk.p[2]]}],[.40,pk],
 [.465,{...pk,p:[0,.48,-.045],r:[72,0,0],s:[10,0,0],f:ank(.12,.24,-.30,56,6,.2,.2)}],[.52,cr],[.55,cr],
 [.63,{p:[0,.70,-.15],r:[36,0,0],s:[4,0,0],h:[-12,0],f:[.12,.02,.11,4,10,1,.3],a:[8,20,.5],w:hw}],[.715,{p:[0,1.02,0],f:[.11,.06,.09,55,6,.2,.05],s:[-3,0,0],a:[10,150,.53],w:hw}],[.765,{p:[0,1.10,0],f:[.11,.14,.09,58,6,0,.05],s:[-4,0,0],a:[9,172,.54],w:hw}],
 [.83,{p:[0,.95,0],f:[.12,.024,.10,34,8,.9,.1],a:[12,130,.53],w:hw}],[.88,{p:[0,.83,-.05],r:[11,0,0],f:[.12,.02,.11,0,9,1,.25],a:[12,45,.52],w:hw}],[.96,{a:[9,12,.53]}]],{cam:[58,10],box:[2.0,2.35,2.0],y:1.0,z:-.12})})(),
burpee2:(()=>{const hw=[.20,.024,.46],zf=-.79,pk={...plank(.585,zf),f:[.10,.02,zf,79,0,1,0],w:hw,m:1,a:[8,85,.5]},cr={p:[0,.40,-.10],r:[68,0,0],s:[14,0,0],h:[-34,0],f:[.13,.02,.10,24,12,1,.35],w:hw,m:1,a:[8,95,.5]};
 const mid={p:[0,.47,-.14],r:[73,0,0],s:[6,0,0],h:[-26,0],w:hw,m:1};
 return mv(6.6,{},[[0,{}],[.09,{p:[0,.70,-.13],r:[40,0,0],s:[8,0,0],h:[-14,0],f:[.12,.02,.11,6,10,1,.3],a:[8,75,.5],w:hw,m:.25}],[.17,cr],[.20,cr],
 [.25,{...mid,f:cr.f,fL:ank(.11,.20,-.42,62,2,.3,.1)}],[.30,{...mid,p:[0,.455,-.05],f:cr.f,fL:pk.f}],[.35,{...mid,p:[0,.47,0],fL:pk.f,fR:ank(.11,.20,-.42,62,2,.3,.1)}],[.41,pk],[.48,pk],
 [.53,{...mid,p:[0,.47,0],fR:pk.f,fL:ank(.12,.21,-.35,58,4,.3,.15)}],[.585,{...mid,p:[0,.455,-.05],fR:pk.f,fL:cr.f}],[.635,{...mid,fL:cr.f,fR:ank(.12,.21,-.35,58,4,.3,.15)}],[.69,cr],[.71,cr],
 [.78,{p:[0,.70,-.15],r:[36,0,0],s:[4,0,0],h:[-12,0],f:[.12,.02,.11,0,10,1,.3],a:[8,40,.5],w:hw}],[.87,{p:[0,.92,0],s:[-3,0,0],a:[9,165,.54],w:hw}],[.91,{p:[0,.92,0],s:[-3,0,0],a:[9,172,.54],w:hw}],[.97,{a:[9,40,.53]}]],{cam:[58,10],box:[2.0,2.2,2.0],y:.95,z:-.12})})(),
march:mv(1.7,{a:[8,0,.49]},twice([
 [0,{p:[-.02,.918,0],fL:ank(.10,.50,.27,18,4),aL:[8,-28,.47],aR:[8,52,.42]}],[.10,{p:[-.02,.918,0],fL:ank(.10,.52,.28,18,4),aL:[8,-30,.47],aR:[8,55,.42]}],
 [.42,{p:[0,.90,0],fL:[.10,.03,.12,6,6,1,.1],fR:[.10,.022,.11,16,6,1,.1]}],[.62,{p:[.015,.91,0],fR:ank(.10,.24,.06,30,5),aL:[8,18,.47],aR:[8,10,.47]}]]),{cam:[48,8],box:[1.1,1.9,1.1]}),
arms:mv(2.6,{f:[.14,.02,.11,0,9,1,.1]},[0,.125,.25,.375,.5,.625,.75,.875].map((t,i)=>[t,{a:[[8,5,.53],[40,-26,.53],[88,-30,.53],[138,-18,.53],[172,6,.54],[150,42,.53],[88,48,.53],[34,36,.53]][i],p:[0,.916,0],s:[2+[0,-3,-5,-5,-2,1,2,1][i],0,0]}]),{cam:[32,8],box:[1.6,2.15,1.2]}),
half:mv(2.6,{f:[.16,.02,.11,0,12,1,.28],a:[4,60,.40]},[[0,{}],[.08,{}],[.45,{p:[0,.72,-.15],r:[26,0,0],s:[-2,0,0],h:[-12,0],a:[4,80,.40]}],[.52,{p:[0,.72,-.15],r:[26,0,0],s:[-2,0,0],h:[-12,0],a:[4,80,.40]}],[.90,{}]],{cam:[48,8],box:[1.1,1.85,1.1]}),
fold:mv(6,{f:[.11,.02,.11,0,5,1,.1]},[[0,{p:[0,.90,-.12],r:[88,0,0],s:[42,0,0],h:[16,0],a:[5,128,.52]}],[.5,{p:[0,.902,-.13],r:[93,0,0],s:[46,0,0],h:[20,0],a:[5,136,.53]}]],{cam:[68,8],box:[1.4,1.4,1.4],y:.55}),
hipL:mv(10,{a:HIPS},twice([[0,{p:[-.01,.50,-.26],r:[-2,0,0],s:[0,0,0],fL:[.11,.02,-.95,66,2,1,.02],fR:[.11,.02,.11,0,4,1,.05]}],[.30,{p:[-.01,.455,-.20],r:[-6,0,0],s:[-4,0,0],fL:[.11,.02,-.95,72,2,1,.02],fR:[.11,.02,.11,0,4,1,.05]}],[.74,{p:[-.01,.46,-.20],r:[-6,0,0],s:[-4,0,0],fL:[.11,.02,-.95,72,2,1,.02],fR:[.11,.02,.11,0,4,1,.05]}],[.90,{p:[0,.80,-.18],r:[6,0,0],fL:[.11,.02,-.62,46,3,1,.04],fR:[.11,.02,.11,0,4,1,.05]}]]),{cam:[64,8],box:[1.5,1.7,1.7],z:-.25}),
child:mv(6,{f:ank(.10,.065,-.52,172,0,0,.35),w:[.20,.03,.62],m:1},[[0,{p:[0,.30,-.40],r:[78,0,0],s:[34,0,0],h:[14,0]}],[.5,{p:[0,.292,-.42],r:[80,0,0],s:[36,0,0],h:[16,0]}]],{cam:[64,14],box:[1.6,.8,1.6],y:.2}),
rest:mv(3.6,{f:[.13,.02,.11,0,10,1,.1],a:HIPS},[[0,{s:[2,0,0]}],[.45,{p:[0,.919,0],s:[-2,0,0],h:[-3,0]}]],{cam:[24,8],box:[1.0,1.95,1.0]})};
pose(M.rest.at(0));
return{root,M,pose,info,mus,U,skin,hair,parts}}
