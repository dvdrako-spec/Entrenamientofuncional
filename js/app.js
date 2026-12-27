{
const $=i=>document.getElementById(i),put=(i,v)=>{const e=$(i);if(e.textContent!==v)e.textContent=v},esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const MN=['pecho','hombros','brazos','abdomen','espalda','glúteos','muslos','gemelos'];
/* n nombre, v movimiento, m músculos, c técnica, r respiración, x error típico, e versión fácil */
const EX=[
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
 low:{n:'Burpees sin salto',v:'burpee2',m:[6,0,3,1],c:'Manos al suelo, pies atrás de uno en uno, vuelve y estira los brazos arriba.',e:'Apoya las manos en una silla firme en vez del suelo.'}}];
const WARM=[{n:'Marcha en el sitio',v:'march',m:[6,7],c:'Sube las rodillas hasta la cadera y mueve los brazos.',e:'Sube menos las rodillas.'},{n:'Círculos de brazos',v:'arms',m:[1],c:'Círculos grandes y lentos, sin arquear la espalda.',e:'Haz círculos más pequeños.'},{n:'Media sentadilla',v:'half',m:[6,5],c:'Baja solo un poco para despertar caderas y rodillas.',e:'Apóyate en una silla.'}];
const COOL=[{n:'Flexión adelante',v:'fold',m:[4],c:'Deja caer el tronco y suelta el cuello. Rodillas algo dobladas.',e:'Apoya las manos en una silla.'},{n:'Estirar la cadera',v:'hipL',m:[6,5],c:'En zancada, empuja la cadera hacia delante. Cambia de lado a la mitad.',e:'Apoya la rodilla de atrás en el suelo.'},{n:'Postura del niño',v:'child',m:[4,1],c:'Sentado sobre los talones, estira los brazos y respira hondo.',e:'Pon un cojín bajo la cadera.'}];

/* ---------- Enfoques de sesión (Generador por objetivo) ---------- */
const FOCUSES={
  all:['Todo el cuerpo',[]],
  upper:['Tren superior',[1,3,5,6,8]], // mantiene 0,2,4,7,9
  lower:['Tren inferior',[2,4,7,8,9]], // mantiene 0,1,3,5,6
  core:['Core y cardio',[1,2,3,5,7]]    // mantiene 0,4,6,8,9
};
// Los enfoques con la mitad de ejercicios dan el doble de vueltas para que la sesión dure lo mismo
const detectFocus=()=>{const s=[...cfg.off].sort((a,b)=>a-b).join(',');for(const[k,[,off]]of Object.entries(FOCUSES))if([...off].sort((a,b)=>a-b).join(',')===s)return k;return'custom'};

/* ---------- Datos guardados ---------- */
const MODES={suave:['Suave',30,15,2],estandar:['Estándar',40,5,2],intenso:['Intenso',45,15,2],expres:['Exprés',40,5,1],custom:['A tu medida']};
const VOLS=[[0,'Sin sonido'],[.25,'Suaves'],[.8,'Fuertes']],LIM={cWork:[15,60,5,'Trabajo',' s'],cRest:[5,30,5,'Cambio',' s'],cRounds:[1,3,1,'Vueltas','']};
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let cfg={mode:'estandar',cWork:40,cRest:10,cRounds:2,vol:.8,voice:false,vibe:true,low:false,dark:matchMedia('(prefers-color-scheme:dark)').matches,warm:false,cool:false,mus:true,goal:3,alt:'',peso:'',cin:'',edad:'',sexo:'',obj:'perder',activ:'1.35',dia:{},off:[],mine:[],kgs:[]},hist=[],total=0;
const cleanCfg=o=>{const c={...cfg};if('lowImpact' in o)o.low=o.lowImpact;
  for(const k in c)if(typeof o[k]===typeof c[k]&&Array.isArray(o[k])===Array.isArray(c[k]))c[k]=o[k];
  if(!Object.hasOwn(MODES,c.mode))c.mode='estandar';if(!VOLS.some(v=>v[0]===c.vol))c.vol=.8;for(const k in LIM)c[k]=Math.min(LIM[k][1],Math.max(LIM[k][0],Math.round(c[k])||0));
  c.goal=Math.min(7,Math.max(1,Math.round(c.goal)||3));for(const k of['off','mine']){c[k]=[...new Set(c[k])].filter(i=>Number.isInteger(i)&&i>=0&&i<10);if(c[k].length>9)c[k]=[]}
  if(!['','h','m'].includes(c.sexo))c.sexo='';if(!['perder','mantener','ganar'].includes(c.obj))c.obj='perder';if(!['1.35','1.5','1.7'].includes(c.activ))c.activ='1.35';
  c.dia=Object.fromEntries(Object.entries(c.dia||{}).filter(([k,v])=>/^\d{4}-\d\d-\d\d$/.test(k)&&Array.isArray(v)).sort().slice(-60).map(([k,v])=>[k,[...new Set(v)].filter(i=>Number.isInteger(i)&&i>=0&&i<5)]));
  c.kgs=c.kgs.filter(k=>/^\d{4}-\d\d-\d\d$/.test(k?.d)&&k.kg>=30&&k.kg<=250).map(k=>({d:k.d,kg:+k.kg}));return c};
const cleanHist=l=>l.filter(h=>h&&typeof h==='object'&&+h.ms>=0).slice(0,200);
{cfg=cleanCfg(read('entreno15_v4')||read('entreno15_v3')||read('entreno15_v2')||read('entreno15')||{});if(detectFocus()==='custom'&&!cfg.mine.length)cfg.mine=[...cfg.off];
 const h=read('entreno15_hist_v3');if(h&&Array.isArray(h.list)){hist=cleanHist(h.list);total=+h.total||hist.length}}
const save=()=>write('entreno15_v4',cfg),saveH=()=>write('entreno15_hist_v3',{list:hist,total});
const ex=i=>cfg.low&&EX[i].low?{...EX[i],...EX[i].low}:EX[i];
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},num=(v,d=1)=>v.toFixed(d).replace('.',',');
const val=(k,a,b)=>{const n=parseFloat(String(cfg[k]).replace(',','.'));return n>=a&&n<=b?n:0};
const tim=()=>{const m=MODES[cfg.mode];return cfg.mode==='custom'?[cfg.cWork,cfg.cRest,cfg.cRounds]:[m[1],m[2],m[3]*(['upper','lower','core'].includes(detectFocus())?2:1)]};
/* La sesión es una lista de tramos: calentar, trabajo y estirar */
function plan(){const[w,r,n]=tim(),on=EX.map((_,i)=>i).filter(i=>!cfg.off.includes(i)),S=[];
  if(cfg.warm)WARM.forEach(d=>S.push({k:'warm',d,pre:5e3,dur:3e4}));
  for(let q=1;q<=n;q++)on.forEach(i=>S.push({k:'work',i,get d(){return ex(i)},pre:r*1e3,dur:w*1e3,q,n}));
  if(cfg.cool)COOL.forEach(d=>S.push({k:'cool',d,pre:5e3,dur:3e4}));
  let t=0;S.forEach(s=>{s.t=t;t+=s.pre+s.dur});S.E=t;S.main=S.filter(s=>s.k==='work').reduce((a,s)=>a+s.pre+s.dur,0);S.N=n*on.length;return S}
const kcal=(main,soft)=>{const w=val('peso',30,250),q=main+soft<3e5?1:5,f=m=>Math.round(w*(m*main+2.5*soft)/36e5/q)*q;return w?[f(3.8),f(8)]:null};

/* ---------- Sonido, voz, pantalla ---------- */
let ac=null,lock=null;
function audio(){try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch{}try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume().catch(()=>{})}catch{}}
function beep(f,len,at=0,k=1){if(!ac||!cfg.vol)return;if(ac.state!=='running')ac.resume().catch(()=>{});const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at,v=cfg.vol*k;o.type='triangle';o.frequency.value=f;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.setValueAtTime(v,t+len-.03);g.gain.linearRampToValueAtTime(0,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len)}
function say(s){if(!cfg.voice||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='es-ES';u.rate=1.05;speechSynthesis.speak(u)}catch{}}
const buzz=p=>{if(cfg.vibe)try{navigator.vibrate?.(p)}catch{}};
async function awake(on){if(!on){lock?.release().catch(()=>{});lock=null;return}try{const l=await navigator.wakeLock.request('screen');if(!run)return l.release();lock?.release().catch(()=>{});lock=l;put('wl','')}catch{put('wl','Aquí no se puede evitar que se apague la pantalla: alarga el bloqueo automático del móvil.')}}

/* ---------- Sesión ---------- */
let view='hoy',S=plan(),el=0,t0=0,run=false,last='',half=-1,easy=false,act={main:0,soft:0},done=new Set(),bars=[],sel=0,logged=false;
const at=()=>{let b=S.length-1;while(b>0&&S[b].t>el)b--;const s=S[b],o=el-s.t,w=o>=s.pre;return{b,s,w,left:w?s.pre+s.dur-o:s.pre-o,pos:w?(o-s.pre)/s.dur:0}};
/* El móvil puede cerrar la página al cambiar a Spotify: se guarda por dónde ibas */
const KEY='entreno15_sesion',keep=()=>write(KEY,{ts:Date.now(),el,act,done:[...done],sig:sig()}),drop=()=>{try{localStorage.removeItem(KEY)}catch{}},sig=()=>S.map(s=>s.k[0]+(s.i??'')+s.pre+s.dur).join();
function resume(d){if(!d||!(d.el>=0)||!d.act||!Array.isArray(d.done))return false;begin();run=false;awake(false);el=Math.min(d.el,S.E-1);act={main:+d.act.main||0,soft:+d.act.soft||0};done=new Set(d.done);last='';keep();sound();tick();return true}
function show(v){view=v;$('app').dataset.v=v;for(const k of['hoy','ejer','comida','prog','cuerpo','train','done'])$(k).hidden=k!==v;(v==='train'?$('stage'):$('hudsrc')).append($('hud'));
  document.querySelectorAll('nav button').forEach(b=>b.dataset.v===v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));if(v!=='train')$('app').classList.remove('work','rest');scrollTo(0,0);if(v!=='train'&&v!=='done')render()}
function begin(i=-1){audio();S=plan();act={main:0,soft:0};done=new Set();half=-1;easy=false;last='';const b=i<0?0:S.findIndex(s=>s.i===i);el=S[Math.max(0,b)].t;
  $('bar').innerHTML=S.map((s,j)=>`<i${j&&(S[j-1].k!==s.k||S[j-1].q!==s.q)?' class="g"':''}><b></b></i>`).join('');bars=[...document.querySelectorAll('#bar b')];show('train');play();beep(587,.14);say('Prepárate. Primero, '+at().s.d.n)}
function play(){audio();run=true;t0=performance.now()-el;awake(true);tick()}
function pause(){run=false;awake(false);tick()}
function jump(b){audio();el=S[Math.max(0,b)].t;t0=performance.now()-el;last='';half=-1;easy=false;tick()}
function finish(){run=false;awake(false);drop();const n=done.size,ms=act.main+act.soft,k=kcal(act.main,act.soft);logged=ms>=6e4;
  if(logged){
    const mWorked=[...done].flatMap(idx=>S[idx]?.d?.m||[]);
    hist.unshift({ts:Date.now(),mode:cfg.mode,ms:Math.round(ms),n,N:S.N,m:mWorked});
    hist.length=Math.min(hist.length,200);total++;saveH()
  }
  put('dt',n===S.N?'Sesión completada':'Sesión terminada');put('d1',mmss(ms));put('d2',n+' de '+S.N);put('d3',k?k[0]===k[1]?String(k[0]):k[0]+' a '+k[1]:'–');put('d3l',k?'kcal aproximadas':'kcal: añade tu peso en Cuerpo');
  $('rc').hidden=!logged;put('adv','');document.querySelectorAll('#rpe button').forEach(b=>b.setAttribute('aria-pressed',false));show('done')}
function tick(){if(view!=='train')return;
  if(run){const p=el;el=Math.min(S.E,performance.now()-t0);if(el>p)S.forEach((s,i)=>{const e=s.t+s.pre+s.dur,a=Math.min(el,e)-Math.max(p,s.t);if(a>0)act[s.k==='work'?'main':'soft']+=a;if(s.k==='work'&&p<e&&el>=e)done.add(i)});
    if(el>=S.E){beep(660,.18);beep(880,.18,.2);beep(1175,.5,.4);buzz([120,80,120,80,260]);say('Entreno terminado. Buen trabajo.');return finish()}}
  const a=at(),s=a.s,e=s.d,sec=Math.ceil(a.left/1000),ph=a.b+(a.w?'w':'r'),key=ph+':'+sec;
  if(run&&key!==last){const was=last.split(':')[0];
    if(was&&was!==ph){if(a.w){beep(1175,.42);buzz(140);say('¡Ya!')}else{easy=false;beep(587,.14);beep(587,.14,.2);buzz([70,60,70]);say('Cambio. Ahora, '+e.n+'. '+(s.pre>9e3?e.c:''))}}
    else if(sec<=3){beep(784,.11);const n=$('time');n.classList.remove('p');void n.offsetWidth;n.classList.add('p')}
    if(a.w&&half!==a.b&&a.pos>=.5){if(a.pos<.6){beep(988,.08,0,.5);beep(988,.08,.12,.5);say(e.v==='hipL'?'Cambia de lado':'Mitad')}half=a.b}}
  if(key!==last)keep();
  last=key;$('app').classList.toggle('work',run&&a.w);$('app').classList.toggle('rest',run&&!a.w);
  put('left','Quedan '+mmss(S.E-el));put('phase',!run?'En pausa':!a.w?'Prepárate':s.k==='warm'?'Calentamiento':s.k==='cool'?'Estiramiento':s.n>1?`Vuelta ${s.q} de ${s.n}`:'Trabajo');
  put('name',e.n);put('time',String(sec));put('cue',easy?e.e:e.c);put('easy',easy?'Ver técnica normal':'Ver versión fácil');$('easy').setAttribute('aria-pressed',easy);put('after',S[a.b+1]?'Después: '+S[a.b+1].d.n:'Es el último');put('go',run?'Pausa':'Seguir');
  bars.forEach((b,i)=>b.style.width=(i<a.b?100:i===a.b?a.pos*100:0)+'%')}

/* ---------- Pantallas ---------- */
const sw=l=>l.map(s=>`<button class="sw" role="switch" data-k="${s[0]}" aria-checked="${cfg[s[0]]}"><span>${s[1]}${s[2]?`<small>${s[2]}</small>`:''}</span><i></i></button>`).join('');
const dkey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),monday=(d,o=0)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7+o);
const sound=()=>{$('mute').setAttribute('aria-label',cfg.vol?'Silenciar pitidos':'Activar pitidos');$('mute').innerHTML=`<svg class="i" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="${cfg.vol?'M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11':'M17 9.5l5 5M22 9.5l-5 5'}"/></svg>`;};
function render(){document.documentElement.classList.toggle('dark',cfg.dark);S=plan();const[w,r,n]=tim(),mn=Math.round(S.E/6e4),on=10-cfg.off.length;
  put('ttl',`Entreno de ${mn} minutos`);$('modes').innerHTML=Object.entries(MODES).map(([k,m])=>`<button data-k="${k}" aria-pressed="${cfg.mode===k}">${m[0]}</button>`).join('');
  put('desc',`${on} ${on===1?'ejercicio':'ejercicios'}, ${w} s de trabajo y ${r} s de cambio, ${n} ${n>1?'vueltas':'vuelta'}.`);
  $('cust').hidden=cfg.mode!=='custom';$('cust').innerHTML=Object.entries(LIM).map(([k,l])=>`<div class="st"><span>${l[3]}</span><div><button data-k="${k}" data-d="-1" aria-label="Menos ${l[3].toLowerCase()}">−</button><b class="n">${cfg[k]}${l[4]}</b><button data-k="${k}" data-d="1" aria-label="Más ${l[3].toLowerCase()}">+</button></div></div>`).join('');

  // Renderizar Enfoque de hoy
  const curF=detectFocus();
  const focusBtns=Object.entries(FOCUSES).map(([k,[label]])=>`<button data-f="${k}" aria-pressed="${curF===k}">${label}</button>`);
  if(cfg.mine.length)focusBtns.push(`<button data-f="mine" aria-pressed="${curF==='custom'}">Mi rutina (${10-cfg.mine.length})</button>`);
  $('focus').innerHTML=focusBtns.join('');
  const activeMuscles=[...new Set(EX.map((_,i)=>i).filter(i=>!cfg.off.includes(i)).flatMap(i=>ex(i).m))].map(m=>MN[m]);
  $('focus-info').innerHTML=``+activeMuscles.map(m=>`<span class="m-pill">${m}</span>`).join('');

  $('sw1').innerHTML=sw([['warm','Calentar antes','3 movimientos, casi 2 minutos'],['cool','Estirar al final','3 estiramientos, casi 2 minutos'],['low','Sin saltos','Más suave para rodillas y vecinos']]);
  $('sw2').innerHTML=sw([['voice','Voz que anuncia los ejercicios','En algunos móviles baja o pausa la música'],...(navigator.vibrate?[['vibe','Vibración','En los cambios de fase']]:[]),['dark','Modo oscuro','']]);
  $('vol').innerHTML=VOLS.map(v=>`<button data-k="${v[0]}" aria-pressed="${cfg.vol===v[0]}">${v[1]}</button>`).join('');
  sound();
  $('cm').setAttribute('aria-pressed',cfg.mus);
  put('sub',`${on} en tu rutina. Toca uno para verlo en 3D.`);
  $('list').innerHTML=EX.map((_,i)=>{const e=ex(i),off=cfg.off.includes(i),o=sel===i&&view==='ejer',M=e.m.map(q=>MN[q]).join(', ');return`<li class="${off?'off ':''}${o?'sel':''}"><button class="hd" data-i="${i}" aria-expanded="${o}"><b class="n">${i+1}</b><span>${e.n}<small>${off?'Fuera de tu rutina':M[0].toUpperCase()+M.slice(1)}</small></span></button>${o?`<div class="dt"><dl><dt>Técnica</dt><dd>${e.c}</dd><dt>Respiración</dt><dd>${e.r}</dd><dt>Error típico</dt><dd>${e.x}</dd><dt>Versión fácil</dt><dd>${e.e}</dd></dl><div class="ac">${off?'':`<button class="pri" data-go="${i}">Empezar desde aquí</button>`}<button class="sec" data-off="${i}">${off?'Añadir a la rutina':'Quitar de la rutina'}</button></div></div>`:''}</li>`}).join('');
  progress();bodyInfo();todayMenu();food()}
/* Lo que toca hoy según el menú semanal (menu/), que comparte navegador con esta página */
function todayMenu(){if(window.claude)return;const d=new Date(),w=read('menu_v1')?.sem?.[dkey(monday(d))]?.n,i=(d.getDay()+6)%7*2,ok=Array.isArray(w)&&w.length===14;
  $('hm').hidden=false;put('hmt',ok?'Hoy en el menú':'Menú de la semana');put('hma',ok?'Ver semana':'Elegir');put('hmp',ok?`Comida: ${w[i]}. Cena: ${w[i+1]}.`:'Ya viene pensado: cambia lo que no os apetezca y mándalo por WhatsApp.')}
function progress(){const now=new Date(),days=new Set(hist.filter(h=>h.ts).map(h=>dkey(new Date(h.ts)))),cnt=o=>{let c=0;for(let i=0;i<7;i++)if(days.has(dkey(monday(now,o+i))))c++;return c},wk=cnt(0);
  put('gt',`${wk} de ${cfg.goal} ${cfg.goal===1?'día':'días'} esta semana`);$('week').innerHTML=[...'LMXJVSD'].map((d,i)=>{const x=monday(now,i);return`<li class="${days.has(dkey(x))?'on ':''}${dkey(x)===dkey(now)?'now':''}">${d}<b class="n">${x.getDate()}</b></li>`}).join('');
  let st=wk>=cfg.goal?1:0;for(let o=-7;o>-700&&cnt(o)>=cfg.goal;o-=7)st++;
  put('streak',wk>=cfg.goal?`Objetivo cumplido. ${st>1?`Llevas ${st} semanas seguidas.`:''}`:`Te ${cfg.goal-wk===1?'queda 1 día':`quedan ${cfg.goal-wk} días`} para tu objetivo.${st?` Racha: ${st} ${st===1?'semana':'semanas'}.`:''}`);

  // Mapa de calor muscular semanal (últimos 7 días)
  const cutoff=+new Date(now.getFullYear(),now.getMonth(),now.getDate()-6),mCounts=new Array(8).fill(0);
  hist.filter(h=>h.ts>=cutoff).forEach(h=>{
    if(Array.isArray(h.m))h.m.forEach(q=>{if(q>=0&&q<8)mCounts[q]++})
  });
  const maxM=Math.max(1,...mCounts),any=mCounts.some(Boolean),low=mCounts.indexOf(Math.min(...mCounts));
  $('mheat').hidden=!any;put('mheat-sub',any?`Ejercicios que has hecho de cada zona en los últimos 7 días. Lo que menos: ${MN[low]}.`:'Al terminar un entreno verás aquí qué zonas has trabajado y cuáles te faltan.');
  $('mheat').innerHTML=MN.map((name,i)=>{const c=mCounts[i],pct=c?Math.max(6,Math.round(c/maxM*100)):0;return`<div class="mbar"><span>${name}</span><i><b style="width:${pct}%"></b></i><span class="n">${c}</span></div>`}).join('');

  put('p1',String(total));put('p2',String(Math.round(hist.reduce((a,h)=>a+(h.ms||0),0)/6e4)));put('p3',String(hist.reduce((a,h)=>a+(h.n||0),0)));
  $('hist').innerHTML=hist.length?hist.slice(0,8).map(h=>`<li><span>${esc(h.ts?new Date(h.ts).toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'}):h.txt||'')}<br><span class="s sm">${esc(MODES[h.mode]?.[0]||h.mode)}${h.rpe?', '+['','fácil','bien','muy duro'][h.rpe]:''}</span></span><span class="n">${mmss(h.ms)}${h.N?`<br><span class="s sm">${+h.n} de ${+h.N}</span>`:''}</span></li>`).join(''):'<li class="s">Tu primer entreno aparecerá aquí.</li>';
  $('clr').hidden=!hist.length;put('clr','Borrar historial');chart()}
function chart(){const K=cfg.kgs.slice(-30),w=$('chart').clientWidth||320,h=170;$('chart').style.display=K.length>1?'block':'none';$('wd').hidden=!K.length;
  const a=K[0],b=K[K.length-1];put('wt',!K.length?'Guarda tu peso de vez en cuando, mejor por la mañana y una vez por semana, y verás aquí la evolución.':K.length===1?`${num(b.kg)} kg guardados. Con otro registro aparecerá la gráfica.`:`${num(b.kg)} kg. ${Math.abs(b.kg-a.kg)<.05?'Igual que':`${num(Math.abs(b.kg-a.kg))} kg ${b.kg<a.kg?'menos':'más'} que`} el ${new Date(a.d+'T12:00').toLocaleDateString('es-ES',{day:'numeric',month:'long'})}.`);
  if(K.length<2)return;const D=k=>{const[y,m,d]=k.d.split('-');return+new Date(y,m-1,d)},v=K.map(k=>k.kg),lo=Math.min(...v)-1,hi=Math.max(...v)+1,X=k=>12+(D(k)-D(a))/((D(b)-D(a))||1)*(w-24),Y=k=>24+(hi-k.kg)/(hi-lo)*(h-62),f=k=>new Date(D(k)).toLocaleDateString('es-ES',{day:'numeric',month:'short'});
  $('chart').innerHTML=`<path d="M0 ${h-26}H${w}" stroke="var(--line)"/><path d="M${K.map(k=>X(k).toFixed(1)+' '+Y(k).toFixed(1)).join('L')}" fill="none" stroke="var(--act)" stroke-width="3" stroke-linejoin="round"/>${K.map(k=>`<circle cx="${X(k)}" cy="${Y(k)}" r="4.5" fill="var(--act)"/>`).join('')}<text x="2" y="${Y(a)-10}">${num(a.kg)}</text><text x="${w-2}" y="${Y(b)-10}" text-anchor="end">${num(b.kg)}</text><text x="2" y="${h-7}">${f(a)}</text><text x="${w-2}" y="${h-7}" text-anchor="end">${f(b)}</text>`}
const CAT=[['Bajo peso','menos de 18,5',0],['Peso normal','18,5 a 24,9',18.5],['Sobrepeso','25 a 29,9',25],['Obesidad, grado I','30 a 34,9',30],['Obesidad, grado II','35 a 39,9',35],['Obesidad, grado III','40 o más',40]];
function bodyInfo(){const h=val('alt',100,230),w=val('peso',30,250),c=val('cin',40,220),m=h/100,b=h&&w?w/m**2:0,B=Math.round(b*10)/10;
  for(const[k,v]of[['alt',h],['peso',w],['cin',c]])$(k).setAttribute('aria-invalid',!!cfg[k]&&!v);
  food();$('noimc').hidden=!!b;$('c1').hidden=!b;$('c2').hidden=!w;$('c3').hidden=!(c&&h);const ci=b?CAT.findLastIndex(q=>B>=q[2]):-1;
  $('itab').innerHTML=CAT.map((q,i)=>`<tr${i===ci?' aria-current="true"':''}><td>${q[0]}${i===ci?' (tú)':''}</td><td class="n">${q[1]}</td></tr>`).join('');
  put('ieq',b?`${num(w)} kg ÷ (${num(m,2)} m × ${num(m,2)} m) = ${num(b)}`:'peso en kg ÷ (altura en m × altura en m)');
  if(b){put('imc',num(b));const x=v=>Math.max(0,Math.min(100,(v-15)/27*100));$('scale').innerHTML=`<em style="left:${x(18.5)}%;width:${x(25)-x(18.5)}%"></em>`+[[18.5,'18,5'],[25,'25'],[30,'30'],[35,'35'],[40,'40']].map(v=>`<span class="n" style="left:${x(v[0])}%">${v[1]}</span>`).join('')+`<b style="left:${x(b)}%"></b>`;
    put('icat',`La OMS clasifica ${num(b)} como ${(CAT[ci][0][0].toLowerCase()+CAT[ci][0].slice(1))}. ${ci===0?'Si no es habitual en ti o has perdido peso sin buscarlo, coméntalo con tu médico.':ci===1?'La franja verde marca ese rango.':'La franja verde marca el rango normal.'}`);
    const lo=18.5*m*m,hi=24.9*m*m;put('irng',`Para ${num(m,2)} m, el rango normal va de ${Math.round(lo)} a ${Math.round(hi)} kg, y cada punto de IMC son unos ${num(m*m)} kg.${ci>1?` No hace falta llegar ahí para notar mejoras: perder un 5 % (unos ${Math.round(w*.05)} kg) y moverte más ya suele ayudar.`:''}`)}
  if(c&&h){const r=c/h;put('ica',num(r,2));put('ictx',r<.4?'Por debajo de 0,40, el inicio del rango de referencia.':r<.5?`Tu cintura mide menos de la mitad que tu altura (${num(h/2)} cm). Es lo recomendado.`:`La referencia es menos de 0,50. Para tu altura, una cintura por debajo de ${num(h/2)} cm. ${r<.6?'Entre 0,50 y 0,59 el riesgo para la salud aumenta.':'A partir de 0,60 el riesgo es alto: merece la pena consultarlo.'}`)}
  if(w){const k=kcal(S.main,S.E-S.main);put('kc',k[0]+' a '+k[1]);put('kctx',`Para la sesión de ${Math.round(S.E/6e4)} minutos que tienes elegida, de ritmo moderado a intenso.`)}
  const W=w||70;put('keq',`8 MET × ${num(W)} kg × 0,25 horas = ${Math.round(8*W*.25)} kcal${w?'':' (ejemplo)'}`)}

/* ---------- Comida ---------- */
// Cómo ajustar solo tu plato con cada receta del menú (códigos de menu/menu.js)
const TIP={le:'Con más verdura que chorizo. Un plato, sin pan aparte.',al:'Con más verdura que chorizo. Un plato, sin pan aparte.',ga:'Con espinacas va perfecto. Un plato, sin pan aparte.',va:'Más vainas que patata. Añade un huevo o atún para la proteína.',vg:'Más vainas y unas 5 gyozas, a la plancha y con agua en vez de aceite.',pu:'Muy buena opción. Filete a la plancha.',pg:'Buen plato de puré y unas 5 gyozas a la plancha.',pc:'La pasta, un puño cocido. Carne magra y ensalada delante.',es:'Un puño de pasta, atún o pollo para la proteína y ensalada delante.',ep:'Más lechuga y tomate que pasta, atún al natural y una cucharada de aceite.',ac:'Un puño de arroz, huevo a la plancha y ensalada delante.',ah:'Un puño de arroz, huevo a la plancha y ensalada delante.',en:'Pechuga sin empanar y mayonesa ligera o mezclada con yogur.',eg:'Mayonesa ligera o mezclada con yogur, y ensalada al lado.',ef:'Muy buena opción. Si te quedas con hambre, añade un trozo de pan integral.',ec:'Muy buena opción. Si te quedas con hambre, añade un trozo de pan integral.',ab:'3 o 4 albóndigas, patata cocida en vez de frita y ensalada.',pe:'El tuyo a la plancha, o empanado en airfryer, con ensalada.',pl:'De lo mejor del menú. Aceite con cuchara.',pp:'Patata del tamaño del puño y añade una verdura.',sa:'De lo mejor del menú. Poca salsa, que lleva azúcar.',me:'De lo mejor del menú. Puedes repetir verdura.',tf:'Con 2 huevos basta. Añade ensalada o tomate.',tp:'Una porción y mucha ensalada.',hp:'Huevos a la plancha y patata cocida o en airfryer. Añade tomate.',gy:'Unas 5 gyozas a la plancha, el huevo y una ensalada.',ff:'Patata del tamaño del puño y añade una verdura.',lo:'Lomo a la plancha, patata cocida o en airfryer y ensalada.',ph:'Sin piel, con verduras asadas además de patata.',ha:'Disfrútala: una, con ensalada en vez de patatas fritas y agua.',pi:'Disfrútala: 2 o 3 porciones con una ensalada grande.',ss:'Disfrútalas en plato pequeño, patata en airfryer y tomate al lado.',sw:'Pan integral, pavo o atún, y tomate y lechuga dentro.',bo:'Medio bocata con tomate y una ensalada o fruta.',fu:'Elige plancha u horno, ensalada de primero y agua.',so:'Completa con una ensalada o verdura.'};
const HAB=['Verdura en la comida y en la cena','2 piezas de fruta o más','Proteína en cada comida','Agua, sin refrescos ni alcohol','He parado al estar lleno'];
function food(){const d=new Date(),i=(d.getDay()+6)%7*2,s=window.claude?null:read('menu_v1')?.sem?.[dkey(monday(d))],ok=Array.isArray(s?.n)&&s.n.length===14&&Array.isArray(s.m);
  put('ch',ok?'Hoy en tu plato':'Menú de la semana');$('ca').hidden=!!window.claude;put('ca',ok?'Ver semana':'Elegir');
  $('cp').innerHTML=ok?[0,1].map(t=>`<div><p><span class="s sm">${t?'Cena':'Comida'}</span><b>${esc(s.n[i+t])}</b></p><p>${TIP[s.m[i+t]]||'Medio plato de verdura, un cuarto de proteína y un cuarto de hidratos.'}</p></div>`).join(''):'<p class="s">Cuando elijáis el menú, aquí verás la comida y la cena de cada día y cómo ajustar tu plato sin cocinar dos veces.</p>';
  const k=dkey(d),h=cfg.dia[k]||[];$('hab').innerHTML=HAB.map((t,j)=>`<button data-h="${j}" aria-pressed="${h.includes(j)}">${t}</button>`).join('');
  $('habw').innerHTML=[6,5,4,3,2,1,0].map(o=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()-o),n=(cfg.dia[dkey(x)]||[]).length;return`<li><i><b style="height:${n*20}%"></b></i>${'DLMXJVS'[x.getDay()]} ${n}</li>`}).join('');
  const w=val('peso',30,250),a=val('alt',100,230),e=val('edad',1,100);$('edad').setAttribute('aria-invalid',!!cfg.edad&&!e);let q='Rellena edad y sexo aquí, y altura y peso en Cuerpo.';
  if(e&&e<18)q='Estos cálculos son solo para adultos.';
  else if(!w||!a)q='Falta tu altura y tu peso: escríbelos en la pestaña Cuerpo.';else if(e&&cfg.sexo){
    const m=a/100,b=w/m**2,r=10*w+6.25*a-5*e+(cfg.sexo==='h'?5:-161),t=r*+cfg.activ,bajo=b<18.5,o=bajo&&cfg.obj==='perder'?'mantener':cfg.obj,R=v=>Math.round(v/50)*50,kc=o==='perder'?Math.max(r,t*.85,cfg.sexo==='h'?1500:1200):o==='ganar'?t*1.08:t,pw=b>30?30*m*m:w,falta=t-kc;
    put('neq',`${Math.round(r)} kcal en reposo × ${num(+cfg.activ,2)} = ${Math.round(t)} kcal`);
    $('nec').innerHTML=`<dl><div><dt class="big n">${R(kc-75)}–${R(kc+75)}</dt><dd>kcal al día</dd></div><div><dt class="big n">${Math.round(pw*1.2/5)*5}–${Math.round(pw*1.6/5)*5} g</dt><dd>de proteína al día</dd></div></dl>`+(bajo&&cfg.obj==='perder'?'<p>Tu IMC está por debajo de 18,5, así que no te muestro un plan para perder peso. Consúltalo con tu médico.</p>':o==='perder'?`<p>Gastas unas ${R(t)} kcal al día. Comiendo unas ${R(falta)} menos, lo normal es perder alrededor de ${num(falta*7/7700)} kg por semana, con altibajos.</p>`:o==='ganar'?'<p>Un poco por encima de lo que gastas, junto con entrenamiento de fuerza.</p>':'<p>Lo que gastas en un día normal.</p>')+'<p class="s sm">No hace falta contarlo. Sirve para hacerte una idea: el plato y los hábitos de arriba ya te acercan.</p>';return}
  put('neq','kcal en reposo × actividad = kcal al día');$('nec').innerHTML=`<p class="s">${q}</p>`}

/* ---------- Eventos ---------- */
const foc=(b,q)=>document.querySelector(`#${b} ${q}`)?.focus({preventScroll:true}),bk=e=>e.target.closest('button');
document.querySelector('nav').onclick=e=>{const b=bk(e);if(b)show(b.dataset.v)};
for(const d of document.querySelectorAll('dialog'))d.onclick=e=>{if(e.target===d||e.target.closest('[data-close]'))d.close()};
document.querySelector('[data-set]').onclick=()=>{$('set').showModal();$('set').scrollTop=0};$('start').onclick=()=>begin();
$('modes').onclick=e=>{const k=bk(e)?.dataset.k;if(k){cfg.mode=k;save();render();foc('modes',`[data-k=${k}]`)}};
$('focus').onclick=e=>{const f=bk(e)?.dataset.f;if(!f)return;cfg.off=[...(f==='mine'?cfg.mine:FOCUSES[f][1])];save();render();foc('focus',`[data-f=${f}]`)};
$('cust').onclick=e=>{const b=bk(e);if(!b)return;const{k,d}=b.dataset,l=LIM[k];cfg[k]=Math.min(l[1],Math.max(l[0],cfg[k]+d*l[2]));save();render();foc('cust',`[data-k=${k}][data-d="${d}"]`)};
for(const i of['sw1','sw2'])$(i).onclick=e=>{const k=bk(e)?.dataset.k;if(!k)return;cfg[k]=!cfg[k];save();render();foc(i,`[data-k=${k}]`);if(k==='voice')say('Voz activada');if(k==='vibe')buzz(80)};
$('vol').onclick=e=>{const k=bk(e)?.dataset.k;if(k===undefined)return;cfg.vol=+k;save();render();audio();beep(784,.12);beep(1175,.2,.16);foc('vol',`[data-k="${k}"]`)};
$('list').onclick=e=>{const b=bk(e);if(!b)return;const{i,go,off}=b.dataset;
  if(go)return begin(+go);if(off){const k=+off;if(cfg.off.includes(k))cfg.off=cfg.off.filter(x=>x!==k);else if(cfg.off.length<9)cfg.off.push(k);if(detectFocus()==='custom')cfg.mine=[...cfg.off];save();render();foc('list',`[data-off="${k}"]`);return}
  sel=+i;az=null;render();foc('list',`[data-i="${i}"]`);$('list').children[sel].scrollIntoView({block:'start',behavior:calm.matches?'auto':'smooth'})};
for(const[i,d]of[['gm',-1],['gp',1]])$(i).onclick=()=>{cfg.goal=Math.min(7,Math.max(1,cfg.goal+d));save();progress()};
$('ws').onclick=()=>{const w=val('peso',30,250);if(!w){show('cuerpo');$('peso').focus();return}const d=dkey(new Date());cfg.kgs=cfg.kgs.filter(k=>k.d!==d);cfg.kgs.push({d,kg:w});save();progress();if(cfg.kgs.length>1)return;put('wt',`Guardado: ${num(w)} kg. Cambia tu peso en Cuerpo cuando te vuelvas a pesar.`)};
$('wd').onclick=()=>{cfg.kgs.pop();save();progress()};
$('bcopy').onclick=async()=>{const t=JSON.stringify({app:'entreno15',cfg,hist:{list:hist,total}});try{await navigator.clipboard.writeText(t);put('bmsg','Datos copiados.')}catch{$('bbox').hidden=false;$('btext').value=t;$('btext').select();put('bmsg','No se ha podido copiar solo: copia el texto a mano.')}};
$('bopen').onclick=()=>{const b=$('bbox');b.hidden=!b.hidden;$('bopen').setAttribute('aria-expanded',!b.hidden);if(!b.hidden){$('btext').value='';$('btext').focus()}};
$('brest').onclick=()=>{let d;try{d=JSON.parse($('btext').value)}catch{}if(d?.app!=='entreno15'||!d.cfg||!Array.isArray(d.hist?.list))return put('bmsg','Ese texto no es una copia de Entreno 15. Tus datos siguen igual.');
  cfg=cleanCfg(d.cfg);hist=cleanHist(d.hist.list);total=Math.max(+d.hist.total||0,hist.length);save();saveH();for(const k of['alt','peso','cin','edad','sexo','obj','activ'])$(k).value=cfg[k];render();$('bbox').hidden=true;$('bopen').setAttribute('aria-expanded',false);put('bmsg','Datos restaurados.')};
for(const k of['edad','sexo','obj','activ']){$(k).value=cfg[k];$(k).addEventListener(k==='edad'?'input':'change',()=>{cfg[k]=$(k).value.trim();save();food()})}
$('hab').onclick=e=>{const j=bk(e)?.dataset.h;if(j===undefined)return;const k=dkey(new Date()),h=cfg.dia[k]||[];cfg.dia[k]=h.includes(+j)?h.filter(x=>x!==+j):[...h,+j];save();food();foc('hab',`[data-h="${j}"]`)};
let wipe=0;$('clr').onclick=()=>{if($('clr').textContent!=='Borrar historial'){clearTimeout(wipe);hist=[];total=0;saveH();return progress()}put('clr','Toca otra vez para borrar');wipe=setTimeout(()=>put('clr','Borrar historial'),3000)};
for(const k of['alt','peso','cin'])$(k).value=cfg[k];$('me').oninput=()=>{for(const k of['alt','peso','cin'])cfg[k]=$(k).value.trim();save();bodyInfo()};$('me').onsubmit=e=>{e.preventDefault();document.activeElement.blur()};
$('rpe').onclick=e=>{const b=bk(e);if(!b)return;const k=+b.dataset.k;hist[0].rpe=k;saveH();document.querySelectorAll('#rpe button').forEach(x=>x.setAttribute('aria-pressed',x===b));put('adv',k===1?(cfg.mode==='intenso'?'La próxima, prueba el ritmo A tu medida con 50 s de trabajo.':'La próxima vez puedes subir a Intenso.'):k===2?'Ese es el punto. Repite este ritmo un par de sesiones más.':'Normal si estás empezando. La próxima, prueba Suave o activa Sin saltos.')};
$('go').onclick=()=>run?pause():play();$('prev').onclick=()=>{const a=at();jump(a.w?a.b:a.b-1)};
const ask=()=>{pause();put('qs',`Llevas ${mmss(act.main+act.soft)} y ${done.size} ${done.size===1?'ejercicio terminado':'ejercicios terminados'}.`);$('ask').showModal()};
$('next').onclick=()=>{const a=at();a.b<S.length-1?jump(a.b+1):ask()};$('quit').onclick=ask;$('qk').onclick=()=>{$('ask').close();play()};$('qf').onclick=()=>{$('ask').close();finish()};
$('easy').onclick=()=>{easy=!easy;tick()};const mute=()=>{cfg.vol=cfg.vol?0:.8;save();const s=S;render();S=s;if(cfg.vol){audio();beep(784,.12)}};$('mute').onclick=mute;$('home2').onclick=()=>show('hoy');
addEventListener('keydown',e=>{if(view!=='train'||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return;if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();$('go').click()}else if(e.key==='ArrowRight')$('next').click();else if(e.key==='ArrowLeft')$('prev').click();else if(e.key.toLowerCase()==='m')mute()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&run){awake(true);last='';tick()}});
const cro=new ResizeObserver(()=>{if(view==='prog')chart()});cro.observe($('chart').parentElement);

/* ---------- Escena 3D ---------- */
const calm=matchMedia('(prefers-reduced-motion:reduce)'),R=Math.PI/180;let az=null,tilt=0,slow=false,clock=0,home=0;
$('cg').onclick=()=>{const c=cur?.cam[0]??30;az=(az??c)+(Math.abs(c)<40?90:55);if(az-c>330)az=null};
$('cl').onclick=()=>{slow=!slow;$('cl').setAttribute('aria-pressed',slow)};$('cm').onclick=()=>{cfg.mus=!cfg.mus;save();$('cm').setAttribute('aria-pressed',cfg.mus)};
{const s=$('stage');let on=0,x=0,y=0;s.onpointerdown=e=>{if(e.target.closest('button'))return;on=1;x=e.clientX;y=e.clientY;s.setPointerCapture(e.pointerId)};
 s.onpointermove=e=>{if(!on||!cur)return;az=(az??cur.cam[0])-(e.clientX-x)*.55;if(e.pointerType==='mouse')tilt=Math.max(-14,Math.min(55,tilt+(e.clientY-y)*.3));x=e.clientX;y=e.clientY};s.onpointerup=s.onpointercancel=()=>on=0}
let cur=null;
function scene3d(){
  const B=crearCuerpo('texturas/atleta.jpg'),st=$('stage'),r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;st.prepend(r.domElement);$('msg').hidden=true;
  const s=new THREE.Scene(),hemi=new THREE.HemisphereLight('#ffffff','#7d8580',1.55),d=new THREE.DirectionalLight('#fff3e2',2.3),rim=new THREE.DirectionalLight('#9fdcea',1.1);
  d.position.set(1.7,3.8,2.5);d.castShadow=true;d.shadow.mapSize.set(1024,1024);Object.assign(d.shadow.camera,{left:-1.5,right:1.5,top:1.9,bottom:-1.5,near:.5,far:9});d.shadow.normalBias=.018;d.shadow.radius=4;rim.position.set(-2.4,2,-2.6);s.add(B.root,hemi,d,rim);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.ShadowMaterial({opacity:.3}));fl.rotation.x=-Math.PI/2;fl.position.y=.0005;fl.receiveShadow=true;s.add(fl);
  const sh=new THREE.Shape(),a=.42,b=1.08,q=.06;sh.moveTo(-a+q,-b);sh.lineTo(a-q,-b);sh.quadraticCurveTo(a,-b,a,-b+q);sh.lineTo(a,b-q);sh.quadraticCurveTo(a,b,a-q,b);sh.lineTo(-a+q,b);sh.quadraticCurveTo(-a,b,-a,b-q);sh.lineTo(-a,-b+q);sh.quadraticCurveTo(-a,-b,-a+q,-b);
  const rug=new THREE.Mesh(new THREE.ShapeGeometry(sh,8),new THREE.MeshStandardMaterial({roughness:1}));rug.rotation.x=-Math.PI/2;rug.position.y=-.002;rug.receiveShadow=true;s.add(rug);
  const cam=new THREE.PerspectiveCamera(28,1,.1,40),C={az:28,po:8,D:6,y:.95,z:0,set:false},ro=new ResizeObserver(()=>{const w=st.clientWidth,h=st.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();C.set=false});ro.observe(st);
  let theme=null,id='',from=null,bt=0,vec=null,pt=0;
  function frame(n){requestAnimationFrame(frame);const dt=Math.min(.1,(n-pt)/1000);pt=n;if(!st.clientWidth)return;
    let e;if(view==='train')e=at().s.d;else if(view==='ejer')e=ex(sel);else if(view==='hoy'){home+=dt;const on=EX.map((_,i)=>i).filter(i=>!cfg.off.includes(i));e=ex(on[calm.matches?0:Math.floor(home/6.5)%on.length])}else e={v:'rest',n:'',m:[]};
    const m=B.M[e.v];if(id!==e.v){from=vec;id=e.v;bt=n;clock=0;cur=m;if(view!=='ejer')az=null;put('tn',view==='train'?'':e.n);put('tm','')}
    put('tn',view==='train'||view==='done'?'':e.n);put('tm',cfg.mus&&view!=='train'?e.m.slice(0,3).map(q=>MN[q]).join(', '):'');
    if(view!=='train'||run)clock+=dt*(slow?.4:1);let u=clock/m.T;if(calm.matches){const k=Math.floor(clock/1.6)%m.ts.length;u=m.ts[k]}
    let v=m.at(u);const k=(n-bt)/750;if(from&&k<1&&!calm.matches){const t=k*k*k*(k*(k*6-15)+10);v=v.map((x,i)=>from[i]+(x-from[i])*t)}else{v[6]+=Math.sin(n/900)*.6}vec=v;B.pose(v);
    for(let i=0;i<8;i++){const g=cfg.mus&&e.m.includes(i)?e.m.indexOf(i)<2?1:.72:0;B.mus[i]+=(g-B.mus[i])*Math.min(1,dt*6)}
    if(theme!==cfg.dark){theme=cfg.dark;rug.material.color.set(getComputedStyle(document.documentElement).getPropertyValue('--rug').trim())}
    const f=Math.tan(14*R),g={az:az??m.cam[0],po:Math.max(2,m.cam[1]+tilt),y:m.y??m.box[1]/2-.08,z:m.z||0},wide=Math.abs(Math.sin(g.az*R)),bw=m.box[0]*(m.box[0]>1.6?.45+.55*wide:1);
    const H=st.clientHeight,pt0=view==='train'?56:34,av=Math.max(.5,(H-pt0-52)/H);g.D=Math.max(m.box[1]*1.02/2/f/av,bw*1.04/2/f/cam.aspect)+.55;g.y-=(52-pt0)/H*g.D*f;const l=C.set?1-Math.exp(-dt*5):1;C.set=true;for(const q in g)C[q]+=(g[q]-C[q])*l;
    cam.position.set(C.D*Math.sin(C.az*R)*Math.cos(C.po*R),C.y+C.D*Math.sin(C.po*R),C.z+C.D*Math.cos(C.az*R)*Math.cos(C.po*R));cam.lookAt(0,C.y,C.z);r.render(s,cam)}
  requestAnimationFrame(frame)}
const hot=window.claude?.hot,boot=d=>{const p=read(KEY),ok=p&&Date.now()-p.ts<36e5&&p.sig===sig();if(!ok)drop();if(d?.view==='train'?resume(d):ok&&resume(p))return;show(d?.view&&!['done','train'].includes(d.view)?d.view:'hoy')};
hot?.snapshot?.(()=>({view,el,act,done:[...done]}));hot?.ready?hot.ready(boot):boot(hot?.data);
setInterval(tick,100);
const lib=document.createElement('script'),fail=()=>{$('msg').hidden=false;put('msg','No se ha podido cargar el entrenador 3D. Revisa la conexión y recarga; el temporizador funciona igual.')};
lib.src='vendor/three.min.js';lib.onload=()=>{try{scene3d()}catch(e){console.error(e);fail()}};lib.onerror=fail;document.head.append(lib);
// Instalable y sin conexión cuando se sirve por HTTPS como web propia
if(!window.claude&&location.protocol==='https:')navigator.serviceWorker?.register('sw.js').catch(()=>{});
}
