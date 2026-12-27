/* Todos los movimientos. La clave es la `v` de cada ejercicio en js/datos/ejercicios.js.
   Cada uno lleva T (segundos por ciclo), at(0..1) con la postura y cam (giro e inclinación de la cámara). La distancia la calcula js/3d/escena.js. */
import{pie}from'./pie.js';
import{suelo}from'./suelo.js';
import{burpees}from'./burpees.js';
import{calentarEstirar}from'./calentar-estirar.js';

export const M={...pie,...suelo,...burpees,...calentarEstirar};
