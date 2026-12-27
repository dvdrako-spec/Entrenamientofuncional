/* Escena: luces, suelo, cámara y bucle de dibujo. No conoce la app: pregunta el estado() en cada fotograma
   (los campos están explicados en js/vistas/entrenador.js). */
import*as THREE from'../../vendor/three.module.min.js';
import{pedirModelo}from'./modelo.js';
import{crearCuerpo}from'./cuerpo.js';

const R=Math.PI/180;

/* Estudio: una luz principal cálida y lateral que modela los músculos, un contraluz frío a cada lado y reflejos suaves */
export function crearLuces(){
  const hemi=new THREE.HemisphereLight('#ffffff','#b9a79a',.35),sol=new THREE.DirectionalLight('#fff0dc',2.7),contra=new THREE.DirectionalLight('#bfe6ff',2.6),contra2=new THREE.DirectionalLight('#ffd9b0',1.5);
  sol.position.set(2.3,3.6,2.4);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);
  Object.assign(sol.shadow.camera,{left:-1.5,right:1.5,top:1.9,bottom:-1.5,near:.5,far:9});sol.shadow.normalBias=.012;sol.shadow.bias=-.0004;sol.shadow.radius=5;
  contra.position.set(-2.6,2.4,-2.6);contra2.position.set(2.8,1.6,-2.4);
  return[hemi,sol,contra,contra2];
}
/* Paneles de luz de un estudio, solo para los reflejos */
export function crearReflejos(r){
  const s=new THREE.Scene(),caja=(c,x,y,z,a,b,g)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a,b,g),new THREE.MeshBasicMaterial({color:new THREE.Color(c[0],c[1],c[2])}));m.position.set(x,y,z);s.add(m)};
  const sala=new THREE.Mesh(new THREE.BoxGeometry(12,8,12),new THREE.MeshBasicMaterial({color:new THREE.Color(.42,.43,.45),side:THREE.BackSide}));s.add(sala);
  caja([5,4.7,4.3],3.4,2.4,3.2,2.6,2.6,.1);caja([3.4,3.9,4.4],-4.6,1.4,-1,.1,3.4,2.4);caja([4.5,4.5,4.5],0,3.8,0,4,.1,3);caja([.20,.17,.15],0,-3.9,0,12,.1,12);
  const p=new THREE.PMREMGenerator(r),t=p.fromScene(s,.03).texture;p.dispose();return t;
}

export function crearSuelo(){
  const sombra=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.ShadowMaterial({opacity:.34}));sombra.rotation.x=-Math.PI/2;sombra.position.y=-.014;sombra.receiveShadow=true;
  // Esterilla con grosor y canto redondeado
  const s=new THREE.Shape(),a=.46,b=1.12,q=.07;
  s.moveTo(-a+q,-b);s.lineTo(a-q,-b);s.quadraticCurveTo(a,-b,a,-b+q);s.lineTo(a,b-q);s.quadraticCurveTo(a,b,a-q,b);s.lineTo(-a+q,b);s.quadraticCurveTo(-a,b,-a,b-q);s.lineTo(-a,-b+q);s.quadraticCurveTo(-a,-b,-a+q,-b);
  const g=new THREE.ExtrudeGeometry(s,{depth:.008,bevelEnabled:true,bevelSize:.004,bevelThickness:.003,bevelSegments:2,curveSegments:8});g.rotateX(-Math.PI/2);g.translate(0,-.0115,0);
  const esterilla=new THREE.Mesh(g,new THREE.MeshStandardMaterial({roughness:.82}));esterilla.receiveShadow=true;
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

export async function iniciarEscena(caja,{estado,alCambiar,alPintar,texturas}){
  const cuerpo=crearCuerpo(await pedirModelo()),vestido=cuerpo.vestir(texturas);
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true}),nitidez=Math.min(devicePixelRatio||1,2),medir=ajustarNitidez(r,nitidez);
  r.setPixelRatio(nitidez);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.92;
  const escena=new THREE.Scene(),{sombra,esterilla}=crearSuelo();
  escena.environment=crearReflejos(r);escena.environmentIntensity=.36;escena.add(cuerpo.root,...crearLuces(),sombra,esterilla);
  const FOV=32,cam=new THREE.PerspectiveCamera(FOV,1,.1,40),C={az:28,po:8,D:5,x:0,y:.95};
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
    for(let i=0;i<cuerpo.mus.length;i++){const q=e.musculos.indexOf(i),g=q<0?0:q<2?1:.7;cuerpo.mus[i]+=(g-cuerpo.mus[i])*Math.min(1,dt*6)}
  }

  /* Encuadre: lo más cerca posible sin que nada del movimiento se salga del hueco que dejan los controles */
  const PUNTOS=['head','handL','handR','d32L','d32R','codL','codR','ftL','ftR','toeL','toeR','rodL','rodR','pelvis','delL','delR'],RADIO={head:.17,pelvis:.15,toeL:.10,toeR:.10,d32L:.05,d32R:.05};
  const nubes=new Map();
  function nube(m){ // por dónde pasan manos, pies y cabeza en todo el movimiento
    if(!nubes.has(m)){const n=[];for(let i=0;i<14;i++){cuerpo.pose(m.at(i/14));for(const p of PUNTOS){const q=cuerpo.donde(p);n.push(q.x,q.y,q.z,RADIO[p]||.08)}}nubes.set(m,n)}
    return nubes.get(m)}
  let deriva=0,cerca=0;
  function encuadrar(e,m,dt){
    const TV=Math.tan(FOV/2*R),H=caja.clientHeight,libre=Math.max(.45,(H-e.margenArriba-e.margenAbajo)/H),TH=TV*cam.aspect*.94;
    if(!e.calma)deriva+=dt;
    const az=(e.camara.az??m.cam[0]+Math.sin(deriva*.32)*9)*R,po=Math.max(2,m.cam[1]-1+e.camara.tilt)*R;
    const sa=Math.sin(az),ca=Math.cos(az),sp=Math.sin(po),cp=Math.cos(po),n=nube(m);
    let cx=0,cy=.8,D=4;
    for(let v=0;v<4;v++){let x0=9,x1=-9,y0=9,y1=-9,d=0;
      for(let i=0;i<n.length;i+=4){const x=n[i],y=n[i+1],z=n[i+2],r=n[i+3],u=x*ca-z*sa,h=x*sa+z*ca,w=y*sp+h*cp,l=y*cp-h*sp,f=D/(D-w);
        x0=Math.min(x0,(u-cx-r)*f);x1=Math.max(x1,(u-cx+r)*f);y0=Math.min(y0,(l-cy-r)*f);y1=Math.max(y1,(l-cy+r)*f)}
      cx+=(x0+x1)/2;cy+=(y0+y1)/2;D=Math.max(1.6,D*Math.max((x1-x0)/2/(TH*D),(y1-y0)/2/(TV*libre*D)))}
    // Se acerca un poco en los momentos de esfuerzo
    cerca+=((e.calma?0:cuerpo.U.pulso.value*.05)-cerca)*(1-Math.exp(-dt*3));
    const g={az:az/R,po:po/R,D:D*(1-cerca),x:cx,y:cy-(e.margenAbajo-e.margenArriba)/H*D*TV};
    const l=quieta?1-Math.exp(-dt*5):1;quieta=true;
    for(const q in g)C[q]+=(g[q]-C[q])*l;
    const A=C.az*R,P=C.po*R,sA=Math.sin(A),cA=Math.cos(A),sP=Math.sin(P),cP=Math.cos(P);
    // Centro de la imagen en el espacio: x a la derecha de la cámara, y hacia arriba
    const tx=C.x*cA-C.y*sA*sP,ty=C.y*cP,tz=-C.x*sA-C.y*cA*sP;
    cam.position.set(tx+C.D*sA*cP,ty+C.D*sP,tz+C.D*cA*cP);cam.lookAt(tx,ty,tz);
  }

  let tema=null,antes=0;
  function dibujar(n){
    requestAnimationFrame(dibujar);
    const dt=Math.min(.1,(n-antes)/1000);antes=n;
    if(!caja.clientWidth)return; // esta pantalla no enseña el 3D
    const e=estado(dt),m=cuerpo.M[e.movimiento];
    if(id!==e.movimiento){id=e.movimiento;empezar(m,e.calma);alCambiar(m)}
    alPintar(e);
    if(tema!==e.oscuro){tema=e.oscuro;esterilla.material.color.set(getComputedStyle(document.documentElement).getPropertyValue('--rug').trim()).multiplyScalar(.55)}
    if(medir(dt))medidas();
    encuadrar(e,m,dt);mover(e,m,dt);r.render(escena,cam);
  }
  medidas();await vestido;
  // Prepara los shaders sin congelar la página antes del primer dibujo
  await r.compileAsync(escena,cam);
  caja.prepend(r.domElement);
  requestAnimationFrame(dibujar);
}
