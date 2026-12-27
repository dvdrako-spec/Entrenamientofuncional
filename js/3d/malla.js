/* Convierte las superficies de anatomia.js en mallas con huesos. Sin THREE ni DOM: se ejecuta en malla.worker.js.
   Cada pieza (piel, ropa, cabeza, manos, zapatillas) es una superficie cerrada. */
import{HIP,HX,THI,SX,SY,UA,A0,S0,E0,W0,PX,CB,ZA,BODY,HAND,py,clamp,sm,sdf,suave,corto,camiseta,cabeza,zapato,uvDe}from'./anatomia.js';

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
export const REST={pelvis:[0,HIP,0],spine:[0,HIP+.10,0],chest:[0,HIP+.27,0],neck:[0,HIP+.50,-.01],head:[0,HIP+.61,.005]};
for(const[s,k]of[['L',1],['R',-1]]){const m=p=>[p[0]*k,p[1],p[2]];
  Object.assign(REST,{['clav'+s]:[.03*k,SY-.005,0],['ua'+s]:m(S0),['del'+s]:m(S0),['cod'+s]:m(E0),['glu'+s]:[HX*k,HIP,0],['rod'+s]:[HX*k,HIP-THI,0],['fa'+s]:m(E0),['hand'+s]:m(W0),['th'+s]:[HX*k,HIP,0],['sh'+s]:[HX*k,HIP-THI,0],['ft'+s]:[HX*k,.08,0],['toe'+s]:[HX*k,.02,.115]})}
/* Mano: ejes propios (X a lo ancho, Y hacia los dedos, Z hacia la palma) en la postura de reposo, y sus articulaciones */
const ejesMano=k=>{const Y=[A0[0]*k,A0[1],0],Z=[-.6428*k,-.766,0],X=[Y[1]*Z[2]-Y[2]*Z[1],Y[2]*Z[0]-Y[0]*Z[2],Y[0]*Z[1]-Y[1]*Z[0]];return(a,b,c)=>[0,1,2].map(j=>X[j]*a+Y[j]*b+Z[j]*c)};
const DEDO={d1:[0,.086,.002],d2:[0,.124,.006],pu:[-.028,.024,.007],p2:[-.054,.062,.014]};
export const EJE={}; // ejes de giro de los dedos y del pulgar
for(const[s,k]of[['L',1],['R',-1]]){const g=ejesMano(k),n=Math.hypot(.35,.62,.7);EJE[s]=[g(1,0,0),g(.35*k/n,.62/n,.7/n)];
  for(const d in DEDO){const v=g(DEDO[d][0]*k,DEDO[d][1],DEDO[d][2]);REST[d+s]=[v[0]+W0[0]*k,v[1]+W0[1],v[2]+W0[2]]}}
export const NAMES=Object.keys(REST),BI=Object.fromEntries(NAMES.map((n,i)=>[n,i]));

function weights(x,y,z,pierna=1){
  const s=x>=0?'L':'R',ax=Math.abs(x),w={},dx=ax-SX,dy=y-SY,al=dx*A0[0]+dy*A0[1],pe=dx*.6428+dy*.766;
  let arm=sm(-.065,.105,al)*(q=>sm(-.16+.04*q,-.068+.085*q,pe))(1-sm(-.03,.15,al));
  if(arm>0){const e=sm(UA-.055,UA+.055,al),h=2*Math.min(arm,1-arm),u=arm-h/2;w['del'+s]=h;w['ua'+s]=u*Math.max(0,1-2*e);w['cod'+s]=u*2*Math.min(e,1-e);w['fa'+s]=u*Math.max(0,2*e-1);arm=arm+h/2}
  let r=1-arm;
  const yc=.905-.06*(1-sm(.01,.07,ax)),leg=(1-sm(yc-.10,yc+.085,y))*pierna;
  if(leg>0){const k=1-sm(.435,.565,y),h=2*Math.min(leg,1-leg),u=leg-h/2;w['glu'+s]=r*h;w['th'+s]=r*u*Math.max(0,1-2*k);w['rod'+s]=r*u*2*Math.min(k,1-k);w['sh'+s]=r*u*Math.max(0,2*k-1);r*=1-u-h}
  const a=sm(.97,1.10,y),b=sm(1.12,1.28,y),n=sm(1.45,1.50,y)*(1-sm(.05,.09,ax)),c=sm(.05,.16,ax)*sm(1.29,1.40,y)*(1-n);
  w.pelvis=r*(1-a);w.spine=r*a*(1-b);w.chest=r*b*(1-n)*(1-c);w['clav'+s]=(w['clav'+s]||0)+r*b*(1-n)*c;w.neck=r*n;return w}
/* Huesos y pesos de cada vértice, y colores proyectados: solo listas de números */
function pieza(id,m,wf,uv){
  const n=m.pos.length/3,skinIndex=new Uint16Array(n*4),skinWeight=new Float32Array(n*4),uvs=[0,1,2].map(()=>new Float32Array(n*2));
  for(let i=0;i<n;i++){const x=m.pos[i*3],y=m.pos[i*3+1],z=m.pos[i*3+2];
    const l=Object.entries(wf(x,y,z)).filter(e=>e[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4),t=l.reduce((a,e)=>a+e[1],0);
    l.forEach((e,j)=>{skinIndex[i*4+j]=BI[e[0]];skinWeight[i*4+j]=e[1]/t});
    const q=uv?uv(Math.fround(x),Math.fround(y),Math.fround(z)):[];uvs.forEach((v,j)=>{if(q[j]){v[i*2]=q[j][0];v[i*2+1]=q[j][1]}})}
  return{id,position:new Float32Array(m.pos),normal:new Float32Array(m.nor),index:new Uint32Array(m.idx),skinIndex,skinWeight,uvF:uvs[0],uvB:uvs[1],uvS:uvs[2]}}
function mano(k){const s=k>0?'L':'R',m=mesh((x,y,z)=>sdf(HAND,x*k,y,z),[-.085,-.062,-.034],[.085,.185,.04],.0048),w=REST['hand'+s],W=[],g=ejesMano(k);
  for(let i=0;i<m.pos.length;i+=3){
    const x=m.pos[i]*k,y=m.pos[i+1],t=sm(-.030,-.040,x)*(1-sm(.078,.09,y)*sm(-.05,-.04,x)),d=(1-t)*sm(.074,.098,y),e=sm(.112,.136,y),f=sm(.050,.072,y);
    W.push({['hand'+s]:(1-t)*(1-sm(.074,.098,y)),['d1'+s]:d*(1-e),['d2'+s]:d*e,['pu'+s]:t*(1-f),['p2'+s]:t*f});
    // de coordenadas de la mano a la postura de reposo
    g(x*k,y,m.pos[i+2]).forEach((v,j)=>{m.pos[i+j]=v+w[j]});g(m.nor[i],m.nor[i+1],m.nor[i+2]).forEach((v,j)=>{m.nor[i+j]=v})}
  let i=0;return pieza('mano'+s,m,()=>W[i++])}
function zapatilla(k){const s=k>0?'L':'R',m=mesh(zapato,[-.066,-.092,-.098],[.066,.062,.226],.0066);
  for(let i=0;i<m.pos.length;i+=3){m.pos[i]+=HX*k;m.pos[i+1]+=.08}
  return pieza('zapatilla'+s,m,(x,y,z)=>{const t=sm(.095,.135,z);return{['ft'+s]:1-t,['toe'+s]:t}},(x,y,z)=>[,,uvDe('z',ZA-z*PX,1378-(y+.0795-.08)*PX)])}

export const generarMallas=()=>[
  pieza('piel',mesh(suave((x,y,z)=>sdf(BODY,x,y,z)),[-.665,.005,-.12],[.665,1.65,.12],.0133),weights),
  pieza('pantalon',mesh(suave(corto),[-.235,.575,-.165],[.235,1.01,.15],.0118),weights,(x,y)=>[uvDe('sf',387.5+x*PX,Math.max(738,py(y))),uvDe('sb',1580-x*PX,Math.max(738,py(y)))]),
  pieza('camiseta',mesh(suave(camiseta),[-.40,.885,-.155],[.40,1.51,.15],.0108),(x,y,z)=>weights(x,y,z,.35),(x,y)=>[uvDe('tf',387+clamp(x*PX,-116,116),Math.min(712,py(y))),uvDe('tb',1580-clamp(x*PX,-116,116),Math.min(712,py(y)))]),
  pieza('cabeza',mesh(cabeza,[-.105,1.385,-.115],[.105,1.765,.145],.0056),(x,y)=>({head:sm(1.50,1.56,y),neck:1-sm(1.50,1.56,y)}),(x,y,z)=>[uvDe('hf',388+x*PX,py(y)),uvDe('hb',1580-x*PX,py(y)),uvDe('hs',CB-z*PX,py(y))]),
  mano(1),zapatilla(1),mano(-1),zapatilla(-1)];
