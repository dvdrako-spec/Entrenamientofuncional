/* Fichas de los ejercicios. El movimiento 3D de cada uno está en js/3d/movimientos/ con el mismo nombre que `v`.
   n nombre, v movimiento, m músculos (posición en MUSCULOS, los dos primeros son los principales),
   c técnica, r respiración, x error típico, e versión fácil, low variante sin saltos */
export const MUSCULOS=['pecho','hombros','brazos','abdomen','espalda','glúteos','muslos','gemelos'];

/* El orden importa: las rutinas y el historial guardan la posición de cada ejercicio. Añade los nuevos al final. */
export const EJERCICIOS=[
{n:'Jumping jacks',v:'jack',m:[7,6,1],c:'Salta abriendo piernas y sube los brazos. Cae suave, con las rodillas sueltas.',r:'Continua, sin aguantar el aire.',x:'Caer con las piernas rígidas. Dobla un poco las rodillas al tocar el suelo.',e:'Da un paso a cada lado en vez de saltar.',
 low:{n:'Pasos laterales',v:'side',m:[6,1],c:'Da un paso amplio a un lado y sube los brazos. Vuelve al centro y cambia de lado.',x:'Encoger los hombros hacia las orejas al subir los brazos.',e:'Paso más corto y brazos solo hasta los hombros.'}},
{n:'Sentadillas',v:'squat',m:[6,5,3],c:'Cadera atrás y abajo, talones apoyados y pecho erguido.',r:'Coge aire al bajar y suéltalo al subir.',x:'Que las rodillas se metan hacia dentro. Llévalas en la dirección de los pies.',e:'Baja a media altura o siéntate en una silla y levántate.'},
{n:'Flexiones',v:'push',m:[0,2,1,3],c:'Cuerpo en línea recta y codos a unos 45 grados del torso.',r:'Coge aire al bajar y suéltalo al empujar.',x:'Dejar caer la cadera. Aprieta abdomen y glúteos.',e:'Apoya las rodillas o hazlas contra una mesa firme.'},
{n:'Zancadas hacia atrás',v:'lunge',m:[6,5],c:'Un paso atrás y baja la rodilla casi al suelo. Alterna piernas.',r:'Coge aire al bajar y suéltalo al volver.',x:'Inclinar el tronco hacia delante o apoyar la rodilla de golpe.',e:'Paso más corto, baja menos y apóyate en la pared.'},
{n:'Plancha tocando hombros',v:'taps',m:[3,1,2],c:'Mano al hombro contrario, abdomen firme y sin girar la cadera.',r:'Suelta el aire en cada toque.',x:'Balancear la cadera. Separa más los pies y ve más lento.',e:'Apoya las rodillas.'},
{n:'Puente de glúteos',v:'bridge',m:[5,6,4],c:'Empuja con los talones, sube la cadera y aprieta un segundo.',r:'Suelta el aire al subir.',x:'Arquear la zona lumbar. Sube solo hasta alinear hombros, cadera y rodillas.',e:'Sube menos y descansa un segundo abajo.'},
{n:'Escaladores',v:'climb',m:[3,1,6],c:'Rodillas al pecho, alternando, con los hombros encima de las manos.',r:'Corta y rítmica.',x:'Levantar mucho la cadera. Mantén la espalda larga.',e:'Hazlo despacio o con las manos en un sofá firme.'},
{n:'Superman',v:'superman',m:[4,5,1],c:'Eleva brazos, pecho y piernas a la vez. Mirada al suelo.',r:'Coge aire al subir y suéltalo al bajar.',x:'Levantar la cabeza y forzar el cuello.',e:'Eleva solo un brazo y la pierna contraria.'},
{n:'Bicicleta abdominal',v:'bike',m:[3,6],c:'Gira el tronco y lleva el codo hacia la rodilla contraria, lento.',r:'Suelta el aire en cada giro.',x:'Tirar del cuello con las manos. Solo acompañan la cabeza.',e:'Deja un pie en el suelo mientras subes la otra pierna.'},
{n:'Burpees',v:'burpee',m:[6,0,3,1,7],c:'Manos al suelo, pies atrás, recoge y salta.',r:'Suelta el aire al saltar.',x:'Hundir la espalda al llevar los pies atrás. Aprieta el abdomen antes.',e:'Lleva los pies atrás de uno en uno y levántate sin saltar.',
 low:{n:'Burpees sin salto',v:'burpee2',m:[6,0,3,1],c:'Manos al suelo, pies atrás de uno en uno, vuelve y estira los brazos arriba.',e:'Apoya las manos en una silla firme en vez del suelo.'}}
];

export const CALENTAR=[
 {n:'Marcha en el sitio',v:'march',m:[6,7],c:'Sube las rodillas hasta la cadera y mueve los brazos.',e:'Sube menos las rodillas.'},
 {n:'Círculos de brazos',v:'arms',m:[1],c:'Círculos grandes y lentos, sin arquear la espalda.',e:'Haz círculos más pequeños.'},
 {n:'Media sentadilla',v:'half',m:[6,5],c:'Baja solo un poco para despertar caderas y rodillas.',e:'Apóyate en una silla.'}
];

export const ESTIRAR=[
 {n:'Flexión adelante',v:'fold',m:[4],c:'Deja caer el tronco y suelta el cuello. Rodillas algo dobladas.',e:'Apoya las manos en una silla.'},
 {n:'Estirar la cadera',v:'hipL',m:[6,5],c:'En zancada, empuja la cadera hacia delante. Cambia de lado a la mitad.',e:'Apoya la rodilla de atrás en el suelo.'},
 {n:'Postura del niño',v:'child',m:[4,1],c:'Sentado sobre los talones, estira los brazos y respira hondo.',e:'Pon un cojín bajo la cadera.'}
];

/* Enfoques de sesión: nombre y ejercicios que se quitan */
export const ENFOQUES={
  all:['Todo el cuerpo',[]],
  upper:['Tren superior',[1,3,5,6,8]],
  lower:['Tren inferior',[2,4,7,8,9]],
  core:['Core y cardio',[1,2,3,5,7]]
};

/* Ritmos: nombre, segundos de trabajo, segundos de cambio y vueltas */
export const RITMOS={
  suave:['Suave',30,15,2],
  estandar:['Estándar',40,5,2],
  intenso:['Intenso',45,15,2],
  expres:['Exprés',40,5,1],
  custom:['A tu medida']
};
/* Lo que se puede ajustar en «A tu medida»: mínimo, máximo, paso, nombre y unidad */
export const LIMITES={
  cWork:[15,60,5,'Trabajo',' s'],
  cRest:[5,30,5,'Cambio',' s'],
  cRounds:[1,3,1,'Vueltas','']
};
export const VOLUMENES=[[0,'Sin sonido'],[.25,'Suaves'],[.8,'Fuertes']];
