"""Proporciones y huesos de la app, y utilidades de malla. Las medidas tienen que coincidir con js/3d/anatomia.js"""
import sys;from base import *
import bpy
# ---- medidas del esqueleto de la app
A0=np.array([np.sin(np.radians(50)),-np.cos(np.radians(50)),0]);HIP,HX,THI,SHI,SX,SY,UA,FA=.93,.098,.43,.42,.198,1.40,.29,.26
S0=np.array([SX,SY,0]);E0=S0+A0*UA;W0=E0+A0*FA
CARA={'chin/chin-width-incr':.25,'chin/chin-prominent-incr':.25,'head/head-fat-decr':.25,'head/head-rectangular':.25,'nose/nose-width2-decr':.35,'nose/nose-hump-decr':.3,'mouth/mouth-scale-horiz-incr':.15,'eyes/l-eye-scale-incr':.2,'eyes/r-eye-scale-incr':.2,'torso/torso-vshape-incr':.35,'neck/neck-scale-horiz-incr':.1}
c=cuerpo(musc=.93,peso=.5,alto=.55,prop=.35,extra=CARA)/10
J=lambda n:joint(c,n)
# ---- huesos de MakeHuman -> los de la app
def mapa(b):
    s=b[-1] if b[-2:] in('.L','.R') else '';n=b[:-2] if s else b
    if n in('root','pelvis'):return{'pelvis':1}
    if n=='spine05':return{'pelvis':.55,'spine':.45}
    if n=='spine04':return{'spine':1}
    if n=='spine03':return{'spine':.7,'chest':.3}
    if n in('spine02','spine01','breast'):return{'chest':1}
    if n in('clavicle','shoulder01'):return{('clav'+s):1}
    if n in('upperarm01','upperarm02'):return{'ua'+s:1}
    if n=='lowerarm01':return{'fa'+s:1}
    if n=='lowerarm02':return{'mu'+s:1}
    if n=='wrist' or n.startswith('metacarpal'):return{'hand'+s:1}
    m=re.match(r'finger(\d)-(\d)',n)
    if m:return{f'd{m[1]}{m[2]}{s}':1}
    if n.startswith('upperleg'):return{'th'+s:1}
    if n.startswith('lowerleg'):return{'sh'+s:1}
    if n=='foot':return{'ft'+s:1}
    if n.startswith('toe'):return{'toe'+s:1}
    if n in('neck01','neck02'):return{'neck':1}
    if n=='neck03':return{'neck':.5,'head':.5}
    return{'head':1}
HU=['pelvis','spine','chest','neck','head']+[b+s for s in'LR' for b in['clav','ua','del','cod','fa','mu','hand','d11','d12','d13','d21','d22','d23','d31','d32','d33','d41','d42','d43','d51','d52','d53','glu','th','rod','sh','ft','toe']]
HI={n:i for i,n in enumerate(HU)}
N=len(c);WB=np.zeros((N,len(HU)))
for b,l in W.items():
    for n,k in mapa(b).items():
        if not len(l):continue
        a=np.array(l);WB[a[:,0].astype(int),HI[n]]+=a[:,1]*k
t=WB.sum(1);print('sin peso',(t<.01).sum());WB[t>0]/=t[t>0][:,None]
# ---- llevar la figura a las proporciones y la postura de reposo de la app
yh=(J('upperleg01.L____head')[1]);ys=J('upperarm01.L____head')[1];E=(SY-HIP)/(ys-yh);print('escala',E)
u=lambda v:v/np.linalg.norm(v)
def marco(d,z):y=u(d);x=u(np.cross(y,z));return np.stack([x,y,np.cross(x,y)],1)
def afin(p,d,z,L,P,Dd,Z,Lt,r=E):
    F=marco(d,z);G=marco(Dd,Z);S=np.diag([r,Lt/L,r]);M=G@S@F.T;return M,P-M@p
zt=-J('upperarm01.L____head')[2]*E
AF={}
Mt=np.eye(3)*E;to=np.array([0,SY-ys*E,-.012])
for n in['pelvis','spine','chest','neck','head']:AF[n]=(Mt,to)
for s,k in(('L',1),('R',-1)):
    m=np.array([k,1,1]);g=lambda n:J(f'{n}.{s}____head')
    a,b,w=g('upperarm01'),g('lowerarm01'),g('wrist');fl=u((w-b)-u(b-a)*np.dot(w-b,u(b-a)))
    AF['clav'+s]=(Mt,to+np.array([k*(SX-abs(a[0])*E)*.6,0,0]))
    AF['ua'+s]=afin(a,b-a,fl,np.linalg.norm(b-a),S0*m,A0*m,np.array([0,0,1.]),UA)
    f2=u(-(a-b)-0*fl);z2=u(fl-u(w-b)*np.dot(fl,u(w-b)))
    AF['fa'+s]=AF['mu'+s]=afin(b,w-b,z2,np.linalg.norm(w-b),E0*m,A0*m,np.array([0,0,1.]),FA)
    k3=g('finger3-1');lat=g('finger2-1')-g('finger5-1');Y=u(k3-w);pal=u(np.cross(Y,lat)*k);pal=pal
    AF['hand'+s]=afin(w,Y,pal,1,W0*m,A0*m,np.array([-.6428*k,-.766,0]),E)
    for f in'12345':
        for q in'123':AF[f'd{f}{q}{s}']=AF['hand'+s]
    h,kn,an=g('upperleg01'),g('lowerleg01'),g('foot');H=np.array([HX,HIP,0])*m;K=H-[0,THI,0];A=K-[0,SHI,0];zz=np.array([0,0,1.])
    AF['th'+s]=afin(h,kn-h,zz,np.linalg.norm(kn-h),H,np.array([0,-1.,0]),zz,THI)
    AF['sh'+s]=afin(kn,an-kn,zz,np.linalg.norm(an-kn),K,np.array([0,-1.,0]),zz,SHI)
    pun=g('toe2-1')-an;pun[1]=0;AF['ft'+s]=AF['toe'+s]=(lambda F:(F,A-F@an))(marco(np.array([0,1.,0]),zz)@(np.eye(3)*E)@marco(np.array([0,1.,0]),pun).T)
def warp(P,w):
    o=np.zeros_like(P)
    for n,(M,t0) in AF.items():
        i=HI[n];q=w[:,i]>0;o[q]+=w[q,i][:,None]*(P[q]@M.T+t0)
    return o
jn=lambda n:(Mt@J(n)+to)
REST={'pelvis':[0,HIP,0],'spine':[0,HIP+.10,0],'chest':[0,HIP+.27,0],'neck':[0,*jn('neck01____head')[1:]],'head':[0,*jn('head____head')[1:]]}
for s,k in(('L',1),('R',-1)):
    M,t0=AF['hand'+s]
    for f in'12345':
        for q in'123':REST[f'd{f}{q}{s}']=(M@J(f'finger{f}-{q}.{s}____head')+t0).tolist()
    p5=(AF['ft'+s][0]@J(f'toe2-1.{s}____head')+AF['ft'+s][1]);print('puntera',p5)
print({k:np.round(v,3).tolist() for k,v in REST.items() if k[-1]!='R'})
# ---- mallas
def medios(w):
    w=w.copy()
    for s in'LR':
        for a,b,h in(('clav','ua','del'),('ua','fa','cod'),('pelvis','th','glu'),('th','sh','rod')):
            A=HI[a if a=='pelvis' else a+s];B_=HI[b+s];m=np.minimum(w[:,A],w[:,B_]);w[:,A]-=m;w[:,B_]-=m;w[:,HI[h+s]]+=2*m
    return w
def malla(nombre,P,f,uv,fuv,w,sub=0,morf=None):
    me=bpy.data.meshes.new(nombre);F=[tuple(dict.fromkeys(int(i) for i in q)) for q in f];FU=[]
    for q,r in zip(f,fuv):
        v=[];
        for i,j in zip(q,r):
            if int(i) not in v:v.append(int(i));FU.append(int(j))
    me.from_pydata(P.tolist(),[],F);l=me.uv_layers.new();l.data.foreach_set('uv',uv[FU].astype(np.float32).ravel())
    o=bpy.data.objects.new(nombre,me);bpy.context.collection.objects.link(o)
    for i,n in enumerate(HU):
        q=np.nonzero(w[:,i]>1e-3)[0]
        g=o.vertex_groups.new(name=n)
        for j in q:g.add([int(j)],float(w[j,i]),'REPLACE')
    for n,X in(morf or{}).items():
        if o.data.shape_keys is None:o.shape_key_add(name='b')
        kb=o.shape_key_add(name=n);kb.data.foreach_set('co',X.ravel())
    if sub:
        a=me.attributes.new('or','FLOAT_VECTOR','POINT');a.data.foreach_set('vector',P.astype(np.float32).ravel())
        m=o.modifiers.new('s','SUBSURF');m.levels=sub;m.uv_smooth='PRESERVE_BOUNDARIES'
        bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();me2=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)
        o2=bpy.data.objects.new(nombre+'_s',me2);bpy.context.collection.objects.link(o2)
        for n in HU:
            if n not in o2.vertex_groups:o2.vertex_groups.new(name=n)
        o=o2;me=me2
    return o
def leer(o,ocul=None,extra=None):
    """triángulos con vértices partidos por costura de UV"""
    me=o.data;me.calc_loop_triangles();n=len(me.vertices)
    P=np.zeros(n*3,np.float32);me.vertices.foreach_get('co',P);P=P.reshape(-1,3);No=np.zeros(n*3,np.float32);me.vertices.foreach_get('normal',No);No=No.reshape(-1,3)
    w=np.zeros((n,len(HU)));gi=[HI[g.name] for g in o.vertex_groups]
    for v in me.vertices:
        for g in v.groups:w[v.index,gi[g.group]]+=g.weight
    uv=np.zeros(len(me.loops)*2,np.float32);me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
    T=np.zeros(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('loops',T);V=np.zeros(len(me.loops),int);me.loops.foreach_get('vertex_index',V)
    key=np.concatenate([V[T][:,None],np.round(uv[T]*16384)],1);U,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);vv=U[:,0].astype(int)
    return dict(P=P[vv],N=No[vv],uv=uv[T][first],w=medios(w[vv]),ix=inv.reshape(-1).astype(np.uint32),orig=vv)
def pesos(q):
    r=q['ref'];w=sum(WB[np.array([a[0][j] for a in r])]*np.array([a[1][j] for a in r])[:,None] for j in range(3));w=np.clip(w,0,None);return w/w.sum(1)[:,None]
def partes(q):
    f=q['f'].astype(int);lab=np.arange(len(q['P']))
    def r(a):
        while lab[a]!=a:lab[a]=lab[lab[a]];a=lab[a]
        return a
    for x in f:
        for y in x[1:]:
            a,b=r(x[0]),r(y)
            if a!=b:lab[b]=a
    return np.array([r(i) for i in range(len(lab))])
def recorta(P,f,fuv,w,ok):
    f=f.astype(int);k=ok[f].all(1);f=f[k];fuv=fuv[k];u_=np.unique(f);m=-np.ones(len(P),int);m[u_]=np.arange(len(u_));return u_,m[f],fuv
