// Calcula las mallas fuera del hilo principal para que la página no se congele al abrir
import{generarMallas}from'./malla.js';
const mallas=generarMallas();
postMessage(mallas,mallas.flatMap(m=>Object.values(m).filter(ArrayBuffer.isView).map(v=>v.buffer)));
