/* Motor del temporizador. No toca la pantalla ni el sonido: avanzar() devuelve lo que acaba de pasar y la vista decide.
   Avisos: 'trabajo' empieza el ejercicio, 'cambio' toca el siguiente, 'cuenta' últimos 3 segundos, 'mitad' y 'fin'. */
export class Sesion{
  constructor(plan,reloj=()=>performance.now()){
    Object.assign(this,{plan,reloj,el:0,corriendo:false,hecho:{main:0,soft:0},terminados:new Set()});
    this.t0=0;this.olvidarAvisos();
  }
  olvidarAvisos(){this.ultima='';this.mitad=-1}

  /* Tramo actual: b posición, s tramo, w si es trabajo, left lo que falta y pos avance de 0 a 1 */
  ahora(){
    const S=this.plan.tramos;
    let b=S.length-1;while(b>0&&S[b].t>this.el)b--;
    const s=S[b],o=this.el-s.t,w=o>=s.pre;
    return{b,s,w,left:w?s.pre+s.dur-o:s.pre-o,pos:w?(o-s.pre)/s.dur:0};
  }
  get restante(){return this.plan.duracion-this.el}
  get tiempo(){return this.hecho.main+this.hecho.soft}

  seguir(){this.corriendo=true;this.t0=this.reloj()-this.el}
  pausar(){this.corriendo=false}
  saltar(b){
    this.el=this.plan.tramos[Math.max(0,b)].t;
    this.t0=this.reloj()-this.el;
    this.olvidarAvisos();
  }

  avanzar(){
    const S=this.plan.tramos,avisos=[];
    if(this.corriendo){
      const p=this.el;
      this.el=Math.min(this.plan.duracion,this.reloj()-this.t0);
      // Solo cuenta el tiempo que ha corrido de verdad; saltar no suma
      if(this.el>p)S.forEach((s,i)=>{
        const fin=s.t+s.pre+s.dur,a=Math.min(this.el,fin)-Math.max(p,s.t);
        if(a>0)this.hecho[s.k==='work'?'main':'soft']+=a;
        if(s.k==='work'&&p<fin&&this.el>=fin)this.terminados.add(i);
      });
      if(this.el>=this.plan.duracion){this.corriendo=false;return{...this.ahora(),avisos:['fin'],nuevo:true}}
    }
    const a=this.ahora(),seg=Math.ceil(a.left/1000),fase=a.b+(a.w?'w':'r'),clave=fase+':'+seg,nuevo=clave!==this.ultima;
    if(this.corriendo&&nuevo){
      const antes=this.ultima.split(':')[0];
      if(antes&&antes!==fase)avisos.push(a.w?'trabajo':'cambio');
      else if(seg<=3)avisos.push('cuenta');
      if(a.w&&this.mitad!==a.b&&a.pos>=.5){if(a.pos<.6)avisos.push('mitad');this.mitad=a.b}
    }
    this.ultima=clave;
    return{...a,seg,avisos,nuevo};
  }

  /* Guardar y recuperar una sesión a medias */
  estado(){return{el:this.el,act:this.hecho,done:[...this.terminados],sig:this.plan.firma}}
  recuperar(d){
    if(!d||!(d.el>=0)||!d.act||!Array.isArray(d.done))return false;
    this.pausar();
    this.el=Math.min(d.el,this.plan.duracion-1);
    this.hecho={main:+d.act.main||0,soft:+d.act.soft||0};
    this.terminados=new Set(d.done.filter(i=>this.plan.tramos[i]?.k==='work'));
    this.olvidarAvisos();
    return true;
  }
}
