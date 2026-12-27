/* Cambio de un ejercicio a otro: pasa por posturas intermedias creíbles (agacharse, sentarse, plancha).
   cambio(de, a) devuelve T, los segundos que dura, y at(0..1, fin) con la postura. */
import{sm}from'./anatomia.js';
import{NT,NS}from'./cinematica.js';
import{DEF,chan}from'./curvas.js';
import{PL}from'./movimientos/plancha.js';

const AGACHADO=chan({...DEF,p:[0,.40,-.10],r:[66,0,0],s:[14,0,0],h:[-30,0],f:[.13,.02,.10,24,12,1,.35],w:[.20,.024,.46],m:1,a:[8,95,.5]}),
 SENTADO=chan({...DEF,p:[0,.125,-.10],r:[-24,0,0],s:[22,0,0],h:[2,0],f:[.12,.02,.48,0,6,1,.15],w:[.24,.03,-.30],m:0,a:[16,-28,.50]});
const clase=c=>c[3]<-45?'boca arriba':c[3]>60&&c[1]<.34&&c[6]<15?'boca abajo':c[3]>60&&c[1]<.6?'manos en el suelo':'de pie';
const PLANCHA=chan({...DEF,...PL});
const VIA={'de pie>boca abajo':[AGACHADO,PLANCHA],'manos en el suelo>boca abajo':[PLANCHA],'boca abajo>boca arriba':[PLANCHA,AGACHADO,SENTADO],'de pie>manos en el suelo':[AGACHADO],'de pie>boca arriba':[AGACHADO,SENTADO],'manos en el suelo>boca arriba':[AGACHADO,SENTADO]};
export function crearCambio(pose,info){
// Si una rodilla o un codo fuera a hundirse en el suelo, sube la cadera lo justo
const aSalvo=o=>{for(let i=0;i<4;i++){pose(o);const f=.03-info.low;if(f<=0)break;o[1]+=f*1.4}return o};
return function cambio(de,a){const x=clase(de),y=clase(a),via=VIA[x+'>'+y]||[...(VIA[y+'>'+x]||[])].reverse();
  const mezcla=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
  if(!via.length){const pasos=x==='de pie'&&y==='de pie';
    return{T:pasos?.9:.8,at(t,fin){const e=t*t*t*(t*(t*6-15)+10),o=mezcla(de,fin,e);
      // De pie: primero un pie y después el otro, en vez de resbalar
      if(pasos)for(const[i,t0]of[[NT,0],[NT+NS,.42]]){const g=Math.hypot(fin[i]-de[i],fin[i+2]-de[i+2]);if(g<.02)continue;const k=sm(t0,t0+.58,t);for(let j=0;j<7;j++)o[i+j]=de[i+j]+(fin[i+j]-de[i+j])*k;o[i+1]+=Math.min(.07,g*.4)*Math.sin(Math.PI*k)}
      return t<1?aSalvo(o):o}}}
  const P=[de,...via,null],n=P.length-1;
  return{T:.75*n+.1,at(t,fin){P[n]=fin;const w=Math.min(t,.99999)*n,i=Math.floor(w),u=w-i,v=u*u,z=v*u,m=(j,c)=>{if(j<=0||j>=n)return 0;const l=P[j][c]-P[j-1][c],r=P[j+1][c]-P[j][c];return l*r<=0?0:2*l*r/(l+r)};
    const o=fin.map((_,c)=>(2*z-3*v+1)*P[i][c]+(z-2*v+u)*m(i,c)+(3*v-2*z)*P[i+1][c]+(z-v)*m(i+1,c));return t<1?aSalvo(o):o}}}}
