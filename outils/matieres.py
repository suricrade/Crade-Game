"""Fabrique les matières (peinture, grain, icônes) à partir de logo.png (le dé) et suricate.jpg."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, gaussian_filter1d as G1, map_coordinates
R=np.random.default_rng(7)
src=Image.open('logo.png').convert('RGB')
def norm(a): return (a-a.mean())/a.std()
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def save(a,nom):
    im=np.zeros(a.shape+(4,),np.uint8); im[...,3]=(np.clip(a,0,1)*255).astype(np.uint8)
    Image.fromarray(im).save(f'img/{nom}.webp',quality=60,alpha_quality=70,method=6)
# --- fond rouge répétable, accordé au rouge et au grain du logo
p=np.asarray(src.crop((0,0,1254,160)),float); moy=p.mean((0,1)); print('rouge',moy.round())
n=480; hf=p-G(p,(12,12,0)); lum=p.mean(2)-G(p.mean(2),12); s=lum.std(); sat=hf.std((0,1))/s
g=G(R.normal(size=(n,n)),.8,mode='wrap'); g=g/g.std()*s
Image.fromarray(np.clip(moy+g[...,None]*sat,0,255).astype(np.uint8)).save('img/rouge.jpg',quality=74)
# --- images jamais redessinées : on retire seulement le fond rouge
def detourer(im,seuil,flou):
    a=np.asarray(im,float); d=G(a,(flou,flou,0)); k=(d[...,0]-(d[...,1]+d[...,2])/2)/255
    al=1-ss(seuil*.45,seuil,k)
    v=a.mean(2); v=G(v,.4); gris=np.where(v>110,np.clip(v*1.25,0,255),v*.55)  # noir et blanc, sans reflet rouge
    return Image.fromarray(np.dstack([gris]*3+[al*255]).astype(np.uint8))
from scipy.ndimage import label
def nettoyer(im):  # supprime les poussières isolées
    a=np.asarray(im).copy(); l,k=label(a[...,3]>60); t=np.bincount(l.ravel()); a[...,3][(t<60)[l]&(l>0)]=0; a[...,3][l==0]=np.minimum(a[...,3][l==0],0); return Image.fromarray(a)
de=nettoyer(detourer(src,.42,.9)); de=de.crop(de.getbbox()); print('dé',de.size); de.save('img/de.webp',quality=82,alpha_quality=90,method=6)
su=nettoyer(detourer(Image.open('outils/sources/suricate.jpg').convert('RGB'),.30,.8)); print('suricate',su.getbbox()); su.save('outils/sources/suricate.webp',quality=80,alpha_quality=90,method=6)
for n in (180,192,512): src.resize((n,n),Image.LANCZOS).save(f'img/icone-{n}.png',optimize=True)
f=Image.open('img/rouge.jpg').resize((512,512)); d=de.resize((round(de.width*350/de.height),350),Image.LANCZOS); f.paste(d,((512-d.width)//2,81),d); f.save('img/icone-ronde.png',optimize=True)
# --- grain transparent (clair/sombre)
g=G(R.normal(size=(200,200)),.6,mode='wrap'); g/=g.std()
im=np.zeros((200,200,4),np.uint8); im[...,:3]=np.where(g>0,255,0)[...,None]; im[...,3]=np.clip(abs(g)*20,0,70)
Image.fromarray(im).save('img/grain.webp',quality=40,alpha_quality=50)
# --- coups de pinceau
def trait(W,H,sec=.5):
    y,x=np.mgrid[0:H,0:W].astype(float); u=x/W
    poils=norm(G(R.normal(size=(H,W)),(1.1,W*.09)))
    gros=norm(G(R.normal(size=(H,W)),(H*.05,W*.12)))
    onde=lambda a:G1(R.normal(size=W),W*.07)*a*H*4
    haut=H*.09+onde(.05)+poils*H*.012; bas=H*.91+onde(.05)+poils*H*.012
    a=ss(-1.2,1.2,y-haut)*ss(-1.2,1.2,bas-y)
    bord=lambda k:(G1(R.normal(size=H),H*.05)*H**.5*.30+R.normal(size=H)*.10)[:,None]*k
    g0=W*.022+bord(W*.012); d0=W*.972+bord(W*.022)
    a*=ss(-2,2,x-g0)*ss(-2,2,d0-x)
    seche=np.clip((u-(1-sec))/sec,0,1)**2.2*2.4+np.clip((.05-u)/.05,0,1)*1.2
    a*=ss(-.35,.35,poils*.8+gros*.45+3.1-seche)
    return a
for i,(w,h,s) in enumerate([(900,220,.30),(900,170,.38),(900,170,.45),(520,170,.35)],1): save(trait(w,h,s),f'trait-{i}')
# --- bord de peinture horizontal (haut du noir)
W,H=1200,150; y,x=np.mgrid[0:H,0:W].astype(float)
poils=norm(G(R.normal(size=(H,W)),(1.3,95),mode='wrap')); o=norm(G1(R.normal(size=W),70,mode='wrap')); o2=norm(G1(R.normal(size=W),16,mode='wrap'))
t=(y-(H*.42+o*H*.10+o2*H*.02))/(H*.24)
save(ss(-.12,.12,poils*.42+t),'bord')
# --- anneau peint
N=560; y,x=np.mgrid[0:N,0:N].astype(float)-N/2; r=np.hypot(x,y)/(N/2); th=((np.arctan2(y,x)+np.pi*.62)%(2*np.pi))/(2*np.pi)
b=norm(G(R.normal(size=(160,900)),(1.1,75))); poil=map_coordinates(b,[np.clip((r-.78)/.24,0,1)*159,th*899],order=1)
for nom,ri,ro in (('anneau',.815,.955),('anneau-fin',.945,.985)):
    k=1 if nom=='anneau' else .3
    v=(.012*np.sin(th*9)+.008*np.sin(th*21+1))*k
    a=ss(-.012*k,.012*k,r-(ri+v))*ss(-.012*k,.012*k,(ro+v+poil*.012*k)-r)
    a*=ss(-.3,.3,poil+3-np.clip((th-.62)/.38,0,1)**1.6*3.4)
    save(a,nom)
# --- contour irrégulier des cartes (5:7)
W,H=500,700; y,x=np.mgrid[0:H,0:W].astype(float)
def cote(n,k): return G1(R.normal(size=n),n*.05,mode='wrap')*(n*.05)**.5*k+G1(R.normal(size=n),3)*k*1.3+R.normal(size=n)*k*.25
a=ss(-1.2,1.2,x-(7+cote(H,1.7))[:,None])*ss(-1.2,1.2,(W-8+cote(H,1.7))[:,None]-x)*ss(-1.2,1.2,y-(7+cote(W,1.7))[None])*ss(-1.2,1.2,(H-8+cote(W,1.7))[None]-y)
save(a,'carte')
# --- sol de l'arène : grande ellipse peinte en tournant
W,H=1100,420; y,x=np.mgrid[0:H,0:W].astype(float); X=(x-W/2)/(W/2); Y=(y-H/2)/(H/2); r=np.hypot(X,Y); th=((np.arctan2(Y,X)+np.pi*.8)%(2*np.pi))/(2*np.pi)
b=norm(G(R.normal(size=(240,1400)),(1.2,110))); poil=map_coordinates(b,[np.clip(r,0,1.1)/1.1*239,th*1399],order=1)
bord=.9+.02*np.sin(th*13)+.012*np.sin(th*31)+poil*.022
a=ss(-.01,.01,bord-r)*ss(-.3,.3,poil+2.9-np.clip((r-.55)/.4,0,1)**2*1.9-np.clip((th-.75)/.25,0,1)*1.2)
save(a,'sol')
# --- carte Pourri : contour déchiré, troué
W,H=500,700; y,x=np.mgrid[0:H,0:W].astype(float)
def dechire(n): return abs(G1(R.normal(size=n),n*.018,mode='wrap'))*n**.5*.62+abs(R.normal(size=n))*1.3
d=np.minimum.reduce([x-(3+dechire(H))[:,None],(W-4-dechire(H))[:,None]-x,y-(3+dechire(W))[None],(H-4-dechire(W))[None]-y])
taches=norm(G(R.normal(size=(H,W)),9)); bordure=np.minimum.reduce([x,W-x,y,H-y])
save(ss(-1.2,1.2,d)*(1-ss(1.75,1.95,taches)*(bordure<34)),'carte-pourri')
