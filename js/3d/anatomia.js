/* Medidas y superficies del personaje. Matemática pura: sin THREE ni DOM, para poder calcularse en un worker.
   El personaje sale de una lámina de referencia: sus siluetas dan la forma (TAB) y sus colores se proyectan encima (texturas/atleta.jpg).
   Unidades: metros. La figura mira hacia +Z; su izquierda es +X. */
export const R=Math.PI/180;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};

/* --- Medidas --- */
export const HIP=.93,HX=.09,THI=.43,SHI=.42,SX=.18,SY=1.40,UA=.29,FA=.26,A0=[Math.sin(50*R),-Math.cos(50*R),0];
export const S0=[SX,SY,0],E0=S0.map((v,i)=>v+A0[i]*UA),W0=E0.map((v,i)=>v+A0[i]*FA);
export const on=(p,k,z=0)=>[p[0]+A0[0]*k,p[1]+A0[1]*k,p[2]+z];

/* --- Superficie: unión suave de cápsulas cónicas [a, b, radio a, radio b, suavizado] --- */
export const BODY=[
 [[0,1.40,-.02],[0,1.58,-.012],.060,.054,.04],
 [on(S0,.05),E0,.050,.0385,.03],[on(S0,.13,.014),on(S0,.21,.012),.036,.034,.03],[on(S0,.11,-.016),on(S0,.20,-.014),.036,.033,.03],
 [E0,on(E0,.085),.0385,.0405,.03],[on(E0,.075),W0,.0385,.0265,.03],
 [[HX,.80,.004],[HX,.51,.006],.074,.055,.05],[[.096,.76,.026],[.094,.60,.028],.055,.044,.04],[[.09,.76,-.022],[.09,.58,-.022],.052,.042,.04],
 [[HX,.515,.012],[HX,.48,.010],.044,.042,.04],[[HX,.50,0],[HX,.05,0],.046,.031,.04],[[.097,.42,-.026],[.09,.27,-.018],.047,.032,.04]];
export const HAND=[[[.022,.005,0],[.027,.078,0],.0165,.0145,.016],[[-.022,.005,0],[-.027,.078,0],.0165,.0145,.016],[[0,.0,0],[0,.08,0],.0175,.015,.016],
 ...[[-.031,.142,.0082],[-.0105,.163,.009],[.0105,.158,.009],[.031,.130,.008]].map((f,i)=>[[f[0]*.96,.082,0],[f[0],f[1],.010],.0100,f[2]-.0006,.007]),
 [[-.026,.022,.006],[-.054,.062,.014],.0145,.0115,.012],[[-.054,.062,.014],[-.061,.088,.017],.0115,.009,.006]];
/* --- Siluetas de la referencia, en píxeles [altura, valor]; 720 px = 1 m y el suelo está en 1375 --- */
const TAB={"hw":[[114.5,2],[116,17],[120,29],[125,37],[130,43],[140,52],[150,57.5],[160,61],[170,63],[180,63],[190,62],[200,58.5],[208,54.5],[220,51.5],[230,50],[240,49],[250,47.5],[260,45.5],[268,42.5],[276,37],[283,29],[288,21],[292,11],[294,3]],"hf":[[114.5,985],[116,968],[120,950],[125,936],[130,925],[136,918],[142,914.5],[150,913.5],[156,916.5],[162,920.5],[170,919.5],[180,917],[190,914.5],[197,913.5],[205,916],[212,917.5],[220,918.5],[230,918.5],[240,916],[246,912.8],[251,912.2],[255,911.4],[258.5,914.4],[262,913.6],[266,915.2],[270,918.4],[276,918],[282,917.6],[286,920],[290,927],[294,950]],"hb":[[114.5,993],[116,1005],[120,1014],[125,1024],[130,1033],[140,1043],[150,1052],[160,1057],[170,1060],[180,1061.5],[190,1061.5],[200,1060.5],[210,1059],[220,1056],[230,1051],[240,1046.5],[250,1042],[260,1037],[268,1028],[280,1012],[294,1003]],"tw":[[300,40],[306,56],[312,72],[320,90],[330,106],[345,119],[370,126],[400,127],[440,126],[490,123],[560,121],[620,121],[680,123],[724,125]],"tf":[[300,975],[312,967],[325,958],[340,950],[355,941],[370,933],[400,921],[440,912.5],[500,910],[560,910],[640,910],[724,911]],"tb":[[300,1040],[312,1052],[330,1066],[360,1080],[400,1088],[450,1091],[500,1090],[560,1086],[620,1083],[680,1087],[724,1091]],"st":[[868,1350],[870,1343],[874,1336],[881,1330],[890,1327],[900,1325],[910,1323],[920,1320],[930,1315],[940,1309],[950,1303],[960,1296],[970,1289],[980,1284],[990,1287],[1000,1292],[1010,1299],[1020,1305],[1035,1308],[1048,1301],[1058,1291],[1064,1289],[1070,1298],[1075,1314],[1078,1334],[1081,1350]],"sb":[[868,1351],[873,1357],[880,1363],[890,1368],[900,1371],[920,1376],[940,1378],[1000,1378],[1040,1376],[1060,1373],[1072,1367],[1078,1360],[1081,1351]],"sw":[[868,2],[871,12],[876,21],[885,28],[900,33],[920,36],[950,35],[980,31.5],[1010,29],[1040,28.5],[1058,26],[1070,20],[1077,12],[1081,2]]};
const curva=t=>{const n=t.length,m=t.map((p,i)=>{const a=t[Math.max(0,i-1)],b=t[Math.min(n-1,i+1)],l=i?(p[1]-a[1])/(p[0]-a[0]):0,r=i<n-1?(b[1]-p[1])/(b[0]-p[0]):0;return i&&i<n-1?(l*r<=0?0:2*l*r/(l+r)):l||r});
  return x=>{if(x<=t[0][0])return t[0][1];if(x>=t[n-1][0])return t[n-1][1];let i=0;while(t[i+1][0]<x)i++;const h=t[i+1][0]-t[i][0],u=(x-t[i][0])/h,v=u*u,w=v*u;return(2*w-3*v+1)*t[i][1]+(w-2*v+u)*h*m[i]+(3*v-2*w)*t[i+1][1]+(w-v)*h*m[i+1]}};
export const K=Object.fromEntries(Object.entries(TAB).map(([k,v])=>[k,curva(v)])),PX=720,py=y=>1375-y*PX,CB=993,TO=1000,ZA=1022;
const smin=(a,b,k)=>{const h=Math.max(0,k-Math.abs(a-b));return Math.min(a,b)-h*h/(4*k)},smax=(a,b,k)=>-smin(-a,-b,k),gau=(v,s)=>Math.exp(-v*v/(2*s*s));
// Sección elíptica con distinto fondo por delante y por detrás
const sec=(x,z,w,f,b,p)=>{const d=z>0?f:b;return((Math.abs(x/w)**p+Math.abs(z/d)**p)**(1/p)-1)*Math.min(w,d)*.92};
const NARIZ=curva([[205,0],[212,3],[220,8],[230,14],[236,17],[239.5,16],[243,6],[246,0]]),NAR_W=curva([[205,5],[220,6.5],[230,8.5],[238,12],[246,11]]);
export function cabeza(x,y,z){const p=py(y),X=Math.abs(x)*PX,Z=z*PX;
  let q=clamp(p,115,293.5),f=CB-K.hf(q);f+=NARIZ(q)*gau(X,NAR_W(q)*.62);
  f-=5.2*gau(X-22.5,8.5)*gau(q-206.5,5.5);f+=1.6*gau(X-22.5,6.5)*gau(q-206.8,3.2);f+=1.6*gau(X-20,13)*gau(q-196,5); // cuenca, globo y ceja
  f-=1.5*gau(X-21,4)*gau(q-258,5); // comisuras
  let d=sec(X,Z,K.hw(q),f,K.hb(q)-CB,2.35)/PX;if(p!==q)d=Math.max(d,Math.abs(p-q)/PX);
  const o=[(Math.abs(x)-.0765-(1.606-y)*-.06)/.0095,(y-1.605)/.0315,(z+.012-(y-1.605)*-.22)/.0195],k0=Math.hypot(...o),k1=Math.hypot(o[0]/.0095,o[1]/.0315,o[2]/.0195)||1,e=k0*(k0-1)/k1,hueco=(Math.hypot((Math.abs(x)-.0875)/.006,(y-1.608)/.018,(z+.010)/.0095)-1)*.006;
  return smin(smin(d,Math.max(e,-hueco),.005),sdf([[[0,1.46,-.016],[0,1.575,-.010],.058,.053,.03]],Math.abs(x),y,z),.018)}
const SLEEVE=[[on(S0,-.03),on(S0,.20),.064,.0595,.05]];
export function camiseta(x,y,z){const ax=Math.abs(x),p=clamp(py(y),300,726),Z=z*PX;let d=sec(ax*PX,Z,K.tw(p),TO-K.tf(p),K.tb(p)-TO,2.5)/PX;d=Math.max(d,(300-py(y))/PX);
  d=smax(d,.907-y,.008);const al=(ax-SX)*A0[0]+(y-SY)*A0[1];d=smin(d,smax(sdf(SLEEVE,ax,y,z),al-.158,.012),.045);
  return smax(d,.082-Math.hypot(ax,(y-1.487)*1.15,(z-.035)*.8),.008)} // escote
const SHW=curva([[.58,.089],[.76,.089],[.86,.080],[.95,.070]]);
export function corto(x,y,z){const ax=Math.abs(x),P=sec(ax-.106,z-.002,SHW(clamp(y,.58,.95)),.097,.106,2.5),cad=Math.max(sec(ax,z,curvaCad(clamp(y,.70,1)),curvaF(y),curvaB(y),2.6),(.765-y)*.8);
  return smax(smax(smin(P,cad,.045),y-.945,.01),.597-y,.007)}
const curvaF=curva([[.80,.086],[.88,.090],[.95,.086]]),curvaB=curva([[.80,.098],[.88,.096],[.95,.086]]);
const curvaCad=curva([[.70,.19],[.80,.158],[.88,.136],[.95,.118]]);
export function zapato(x,y,z){const q=clamp(ZA-z*PX,868,1081),t=(1378-K.st(q))/PX-.0795,b=(1378-K.sb(q))/PX-.0795,h=clamp((y-b)/(t-b),0,1),w=K.sw(q)/PX*(1-.42*h*h*sm(.03,.10,t-b))*(1+.10*gau(y+.066,.010));
  return smax(smax(Math.abs(x)-w,y-t,.020),ZA-z*PX===q?b-y:Math.max(b-y,Math.abs(ZA-z*PX-q)/PX),.006)}
export function sdf(P,x,y,z){let d=9;
  for(const[a,b,r,s,k]of P){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2];
    let t=(px*ux+py*uy+pz*uz)/(ux*ux+uy*uy+uz*uz);t=t<0?0:t>1?1:t;const ex=px-ux*t,ey=py-uy*t,ez=pz-uz*t,q=Math.sqrt(ex*ex+ey*ey+ez*ez)-(r+(s-r)*t),h=k-Math.abs(d-q);
    d=Math.min(d,q)-(h>0?h*h/(4*k):0)}
  return d}
// Evita el pliegue en el plano de simetría
export const suave=f=>(x,y,z)=>f(Math.sqrt(x*x+.00004)-.002,y,z);

/* --- Dónde cae cada vista de la lámina dentro del atlas de colores --- */
const UVP={"hf":[0.0019531,-0.6015625,0.002079,-0.2182952],"hs":[0.0017103,-1.2057644,0.0018204,-0.1911414],"tf":[0.0007819,0.452975,0.0008316,-0.2453222],"tb":[0.0007819,-1.1157546,0.0008316,0.1850312],"hb":[0.0012207,-1.5878906,0.0012981,0.294052],"z":[0.001709,-1.0249023,0.0018191,-1.8890333],"sf":[0.0007819,-0.1837437,0.0008316,0.2058212],"sb":[0.0007819,-0.8725905,0.0008316,0.2058212]};
export const uvDe=(n,X,Y)=>{const q=UVP[n];return[X*q[0]+q[1],Y*q[2]+q[3]]};
