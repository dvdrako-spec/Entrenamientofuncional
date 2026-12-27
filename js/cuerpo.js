/* ===== CUERPO 3D =====
   El personaje se modela a partir de una lámina de referencia: sus siluetas dan la forma (TAB) y sus colores se proyectan encima (texturas/atleta.jpg).
   Cada pieza (piel, camiseta, pantalón, cabeza, manos, zapatillas) es una superficie cerrada que se deforma con huesos.
   Los movimientos se definen por dónde se apoyan manos y pies; codos y rodillas se calculan (cinemática inversa).
   Unidades: metros. La figura mira hacia +Z; su izquierda es +X. */
function crearCuerpo(textura){
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qn=()=>new THREE.Quaternion(),R=Math.PI/180;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};

/* --- Medidas --- */
const HIP=.93,HX=.09,THI=.43,SHI=.42,SX=.18,SY=1.40,UA=.29,FA=.26,A0=[Math.sin(50*R),-Math.cos(50*R),0];
const S0=[SX,SY,0],E0=S0.map((v,i)=>v+A0[i]*UA),W0=E0.map((v,i)=>v+A0[i]*FA);
const on=(p,k,z=0)=>[p[0]+A0[0]*k,p[1]+A0[1]*k,p[2]+z];

/* --- Superficie: unión suave de cápsulas cónicas [a, b, radio a, radio b, suavizado] --- */
const BODY=[
 [[0,1.40,-.02],[0,1.58,-.012],.060,.054,.04],
 [on(S0,.05),on(S0,.24),.050,.0395,.03],[on(S0,.22),on(E0,.02),.0385,.0335,.02],[on(S0,.12,.013),on(S0,.20,.012),.034,.031,.03],[on(S0,.10,-.015),on(S0,.20,-.013),.035,.031,.03],
 [on(E0,-.01),on(E0,.075),.0335,.0375,.02],[on(E0,.07),W0,.0370,.0245,.03],
 [[HX,.80,.004],[HX,.56,.006],.074,.0535,.04],[[HX,.58,.006],[HX,.49,.006],.052,.0445,.03],[[.098,.76,.024],[.098,.61,.026],.055,.042,.04],[[.09,.76,-.022],[.09,.58,-.020],.052,.040,.04],
 [[HX,.525,.015],[HX,.485,.013],.036,.034,.03],[[HX,.50,.000],[HX,.36,-.004],.0425,.0395,.03],[[HX,.38,0],[HX,.05,0],.041,.0305,.03],[[.099,.41,-.024],[.093,.27,-.016],.0435,.030,.04]];
const HAND=[[[0,-.032,0],[0,.03,0],.0240,.0200,.03],[[.022,.005,0],[.027,.078,0],.0165,.0145,.016],[[-.022,.005,0],[-.027,.078,0],.0165,.0145,.016],[[0,.0,0],[0,.08,0],.0175,.015,.016],
 ...[[-.031,.142,.0082],[-.0105,.163,.009],[.0105,.158,.009],[.031,.130,.008]].map((f,i)=>[[f[0]*.96,.082,0],[f[0],f[1],.010],.0100,f[2]-.0006,.007]),
 [[-.026,.022,.006],[-.054,.062,.014],.0145,.0115,.012],[[-.054,.062,.014],[-.061,.088,.017],.0115,.009,.006]];
/* --- Siluetas de la referencia, en píxeles [altura, valor]; 720 px = 1 m y el suelo está en 1375 --- */
const TAB={"hw":[[114.5,2],[116,17],[120,29],[125,37],[130,43],[140,52],[150,57.5],[160,61],[170,63],[180,63],[190,62],[200,58.5],[208,54.5],[220,51.5],[230,50],[240,49],[250,47.5],[260,45.5],[268,42.5],[276,37],[283,29],[288,21],[292,11],[294,3]],"hf":[[114.5,985],[116,968],[120,950],[125,936],[130,925],[136,918],[142,914.5],[150,913.5],[156,916.5],[162,920.5],[170,919.5],[180,917],[190,914.5],[197,913.5],[205,916],[212,917.5],[220,918.5],[230,918.5],[240,916],[246,912.8],[251,912.2],[255,911.4],[258.5,914.4],[262,913.6],[266,915.2],[270,918.4],[276,918],[282,917.6],[286,920],[290,927],[294,950]],"hb":[[114.5,993],[116,1005],[120,1014],[125,1024],[130,1033],[140,1043],[150,1052],[160,1057],[170,1060],[180,1061.5],[190,1061.5],[200,1060.5],[210,1059],[220,1056],[230,1051],[240,1046.5],[250,1042],[260,1037],[268,1028],[280,1012],[294,1003]],"tw":[[300,40],[306,56],[312,72],[320,90],[330,106],[345,119],[370,126],[400,127],[440,126],[490,123],[560,121],[620,121],[680,123],[724,125]],"tf":[[300,975],[312,967],[325,958],[340,950],[355,941],[370,933],[400,921],[440,912.5],[500,910],[560,910],[640,910],[724,911]],"tb":[[300,1040],[312,1052],[330,1066],[360,1080],[400,1088],[450,1091],[500,1090],[560,1086],[620,1083],[680,1087],[724,1091]],"st":[[868,1350],[870,1343],[874,1336],[881,1330],[890,1327],[900,1325],[910,1323],[920,1320],[930,1315],[940,1309],[950,1303],[960,1296],[970,1289],[980,1284],[990,1287],[1000,1292],[1010,1299],[1020,1305],[1035,1308],[1048,1301],[1058,1291],[1064,1289],[1070,1298],[1075,1314],[1078,1334],[1081,1350]],"sb":[[868,1351],[873,1357],[880,1363],[890,1368],[900,1371],[920,1376],[940,1378],[1000,1378],[1040,1376],[1060,1373],[1072,1367],[1078,1360],[1081,1351]],"sw":[[868,2],[871,12],[876,21],[885,28],[900,33],[920,36],[950,35],[980,31.5],[1010,29],[1040,28.5],[1058,26],[1070,20],[1077,12],[1081,2]]};
const curva=t=>{const n=t.length,m=t.map((p,i)=>{const a=t[Math.max(0,i-1)],b=t[Math.min(n-1,i+1)],l=i?(p[1]-a[1])/(p[0]-a[0]):0,r=i<n-1?(b[1]-p[1])/(b[0]-p[0]):0;return i&&i<n-1?(l*r<=0?0:2*l*r/(l+r)):l||r});
  return x=>{if(x<=t[0][0])return t[0][1];if(x>=t[n-1][0])return t[n-1][1];let i=0;while(t[i+1][0]<x)i++;const h=t[i+1][0]-t[i][0],u=(x-t[i][0])/h,v=u*u,w=v*u;return(2*w-3*v+1)*t[i][1]+(w-2*v+u)*h*m[i]+(3*v-2*w)*t[i+1][1]+(w-v)*h*m[i+1]}};
const K=Object.fromEntries(Object.entries(TAB).map(([k,v])=>[k,curva(v)])),PX=720,py=y=>1375-y*PX,CB=993,TO=1000,ZA=1022;
const smin=(a,b,k)=>{const h=Math.max(0,k-Math.abs(a-b));return Math.min(a,b)-h*h/(4*k)},smax=(a,b,k)=>-smin(-a,-b,k),gau=(v,s)=>Math.exp(-v*v/(2*s*s));
// Sección elíptica con distinto fondo por delante y por detrás
const sec=(x,z,w,f,b,p)=>{const d=z>0?f:b;return((Math.abs(x/w)**p+Math.abs(z/d)**p)**(1/p)-1)*Math.min(w,d)*.92};
const NARIZ=curva([[205,0],[212,3],[220,8],[230,14],[236,17],[239.5,16],[243,6],[246,0]]),NAR_W=curva([[205,5],[220,6.5],[230,8.5],[238,12],[246,11]]);
function cabeza(x,y,z){const p=py(y),X=Math.abs(x)*PX,Z=z*PX;
  let q=clamp(p,115,293.5),f=CB-K.hf(q);f+=NARIZ(q)*gau(X,NAR_W(q)*.62);
  f-=5.2*gau(X-22.5,8.5)*gau(q-206.5,5.5);f+=1.6*gau(X-22.5,6.5)*gau(q-206.8,3.2);f+=1.6*gau(X-20,13)*gau(q-196,5); // cuenca, globo y ceja
  f-=1.5*gau(X-21,4)*gau(q-258,5); // comisuras
  let d=sec(X,Z,K.hw(q),f,K.hb(q)-CB,2.35)/PX;if(p!==q)d=Math.max(d,Math.abs(p-q)/PX);
  const o=[(Math.abs(x)-.0765-(1.606-y)*-.06)/.0095,(y-1.605)/.0315,(z+.012-(y-1.605)*-.22)/.0195],k0=Math.hypot(...o),k1=Math.hypot(o[0]/.0095,o[1]/.0315,o[2]/.0195)||1,e=k0*(k0-1)/k1,hueco=(Math.hypot((Math.abs(x)-.0875)/.006,(y-1.608)/.018,(z+.010)/.0095)-1)*.006;
  return smin(smin(d,Math.max(e,-hueco),.005),sdf([[[0,1.46,-.016],[0,1.575,-.010],.058,.053,.03]],Math.abs(x),y,z),.018)}
const SLEEVE=[[on(S0,-.05,-.004),on(S0,.10),.064,.0590,.05],[on(S0,.06),on(S0,.20),.0590,.0570,.03]];
function camiseta(x,y,z){const ax=Math.abs(x),p=clamp(py(y),300,726),Z=z*PX;let d=sec(ax*PX,Z,K.tw(p),TO-K.tf(p),K.tb(p)-TO,2.5-.4*sm(1.20,1.34,y))/PX;d=Math.max(d,(300-py(y))/PX);
  d=smax(d,.907-y,.008);const al=(ax-SX)*A0[0]+(y-SY)*A0[1];d=smin(d,smax(sdf(SLEEVE,ax,y,z),al-.158,.016),.075);
  return smax(d,.078-Math.hypot(ax,(y-1.490)*1.15,(z-.028)*.8),.008)} // escote
const SHC=curva([[.58,.106],[.76,.099],[.86,.084],[.95,.070]]),SHW=curva([[.58,.089],[.76,.089],[.84,.076],[.90,.050],[.95,.040]]);
function corto(x,y,z){const ax=Math.abs(x),an=SHW(clamp(y,.58,.95)),fo=clamp(an/.078,.45,1),P=sec(ax-.106,z-.002,an,.097*fo,.106*fo,2.5),cad=smax(sec(ax,z,curvaCad(clamp(y,.70,1)),curvaF(y),curvaB(y),2.6),(.785-y)*.75,.06);
  return smax(smax(smin(P,cad,.045),y-.945,.01),.597-y,.007)}
const curvaF=curva([[.80,.086],[.88,.090],[.95,.086]]),curvaB=curva([[.80,.098],[.88,.096],[.95,.086]]);
const curvaCad=curva([[.70,.178],[.80,.160],[.88,.138],[.95,.118]]);
function zapato(x,y,z){const q=clamp(ZA-z*PX,868,1081),t=(1378-K.st(q))/PX-.0795,b=(1378-K.sb(q))/PX-.0795,h=clamp((y-b)/(t-b),0,1),w=K.sw(q)/PX*(1-.42*h*h*sm(.03,.10,t-b))*(1+.10*gau(y+.066,.010));
  return smax(smax(Math.abs(x)-w,y-t,.020),ZA-z*PX===q?b-y:Math.max(b-y,Math.abs(ZA-z*PX-q)/PX),.006)}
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
    const d=clamp(f(...p)/Math.max(.3,l/(2*e)),-c*.6,c*.6);vi[id(i,j,k)]=pos.length/3;pos.push(p[0]-nr[0]*d,p[1]-nr[1]*d,p[2]-nr[2]*d);nor.push(...nr)}
  const quad=(a,b,c,d,s)=>{if(a<0||b<0||c<0||d<0)return;s?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=g[id(i,j,k)]<0;
    if(a!==g[id(i+1,j,k)]<0)quad(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],a);
    if(a!==g[id(i,j+1,k)]<0)quad(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],a);
    if(a!==g[id(i,j,k+1)]<0)quad(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],a)}
  return{pos,nor,idx}}

/* --- Huesos (planos: cada uno recibe posición y giro absolutos) --- */
const REST={pelvis:[0,HIP,0],spine:[0,HIP+.10,0],chest:[0,HIP+.27,0],neck:[0,HIP+.50,-.01],head:[0,HIP+.61,.005]};
for(const[s,k]of[['L',1],['R',-1]]){const m=p=>[p[0]*k,p[1],p[2]];
  Object.assign(REST,{['clav'+s]:[.03*k,SY-.005,0],['ua'+s]:m(S0),['del'+s]:m(S0),['cod'+s]:m(E0),['glu'+s]:[HX*k,HIP,0],['rod'+s]:[HX*k,HIP-THI,0],['fa'+s]:m(E0),['hand'+s]:m(W0),['th'+s]:[HX*k,HIP,0],['sh'+s]:[HX*k,HIP-THI,0],['ft'+s]:[HX*k,.08,0],['toe'+s]:[HX*k,.02,.115]})}
const EJE={},DEDO={d1:[0,.086,.002],d2:[0,.124,.006],pu:[-.028,.024,.007],p2:[-.054,.062,.014]}; // articulaciones de la mano, en coordenadas de la mano
const manoM=k=>{const Y=V(A0[0]*k,A0[1],0),Z=V(-.6428*k,-.766,0);return new THREE.Matrix4().makeBasis(Y.clone().cross(Z),Y,Z)};
for(const[s,k]of[['L',1],['R',-1]]){const M=manoM(k);EJE[s]=[V(1,0,0).applyMatrix4(M),V(.35,.62*k,.7*k).normalize().multiplyScalar(k).applyMatrix4(M)];
  for(const d in DEDO){const v=V(DEDO[d][0]*k,DEDO[d][1],DEDO[d][2]).applyMatrix4(M);REST[d+s]=[v.x+W0[0]*k,v.y+W0[1],v.z+W0[2]]}}
const NAMES=Object.keys(REST),BI=Object.fromEntries(NAMES.map((n,i)=>[n,i])),bones=NAMES.map(()=>new THREE.Bone());
const inv=NAMES.map(n=>new THREE.Matrix4().makeTranslation(-REST[n][0],-REST[n][1],-REST[n][2])),skel=new THREE.Skeleton(bones,inv);
const root=new THREE.Group();bones.forEach((b,i)=>{b.position.set(...REST[NAMES[i]]);root.add(b)});

function weights(x,y,z,pierna=1){
  const s=x>=0?'L':'R',ax=Math.abs(x),w={},dx=ax-SX,dy=y-SY,al=dx*A0[0]+dy*A0[1],pe=dx*.6428+dy*.766;
  let arm=sm(-.065,.105,al)*(q=>sm(-.16+.04*q,-.068+.085*q,pe))(1-sm(-.03,.15,al));
  if(arm>0){const e=sm(UA-.055,UA+.055,al),h=2*Math.min(arm,1-arm),u=arm-h/2;w['del'+s]=h;w['ua'+s]=u*Math.max(0,1-2*e);w['cod'+s]=u*2*Math.min(e,1-e);w['fa'+s]=u*Math.max(0,2*e-1);arm=arm+h/2}
  let r=1-arm;
  const yc=.905-.06*(1-sm(.01,.07,ax)),leg=(1-sm(yc-.10,yc+.085,y))*pierna;
  if(leg>0){const k=1-sm(.435,.565,y),h=2*Math.min(leg,1-leg),u=leg-h/2;w['glu'+s]=r*h;w['th'+s]=r*u*Math.max(0,1-2*k);w['rod'+s]=r*u*2*Math.min(k,1-k);w['sh'+s]=r*u*Math.max(0,2*k-1);r*=1-u-h}
  const a=sm(.97,1.10,y),b=sm(1.12,1.28,y),n=sm(1.45,1.50,y)*(1-sm(.05,.09,ax)),c=sm(.05,.16,ax)*sm(1.29,1.40,y)*(1-n);
  w.pelvis=r*(1-a);w.spine=r*a*(1-b);w.chest=r*b*(1-n)*(1-c);w['clav'+s]=(w['clav'+s]||0)+r*b*(1-n)*c;w.neck=r*n;return w}
function geometry(m,wf,rest){
  const n=m.pos.length/3,si=new Uint16Array(n*4),sw=new Float32Array(n*4),g=new THREE.BufferGeometry();
  for(let i=0;i<n;i++){const l=Object.entries(wf(m.pos[i*3],m.pos[i*3+1],m.pos[i*3+2])).filter(e=>e[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4),t=l.reduce((a,e)=>a+e[1],0);l.forEach((e,j)=>{si[i*4+j]=BI[e[0]];sw[i*4+j]=e[1]/t})}
  g.setAttribute('position',new THREE.Float32BufferAttribute(m.pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(m.nor,3));
  g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setIndex(m.idx);return g}

/* --- Materiales: color de la lámina proyectado de frente, de lado y por detrás, con los músculos por encima --- */
const mus=new Float32Array(8),UVP={"hf":[0.0019531,-0.6015625,0.002079,-0.2182952],"hs":[0.0017103,-1.2057644,0.0018204,-0.1911414],"tf":[0.0007819,0.452975,0.0008316,-0.2453222],"tb":[0.0007819,-1.1157546,0.0008316,0.1850312],"hb":[0.0012207,-1.5878906,0.0012981,0.294052],"z":[0.001709,-1.0249023,0.0018191,-1.8890333],"sf":[0.0007819,-0.1837437,0.0008316,0.2058212],"sb":[0.0007819,-0.8725905,0.0008316,0.2058212]};
const vacio=new THREE.DataTexture(new Uint8Array([200,200,200,255]),1,1);vacio.needsUpdate=true;
const U={mus:{value:mus},hot:{value:new THREE.Color('#ee3d1f')},atlas:{value:vacio},listo:{value:0},ojo:{value:0}};
if(textura)new THREE.TextureLoader().load(textura,t=>{t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.anisotropy=4;U.atlas.value=t;U.listo.value=1},undefined,()=>{});
const uvDe=(n,X,Y)=>{const q=UVP[n];return[X*q[0]+q[1],Y*q[2]+q[3]]};
// modo 0: color liso, 1: frente y espalda, 2: cabeza (frente, lado y espalda), 3: zapatilla (de lado)
function material(color,modo,extra='',rough=.7){const m=new THREE.MeshStandardMaterial({roughness:rough,metalness:0,color});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 uvF;attribute vec2 uvB;attribute vec2 uvS;varying vec2 vF;varying vec2 vB;varying vec2 vS;varying vec3 vR;varying vec3 vNo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;vNo=normal;vF=uvF;vB=uvB;vS=uvS;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vF;varying vec2 vB;varying vec2 vS;varying vec3 vR;varying vec3 vNo;uniform float mus[8];uniform vec3 hot;uniform sampler2D atlas;uniform float listo;uniform float ojo;
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 u=b-a;float t=clamp(dot(p-a,u)/dot(u,u),0.,1.);return 1.-smoothstep(r*.72,r*1.08,length(p-a-u*t));}`).replace('#include <color_fragment>',`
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
const skin=material(PIEL,0),bodyMat=material(PIEL,0,CALC),topMat=material('#e2e2e2',1,'float ma=smoothstep(-.07,.04,al)*smoothstep(-.11,-.06,pe);c=mix(c,vec3(.77),ma);if(arm&&abs(al-.140)<.0014)c*=.90;if(length(vec3(q.x,(q.y-1.490)*1.15,(q.z-.028)*.8))<.090)c*=.93;',.85),shortMat=material('#2d4e60',1,'',.85),headMat=material(PIEL,2,'c=mix(diffuseColor.rgb,c,smoothstep(1.475,1.51,q.y));',.62),shoeMat=material('#2f5668',3,'',.75);
const parts=[],add=(g,m)=>{const o=new THREE.SkinnedMesh(g,m);o.bind(skel,new THREE.Matrix4());o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;root.add(o);parts.push(o);return o};
function pintar(g,f){const p=g.attributes.position,n=p.count,a=['uvF','uvB','uvS'].map(()=>new Float32Array(n*2));for(let i=0;i<n;i++){const r=f?f(p.getX(i),p.getY(i),p.getZ(i)):[];a.forEach((v,j)=>{if(r[j]){v[i*2]=r[j][0];v[i*2+1]=r[j][1]}})}
  ['uvF','uvB','uvS'].forEach((k,j)=>g.setAttribute(k,new THREE.BufferAttribute(a[j],2)));return g}
const suave=f=>(x,y,z)=>f(Math.sqrt(x*x+.00004)-.002,y,z);
add(pintar(geometry(mesh(suave((x,y,z)=>sdf(BODY,x,y,z)),[-.665,.005,-.12],[.665,1.65,.12],.0133),weights)),bodyMat);
add(pintar(geometry(mesh(suave(corto),[-.235,.575,-.165],[.235,1.01,.15],.0118),weights),(x,y)=>[uvDe('sf',387.5+x*PX,Math.max(738,py(y))),uvDe('sb',1580-x*PX,Math.max(738,py(y)))]),shortMat);
add(pintar(geometry(mesh(suave(camiseta),[-.40,.885,-.155],[.40,1.51,.15],.0108),(x,y,z)=>weights(x,y,z,.35)),(x,y)=>[uvDe('tf',387+clamp(x*PX,-116,116),Math.min(712,py(y))),uvDe('tb',1580-clamp(x*PX,-116,116),Math.min(712,py(y)))]),topMat);
add(pintar(geometry(mesh(cabeza,[-.105,1.385,-.115],[.105,1.765,.145],.0056),(x,y)=>({head:sm(1.50,1.56,y),neck:1-sm(1.50,1.56,y)})),(x,y,z)=>[uvDe('hf',388+x*PX,py(y)),uvDe('hb',1580-x*PX,py(y)),uvDe('hs',CB-z*PX,py(y))]),headMat);
function handGeo(k){const m=mesh((x,y,z)=>sdf(HAND,x*k,y,z),[-.085,-.062,-.034],[.085,.185,.04],.0048),w=REST['hand'+(k>0?'L':'R')];
  const L=k>0?'L':'R',M=manoM(k),p=V(),n=m.pos.length/3,W=[];
  for(let i=0;i<n;i++){const x=m.pos[i*3]*k,y=m.pos[i*3+1],t=sm(-.030,-.040,x)*(1-sm(.078,.09,y)*sm(-.05,-.04,x)),d=(1-t)*sm(.074,.098,y),e=sm(.112,.136,y),f=sm(.050,.072,y);
    W.push({['hand'+L]:(1-t)*(1-sm(.074,.098,y)),['d1'+L]:d*(1-e),['d2'+L]:d*e,['pu'+L]:t*(1-f),['p2'+L]:t*f})}
  // de coordenadas de la mano a la postura de reposo
  for(let i=0;i<m.pos.length;i+=3){p.set(m.pos[i],m.pos[i+1],m.pos[i+2]).applyMatrix4(M);m.pos[i]=p.x+w[0];m.pos[i+1]=p.y+w[1];m.pos[i+2]=p.z+w[2];p.set(m.nor[i],m.nor[i+1],m.nor[i+2]).applyMatrix4(M);m.nor[i]=p.x;m.nor[i+1]=p.y;m.nor[i+2]=p.z}
  let i=0;return geometry(m,()=>W[i++])}
for(const[s,k]of[['L',1],['R',-1]]){add(pintar(handGeo(k)),skin);
  const m=mesh(zapato,[-.066,-.092,-.098],[.066,.062,.226],.0066);
  for(let i=0;i<m.pos.length;i+=3){m.pos[i]+=HX*k;m.pos[i+1]+=.08}
  add(pintar(geometry(m,(x,y,z)=>{const t=sm(.095,.135,z);return{['ft'+s]:1-t,['toe'+s]:t}}),(x,y,z)=>[,,uvDe('z',ZA-z*PX,1378-(y+.0795-.08)*PX)]),shoeMat)}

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
// Hueso intermedio: gira la mitad que la articulación, así el doblez no se aplasta
const medio=(n,p,a,b)=>put(n,p,a.clone().slerp(b,.5));
function dedos(s,p,q,g){const w=REST['hand'+s],at=(n,o,a,b)=>a.clone().add(V(REST[n][0]-o[0],REST[n][1]-o[1],REST[n][2]-o[2]).applyQuaternion(b)),giro=(e,a)=>Qn().setFromAxisAngle(EJE[s][e],a);
  const a=at('d1'+s,w,p,q),qa=q.clone().multiply(giro(0,g*1.45)),b=at('d2'+s,REST['d1'+s],a,qa);put('d1'+s,a,qa);put('d2'+s,b,q.clone().multiply(giro(0,g*3.0)));
  const c=at('pu'+s,w,p,q),qc=q.clone().multiply(giro(1,g*.55)),d=at('p2'+s,REST['pu'+s],c,qc);put('pu'+s,c,qc);put('p2'+s,d,q.clone().multiply(giro(1,g*1.2)))}
/* Canales de una postura: 11 del tronco y 15 por lado (el último cierra la mano: 0 abierta, 1 puño) */
const NT=11,NS=15,info={},vida={aire:0};
const torso=c=>{const qp=eu(c[3],c[4],c[5]),qs=qp.clone().multiply(eu(c[6]*.45,c[7]*.45,c[8]*.45)),qc=qp.clone().multiply(eu(c[6],c[7],c[8])),p=V(c[0],c[1],c[2]);
  const a=p.clone().add(V(0,.10,0).applyQuaternion(qp)),b=a.clone().add(V(0,.17,0).applyQuaternion(qs));return{qp,qs,qc,p,a,b}};
function pose(c){
  const{qp,qs,qc,p,a,b}=torso(c);put('pelvis',p,qp);put('spine',a,qs);put('chest',b,qc);bones[BI.chest].scale.set(1+.010*vida.aire,1,1+.028*vida.aire);
  const n=b.clone().add(V(0,.23,-.01).applyQuaternion(qc)),qn=qc.clone().multiply(eu(c[9]*.45,c[10]*.45,0)),h=n.clone().add(V(0,.11,.015).applyQuaternion(qn));put('neck',n,qn);put('head',h,qc.clone().multiply(eu(c[9],c[10],0)));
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
    const qm=qa.clone().slerp(flat,clamp(mo,0,1));put('hand'+s,A.e,qm);dedos(s,A.e,qm,gr*(1-clamp(mo,0,1)));if(mo>.99)err=Math.max(err,A.e.distanceTo(T));low=Math.min(low,A.j.y);
  }
  info.err=err;info.low=Math.min(low,h.y-.02)}

/* ===== MOVIMIENTOS ===== */
const DEF={p:[0,.924,0],r:[0,0,0],s:[2,0,0],h:[0,0],f:[.10,.02,.11,0,7,1,.12],a:[9,8,.53],w:[.2,.024,.5],m:0,g:.22};
// k(tiempo 0..1, cambios sobre la base). f/a/w/m valen para los dos lados; fL, fR, aL... para uno
const chan=o=>{const g=(k,s)=>o[k+s]||o[k],v=[...o.p,...o.r,...o.s,...o.h];for(const s of'LR'){v.push(...g('f',s),...g('w',s),...g('a',s),o['m'+s]??o.m,o['g'+s]??o.g)}return v};
const cart=(x,y,z)=>{const d=[x-SX,y-.20,z],r=Math.hypot(...d);return[Math.atan2(d[0],-d[1])/R,Math.asin(d[2]/r)/R,r]};
const ank=(x,y,z,p,w=0,tb=0,kn=.12)=>{const c=Math.cos(p*R),s=Math.sin(p*R);return[x,y-.06*c-.115*s,z-.06*s+.115*c,p,w,tb,kn]};
// Tronco colocado para que los hombros queden en un punto dado (y, z)
const byShoulder=(r,s,y,z)=>{const c=[0,0,0,...r,...s,0,0],t=torso(c),q=t.b.add(V(0,.20,0).applyQuaternion(t.qc));return[0,y-q.y,z-q.z]};
const mv=(T,base,keys,x={})=>{const B={...DEF,...base},k=keys.map(([t,o])=>[t,chan({...B,...o})]);
  // Curva cíclica monótona: pasa suave por cada postura y no se pasa de largo
  const n=k.length,ts=k.map(q=>q[0]),C=k[0][1].length,M=k.map(()=>new Float32Array(C));
  for(let i=0;i<n;i++)for(let c=0;c<C;c++){const a=(i+n-1)%n,b=(i+1)%n,h0=(ts[i]-ts[a]+1)%1||1,h1=(ts[b]-ts[i]+1)%1||1,d0=(k[i][1][c]-k[a][1][c])/h0,d1=(k[b][1][c]-k[i][1][c])/h1;
    M[i][c]=d0*d1<=0?0:3*(h0+h1)/((2*h1+h0)/d0+(h1+2*h0)/d1)}
  // Desfase en segundos: la columna, los brazos libres y la cabeza siguen al tronco, no se mueven en bloque
  const ret=new Float32Array(C),dm=x.lag??1;for(let c=0;c<C;c++){const q=c<NT?-1:(c-NT)%NS;ret[c]=dm/T*(c>8&&c<NT?.07:c>5&&c<9?.025:q>=10&&q<13?.045:q===14?.06:0)}
  return{T,...x,ts,at(u0){const o=new Array(C);
    for(let c=0;c<C;c++){const u=(((u0-ret[c])%1)+1)%1;let i=n-1;for(let j=0;j<n;j++)if(ts[j]<=u)i=j;const b=(i+1)%n,h=(ts[b]-ts[i]+1)%1||1,t=((u-ts[i]+1)%1)/h,t2=t*t,t3=t2*t;
      o[c]=(2*t3-3*t2+1)*k[i][1][c]+(t3-2*t2+t)*h*M[i][c]+(3*t2-2*t3)*k[b][1][c]+(t3-t2)*h*M[b][c]}return o}}};
const swap=o=>{const q={...o};for(const k of['f','a','w','m','g']){const l=o[k+'L'],r=o[k+'R'];delete q[k+'L'];delete q[k+'R'];if(r!==undefined)q[k+'L']=r;if(l!==undefined)q[k+'R']=l}
  if(o.p)q.p=[-o.p[0],o.p[1],o.p[2]];if(o.r)q.r=[o.r[0],-o.r[1],-o.r[2]];if(o.s)q.s=[o.s[0],-o.s[1],-o.s[2]];if(o.h)q.h=[o.h[0],-o.h[1]];return q};
const twice=ks=>[...ks.map(([t,o])=>[t/2,o]),...ks.map(([t,o])=>[.5+t/2,swap(o)])];

// Plancha: apoyo en las puntas, cuerpo recto y hombros a la altura y
const plank=(y,z0=-.70,hip=0)=>{const ay=.145,az=z0+.035,L=THI+SHI+.47,s=(y-ay)/L,c=Math.sqrt(1-s*s);return{p:[0,ay+.85*s+hip,az+.85*c],r:[90-Math.asin(s)/R,0,0],s:[hip*60,0,0],h:[-22,0]}};
const PL={...plank(.585),f:[.10,.02,-.70,79,0,1,0],w:[.205,.024,.555],m:1,a:[8,85,.5]},PLb=(o={})=>({...PL,...o});
const LIE={p:[0,.105,0],r:[-90,0,0],s:[0,0,0],h:[8,0],f:[.11,.02,.50,0,3,0,.05],w:[.33,.03,.055],m:1};
const bri=(ang,s,f)=>{const r=[-90-ang,0,0],sp=[s,0,0];return{p:byShoulder(r,sp,.105,-.47),r,s:sp,h:[ang-s*.4+6,0],f}};
// Pierna estirada boca abajo, levantada a grados desde la cadera
const recta=(a,p)=>ank(.105,.118+.851*Math.sin(a*R),-.02-.851*Math.cos(a*R),p,0,0,0);
const PRO={p:[0,.115,-.02],r:[90,0,0],s:[0,0,0],h:[-14,0],f:recta(-2.6,160),a:[7,178,.55],g:.08};
const HIPS=cart(.185,-.155,.045),EAR=cart(.115,.375,.035);
const M={
jack:mv(1.12,{f:[.085,.02,.11,0,7,1,.1],g:.12},[
 [0,{p:[0,.882,-.015],r:[6,0,0],s:[4,0,0],a:[7,10,.52]}],
 [.14,{p:[0,.998,0],r:[1,0,0],s:[-1,0,0],f:[.17,.052,.09,46,8,.3,.1],a:[62,8,.53]}],
 [.29,{p:[0,.905,0],r:[2,0,0],s:[-3,0,0],f:[.33,.022,.10,15,14,1,.1],a:[150,6,.53]}],
 [.41,{p:[0,.842,-.02],r:[7,0,0],s:[2,0,0],h:[-4,0],f:[.33,.02,.11,0,14,1,.3],a:[168,8,.545]}],
 [.56,{p:[0,.985,0],r:[1,0,0],s:[-2,0,0],f:[.22,.052,.09,46,10,.3,.1],a:[112,6,.54]}],
 [.76,{p:[0,.94,0],r:[2,0,0],f:[.09,.022,.10,17,7,1,.1],a:[22,8,.53]}]],{cam:[28,8],box:[1.0,2.15,1.0]}),
side:mv(2.6,{f:[.09,.02,.11,0,7,1,.1],g:.12},twice([
 [0,{p:[0,.922,0]}],[.22,{p:[.10,.925,0],r:[0,0,-1],fL:[.27,.07,.11,12,9,1,.1],a:[70,8,.54]}],
 [.46,{p:[.17,.892,-.012],r:[2,0,0],s:[-2,0,-2],fL:[.42,.02,.11,0,12,1,.25],a:[162,6,.545]}],[.58,{p:[.172,.884,-.015],r:[3,0,0],s:[-3,0,-2],fL:[.42,.02,.11,0,12,1,.25],a:[166,6,.55]}],
 [.80,{p:[.07,.922,0],r:[0,0,1],fL:[.25,.06,.11,12,9,1,.1],a:[64,8,.54]}]]),{cam:[24,8],box:[1.3,2.1,1.0]}),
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
climb:mv(1.2,PLb({}),twice([
 [0,{p:[0,PL.p[1]+.030,PL.p[2]],s:[7,0,0],fL:ank(.11,.165,.09,58,0,0,.18),fR:PL.f}],[.14,{p:[0,PL.p[1]+.026,PL.p[2]],s:[8,0,0],fL:ank(.11,.175,.115,58,0,0,.18),fR:PL.f}],
 [.36,{p:[0,PL.p[1]+.045,PL.p[2]-.008],s:[8,0,0],fL:ank(.115,.165,-.30,68,0,.1,.22),fR:PL.f}],[.55,{p:[0,PL.p[1]+.035,PL.p[2]-.004],s:[7,0,0],fL:PL.f,fR:[.10,.03,-.685,78,0,1,.03]}],
 [.76,{p:[0,PL.p[1]+.045,PL.p[2]-.004],s:[8,0,0],fL:PL.f,fR:ank(.115,.18,-.27,68,0,.1,.22)}]]),{cam:[62,14],box:[1.95,.95,1.95],y:.32}),
superman:mv(3.6,PRO,[
 [0,{}],[.08,{s:[2,0,0]}],[.22,{s:[-12,0,0],h:[-12,0],f:recta(8.5,164),a:[7,180,.55]}],[.36,{p:[0,.120,-.02],s:[-25,0,0],h:[-9,0],f:recta(15.5,170),a:[7,183,.55]}],[.60,{p:[0,.121,-.02],s:[-27,0,0],h:[-8,0],f:recta(16.5,172),a:[7,184,.55]}],[.76,{s:[-13,0,0],h:[-12,0],f:recta(9,165),a:[7,180,.55]}],[.92,{}]],{cam:[66,14],box:[2.25,.8,2.25],y:.18}),
bike:mv(3.0,{...LIE,p:[0,.115,-.02],s:[33,0,0],h:[14,0],m:0,a:EAR,g:.18},[
 [0,{p:[.012,.117,-.02],r:[-90,0,3],s:[38,27,0],h:[14,-6],fL:ank(.09,.44,.25,-16),fR:ank(.10,.255,.818,30)}],[.10,{p:[.012,.117,-.02],r:[-90,0,3],s:[38,29,0],h:[14,-6],fL:ank(.09,.445,.245,-16),fR:ank(.10,.25,.82,32)}],
 [.27,{s:[32,0,0],fL:ank(.09,.50,.60,4),fR:ank(.10,.33,.52,2)}],[.50,{p:[-.012,.117,-.02],r:[-90,0,-3],s:[38,-27,0],h:[14,6],fL:ank(.10,.255,.818,30),fR:ank(.09,.44,.25,-16)}],[.60,{p:[-.012,.117,-.02],r:[-90,0,-3],s:[38,-29,0],h:[14,6],fL:ank(.10,.25,.82,32),fR:ank(.09,.445,.245,-16)}],
 [.77,{s:[32,0,0],fL:ank(.10,.33,.52,2),fR:ank(.09,.50,.60,4)}]],{cam:[58,20],box:[1.75,.95,1.75],y:.28,z:.1}),
burpee:(()=>{const hw=[.20,.024,.46],zf=-.79,pk={...plank(.585,zf),f:[.10,.02,zf,79,0,1,0],w:hw,m:1,a:[8,85,.5]};
 const cr={p:[0,.40,-.10],r:[68,0,0],s:[14,0,0],h:[-34,0],f:[.13,.02,.10,24,12,1,.35],w:hw,m:1,a:[8,95,.5]};
 return mv(4.4,{},[[0,{a:[9,10,.53]}],[.09,{p:[0,.70,-.13],r:[40,0,0],s:[8,0,0],h:[-14,0],f:[.12,.02,.11,6,10,1,.3],a:[8,75,.5],w:hw,m:.25}],[.17,cr],[.20,cr],
 [.25,{...pk,p:[0,.615,.0],r:[92,0,0],s:[6,0,0],h:[-28,0],f:ank(.11,.20,-.54,66,2,.2,.12)}],[.30,{...pk,p:[0,pk.p[1]-.012,pk.p[2]]}],[.40,pk],
 [.465,{...pk,p:[0,.62,-.02],r:[92,0,0],s:[12,0,0],h:[-30,0],f:ank(.12,.19,-.42,58,6,.2,.2)}],[.52,cr],[.55,cr],
 [.63,{p:[0,.70,-.15],r:[36,0,0],s:[4,0,0],h:[-12,0],f:[.12,.02,.11,4,10,1,.3],a:[8,20,.5],w:hw}],[.715,{p:[0,1.02,0],f:[.11,.06,.09,55,6,.2,.05],s:[-3,0,0],a:[10,150,.53],w:hw}],[.765,{p:[0,1.10,0],f:[.11,.14,.09,58,6,0,.05],s:[-4,0,0],a:[9,172,.54],w:hw}],
 [.83,{p:[0,.95,0],f:[.12,.024,.10,34,8,.9,.1],a:[12,130,.53],w:hw}],[.88,{p:[0,.83,-.05],r:[11,0,0],f:[.12,.02,.11,0,9,1,.25],a:[12,45,.52],w:hw}],[.96,{a:[9,12,.53]}]],{cam:[58,10],box:[2.0,2.35,2.0],y:1.0,z:-.12})})(),
burpee2:(()=>{const hw=[.20,.024,.46],zf=-.79,pk={...plank(.585,zf),f:[.10,.02,zf,79,0,1,0],w:hw,m:1,a:[8,85,.5]},cr={p:[0,.40,-.10],r:[68,0,0],s:[14,0,0],h:[-34,0],f:[.13,.02,.10,24,12,1,.35],w:hw,m:1,a:[8,95,.5]};
 const mid={p:[0,.53,-.12],r:[78,0,0],s:[6,0,0],h:[-26,0],w:hw,m:1};
 return mv(6.6,{},[[0,{}],[.09,{p:[0,.70,-.13],r:[40,0,0],s:[8,0,0],h:[-14,0],f:[.12,.02,.11,6,10,1,.3],a:[8,75,.5],w:hw,m:.25}],[.17,cr],[.20,cr],
 [.25,{...mid,f:cr.f,fL:ank(.11,.20,-.42,62,2,.3,.1)}],[.30,{...mid,p:[0,.50,-.05],f:cr.f,fL:pk.f}],[.35,{...mid,p:[0,.51,.0],r:[74,0,0],fL:pk.f,fR:ank(.11,.20,-.42,62,2,.3,.1)}],[.41,pk],[.48,pk],
 [.53,{...mid,p:[0,.51,.0],r:[74,0,0],fR:pk.f,fL:ank(.12,.21,-.35,58,4,.3,.15)}],[.585,{...mid,p:[0,.50,-.05],fR:pk.f,fL:cr.f}],[.635,{...mid,fL:cr.f,fR:ank(.12,.21,-.35,58,4,.3,.15)}],[.69,cr],[.71,cr],
 [.78,{p:[0,.70,-.15],r:[36,0,0],s:[4,0,0],h:[-12,0],f:[.12,.02,.11,0,10,1,.3],a:[8,40,.5],w:hw}],[.87,{p:[0,.92,0],s:[-3,0,0],a:[9,165,.54],w:hw}],[.91,{p:[0,.92,0],s:[-3,0,0],a:[9,172,.54],w:hw}],[.97,{a:[9,40,.53]}]],{cam:[58,10],box:[2.0,2.2,2.0],y:.95,z:-.12})})(),
march:mv(1.7,{a:[8,0,.49]},twice([
 [0,{p:[-.02,.918,0],fL:ank(.10,.50,.27,18,4),aL:[8,-28,.47],aR:[8,52,.42]}],[.10,{p:[-.02,.918,0],fL:ank(.10,.52,.28,18,4),aL:[8,-30,.47],aR:[8,55,.42]}],
 [.42,{p:[0,.90,0],fL:[.10,.03,.12,6,6,1,.1],fR:[.10,.022,.11,16,6,1,.1]}],[.62,{p:[.015,.91,0],fR:ank(.10,.24,.06,30,5),aL:[8,18,.47],aR:[8,10,.47]}]]),{cam:[48,8],box:[1.1,1.9,1.1]}),
arms:mv(2.6,{f:[.14,.02,.11,0,9,1,.1]},[0,.125,.25,.375,.5,.625,.75,.875].map((t,i)=>[t,{a:[[8,5,.53],[40,-26,.53],[88,-30,.53],[138,-18,.53],[172,6,.54],[150,42,.53],[88,48,.53],[34,36,.53]][i],p:[0,.916,0],s:[2+[0,-3,-5,-5,-2,1,2,1][i],0,0]}]),{cam:[32,8],box:[1.6,2.15,1.2]}),
half:mv(2.6,{f:[.16,.02,.11,0,12,1,.28],a:[4,60,.40]},[[0,{}],[.08,{}],[.45,{p:[0,.72,-.15],r:[26,0,0],s:[-2,0,0],h:[-12,0],a:[4,80,.40]}],[.52,{p:[0,.72,-.15],r:[26,0,0],s:[-2,0,0],h:[-12,0],a:[4,80,.40]}],[.90,{}]],{cam:[48,8],box:[1.1,1.85,1.1]}),
fold:mv(6,{f:[.11,.02,.11,0,5,1,.1]},[[0,{p:[0,.90,-.12],r:[88,0,0],s:[42,0,0],h:[16,0],a:[5,128,.52]}],[.5,{p:[0,.902,-.13],r:[93,0,0],s:[46,0,0],h:[20,0],a:[5,136,.53]}]],{cam:[68,8],box:[1.4,1.4,1.4],y:.55}),
hipL:mv(10,{a:HIPS},twice([[0,{p:[-.01,.50,-.26],r:[-2,0,0],s:[0,0,0],fL:[.11,.02,-.95,66,2,1,.02],fR:[.11,.02,.11,0,4,1,.05]}],[.30,{p:[-.01,.455,-.20],r:[-6,0,0],s:[-5,0,-7],aL:[172,8,.54],fL:[.11,.02,-.95,72,2,1,.02],fR:[.11,.02,.11,0,4,1,.05]}],[.74,{p:[-.01,.46,-.20],r:[-6,0,0],s:[-6,0,-10],aL:[176,8,.545],fL:[.11,.02,-.95,72,2,1,.02],fR:[.11,.02,.11,0,4,1,.05]}],[.90,{p:[0,.80,-.18],r:[6,0,0],aL:[60,20,.50],fL:[.11,.02,-.62,46,3,1,.04],fR:[.11,.02,.11,0,4,1,.05]}]]),{cam:[64,8],box:[1.5,2.0,1.7],z:-.25}),
child:mv(6,{f:ank(.13,.068,-.515,176,0,0,.42),w:[.19,.03,.60],m:1},[[0,{p:[0,.235,-.455],r:[88,0,0],s:[24,0,0],h:[2,0]}],[.5,{p:[0,.226,-.47],r:[90,0,0],s:[25,0,0],h:[4,0]}]],{cam:[64,14],box:[1.6,.8,1.6],y:.2}),
rest:mv(3.6,{f:[.13,.02,.11,0,10,1,.1],a:HIPS},[[0,{s:[2,0,0]}],[.45,{p:[0,.919,0],s:[-2,0,0],h:[-3,0]}]],{cam:[24,8],box:[1.0,1.95,1.0]})};

/* --- Cambio de un ejercicio a otro: pasa por posturas intermedias creíbles --- */
const AGACHADO=chan({...DEF,p:[0,.40,-.10],r:[66,0,0],s:[14,0,0],h:[-30,0],f:[.13,.02,.10,24,12,1,.35],w:[.20,.024,.46],m:1,a:[8,95,.5]}),
 SENTADO=chan({...DEF,p:[0,.125,-.10],r:[-24,0,0],s:[22,0,0],h:[2,0],f:[.12,.02,.48,0,6,1,.15],w:[.24,.03,-.30],m:0,a:[16,-28,.50]});
const clase=c=>c[3]<-45?'boca arriba':c[3]>60&&c[1]<.34&&c[6]<15?'boca abajo':c[3]>60&&c[1]<.6?'manos en el suelo':'de pie';
const PLANCHA=chan({...DEF,...PL});
const VIA={'de pie>boca abajo':[AGACHADO,PLANCHA],'manos en el suelo>boca abajo':[PLANCHA],'boca abajo>boca arriba':[PLANCHA,AGACHADO,SENTADO],'de pie>manos en el suelo':[AGACHADO],'de pie>boca arriba':[AGACHADO,SENTADO],'manos en el suelo>boca arriba':[AGACHADO,SENTADO]};
// Si una rodilla o un codo fuera a hundirse en el suelo, sube la cadera lo justo
const aSalvo=o=>{for(let i=0;i<4;i++){pose(o);const f=.03-info.low;if(f<=0)break;o[1]+=f*1.4}return o};
function cambio(de,a){const x=clase(de),y=clase(a),via=VIA[x+'>'+y]||[...(VIA[y+'>'+x]||[])].reverse();
  const mezcla=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
  if(!via.length){const pasos=x==='de pie'&&y==='de pie';
    return{T:pasos?.9:.8,at(t,fin){const e=t*t*t*(t*(t*6-15)+10),o=mezcla(de,fin,e);
      // De pie: primero un pie y después el otro, en vez de resbalar
      if(pasos)for(const[i,t0]of[[NT,0],[NT+NS,.42]]){const g=Math.hypot(fin[i]-de[i],fin[i+2]-de[i+2]);if(g<.02)continue;const k=sm(t0,t0+.58,t);for(let j=0;j<7;j++)o[i+j]=de[i+j]+(fin[i+j]-de[i+j])*k;o[i+1]+=Math.min(.07,g*.4)*Math.sin(Math.PI*k)}
      return t<1?aSalvo(o):o}}}
  const P=[de,...via,null],n=P.length-1;
  return{T:.75*n+.1,at(t,fin){P[n]=fin;const w=Math.min(t,.99999)*n,i=Math.floor(w),u=w-i,v=u*u,z=v*u,m=(j,c)=>{if(j<=0||j>=n)return 0;const l=P[j][c]-P[j-1][c],r=P[j+1][c]-P[j][c];return l*r<=0?0:2*l*r/(l+r)};
    const o=fin.map((_,c)=>(2*z-3*v+1)*P[i][c]+(z-2*v+u)*m(i,c)+(3*v-2*z)*P[i+1][c]+(z-v)*m(i+1,c));return t<1?aSalvo(o):o}}}
/* --- Señales de vida: respira (más rápido con esfuerzo) y parpadea --- */
let resp=0,ojos=2;
function vivir(dt,esfuerzo=0){resp+=dt*(.24+.30*esfuerzo);vida.aire=Math.sin(resp*2*Math.PI)*(.7+.5*esfuerzo);ojos-=dt;if(ojos<-.16)ojos=1.8+Math.random()*3.4;U.ojo.value=ojos<0?Math.sin(-ojos/.16*Math.PI):0}
pose(M.rest.at(0));
return{root,M,pose,info,mus,U,parts,cambio,vivir}}
