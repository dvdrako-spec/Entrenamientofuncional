{
/* Platos sacados de los menús anteriores de casa.
   código: [nombre, dónde (c comida, n cena), grupo, proteína, días en que solía tocar (0 lunes), ingredientes] */
const P={
le:['Lentejas','c','legumbre','',[0,1,2,3],'Lentejas|Zanahoria|Cebolla|Chorizo'],
al:['Alubias','c','legumbre','',[3,4,6],'Alubias|Cebolla|Pimiento|Chorizo'],
ga:['Garbanzos','c','legumbre','',[1,2,5,6],'Garbanzos|Espinacas|Cebolla'],
va:['Vainas con patata','c','verdura','',[1,2,3],'Vainas|Patatas'],
vg:['Vainas y gyozas','c','verdura','cerdo',[3],'Vainas|Gyozas'],
pu:['Puré de calabaza y filete','c','verdura','ternera',[1,6],'Calabaza|Patatas|Filetes de ternera'],
pg:['Puré y gyozas','c','verdura','cerdo',[5],'Calabaza|Patatas|Gyozas'],
pc:['Pasta con carne picada','c','pasta','ternera',[1,2,6],'Pasta|Carne picada|Tomate frito'],
es:['Espaguetis','c','pasta','',[2],'Espaguetis|Tomate frito|Queso rallado'],
ep:['Ensalada de pasta','c','pasta','atún',[0,2,4,5],'Pasta|Lechuga|Tomates|Atún en lata|Maíz'],
ac:['Arroz a la cubana','c','arroz','huevo',[2,4,5],'Arroz|Huevos|Tomate frito'],
ah:['Arroz con huevo','c','arroz','huevo',[3,4,5,6],'Arroz|Huevos'],
en:['Ensaladilla y pechugas','c','ensaladilla','pollo',[0,4],'Patatas|Zanahoria|Huevos|Atún en lata|Mayonesa|Pechugas de pollo'],
eg:['Ensaladilla y gyozas','c','ensaladilla','cerdo',[0],'Patatas|Zanahoria|Atún en lata|Mayonesa|Gyozas'],
ef:['Ensalada y filetes','c','ensalada','ternera',[3],'Lechuga|Tomates|Filetes de ternera'],
ec:['Ensalada y pechugas','c','ensalada','pollo',[6],'Lechuga|Tomates|Pechugas de pollo'],
ab:['Albóndigas con patatas','c','carne','ternera',[5],'Carne picada|Patatas|Tomate frito|Cebolla'],
pe:['Pollo empanado','n','','pollo',[0,1,6],'Pechugas de pollo|Huevos|Pan rallado'],
pl:['Pechugas y ensalada','n','','pollo',[0,1],'Pechugas de pollo|Lechuga|Tomates'],
pp:['Pechugas y patata cocida','n','','pollo',[1,4,5],'Pechugas de pollo|Patatas'],
sa:['Salmón teriyaki con verduras','n','','pescado',[2],'Salmón|Salsa teriyaki|Calabacín|Tomates'],
me:['Merluza con verduras','n','','pescado',[2,4],'Merluza|Calabacín|Zanahoria'],
tf:['Tortilla francesa, pavo y atún','n','','huevo',[0,1,3,6],'Huevos|Pavo en lonchas|Atún en lata'],
tp:['Tortilla de patatas','n','','huevo',[0,2,5,6],'Huevos|Patatas|Cebolla'],
hp:['Huevos con patatas','n','','huevo',[0,1],'Huevos|Patatas'],
gy:['Gyozas con huevo','n','','cerdo',[0],'Gyozas|Huevos'],
ff:['Filetes y patata cocida','n','','ternera',[3,5],'Filetes de ternera|Patatas'],
lo:['Lomo con patatas','n','','cerdo',[4],'Lomo|Patatas'],
ph:['Pollo al horno','n','','pollo',[6],'Pollo entero|Patatas|Cebolla'],
ha:['Hamburguesa','n','capricho','ternera',[4,5,6],'Hamburguesas|Pan de hamburguesa|Queso en lonchas|Lechuga|Tomates'],
pi:['Pizza','n','capricho','',[6,4],'Pizza'],
ss:['Salchipapas','n','capricho','cerdo',[5],'Salchichas|Patatas'],
sw:['Sándwich','n','rápido','',[3,4],'Pan de molde|Jamón cocido|Queso en lonchas'],
bo:['Bocata','n','rápido','',[3,4],'Pan|Jamón|Tomates'],
fu:['Fuera de casa','cn','libre','',[],''],so:['Sobras','cn','libre','',[],'']};
const PASILLO=[['Frutería','Zanahoria|Cebolla|Pimiento|Espinacas|Vainas|Patatas|Calabaza|Lechuga|Tomates|Calabacín'],['Carnicería y pescadería','Chorizo|Filetes de ternera|Carne picada|Pechugas de pollo|Pollo entero|Lomo|Hamburguesas|Salmón|Merluza'],['Nevera y congelador','Huevos|Gyozas|Queso rallado|Queso en lonchas|Pavo en lonchas|Jamón cocido|Jamón|Salchichas|Pizza'],['Despensa','Lentejas|Alubias|Garbanzos|Pasta|Espaguetis|Arroz|Tomate frito|Atún en lata|Maíz|Mayonesa|Pan rallado|Salsa teriyaki|Pan de hamburguesa|Pan de molde|Pan']].map(([n,l])=>[n,l.split('|')]);
const D=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'],DL=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),own=c=>c[0]==='~',nom=c=>own(c)?c.slice(1):P[c][0],ok=c=>typeof c==='string'&&(own(c)?c.length>1&&c.length<=41:Object.hasOwn(P,c));

/* --- Datos: solo en este móvil. sem = {lunes: {m:14 platos, f:elegidos a mano, x:comprado}} --- */
const KEY='menu_v1';let B={sem:{},gusto:{}};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o?.sem)B={sem:o.sem,gusto:o.gusto||{}}}catch{}
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),fecha=k=>{const[y,m,d]=k.split('-');return new Date(y,m-1,d)},mas=(k,n)=>{const d=fecha(k);d.setDate(d.getDate()+n);return key(d)};
const save=()=>{for(const s of Object.values(B.sem))s.n=s.m.map(nom);const v=Object.keys(B.sem).sort();while(v.length>12)delete B.sem[v.shift()];try{localStorage.setItem(KEY,JSON.stringify(B))}catch{}};
const hoy=new Date(),lunes=(()=>{const d=new Date(hoy.getFullYear(),hoy.getMonth(),hoy.getDate()-(hoy.getDay()+6)%7);return key(d)})();
let W=(hoy.getDay()+6)%7>=4?mas(lunes,7):lunes; // de viernes a domingo se planea la semana siguiente

/* --- Propuesta: prueba muchas semanas al azar y se queda con la más variada y parecida a lo habitual --- */
function nota(m,prev){let p=0;const c={},n={};
  m.forEach((k,i)=>{if(own(k))return;const[, ,g,pr,dias]=P[k],d=i>>1;p+=dias.includes(d)?3:0;p+=Math.max(-4,Math.min(4,B.gusto[k]||0))*.7;if(prev.includes(k))p-=1.5;
    if(g!=='libre'){c['#'+k]=(c['#'+k]||0)+1}if(i%2){n[pr]=(n[pr]||0)+1;if(g)n[g]=(n[g]||0)+1;if(g==='capricho'&&d<4)p-=6}else c[g]=(c[g]||0)+1;
    if(i%2&&!own(m[i-1])&&pr&&P[m[i-1]][3]===pr)p-=5});
  for(const k in c)if(k[0]==='#'&&c[k]>1)p-=20*(c[k]-1);
  const tope=(o,k,lo,hi)=>{const v=o[k]||0;p-=8*Math.max(0,lo-v,v-hi)};
  tope(c,'legumbre',3,3);tope(c,'verdura',2,2);tope(c,'pasta',1,1);tope(c,'arroz',1,1);tope(c,'ensaladilla',0,1);tope(n,'pescado',2,2);tope(n,'pollo',1,2);tope(n,'huevo',1,2);tope(n,'ternera',0,2);tope(n,'cerdo',0,1);tope(n,'capricho',0,1);tope(n,'rápido',0,1);return p}
const cod=t=>Object.keys(P).filter(k=>P[k][1].includes(t)&&P[k][2]!=='libre'),CO=cod('c'),CE=cod('n');
function propuesta(m=Array(14).fill(null),fijo=[]){const prev=B.sem[mas(W,-7)]?.m||[],vie=m.slice(),al=l=>l[Math.random()*l.length|0];let best=null,bp=-1e9;
  for(let r=0;r<14;r++){let a=m.map((k,i)=>fijo.includes(i)?k:al(i%2?CE:CO)),s=nota(a,prev);
    for(let t=0;t<260;t++){const i=Math.random()*14|0;if(fijo.includes(i))continue;const b=a.slice();b[i]=al(i%2?CE:CO);const q=nota(b,prev);if(q>=s){a=b;s=q}}
    s-=a.filter((k,i)=>k===vie[i]&&!fijo.includes(i)).length*2.5;s+=Math.random()*4;if(s>bp){bp=s;best=a}}return best}
const S=()=>B.sem[W]||(B.sem[W]={m:propuesta(),f:[],x:[]});

/* --- Enlace: el menú viaja dentro de la propia dirección --- */
const enlace=()=>location.origin+location.pathname+'#'+W+'.'+S().m.map(c=>own(c)?'~'+encodeURIComponent(c.slice(1)).replace(/\./g,'%2E'):c).join('.');
let recibido=false;
function leer(){const h=location.hash.slice(1);if(!h)return;const[k,...m]=h.split('.');history.replaceState(null,'',location.pathname);
  let l;try{l=m.map(c=>c[0]==='~'?'~'+decodeURIComponent(c.slice(1)).slice(0,40):c)}catch{return}
  if(!/^\d{4}-\d\d-\d\d$/.test(k)||isNaN(fecha(k))||key(fecha(k))!==k||fecha(k).getDay()!==1||l.length!==14||!l.every(ok))return;
  const v=B.sem[k];W=k;recibido=true;B.sem[k]={m:l,f:l.map((_,i)=>i),x:v&&v.m.join()===l.join()?v.x:[]};save();if(v&&v.m.join()!==l.join())aviso2('Menú recibido y guardado',()=>{B.sem[k]=v})}

const corta=k=>fecha(k).toLocaleDateString('es-ES',{day:'numeric',month:'short'}),rango=()=>`${corta(W)} a ${corta(mas(W,6))}`;
let vista='menu',sitio=0,tt=0,volver=null;
const lista=()=>{const o={};S().m.forEach(c=>{if(!own(c)&&P[c][5])P[c][5].split('|').forEach(i=>(o[i]??=new Set()).add(P[c][0]))});return o};
function pinta(){const s=S(),h=key(hoy);save();$('fecha').textContent=rango();$('antes').disabled=W<=mas(lunes,-7*4);
  $('aviso').textContent=recibido?'Este es el menú elegido. Puedes cambiar lo que quieras.':s.f.length?'En amarillo, lo que has elegido tú.':'Ya está pensado. Toca lo que quieras cambiar.';
  $('dias').innerHTML=D.map((d,i)=>{const k=mas(W,i);return`<li><div class="d${k===h?' hoy':''}">${d}<b>${fecha(k).getDate()}</b></div>${[0,1].map(t=>{const j=i*2+t;return`<button data-i="${j}" class="${s.f.includes(j)&&!recibido?'mio':''}" aria-label="${t?'Cena':'Comida'} del ${DL[i]}: ${esc(nom(s.m[j]))}. Cambiar">${esc(nom(s.m[j]))}</button>`}).join('')}</li>`}).join('');
  const L=lista(),x=new Set(s.x||[]),grupos=PASILLO.map(([n,l])=>[n,l.filter(i=>L[i])]).filter(g=>g[1].length);
  $('lista').innerHTML=grupos.map(([n,l])=>`<h2>${n}</h2>${l.map(i=>`<label><input type="checkbox" value="${esc(i)}"${x.has(i)?' checked':''}><span>${i}</span><small>${[...L[i]].slice(0,2).join(', ')}${L[i].size>2?' y más':''}</small></label>`).join('')}`).join('')+(s.m.some(own)?'<p class="s" style="margin-top:16px">Los platos que habéis escrito a mano no están en la lista: añadid sus ingredientes.</p>':'');
  $('menu').hidden=vista!=='menu';$('compra').hidden=vista!=='compra';$('otra').hidden=vista!=='menu';document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===vista));
  const falta=grupos.map(([n,l])=>[n,l.filter(i=>!x.has(i))]).filter(g=>g[1].length);
  const t=vista==='menu'?`Menú del ${rango()}\n\n${D.map((d,i)=>`*${d}* ${nom(s.m[i*2])} / ${nom(s.m[i*2+1])}`).join('\n')}\n\nVer el menú y la compra: ${enlace()}`:`Lista de la compra (${rango()})\n\n${falta.map(([n,l])=>`*${n}*\n${l.map(i=>'- '+i).join('\n')}`).join('\n\n')}`;
  $('enviar').href='https://wa.me/?text='+encodeURIComponent(t);document.querySelector('footer').style.gridTemplateColumns=vista==='menu'?'':'1fr'}
function aviso2(t,f){volver=f;$('toast').firstElementChild.textContent=t;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,6000)}
function pon(c){const s=S(),v=s.m[sitio];if(c!==v){if(!own(v))B.gusto[v]=Math.max(-4,(B.gusto[v]||0)-1);if(!own(c))B.gusto[c]=Math.min(4,(B.gusto[c]||0)+1);s.m[sitio]=c}if(recibido){recibido=false;s.f=[]}if(!s.f.includes(sitio))s.f.push(sitio);$('hoja').close();pinta();document.querySelector(`[data-i="${sitio}"]`).focus({preventScroll:true})}

$('dias').onclick=e=>{const b=e.target.closest('button');if(!b)return;sitio=+b.dataset.i;const s=S(),t=sitio%2?'n':'c',act=s.m[sitio];$('ht').textContent=`${t==='n'?'Cena':'Comida'} del ${DL[sitio>>1]}`;
  const pun=k=>{const m=s.m.slice();m[sitio]=k;return nota(m,B.sem[mas(W,-7)]?.m||[])},l=(t==='n'?CE:CO).map(k=>[k,pun(k)]).sort((a,b)=>b[1]-a[1]).map(q=>q[0]).filter(k=>k!==act);
  $('ops').innerHTML=[...l,'fu','so'].map(k=>{const j=s.m.indexOf(k);return`<button data-k="${k}">${P[k][0]}${j>=0&&P[k][2]!=='libre'?`<small>Ya está el ${DL[j>>1]}</small>`:''}</button>`}).join('');$('txt').value=own(act)?act.slice(1):'';$('hoja').showModal();$('hoja').scrollTop=0};
$('ops').onclick=e=>{const k=e.target.closest('button')?.dataset.k;if(k)pon(k)};
$('propio').onsubmit=e=>{e.preventDefault();const v=$('txt').value.trim();if(v)pon('~'+v.slice(0,40))};
$('cerrar').onclick=()=>$('hoja').close();$('hoja').onclick=e=>{if(e.target===$('hoja'))$('hoja').close()};
$('otra').onclick=()=>{const s=S(),v={...s,m:[...s.m],f:[...s.f]},r=recibido;if(recibido){recibido=false;s.f=[]}s.m=propuesta(s.m,s.f);pinta();aviso2(s.f.length?'He cambiado lo que no has elegido tú':'Nueva propuesta',()=>{B.sem[W]=v;recibido=r})};
$('toast').lastElementChild.onclick=()=>{volver?.();volver=null;$('toast').hidden=true;pinta()};
const ir=n=>{W=mas(W,n);recibido=false;$('toast').hidden=true;pinta()};$('antes').onclick=()=>ir(-7);$('luego').onclick=()=>ir(7);
$('tabs').onclick=e=>{const v=e.target.dataset.v;if(v){vista=v;pinta();scrollTo(0,0)}};
$('lista').onchange=e=>{const s=S(),x=new Set(s.x||[]);e.target.checked?x.add(e.target.value):x.delete(e.target.value);s.x=[...x];pinta();document.querySelector(`#lista input[value="${CSS.escape(e.target.value)}"]`)?.focus({preventScroll:true})};
addEventListener('hashchange',()=>{leer();pinta()});
leer();pinta();
if(location.protocol==='https:')navigator.serviceWorker?.register('../sw.js').catch(()=>{});
}
