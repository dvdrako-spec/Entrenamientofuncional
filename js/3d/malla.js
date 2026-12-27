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
  Object.assign(REST,{['clav'+s]:[.03*k,SY-.005,0],['ua'+s]:m(S0),['fa'+s]:m(E0),['hand'+s]:m(W0),['th'+s]:[HX*k,HIP,0],['sh'+s]:[HX*k,HIP-THI,0],['ft'+s]:[HX*k,.08,0],['toe'+s]:[HX*k,.02,.115]})}
export const NAMES=Object.keys(REST),BI=Object.fromEntries(NAMES.map((n,i)=>[n,i]));

function weights(x,y,z,pierna=1){
  const s=x>=0?'L':'R',ax=Math.abs(x),w={},dx=ax-SX,dy=y-SY,al=dx*A0[0]+dy*A0[1],pe=dx*.6428+dy*.766;
  const arm=sm(-.035,.075,al)*sm(-.115,-.06,pe);
  if(arm>0){const e=sm(UA-.04,UA+.04,al);w['ua'+s]=arm*(1-e);w['fa'+s]=arm*e}
  let r=1-arm;
  const yc=.905-.06*(1-sm(.01,.07,ax)),leg=(1-sm(yc-.085,yc+.075,y))*pierna;
  if(leg>0){const k=1-sm(.455,.545,y);w['th'+s]=r*leg*(1-k);w['sh'+s]=r*leg*k;r*=1-leg}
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
function mano(k){const s=k>0?'L':'R',m=mesh((x,y,z)=>sdf(HAND,x*k,y,z),[-.085,-.03,-.03],[.085,.185,.04],.0048),w=REST['hand'+s];
  // de coordenadas de la mano a la postura de reposo
  const Y=[A0[0]*k,A0[1],0],Z=[-.6428*k,-.766,0],X=[Y[1]*Z[2]-Y[2]*Z[1],Y[2]*Z[0]-Y[0]*Z[2],Y[0]*Z[1]-Y[1]*Z[0]];
  const girar=(l,i,o)=>{const[a,b,c]=[l[i],l[i+1],l[i+2]];for(let j=0;j<3;j++)l[i+j]=X[j]*a+Y[j]*b+Z[j]*c+o[j]};
  for(let i=0;i<m.pos.length;i+=3){girar(m.pos,i,w);girar(m.nor,i,[0,0,0])}
  return pieza('mano'+s,m,()=>({['hand'+s]:1}))}
function zapatilla(k){const s=k>0?'L':'R',m=mesh(zapato,[-.066,-.092,-.098],[.066,.062,.226],.0066);
  for(let i=0;i<m.pos.length;i+=3){m.pos[i]+=HX*k;m.pos[i+1]+=.08}
  return pieza('zapatilla'+s,m,(x,y,z)=>{const t=sm(.095,.135,z);return{['ft'+s]:1-t,['toe'+s]:t}},(x,y,z)=>[,,uvDe('z',ZA-z*PX,1378-(y+.0795-.08)*PX)])}

export const generarMallas=()=>[
  pieza('piel',mesh(suave((x,y,z)=>sdf(BODY,x,y,z)),[-.665,.005,-.12],[.665,1.65,.12],.0133),weights),
  pieza('pantalon',mesh(suave(corto),[-.235,.575,-.165],[.235,1.01,.15],.0118),weights,(x,y)=>[uvDe('sf',387.5+x*PX,py(y)),uvDe('sb',1580-x*PX,py(y))]),
  pieza('camiseta',mesh(suave(camiseta),[-.40,.885,-.155],[.40,1.51,.15],.0125),(x,y,z)=>weights(x,y,z,.35),(x,y)=>[uvDe('tf',387+x*PX,py(y)),uvDe('tb',1580-x*PX,py(y))]),
  pieza('cabeza',mesh(cabeza,[-.105,1.385,-.115],[.105,1.765,.145],.0056),(x,y)=>({head:sm(1.50,1.56,y),neck:1-sm(1.50,1.56,y)}),(x,y,z)=>[uvDe('hf',388+x*PX,py(y)),uvDe('hb',1580-x*PX,py(y)),uvDe('hs',CB-z*PX,py(y))]),
  mano(1),zapatilla(1),mano(-1),zapatilla(-1)];
