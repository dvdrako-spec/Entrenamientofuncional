/* Todos los movimientos. La clave es la `v` de cada ejercicio en js/datos/ejercicios.js.
   Cada uno lleva T (segundos por ciclo), at(0..1) con la postura, y cam, box, y, z para encuadrar la cámara. */
import{pie}from'./pie.js';
import{suelo}from'./suelo.js';
import{burpees}from'./burpees.js';
import{calentarEstirar}from'./calentar-estirar.js';

export const M={...pie,...suelo,...burpees,...calentarEstirar};
