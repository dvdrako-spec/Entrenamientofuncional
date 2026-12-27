/* Herramientas para escribir movimientos: posturas clave, simetría y curva suave entre ellas.
   Canales de una postura: p cadera, r giro de la cadera, s espalda, h cabeza;
   f pie [x,y,z, punta, abre, dedos, rodilla], w mano apoyada [x,y,z], a brazo libre [abre, sube, largo], m cuánto apoya la mano (0 a 1), g cuánto se cierra la mano */
import{R,SX}from'./anatomia.js';
import{hombros,NT,NS}from'./cinematica.js';

export const DEF={p:[0,.924,0],r:[0,0,0],s:[2,0,0],h:[0,0],f:[.10,.02,.11,0,7,1,.12],a:[9,8,.53],w:[.2,.024,.5],m:0,g:.22};
// k(tiempo 0..1, cambios sobre la base). f/a/w/m valen para los dos lados; fL, fR, aL... para uno
export const chan=o=>{const g=(k,s)=>o[k+s]||o[k],v=[...o.p,...o.r,...o.s,...o.h];for(const s of'LR'){v.push(...g('f',s),...g('w',s),...g('a',s),o['m'+s]??o.m,o['g'+s]??o.g)}return v};
export const cart=(x,y,z)=>{const d=[x-SX,y-.20,z],r=Math.hypot(...d);return[Math.atan2(d[0],-d[1])/R,Math.asin(d[2]/r)/R,r]};
export const ank=(x,y,z,p,w=0,tb=0,kn=.12)=>{const c=Math.cos(p*R),s=Math.sin(p*R);return[x,y-.06*c-.115*s,z-.06*s+.115*c,p,w,tb,kn]};
// Tronco colocado para que los hombros queden en un punto dado (y, z)
export const byShoulder=(r,s,y,z)=>{const c=[0,0,0,...r,...s,0,0],q=hombros(c);return[0,y-q.y,z-q.z]};
export const mv=(T,base,keys,x={})=>{const B={...DEF,...base},k=keys.map(([t,o])=>[t,chan({...B,...o})]);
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
export const twice=ks=>[...ks.map(([t,o])=>[t/2,o]),...ks.map(([t,o])=>[.5+t/2,swap(o)])];
