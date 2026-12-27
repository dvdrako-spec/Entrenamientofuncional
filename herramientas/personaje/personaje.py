"""Escribe modelos/atleta.json y modelos/atleta.bin"""
from construir import *
import bmesh,json
from mathutils.bvhtree import BVHTree
C10=c*10;SALIDA=os.path.join(os.path.dirname(__file__),'..','..','modelos','')
def delta(l):
    a=np.zeros((N,3))
    for n,w in l:tgt(a,'expression/units/caucasian/'+n,w)
    return a/10*E
MO={'parpadeo':delta([('eye-left-closure',1),('eye-right-closure',1)]),'esfuerzo':delta([('eyebrows-left-down',.55),('eyebrows-right-down',.55),('eye-left-slit',.35),('eye-right-slit',.35),('mouth-parling',.45),('mouth-retraction',.35)])}
def dref(q,d):return sum(d[np.array([a[0][j] for a in q['ref']])]*np.array([a[1][j] for a in q['ref']])[:,None] for j in range(3))
P_={}
def bordes(o,dentro,corte=None):
    """corta por un plano y da grosor a los bordes abiertos (los mete hacia dentro)"""
    bm=bmesh.new();bm.from_mesh(o.data)
    if corte:
        for co,no in corte:bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=no,clear_outer=True)
    bm.normal_update()
    b=[e for e in bm.edges if e.is_boundary];r=bmesh.ops.extrude_edge_only(bm,edges=b);vs=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]
    uvl=bm.loops.layers.uv.active
    for v in vs:
        # hacia el interior de la prenda, siguiendo la propia tela
        viejo=[e.other_vert(v) for e in v.link_edges if e.other_vert(v) not in vs][0];ins=[e.other_vert(viejo) for e in viejo.link_edges if e.other_vert(viejo) is not v and not e.is_boundary and e.other_vert(viejo) not in [x.other_vert(viejo) for x in b if viejo in x.verts]]
        d=sum(((x.co-viejo.co) for x in ins),viejo.co*0);d=d.normalized() if d.length>1e-6 else d
        v.co=viejo.co+d*dentro-viejo.normal*.004
    for f in bm.faces:
        if any(v in vs for v in f.verts):
            for l in f.loops:
                if l.vert in vs:
                    w=[e.other_vert(l.vert) for e in l.vert.link_edges if e.other_vert(l.vert) not in vs][0]
                    for l2 in f.loops:
                        if l2.vert is w:l[uvl].uv=l2[uvl].uv
    bm.normal_update();bm.to_mesh(o.data);bm.free()
# --- ropa
suit=prenda(D+'clothes/male_casualsuit06/male_casualsuit06.mhclo',C10);suit['P']/=10;L=partes(suit);w=pesos(suit);alto=np.array([suit['P'][L==l][:,1].min() for l in L]);Pw=warp(suit['P'],w)
i,f,fu=recorta(suit['P'],suit['f'],suit['fuv'],w,alto>-.3);X=Pw[i].copy()
# la camiseta cae recta: algo de holgura en la cintura
y=X[:,1];k=np.exp(-((y-.95)/.10)**2)*(np.abs(X[:,0])<.25);X[:,0]*=1+.05*k;X[:,2]=(X[:,2]-.01)*(1+.07*k)+.01
o=malla('cam0',X,f,suit['uv'],fu,w[i]);bordes(o,.012)
def subd(o,n=1):
    m=o.modifiers.new('s','SUBSURF');m.levels=n;m.uv_smooth='PRESERVE_BOUNDARIES';bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg);q=bpy.data.objects.new(o.name+'s',me);bpy.context.collection.objects.link(q)
    for n in HU:
        if n not in q.vertex_groups:q.vertex_groups.new(name=n)
    return q
P_['camiseta']=leer(subd(o))
i,f,fu=recorta(suit['P'],suit['f'],suit['fuv'],w,alto<-.3);X=Pw[i].copy();wj=w[i].copy()
# pantalón corto: pernera ancha que se abre hacia abajo
for s in(1,-1):
    k=(X[:,0]*s>0);yy=X[:,1];t=np.clip((.90-yy)/.30,0,1);t=t*t*(3-2*t);cx=HX*s*1.02;cz=.004
    d=np.stack([X[:,0]-cx,X[:,2]-cz],1);
    R0=np.hypot(d[:,0]/.098,d[:,1]/.108);R0=np.maximum(R0,.2)
    obj=np.clip(1/R0,1.0,1.7);g=1+(obj-1)*t
    nx=cx+d[:,0]*g;nz=cz+d[:,1]*g
    X[k,0]=nx[k];X[k,2]=nz[k]
    X[k,0]=s*np.maximum(X[k,0]*s,np.where(np.abs(Pw[i][k,0])<.004,0,.004))
o=malla('pan0',X,f,suit['uv'],fu,wj);bordes(o,.012,[((0,.605,0),(0,-1,0))]);P_['pantalon']=leer(subd(o))
# --- zapatillas y calcetines
q=prenda(D+'clothes/shoes06/shoes06.mhclo',C10);q['P']/=10;w=pesos(q);X=warp(q['P'],w)
dz=q['dele'];l=partes(q);P_['zapatos']=leer(malla('zap',X,q['f'],q['uv'],q['fuv'],w));suelo=P_['zapatos']['P'][:,1].min();P_['zapatos']['P'][:,1]-=suelo*np.clip(1-P_['zapatos']['P'][:,1]/.08,0,1)
# --- piel: cabeza con gestos; brazos y piernas solo donde se ven
PB=warp(c,WB);f=B['fvert'].astype(int);k=B['group']==0;cab=WB[:,[HI['head'],HI['neck']]].sum(1)+0*PB[:,0]
lim=(PB[:,1]>1.40)&(np.abs(PB[:,0])<.17)
def piel(n,ok,morf=False):
    i,ff,fu=recorta(PB,f[k],B['fuvs'][k],WB,ok);o=malla(n,PB[i],ff,B['texco'],fu,WB[i]);q=leer(o)
    if morf:q['m']={a:d[i][q['orig']] for a,d in MO.items()}
    P_[n]=q
al=(np.abs(PB[:,0])-SX)*A0[0]+(PB[:,1]-SY)*A0[1]
piel('cabeza',lim,True)
piel('cuerpo',((al>.085)&(np.abs(PB[:,0])>.2)&(PB[:,1]>.8))|((PB[:,1]<.70)&(PB[:,1]>.10)&(np.abs(PB[:,0])<.3)))
for n,p in(('pelo','hair/short04/short04'),('ojos','eyes/low-poly/low-poly'),('cejas','eyebrows/eyebrow001/eyebrow001'),('pestanas','eyelashes/eyelashes01/eyelashes01')):
    q=prenda(D+p+'.mhclo',C10);q['P']/=10;w=np.zeros((len(q['P']),len(HU)));w[:,HI['head']]=1;X=warp(q['P'],w)
    if n=='pelo':
        # algo de tupé, peinado hacia un lado como en la lámina; la línea del pelo baja un poco sobre la frente
        a=np.clip((X[:,1]-1.70)/.05,0,1);a=a*a*(3-2*a);fr=np.clip((X[:,2]-.02)/.10,0,1);cen=np.clip(1-np.abs(X[:,0]-.012)/.075,0,1)
        X[:,1]+=a*(.003+.013*fr*cen);X[:,2]+=a*fr*.007;X[:,0]+=a*fr*.008*cen;X[:,1]-=.007*fr*np.clip((1.72-X[:,1])/.02,0,1)*(np.abs(X[:,0])<.06)
        c0=np.array([0,1.66,.02]);v=X-c0;X=c0+v*1.012
    P_[n]=leer(malla(n,X,q['f'],q['uv'],q['fuv'],w))
    if n in('cejas','pestanas'):P_[n]['m']={a:dref(q,d)[P_[n]['orig']] for a,d in MO.items()}
# --- sombra propia (oclusión) en reposo
import random
tri=[];ver=[];o0=0
for n,q in P_.items():
    if n in('pestanas','cejas','pelo'):continue
    ver+=[tuple(map(float,p)) for p in q['P']];tri+=(q['ix'].reshape(-1,3)+o0).tolist();o0+=len(q['P'])
T=BVHTree.FromPolygons(ver,tri);rng=np.random.default_rng(1);G=rng.normal(size=(40,3));G/=np.linalg.norm(G,axis=1)[:,None]
from mathutils import Vector
for n,q in P_.items():
    ao=np.ones(len(q['P']))
    if n not in('pestanas','cejas'):
        for j,(p,no) in enumerate(zip(q['P'],q['N'])):
            d=G+no*1.02;d/=np.linalg.norm(d,axis=1)[:,None];p0=Vector(p+no*.004);h=0
            for v in d:
                r=T.ray_cast(p0,Vector(v),.16)
                if r[3] is not None:h+=1-r[3]/.16*.6
            ao[j]=1-h/len(d)
    q['ao']=np.clip(ao,0,1)
# --- máscaras de músculo
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def cap(p,a,b,r,i=.45,e=1.12):
    a=np.array(a,float);b=np.array(b,float);u_=b-a;t=np.clip((p-a)@u_/(u_@u_),0,1);return 1-sm(r*i,r*e,np.linalg.norm(p-a-t[:,None]*u_,axis=1))
def musculos(P,No):
    q=P.copy();q[:,0]=np.abs(q[:,0]);z=q[:,2];al=(q[:,0]-SX)*A0[0]+(q[:,1]-SY)*A0[1];S=S0;A=A0;fr=sm(-.01,.03,z);tr=sm(.01,-.03,z);m=np.zeros((len(P),8))
    m[:,0]=cap(q,(.055,1.325,.10),(.125,1.345,.085),.078)*fr
    m[:,1]=cap(q,S+A*-.01+[0,.01,0],S+A*.08,.098)
    m[:,2]=np.maximum(cap(q,S+A*.13,S+A*.235,.078)*sm(.08,.12,al),0)
    m[:,3]=cap(q,(0,1.00,.11),(.0,1.21,.11),.095)*fr
    m[:,4]=np.maximum(cap(q,(.075,1.18,-.09),(.10,1.32,-.09),.095),cap(q,(.03,1.0,-.09),(.04,1.18,-.09),.066))*tr
    m[:,5]=cap(q,(.085,.88,-.09),(.09,.84,-.09),.10)*tr
    m[:,6]=cap(q,(.105,.80,.06),(.098,.585,.05),.098)*sm(-.06,.035,z)
    m[:,7]=cap(q,(.10,.42,-.045),(.098,.30,-.03),.072)*sm(.03,-.025,z)
    return m
def holgura(n,P):
    x=np.abs(P[:,0]);al=(x-SX)*A0[0]+(P[:,1]-SY)*A0[1]
    if n=='camiseta':return np.maximum(sm(1.12,.91,P[:,1])*(x<.25),sm(.09,.17,al)*.6*(x>.24))
    if n=='pantalon':return sm(.84,.61,P[:,1])*.7
    if n=='pelo':return sm(1.70,1.77,P[:,1])*.22
    return P[:,0]*0
# --- archivo
cab=[];buf=bytearray()
def mete(a):
    while len(buf)%4:buf.append(0)
    p=len(buf);buf.extend(a.tobytes());return p
for n,q in P_.items():
    w=q['w'];o4=np.argsort(-w,1)[:,:4];w4=np.take_along_axis(w,o4,1);w4/=w4.sum(1)[:,None];wq=np.round(w4*255).astype(int);wq[:,0]+=255-wq.sum(1)
    nn=len(q['P']);h=dict(id=n,n=nn,i=len(q['ix']))
    h['p']=mete(np.concatenate([np.round(q['P']/2*32767),np.zeros((nn,1))],1).astype('<i2'))
    h['no']=mete(np.concatenate([np.round(q['N']*127),np.zeros((nn,1))],1).astype('i1'))
    h['uv']=mete(np.round(np.clip(q['uv'],0,1)*65535).astype('<u2'))
    h['h']=mete(o4.astype('u1'));h['w']=mete(wq.astype('u1'))
    h['ao']=mete(np.concatenate([np.round(q['ao']*255)[:,None],np.round(holgura(n,q['P'])*255)[:,None],np.zeros((nn,2))],1).astype('u1'))
    if n in('camiseta','pantalon','cuerpo'):h['mu']=mete(np.round(musculos(q['P'],q['N'])*255).astype('u1'))
    if 'm' in q:h['mo']=[mete(np.concatenate([np.round(d/.05*32767),np.zeros((nn,1))],1).astype('<i2')) for d in q['m'].values()]
    h['ix']=mete(q['ix'].astype('<u2'))
    cab.append(h);print(n,nn,len(q['ix'])//3,q['P'].min(0).round(3),q['P'].max(0).round(3))
R1={**REST}
for s,k in(('L',1),('R',-1)):
    m=np.array([k,1,1]);R1.update({'clav'+s:(np.array([.03,SY-.005,0])*m),'ua'+s:S0*m,'del'+s:S0*m,'cod'+s:E0*m,'fa'+s:E0*m,'mu'+s:(E0+A0*FA*.5)*m,'hand'+s:W0*m,'th'+s:np.array([HX,HIP,0])*m,'glu'+s:np.array([HX,HIP,0])*m,'rod'+s:np.array([HX,HIP-THI,0])*m,'sh'+s:np.array([HX,HIP-THI,0])*m,'ft'+s:np.array([HX,.08,0])*m,'toe'+s:np.array([HX,.02,.115])*m})
ojo=[(warp(np.array([J('eye.L____head')]),np.eye(len(HU))[[HI['head']]])[0]).round(4).tolist()]
json.dump(dict(huesos=HU,reposo={n:[round(float(x),4) for x in R1[n]] for n in HU},piezas=cab,ojo=ojo),open(SALIDA+'atleta.json','w'));open(SALIDA+'atleta.bin','wb').write(buf);print(len(buf),ojo)
import gzip;print('gz',len(gzip.compress(bytes(buf))))
