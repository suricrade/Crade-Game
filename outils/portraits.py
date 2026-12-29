# recadre chaque portrait en 5:7 autour du visage ; F = réglages manuels (cx, cy, largeur en fraction)
import glob,os,sys,json,cv2,numpy as np
from PIL import Image,ImageDraw
S='/tmp/claude-0/s/767783320052/scratchpad/perso'; O='/home/user/crade-game/img/perso'; os.makedirs(O,exist_ok=True)
F=json.load(open(S+'/_manuel.json')) if os.path.exists(S+'/_manuel.json') else {}
info=json.load(open(S+'/_info.json'))
D=[cv2.CascadeClassifier(cv2.data.haarcascades+f) for f in ('haarcascade_frontalface_alt2.xml','haarcascade_frontalface_default.xml','haarcascade_profileface.xml')]
L=[]
for p in sorted(glob.glob(S+'/*.src')):
    k=os.path.basename(p)[:-4]; im=Image.open(p).convert('L'); w,h=im.size; a=np.asarray(im); src='?'
    if k in F: cx,cy,lw=F[k]; cx*=w;cy*=h;lw*=w; src='man'
    else:
        b=None
        for d in D:
            r=d.detectMultiScale(a,1.08,6,minSize=(w//12,w//12))
            if len(r): b=max(r,key=lambda z:z[2]*(1.3-z[1]/h)); break
        if b is None: cx,cy,lw=w/2,h*.38,w
        else: x,y,s,_=b; cx,cy,lw=x+s/2,y+s*.78,s*2.05; src='auto'
    lw=min(lw,w,h*5/7); lh=lw*7/5; x=min(max(cx-lw/2,0),w-lw); y=min(max(cy-lh/2,0),h-lh)
    c=im.crop((round(x),round(y),round(x+lw),round(y+lh))).resize((400,560),Image.LANCZOS)
    t=np.asarray(c,float); lo,hi=np.percentile(t,(2,98)); c=Image.fromarray(np.clip((t-lo)*255/(hi-lo),0,255).astype('uint8'))
    c.convert('RGB').save(f'{O}/{k}.webp',quality=62,method=6); L.append((k,src,c,info.get(k,{}).get('licence')))
W=Image.new('RGB',(10*200,(len(L)+9)//10*300))
for i,(k,s,c,l) in enumerate(L): W.paste(c.resize((196,274)),(i%10*200,i//10*300)); ImageDraw.Draw(W).text((i%10*200+3,i//10*300+280),f'{k} {s} {l}',fill='white')
W.save(S+'/_p.png')
