"""Escribe las imágenes de texturas/. Necesita modelos/ ya hecho"""
import json,numpy as np
from PIL import Image,ImageDraw,ImageFilter
import os
D=os.path.join(os.environ['MAKEHUMAN'],'data','');AQUI=os.path.dirname(os.path.abspath(__file__));O=AQUI+'/../../texturas/';M=AQUI+'/../../modelos/'
H=json.load(open(M+'atleta.json'));b=open(M+'atleta.bin','rb').read();P={h['id']:h for h in H['piezas']}
def uvs(n):
    h=P[n];return np.frombuffer(b,'<u2',h['n']*2,h['uv']).reshape(-1,2)/65535,np.frombuffer(b,'<u2',h['i'],h['ix']).reshape(-1,3)
def mascara(ns,S,cond=None):
    m=Image.new('L',(S,S));d=ImageDraw.Draw(m)
    for n in ns:
        u,t=uvs(n)
        for a in t:d.polygon([(u[i][0]*S,(1-u[i][1])*S) for i in a],fill=255)
    return m.filter(ImageFilter.MaxFilter(9))
def guarda(im,n,q=82):im.save(O+n+'.webp',quality=q,method=6);print(n,im.size,os.path.getsize(O+n+'.webp'))
sat=lambda a,k:(a.mean(-1,keepdims=True)*(1-k)+a*k)
# piel: solo lo que se ve
s=Image.open(D+'skins/textures/young_lightskinned_male_diffuse2.png').convert('RGB');m=mascara(['cabeza','cuerpo'],2048)
a=np.asarray(s).astype(float);a=a*np.array([1.0,.965,.93]);a=np.clip((a-128)*1.04+126,0,255)
br=a[300:500,60:360].reshape(-1,3).mean(0);z=a[1250:1780,240:1310];pm=z.reshape(-1,3)[(z.reshape(-1,3)[:,0]<215)].mean(0);a[1200:1790,200:1330]=np.clip((a[1200:1790,200:1330]-pm)*.85+br*np.array([.985,.965,.95]),0,255);sat_=(a[...,0]-a[...,2])/(a[...,0]+1);osc=np.clip((165-a.mean(-1))/45,0,1)*(np.arange(2048)[None,:]>1290);osc=np.asarray(Image.fromarray((osc*255).astype('u1')).filter(ImageFilter.GaussianBlur(14)))/255.;fz=np.ones((2048,2048));fz[560:1560,1640:]=0;fz=np.asarray(Image.fromarray((fz*255).astype('u1')).filter(ImageFilter.GaussianBlur(25)))/255.;osc=(osc*fz)[...,None];a=a*(1-osc*.8)+np.array([62,43,32])*osc*.8;pl=Image.new('RGB',s.size,(214,170,140));pl.paste(Image.fromarray(a.astype('u1')),(0,0),m.filter(ImageFilter.GaussianBlur(3)));guarda(pl,'piel',80)
# ropa
ao=np.asarray(Image.open(D+'clothes/male_casualsuit06/male_casualsuit06_ao.png').convert('L').resize((1024,1024),1)).astype(float)/255
c=np.zeros((1024,1024,3));c[:]=(208,210,214);c[int(1024*.425):]=(38,92,117)
c*=(.62+.38*ao)[...,None];guarda(Image.fromarray(np.clip(c,0,255).astype('u1')),'ropa',82)
n=Image.open(D+'clothes/male_casualsuit06/male_casualsuit06_normal.png').convert('RGB');k=n.copy();w=n.filter(ImageFilter.GaussianBlur(7));k.paste(w.crop((0,870,2048,2048)),(0,870))
z=np.asarray(k.resize((1024,1024),1)).astype(float);z[:,:,:2]=127.5+(z[:,:,:2]-127.5)*np.where(np.arange(1024)[:,None,None]>435,1.9,2.1);guarda(Image.fromarray(np.clip(z,0,255).astype('u1')),'ropa-n',88)
# zapatillas: sin marcas, azul petróleo con suela y cordones blancos
s=Image.open(D+'clothes/shoes06/shoes06_diffuse.png').convert('RGB');s.paste(s.crop((560,800,640,850)),(470,805));s=s.copy();d=ImageDraw.Draw(s)
a=np.asarray(s).astype(float);r,g,bb=a[...,0],a[...,1],a[...,2];L=a.mean(-1);az=np.maximum(np.clip((bb-r-14)/30,0,1),np.clip((118-L)/30,0,1))[...,None]
t=np.clip(L/62,0,1.9)[...,None]*np.array([33,88,110.]);bl=np.clip(L*1.18+22,60,244)[...,None]*np.array([1,1,1.0]);a=t*az+bl*(1-az)
yy,xx=np.mgrid[:1024,:1024];a[:292]=np.clip(178+L[:292,:,None]*.35,0,235)
s=Image.fromarray(np.clip(a,0,255).astype('u1'));d=ImageDraw.Draw(s);d.rectangle((440,395,590,478),fill=(214,214,212))
for i in range(6):
    y=562+i*41;h=66-i*3
    for (x0,y0,x1,y1) in((500-h,y,500+h,y+30),(500+h,y,500-h,y+30)):
        d.line((x0,y0+5,x1,y1+5),fill=(20,55,70),width=17);d.line((x0,y0,x1,y1),fill=(236,237,238),width=13);d.line((x0,y0-3,x1,y1-3),fill=(250,250,250),width=4)
q=np.asarray(s).copy();cz=q[868:,780:].astype(float);q[868:,780:]=np.clip(cz.mean(-1,keepdims=True)*.6+105,0,240)
guarda(Image.fromarray(q),'zapato',84)
# pelo castaño
h=Image.open(D+'hair/short04/short04_diffuse.png').convert('RGBA').resize((1024,1024),1);a=np.asarray(h).astype(float);L=a[...,:3].mean(-1)
a[...,:3]=np.clip(L[...,None]/255*np.array([1.50,1.02,.76])*255*.95+np.array([9,5,3]),0,255);m=a[...,3:]/255;pr=a[...,:3]*m+np.array([52,35,25])*(1-m);guarda(Image.fromarray(np.concatenate([pr,a[...,3:]],-1).astype('u1'),'RGBA'),'pelo',80)
e=Image.open(D+'eyes/materials/brown_eye.png').convert('RGBA').resize((512,512),1);a=np.asarray(e).astype(float)[...,:3];ir=np.clip((a[...,0]-a[...,1]-45)/40,0,1)[...,None];L=a.mean(-1,keepdims=True);a=a*(1-ir)+ir*np.clip(L*np.array([3.4,2.3,1.35])+16,0,255);guarda(Image.fromarray(np.clip(a*np.where(ir>0,1,1.12),0,255).astype('u1')),'ojo',85)
for n,p in(('ceja','eyebrows/eyebrow001/eyebrow001'),('pestana','eyelashes/eyelashes01/eyelashes01')):
    a=np.asarray(Image.open(D+p+'.png').resize((256,256),1)).copy();a[...,:3]=(48,32,24) if n=='ceja' else (24,17,14);guarda(Image.fromarray(a,'RGBA'),n,85)
