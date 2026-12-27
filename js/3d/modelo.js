/* Lee el personaje de modelos/: atleta.json describe las piezas y atleta.bin lleva sus números.
   Los dos salen de herramientas/personaje/. Aquí no hay THREE ni DOM. */
export const RUTA='modelos/atleta';

export function leerModelo(datos,bin){
  const b=bin.buffer.slice(bin.byteOffset??0,(bin.byteOffset??0)+bin.byteLength),de=(T,p,n)=>new T(b,p,n);
  // Posiciones en enteros de 16 bits (32767 = 2 m; en los gestos de la cara, 5 cm)
  const xyz=(p,n,esc)=>{const q=de(Int16Array,p,n*4),o=new Float32Array(n*3);for(let i=0;i<n;i++)for(let j=0;j<3;j++)o[i*3+j]=q[i*4+j]/32767*esc;return o};
  return{...datos,piezas:datos.piezas.map(h=>({id:h.id,
    position:xyz(h.p,h.n,2),normal:de(Int8Array,h.no,h.n*4),uv:de(Uint16Array,h.uv,h.n*2),
    skinIndex:de(Uint8Array,h.h,h.n*4),skinWeight:de(Uint8Array,h.w,h.n*4),
    detalle:de(Uint8Array,h.ao,h.n*4),musculo:h.mu===undefined?null:de(Uint8Array,h.mu,h.n*8),
    gestos:(h.mo||[]).map(p=>xyz(p,h.n,.05)),index:de(Uint16Array,h.ix,h.i)}))};
}
export async function pedirModelo(){
  const pide=async(ext,como)=>{const r=await fetch(RUTA+ext);if(!r.ok)throw new Error('No se ha podido cargar '+RUTA+ext);return r[como]()};
  const[datos,bin]=await Promise.all([pide('.json','json'),pide('.bin','arrayBuffer')]);
  return leerModelo(datos,new Uint8Array(bin));
}
