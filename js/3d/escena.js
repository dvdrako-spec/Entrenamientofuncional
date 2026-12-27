/* Escena: luces, suelo, cámara y bucle de dibujo. No conoce la app: pregunta el estado() en cada fotograma
   (los campos están explicados en js/vistas/entrenador.js). */
import*as THREE from'../../vendor/three.module.min.js';
import{crearCuerpo}from'./cuerpo.js';

const R=Math.PI/180;

/* Las mallas se calculan en un worker. Si el navegador no puede, crearCuerpo las calcula en la página */
function pedirMallas(){
  return new Promise(ok=>{
    try{
      const w=new Worker(new URL('./malla.worker.js',import.meta.url),{type:'module'}),fin=m=>{clearTimeout(limite);w.terminate();ok(m)};
      const limite=setTimeout(fin,15000);
      w.onmessage=e=>fin(e.data);w.onerror=()=>fin();
    }catch{ok()}
  });
}

function crearLuces(){
  const hemi=new THREE.HemisphereLight('#ffffff','#7d8580',1.55),sol=new THREE.DirectionalLight('#fff3e2',2.3),contra=new THREE.DirectionalLight('#9fdcea',1.1);
  sol.position.set(1.7,3.8,2.5);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);
  Object.assign(sol.shadow.camera,{left:-1.5,right:1.5,top:1.9,bottom:-1.5,near:.5,far:9});sol.shadow.normalBias=.018;sol.shadow.radius=4;
  contra.position.set(-2.4,2,-2.6);
  return[hemi,sol,contra];
}

function crearSuelo(){
  const sombra=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.ShadowMaterial({opacity:.3}));
  const s=new THREE.Shape(),a=.42,b=1.08,q=.06;
  s.moveTo(-a+q,-b);s.lineTo(a-q,-b);s.quadraticCurveTo(a,-b,a,-b+q);s.lineTo(a,b-q);s.quadraticCurveTo(a,b,a-q,b);s.lineTo(-a+q,b);s.quadraticCurveTo(-a,b,-a,b-q);s.lineTo(-a,-b+q);s.quadraticCurveTo(-a,-b,-a+q,-b);
  const esterilla=new THREE.Mesh(new THREE.ShapeGeometry(s,8),new THREE.MeshStandardMaterial({roughness:1}));
  for(const[m,y]of[[sombra,.0005],[esterilla,-.002]]){m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true}
  return{sombra,esterilla};
}

/* Baja la resolución si el móvil no llega a unos 40 fotogramas por segundo */
function ajustarNitidez(r,max){
  let n=0,t=0,nitidez=max;
  return dt=>{
    if(dt>=.1){n=t=0;return false} // parón suelto: la página estaba oculta
    t+=dt;if(++n<60)return false;
    const media=t/n;n=t=0;
    if(media<.025||nitidez<=1)return false;
    nitidez=Math.max(1,nitidez-.25);r.setPixelRatio(nitidez);return true;
  };
}

export async function iniciarEscena(caja,{estado,alCambiar,alPintar,textura}){
  const cuerpo=crearCuerpo(textura,await pedirMallas());
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true}),nitidez=Math.min(devicePixelRatio||1,2),medir=ajustarNitidez(r,nitidez);
  r.setPixelRatio(nitidez);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  const escena=new THREE.Scene(),{sombra,esterilla}=crearSuelo();
  escena.add(cuerpo.root,...crearLuces(),sombra,esterilla);
  const cam=new THREE.PerspectiveCamera(28,1,.1,40),C={az:28,po:8,D:6,y:.95,z:0};
  let quieta=false; // la cámara ya está colocada y puede moverse con suavidad

  const medidas=()=>{const w=caja.clientWidth,h=caja.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();quieta=false};
  new ResizeObserver(medidas).observe(caja);

  /* Postura: primero el cambio desde el ejercicio anterior y después el movimiento, desde su inicio */
  let id='',paso=null,avance=0,actual=null,reloj=0;
  function empezar(m,calma){paso=actual&&!calma?cuerpo.cambio(actual,m.at(0)):null;avance=reloj=0}
  function mover(e,m,dt){
    if(paso){avance+=dt/paso.T;if(avance>=1)paso=null}
    else reloj+=dt*e.velocidad;
    cuerpo.vivir(e.calma?0:dt,e.esfuerzo);
    actual=paso?paso.at(avance,m.at(0)):m.at(e.calma?m.ts[Math.floor(reloj/1.6)%m.ts.length]:reloj/m.T);
    cuerpo.pose(actual);
    for(let i=0;i<cuerpo.mus.length;i++){const q=e.musculos.indexOf(i),g=q<0?0:q<2?1:.72;cuerpo.mus[i]+=(g-cuerpo.mus[i])*Math.min(1,dt*6)}
  }

  /* Encuadre: la caja del movimiento cabe entre los controles de arriba y de abajo */
  function encuadrar(e,m,dt){
    const f=Math.tan(14*R),H=caja.clientHeight,g={az:e.camara.az??m.cam[0],po:Math.max(2,m.cam[1]+e.camara.tilt),y:m.y??m.box[1]/2-.08,z:m.z||0};
    const ancho=m.box[0]*(m.box[0]>1.6?.45+.55*Math.abs(Math.sin(g.az*R)):1),libre=Math.max(.5,(H-e.margenArriba-e.margenAbajo)/H);
    g.D=Math.max(m.box[1]*1.02/2/f/libre,ancho*1.04/2/f/cam.aspect)+.55;
    g.y-=(e.margenAbajo-e.margenArriba)/H*g.D*f;
    const l=quieta?1-Math.exp(-dt*5):1;quieta=true;
    for(const q in g)C[q]+=(g[q]-C[q])*l;
    const co=Math.cos(C.po*R);
    cam.position.set(C.D*Math.sin(C.az*R)*co,C.y+C.D*Math.sin(C.po*R),C.z+C.D*Math.cos(C.az*R)*co);cam.lookAt(0,C.y,C.z);
  }

  let tema=null,antes=0;
  function dibujar(n){
    requestAnimationFrame(dibujar);
    const dt=Math.min(.1,(n-antes)/1000);antes=n;
    if(!caja.clientWidth)return; // esta pantalla no enseña el 3D
    const e=estado(dt),m=cuerpo.M[e.movimiento];
    if(id!==e.movimiento){id=e.movimiento;empezar(m,e.calma);alCambiar(m)}
    alPintar(e);
    if(tema!==e.oscuro){tema=e.oscuro;esterilla.material.color.set(getComputedStyle(document.documentElement).getPropertyValue('--rug').trim())}
    if(medir(dt))medidas();
    mover(e,m,dt);encuadrar(e,m,dt);r.render(escena,cam);
  }
  medidas();
  // Prepara los shaders sin congelar la página antes del primer dibujo
  await r.compileAsync(escena,cam);
  caja.prepend(r.domElement);
  requestAnimationFrame(dibujar);
}
