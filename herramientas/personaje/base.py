"""Cuerpo base de MakeHuman: mezcla de formas y prendas ajustadas"""
import numpy as np,json,re,os
D=os.path.join(os.environ['MAKEHUMAN'],'data','')
B=np.load(D+'3dobjs/base.npz');TZ=np.load(D+'targets.npz')
s=b''.join(B['fgstr']).decode();ix=list(B['fgidx'])+[len(s)];GR=[s[ix[i]:ix[i+1]] for i in range(len(ix)-1)]
RIG=json.load(open(D+'rigs/default.mhskel'));W=json.load(open(D+'rigs/default_weights.mhw'))['weights']
def tgt(c,n,w):
    n='targets/'+n
    if n+'.index' not in TZ:raise KeyError(n)
    i=TZ[n+'.index'];v=TZ[n+'.vector'];v=v.astype(float)*(1e-3 if v.dtype.kind=='i' else 1);c[i]+=v*w
def cuerpo(musc=.75,peso=.45,alto=.55,prop=.8,extra={}):
    c=B['coord'].astype(float).copy();tgt(c,'macrodetails/caucasian-male-young',1)
    M=[('averagemuscle',2-2*musc),('maxmuscle',2*musc-1)] if musc>=.5 else [('minmuscle',1-2*musc),('averagemuscle',2*musc)]
    P=[('minweight',1-2*peso),('averageweight',2*peso)] if peso<.5 else [('averageweight',2-2*peso),('maxweight',2*peso-1)]
    for m,a in M:
        for p,b in P:
            if a*b<1e-6:continue
            tgt(c,f'macrodetails/universal-male-young-{m}-{p}',a*b)
            if alto!=.5:tgt(c,f'macrodetails/height/male-young-{m}-{p}-{"max" if alto>.5 else "min"}height',a*b*abs(alto-.5)*2)
            try:tgt(c,f'macrodetails/proportions/male-young-{m}-{p}-idealproportions',a*b*prop)
            except KeyError as e:print('sin',e)
    for n,w in extra.items():tgt(c,n,w)
    return c
def joint(c,n):return c[RIG['joints'][n]].mean(0)
def prenda(path,c):
    L=open(path).read().split('\n');sc=np.ones(3);V=[];dele=[];st=''
    for l in L:
        q=l.split()
        if not q or q[0]=='#':continue
        if q[0] in('x_scale','y_scale','z_scale'):
            k='xyz'.index(q[0][0]);sc[k]=abs(c[int(q[1]),k]-c[int(q[2]),k])/float(q[3])
        elif q[0]=='verts':st='v'
        elif q[0]=='weights':st=''
        elif q[0]=='delete_verts':st='d'
        elif q[0]=='obj_file':obj=q[1]
        elif st=='v' and re.match(r'^-?\d',q[0]):V.append([float(x) for x in q])
        elif st=='d':dele+=q
    P=np.zeros((len(V),3));ref=[]
    for i,q in enumerate(V):
        if len(q)==1:P[i]=c[int(q[0])];ref.append(([int(q[0])]*3,[1,0,0]))
        else:a=[int(x) for x in q[:3]];P[i]=np.dot(q[3:6],c[a])+np.array(q[6:9])*sc;ref.append((a,q[3:6]))
    z=np.load(path.rsplit('/',1)[0]+'/'+obj.replace('.obj','.npz'));d=set();i=0
    while i<len(dele):
        if i+1<len(dele) and dele[i+1]=='-':d.update(range(int(dele[i]),int(dele[i+2])+1));i+=3
        else:d.add(int(dele[i]));i+=1
    return dict(P=P,f=z['fvert'],uv=z['texco'],fuv=z['fuvs'],ref=ref,dele=d)
