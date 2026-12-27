/* Medidas del esqueleto, en metros. La figura mira hacia +Z; su izquierda es +X.
   Tienen que coincidir con las de herramientas/personaje/construir.py, que prepara modelos/atleta.bin con estas proporciones. */
export const R=Math.PI/180;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};

// Cadera (alto y ancho), muslo, pierna, hombro (ancho y alto), brazo, antebrazo y dirección del brazo en reposo
export const HIP=.93,HX=.098,THI=.43,SHI=.42,SX=.198,SY=1.40,UA=.29,FA=.26,A0=[Math.sin(50*R),-Math.cos(50*R),0];
