/* Cálculos de salud. Funciones puras; las fuentes están en el README. */

/* Calorías de una sesión [mínimo, máximo]: de 3,8 a 8 MET en el trabajo y 2,5 al calentar y estirar. Tiempos en ms */
export function kcalSesion(peso,main,soft){
  if(!peso)return null;
  const paso=main+soft<3e5?1:5,f=met=>Math.round(peso*(met*main+2.5*soft)/36e5/paso)*paso;
  return[f(3.8),f(8)];
}

/* Clasificación de la OMS para adultos: nombre, rango y desde qué IMC */
export const CATEGORIAS=[['Bajo peso','menos de 18,5',0],['Peso normal','18,5 a 24,9',18.5],['Sobrepeso','25 a 29,9',25],['Obesidad, grado I','30 a 34,9',30],['Obesidad, grado II','35 a 39,9',35],['Obesidad, grado III','40 o más',40]];
export function imc(alt,peso){
  if(!alt||!peso)return null;
  const m=alt/100,valor=peso/m**2,redondo=Math.round(valor*10)/10;
  return{valor,categoria:CATEGORIAS.findLastIndex(c=>redondo>=c[2]),min:18.5*m*m,max:24.9*m*m,porPunto:m*m};
}

/* Calorías y proteína al día. Mifflin-St Jeor × actividad, y −15 % para perder grasa sin bajar del gasto en reposo */
export function necesidades({peso,alt,edad,sexo,activ,obj}){
  const m=alt/100,b=peso/m**2;
  const reposo=10*peso+6.25*alt-5*edad+(sexo==='h'?5:-161),gasto=reposo*activ;
  const bajoPeso=b<18.5&&obj==='perder',objetivo=bajoPeso?'mantener':obj;
  const kcal=objetivo==='perder'?Math.max(reposo,gasto*.85,sexo==='h'?1500:1200):objetivo==='ganar'?gasto*1.08:gasto;
  const ref=b>30?30*m*m:peso; // con IMC mayor de 30, la proteína se calcula sobre el peso que daría IMC 30
  return{reposo,gasto,kcal,objetivo,bajoPeso,recorte:gasto-kcal,kgSemana:(gasto-kcal)*7/7700,proteina:[ref*1.2,ref*1.6]};
}
