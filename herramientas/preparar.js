/* Pone al día la lista de archivos y la versión de sw.js, y la precarga de index.html.
   Ejecuta `npm run preparar` después de cualquier cambio; `npm test` avisa si se te olvida.
   Con --comprobar no escribe: solo dice si está al día. */
import{createHash}from'node:crypto';
import{readFileSync,writeFileSync,readdirSync}from'node:fs';
import{fileURLToPath}from'node:url';

const RAIZ=fileURLToPath(new URL('..',import.meta.url));
const leer=f=>readFileSync(RAIZ+f),texto=f=>leer(f).toString('utf8');
const en=(dir,ext)=>readdirSync(RAIZ+dir,{recursive:true}).map(f=>dir+'/'+f.replaceAll('\\','/')).filter(f=>ext.test(f)).sort();
const entre=(s,a,b,dentro)=>{const i=s.indexOf(a),j=s.indexOf(b);if(i<0||j<i)throw new Error('Falta la marca '+a);return s.slice(0,i+a.length)+dentro+s.slice(j)};

export function preparar(){
  const js=en('js',/\.js$/),paginas={'./':'index.html','menu/':'menu/index.html'};
  // El 3D va con prioridad baja: primero lo que hace falta para poder usar la app
  const precarga=[...js.filter(f=>!f.startsWith('js/3d/')&&f!=='js/principal.js'),'vendor/three.module.min.js',...js.filter(f=>f.startsWith('js/3d/')&&!f.endsWith('.worker.js'))];
  const index=entre(texto('index.html'),'<!-- precarga: la escribe npm run preparar -->','<!-- fin precarga -->','\n'+precarga.map(f=>`<link rel="modulepreload" href="${f}"${/^(vendor|js\/3d)/.test(f)?' fetchpriority="low"':''}>`).join('\n')+'\n');

  const archivos=[...Object.keys(paginas),'manifest.json','iconos/icono.svg','iconos/icono-192.png',...en('css',/\.css$/),...js,...en('vendor',/\.js$/),...en('texturas',/./),...en('fuentes',/\.woff2$/),...en('menu',/\.(js|css|json|svg)$/),'menu/icono-192.png'];
  const h=createHash('sha256');
  for(const f of archivos)h.update(f).update(f==='./'?index:leer(paginas[f]??f));
  const sw=entre(texto('sw.js'),'no lo edites a mano */\n','/* fin preparado */',`const VERSION='${h.digest('hex').slice(0,10)}',ARCHIVOS=[\n${archivos.map(f=>`  '${f}'`).join(',\n')}\n];\n`);
  return{'index.html':index,'sw.js':sw};
}
export const pendientes=()=>Object.entries(preparar()).filter(([f,t])=>t!==texto(f)).map(([f])=>f);

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const p=pendientes();
  if(process.argv.includes('--comprobar')){console.log(p.length?'Sin preparar: '+p.join(', '):'Al día');process.exitCode=p.length?1:0}
  else{for(const[f,t]of Object.entries(preparar()))writeFileSync(RAIZ+f,t);console.log(p.length?'Actualizado: '+p.join(', '):'Ya estaba al día')}
}
