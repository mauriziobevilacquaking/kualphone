#!/usr/bin/env python3
"""Monta gli spot KualPhone: clip di Google Flow (schermo verde) + schermate vere del sito + finale. Istruzioni: LEGGIMI.md
  spot.py analizza clip.mp4      foglio di fotogrammi, tempi della voce, dove inizia lo schermo verde
  spot.py prova spot.json        fotogrammi di controllo (prova.jpg), senza creare il video
  spot.py monta spot.json        crea il video"""
import cv2,numpy as np,subprocess,sys,json,os,re,wave,tempfile
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageOps
QUI=os.path.dirname(os.path.abspath(__file__));W,H,FPS,XF=1080,1920,24,8
PINK=(255,45,135);SCURO=(18,20,32)
F=lambda w,s:ImageFont.truetype(f'{QUI}/pj{w}.ttf',s)
ease=lambda x:(lambda x:x*x*(3-2*x))(min(1,max(0,x)))
vuoto=lambda:Image.new('RGBA',(W,H),(0,0,0,0))
def apri(p,base='.'):
    for d in (base,QUI,'.'):
        q=os.path.join(d,p)
        if os.path.exists(q):return q
    sys.exit(f'Manca il file: {p}')
def foto(p):return ImageOps.exif_transpose(Image.open(p)).convert('RGB')
def pre(im):
    a=np.array(im);al=a[...,3:].astype(np.float32)/255;b=a[...,2::-1].astype(np.float32);ys,xs=np.where(a[...,3]>0)
    y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;return y0,y1,x0,x1,(b*al)[y0:y1,x0:x1],1-al[y0:y1,x0:x1]
def over(f,p,o=1,dy=0,dx=0):
    y0,y1,x0,x1,b,ia=p;y0+=dy;y1+=dy;x0+=dx;x1+=dx
    a,c,l,r=max(0,-y0),max(0,y1-H),max(0,-x0),max(0,x1-W)
    if y1-c<=y0+a or x1-r<=x0+l or o<=0:return
    s=np.s_[a:b.shape[0]-c,l:b.shape[1]-r];b,ia=b[s],ia[s];z=np.s_[y0+a:y1-c,x0+l:x1-r]
    f[z]=np.clip(f[z].astype(np.float32)*(1-o*(1-ia))+b*o,0,255).astype(np.uint8)
def logo(h):
    k=3;w=int(h*3.32);im=Image.new('RGBA',(w*k,h*k),(0,0,0,0));d=ImageDraw.Draw(im);d.rounded_rectangle((0,0,w*k-1,h*k-1),h*k//3,fill='white')
    ih=int(h*k*.78);im.paste(foto(f'{QUI}/icona.png').resize((int(100*ih/112),ih),Image.LANCZOS),(int(h*k*.12),int(h*k*.11)))
    f=F(800,int(h*k*.4));x=int(h*k*.98);d.text((x,h*k*.5),'Kual',font=f,fill=SCURO,anchor='lm');d.text((x+d.textlength('Kual',font=f),h*k*.5),'Phone',font=f,fill=PINK,anchor='lm')
    return im.resize((w,h),Image.LANCZOS)
def pezzi(t,base):return [(s.strip('*'),PINK if s[0]=='*' else base) for s in re.findall(r'\*[^*]+\*|[^*]+',t)]
def riga(d,t,y,dim,base,larg=960):
    f=F(800,dim)
    while sum(d.textlength(s,font=f) for s,_ in pezzi(t,base))>larg:dim-=2;f=F(800,dim)
    P=pezzi(t,base);w=sum(d.textlength(s,font=f) for s,_ in P);x=(W-w)/2
    return f,P,w,x
def scritta(t):
    im=vuoto();d=ImageDraw.Draw(im);f,P,w,x=riga(d,t,1607,76,SCURO,900);d.rounded_rectangle((x-44,1546,x+w+44,1672),40,fill='white')
    for s,c in P:d.text((x,1607),s,font=f,fill=c,anchor='lm');x+=d.textlength(s,font=f)
    return pre(im)
def titolo(righe,y,dim=92,con_logo=True):
    im=vuoto();d=ImageDraw.Draw(im)
    if con_logo:l=logo(190);im.alpha_composite(l,((W-l.width)//2,190))
    for i,t in enumerate(righe):
        f,P,w,x=riga(d,t,0,dim,(255,255,255))
        for s,c in P:d.text((x,y+i*110),s,font=f,fill=(255,170,210) if c==PINK else c,anchor='lm');x+=d.textlength(s,font=f)
    return pre(im)
def sfondo():
    yv,xv=np.mgrid[0:H,0:W].astype(np.float32);t=np.clip(((xv/W-.05)**2+(yv/H)**2)**.5,0,1)[...,None]
    bg=((1-t)*np.float32([232,99,108])+t*np.float32([176,62,66])).astype(np.uint8).copy()
    for col,ph,y0 in (((135,72,255),.4,1050),((128,222,62),3.2,1000)):
        l=bg.copy();x=np.arange(0,W+9,8);cv2.polylines(l,[np.int32(np.c_[x,y0+170*np.sin(x/W*2*np.pi*.9+ph)])],False,col,10,cv2.LINE_AA);cv2.addWeighted(l,.75,bg,.25,0,bg)
    return bg
def sfocato(p):
    im=ImageOps.fit(foto(p),(W//4,H//4)).filter(ImageFilter.GaussianBlur(9)).resize((W,H),Image.BICUBIC);return (cv2.cvtColor(np.array(im),cv2.COLOR_RGB2BGR)*.5).astype(np.uint8)
def telefono(img,y0,pw,alto=None):
    """cornice con la schermata; alto = altezza dello schermo (se manca, tutta la schermata)"""
    sc=foto(img);sc=sc.resize((pw,int(sc.height*pw/sc.width)),Image.LANCZOS)
    if alto:sc=sc.crop((0,0,pw,min(alto,sc.height)))
    x0=(W-pw)//2;im=vuoto();ImageDraw.Draw(im).rounded_rectangle((x0-16,y0-16,x0+pw+16,y0+sc.height+16),70,fill=(14,14,20,255))
    k=Image.new('L',(W,H),0);ImageDraw.Draw(k).rounded_rectangle((x0,y0,x0+pw,y0+sc.height),56,fill=255);t=vuoto();t.paste(sc,(x0,y0));im.paste(t,(0,0),k);return pre(im)
def leggi(p):
    c=cv2.VideoCapture(p);L=[]
    fps=c.get(cv2.CAP_PROP_FPS)
    while 1:
        ok,f=c.read()
        if not ok:break
        L.append(f)
    if not L:sys.exit(f'Non riesco a leggere {p}')
    if abs(fps-FPS)>.1:L=[L[min(len(L)-1,round(i*fps/FPS))] for i in range(int(len(L)*FPS/fps))]
    return L
def linea(p):vx,vy,x,y=cv2.fitLine(np.float32(p),cv2.DIST_HUBER,0,.01,.01).ravel();return np.array([vy,-vx,vx*y-vy*x])
def incrocio(p,q):v=np.cross(p,q);return v[:2]/v[2]
def angoli(f):
    g=f.astype(int);m=((g[...,1]-np.maximum(g[...,0],g[...,2]))>60).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(m)
    if n<2:return None
    k=1+s[1:,4].argmax();x,y,w,h=s[k,:4]
    if s[k,4]<.01*m.size or s[k,4]<.7*w*h:return None
    m=l==k;A,B,C,D=[],[],[],[]
    for r in range(y+h//6,y+h-h//10):
        q=np.where(m[r])[0]
        if len(q):A.append((q[0],r));B.append((q[-1]+1,r))
    for c in range(x+w//5,x+w-w//5):
        q=np.where(m[:,c])[0]
        if len(q):C.append((c,q[-1]+1))
    for c in [*range(x+int(w*.09),x+int(w*.18)),*range(x+int(w*.82),x+int(w*.91))]:
        q=np.where(m[:,c])[0]
        if len(q):D.append((c,q[0]))
    if min(map(len,(A,B,C,D)))<4:return None
    a,b,c,d=map(linea,(A,B,C,D));return np.array([incrocio(a,d),incrocio(b,d),incrocio(b,c),incrocio(a,c)]),bool(x+w>=f.shape[1]-1 or x<=0)
def angoli_mossi(f):
    """come angoli(), ma regge il telefono inclinato, girato o in movimento ("mosso": true nella scena)"""
    g=f.astype(int);m=((g[...,1]-np.maximum(g[...,0],g[...,2]))>45).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));C,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    if not C:return None
    h=cv2.convexHull(max(C,key=cv2.contourArea))
    if cv2.contourArea(h)<.004*m.size:return None
    P=None
    for e in np.arange(.01,.12,.004):
        a=cv2.approxPolyDP(h,e*cv2.arcLength(h,True),True)
        if len(a)<=4:P=a[:,0].astype(np.float32) if len(a)==4 else None;break
    if P is None:P=cv2.boxPoints(cv2.minAreaRect(h))
    z=np.zeros(m.shape,np.uint8);cv2.fillConvexPoly(z,h,1);K=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0][0][:,0].astype(np.float32)
    for _ in range(2):
        R=[]
        for i in range(4):
            a,b=P[i],P[(i+1)%4];v=b-a;n=np.hypot(*v)+1e-6;u=((K-a)@v)/n**2;d=np.abs((K-a)@np.float32([-v[1],v[0]])/n);q=K[(u>.15)&(u<.85)&(d<max(4,.05*n))];R.append(linea(q) if len(q)>5 else linea(np.float32([a,b])))
        P=np.float32([incrocio(R[i-1],R[i]) for i in range(4)])
    l=[np.hypot(*(P[(i+1)%4]-P[i])) for i in range(4)]
    if l[0]+l[2]>l[1]+l[3]:P=np.roll(P,-1,0)
    a,b=P[:2],P[2:]
    if a[:,1].mean()>b[:,1].mean():a,b=b,a
    a=a[a[:,0].argsort()];b=b[b[:,0].argsort()];return np.array([a[0],a[1],b[1],b[0]]),False
class Ragazza:
    def __init__(s,c,base,sopra):
        s.c=c;s.file=apri(c['file'],base);L=leggi(s.file);s.da=round(c.get('da',0)*FPS);s.fine=min(len(L),round(c.get('a',len(L)/FPS)*FPS));s.L=L;s.n=s.fine-s.da+round(c.get('tieni',.4)*FPS);s.sopra=sopra
        s.k=max(W/L[0].shape[1],H/L[0].shape[0]);s.off=np.float32([(W-L[0].shape[1]*s.k)/2,(H-L[0].shape[0]*s.k)/2])
        s.testi=[(a,b,scritta(t)) for a,b,t in c.get('testi',[])];s.Q=None
        if c.get('schermo'):
            Q=[(angoli_mossi if c.get('mosso') else angoli)(f) for f in L];ok=[i for i,q in enumerate(Q) if q is not None]
            if not ok:sys.exit(f"{c['file']}: schermo verde non trovato (togli 'schermo' o rifai la clip)")
            A=np.array([[np.interp(range(len(L)),ok,[Q[i][0][j,z] for i in ok]) for z in (0,1)] for j in range(4)]).transpose(2,0,1)
            r=np.arange(-4,5);w=np.exp(-r**2/4.);w/=w.sum();P=np.pad(A,((4,4),(0,0),(0,0)),'edge');s.Q=(sum(P[4+i:4+i+len(L)]*x for i,x in zip(r,w))*s.k+s.off).astype(np.float32)
            im=foto(apri(c['schermo'],base));hh=min(im.height,int(im.width*2.2));s.home=cv2.resize(cv2.cvtColor(np.array(im.crop((0,0,im.width,hh))),cv2.COLOR_RGB2BGR),(540,int(540*hh/im.width)),interpolation=cv2.INTER_AREA)
    def frame(s,n):
        i=min(s.da+n,s.fine-1);t=i/FPS;a,b,mx=s.c.get('zoom',[0,1,1]);z=1+(mx-1)*ease((t-a)/max(.1,b-a))
        p=np.float32([s.Q[i][:,0].mean(),1500]) if s.Q is not None else np.float32([W/2,H*.4]);tr=p*(1-z)
        f=cv2.warpAffine(s.L[i],np.float32([[s.k*z,0,s.off[0]*z+tr[0]],[0,s.k*z,s.off[1]*z+tr[1]]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        if s.Q is not None:
            q=s.Q[i]*z+tr;c=q.mean(0);q=c+(q-c)*np.float32([1.012,1.006]);x0,y0=np.maximum(q.min(0)-36,0).astype(int);x1,y1=np.minimum(q.max(0)+36,[W,H]).astype(int);hh,hw=s.home.shape[:2]
            h=cv2.warpPerspective(s.home,cv2.getPerspectiveTransform(np.float32([[0,0],[hw,0],[hw,hh],[0,hh]]),np.float32(q-[x0,y0])),(int(x1-x0),int(y1-y0)),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
            R=f[y0:y1,x0:x1].astype(np.float32);m=np.maximum(R[...,0],R[...,2]);zona=np.zeros(m.shape,np.uint8);cv2.fillConvexPoly(zona,np.int32(c+(q-c)*np.float32([1.12,1.05] if s.c.get('mosso') else [1.03,1.015])-[x0,y0]),1);zona=zona>0;al=(np.clip((R[...,1]-m-14)/90,0,1)*zona)[...,None];R[...,1]=np.where(zona,np.minimum(R[...,1],m),R[...,1]);f[y0:y1,x0:x1]=np.clip(R*(1-al)+h*.97*al,0,255).astype(np.uint8)
        over(f,s.sopra)
        for a,b,p in s.testi:
            if a<=t<b:over(f,p,min(1,.4+(t-a)*8),int(18*max(0,1-(t-a)*8)))
        return f
class Schermo:
    """le schermate vere del sito in un telefono grande, una dopo l'altra"""
    def __init__(s,c,base,bg):
        s.n=round(c.get('sec',5)*FPS);s.bg=sfocato(apri(c['sfondo'],base)) if c.get('sfondo') else bg;s.t=titolo(c.get('titolo',[]),250,84,False) if c.get('titolo') else None;s.p=[telefono(apri(i,base),520,620,1180) for i in c['immagini']]
    def frame(s,n):
        f=s.bg.copy();m=s.n/len(s.p)
        for i,p in enumerate(s.p):
            e=ease((n-i*m)/9) if i else 1;u=ease((n-(i+1)*m)/9) if i<len(s.p)-1 else 0;dx=int(W*(1-e)-W*u)
            if abs(dx)<W:over(f,p,1,int(500*(1-ease(n/12))) if i==0 else 0,dx)
        if s.t:over(f,s.t,ease(n/8))
        return f
class Foto:
    """foto ferma della ragazza con zoom lento e scritte (quando non c'è ancora la clip)"""
    def __init__(s,c,base,sopra):
        s.n=round(c.get('sec',3)*FPS);s.sopra=sopra;im=cv2.cvtColor(np.array(foto(apri(c['file'],base))),cv2.COLOR_RGB2BGR);s.im=im;s.k=max(W/im.shape[1],H/im.shape[0]);s.c=c.get('centro',[.5,.5]);s.z=c.get('zoom',[1,1.08]);s.testi=[(a,b,scritta(t)) for a,b,t in c.get('testi',[])]
    def frame(s,n):
        k=s.k*(s.z[0]+(s.z[1]-s.z[0])*n/s.n);h,w=s.im.shape[:2];x=min(0,max(W-w*k,W/2-s.c[0]*w*k));y=min(0,max(H-h*k,H/2-s.c[1]*h*k));f=cv2.warpAffine(s.im,np.float32([[k,0,x],[0,k,y]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);over(f,s.sopra);t=n/FPS
        for a,b,p in s.testi:
            if a<=t<b:over(f,p,min(1,.4+(t-a)*8),int(18*max(0,1-(t-a)*8)))
        return f
class Filmato:
    """registrazione dello schermo: cartella di fotogrammi (avanti e indietro), dentro il telefono"""
    def __init__(s,c,base,bg):
        s.n=round(c.get('sec',3)*FPS);s.bg=sfocato(apri(c['sfondo'],base)) if c.get('sfondo') else bg;s.t=titolo(c['titolo'],250,84,False);d=apri(c['cartella'],base);s.p=[telefono(os.path.join(d,x),520,620,1180) for x in sorted(os.listdir(d))];s.v=c.get('ogni',3)
    def frame(s,n):
        f=s.bg.copy();m=len(s.p);i=(n//s.v)%(2*m-2);over(f,s.p[i if i<m else 2*m-2-i]);over(f,s.t,ease(n/8));return f
class Confronto:
    """prezzo del negozio contro prezzo trovato sul sito"""
    def __init__(s,c,base,bg):
        s.n=round(c.get('sec',4)*FPS);s.bg=bg;s.t=titolo(c['titolo'],480,96)
        def carta(y,h,sopra,prezzo,fondo,col,col2,dim,barra=False):
            im=vuoto();d=ImageDraw.Draw(im);d.rounded_rectangle((110,y,970,y+h),60,fill=fondo);d.text((170,y+38),sopra,font=F(800,46),fill=col2);f=F(800,dim);d.text((165,y+h-34),prezzo,font=f,fill=col,anchor='ld')
            if barra:w=d.textlength(prezzo,font=f);d.line((155,y+h-34-dim*.60,185+w,y+h-34-dim*.66),fill=PINK,width=14)
            return pre(im)
        s.a=carta(740,270,*c['negozio'],'white',SCURO,(110,112,125),130);s.a2=carta(740,270,*c['negozio'],'white',(130,132,145),(110,112,125),130,True)
        s.b=carta(1050,350,*c['sito'],(14,160,112),'white',(214,255,238),190);im=vuoto();d=ImageDraw.Draw(im);f=F(800,64);w=d.textlength(c['meno'],font=f);d.rounded_rectangle((540-w/2-46,1450,540+w/2+46,1566),44,fill=(255,224,92));d.text((540,1506),c['meno'],font=f,fill=SCURO,anchor='mm');s.m=pre(im)
        im=vuoto();d=ImageDraw.Draw(im)
        for i,t in enumerate(c.get('note',[])):d.text((540,1650+i*44),t,font=F(600,32),fill='white',anchor='mm')
        s.nota=pre(im) if c.get('note') else None
    def frame(s,n):
        f=s.bg.copy();over(f,s.t,ease(n/8));over(f,s.a if n<32 else s.a2,ease(n/8));over(f,s.b,ease((n-18)/8),int(120*(1-ease((n-18)/10))));over(f,s.m,ease((n-36)/7),int(-60*(1-ease((n-36)/8))))
        if s.nota:over(f,s.nota,ease(n/8))
        return f
class Finale:
    def __init__(s,c,base,bg):
        s.n=round(c.get('sec',3)*FPS);s.bg=bg;s.t=titolo(c.get('titolo',['Confronta i prezzi','prima di comprare']),480);s.p=telefono(apri(c.get('schermo','home.jpg'),base),930,600)
        b=vuoto();d=ImageDraw.Draw(b);d.rounded_rectangle((210,690,870,830),70,fill=PINK+(255,));d.text((540,757),'kualphone.com',font=F(800,68),fill='white',anchor='mm');s.b=pre(b);s.f=None
        if c.get('freccia'):
            b=vuoto();d=ImageDraw.Draw(b);f=F(800,72);w=d.textlength(c['freccia'],font=f);d.rounded_rectangle((540-w/2-48,1330,540+w/2+48,1460),45,fill='white');d.text((540,1393),c['freccia'],font=f,fill=SCURO,anchor='mm');s.f=pre(b)
            b=Image.new('RGBA',(W*2,H*2),(0,0,0,0));P=[(1000,3000),(1160,3000),(1160,3180),(1270,3180),(1080,3390),(890,3180),(1000,3180)];d=ImageDraw.Draw(b);d.line(P+P[:2],fill='white',width=40,joint='curve');d.polygon(P,fill=PINK);s.g=pre(b.resize((W,H),Image.LANCZOS))
    def frame(s,n):
        f=s.bg.copy();over(f,s.p,1,int(700*(1-min(1,n/14))**3));over(f,s.t,ease(n/8));over(f,s.b,ease((n-8)/8))
        if s.f:over(f,s.f,ease((n-16)/8));over(f,s.g,ease((n-20)/8),int(28*np.sin(n/FPS*2*np.pi*1.3)))
        return f
def carica(j):
    global XF
    C=json.load(open(j));XF=C.get('dissolvenza',XF);base=os.path.dirname(os.path.abspath(j));g=np.zeros((H,W,4),np.uint8);g[...,:3]=(38,30,110);g[...,3]=(np.clip((np.arange(H)-1480)/440,0,1)**.8*215)[:,None]
    im=Image.fromarray(g);l=logo(104);sh=vuoto();sh.paste((0,0,0,110),(48,156),l.split()[3]);ImageDraw.Draw(sh).text((1032,202),'Video creato con AI',font=F(600,28),fill=(0,0,0,220),anchor='rm')
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)));im.alpha_composite(l,(48,150));ImageDraw.Draw(im).text((1032,202),'Video creato con AI',font=F(600,28),fill=(255,255,255,240),anchor='rm');sopra=pre(im);bg=sfondo()
    S=[{'ragazza':lambda c:Ragazza(c,base,sopra),'schermo':lambda c:Schermo(c,base,bg),'finale':lambda c:Finale(c,base,bg),'foto':lambda c:Foto(c,base,sopra),'filmato':lambda c:Filmato(c,base,bg),'confronto':lambda c:Confronto(c,base,bg)}[c['tipo']](c) for c in C['scene']]
    st=[0]
    for s in S[:-1]:st.append(st[-1]+s.n-XF)
    return C,S,st,st[-1]+S[-1].n,base
def quadro(S,st,n):
    i=max(k for k in range(len(S)) if st[k]<=n);f=S[i].frame(n-st[i])
    if i and n-st[i]<XF:f=cv2.addWeighted(S[i-1].frame(n-st[i-1]),1-ease((n-st[i]+1)/(XF+1)),f,ease((n-st[i]+1)/(XF+1)),0)
    return f
def ff(a):subprocess.run(['ffmpeg','-v','error','-y',*a],check=True)
def monta(j):
    C,S,st,N,base=carica(j);out=os.path.join(base,C['uscita']);tmp=tempfile.mkdtemp();v=f'{tmp}/v.mp4'
    p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r {FPS} -i - -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p {v}'.split(),stdin=subprocess.PIPE)
    for n in range(N):p.stdin.write(quadro(S,st,n).tobytes())
    p.stdin.close()
    if p.wait():sys.exit('ffmpeg non ha finito')
    sr=48000;T=np.arange(int(sr*2.5))/sr;o=np.zeros_like(T)
    for s,f in((0,587.3),(.13,740),(.26,880)):u=np.clip(T-s,0,None);o+=(T>=s)*np.minimum(u/.008,1)*np.exp(-u*3.2)*(np.sin(2*np.pi*f*u)+.25*np.sin(4*np.pi*f*u))
    o*=.11*np.minimum(1,(2.5-T)/.3);w=wave.open(f'{tmp}/c.wav','wb');w.setparams((1,2,sr,0,'NONE',''));w.writeframes((o*32767).astype('<i2').tobytes());w.close()
    I=['-i',v];G=[];M=[]
    for s,t in zip(S,st):
        k=len(I)//2;ms=round(t/FPS*1000)
        if isinstance(s,Ragazza) and s.c.get('muto'):pass
        elif isinstance(s,Ragazza):I+=['-i',s.file];fv=s.c.get('voce_fino',s.fine/FPS);d=fv-s.da/FPS;G.append(f'[{k}:a]atrim={s.da/FPS}:{fv},asetpts=PTS-STARTPTS,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000,afade=t=in:d=0.05,afade=t=out:st={d-.03}:d=0.03,adelay={ms}:all=1[a{k}]');M.append(f'[a{k}]')
        elif isinstance(s,Finale):I+=['-i',f'{tmp}/c.wav'];G.append(f'[{k}:a]adelay={ms+150}:all=1[a{k}]');M.append(f'[a{k}]')
    u=np.arange(int(sr*.16))/sr;w=wave.open(f'{tmp}/b.wav','wb');w.setparams((1,2,sr,0,'NONE',''));w.writeframes((.22*np.sin(2*np.pi*1760*u)*np.minimum(1,np.minimum(u/.004,(.16-u)/.03))*32767).astype('<i2').tobytes());w.close()
    for c,t in zip(C['scene'],st):
        if 'bip' in c:k=len(I)//2;I+=['-i',f'{tmp}/b.wav'];G.append(f"[{k}:a]adelay={round((t/FPS+c['bip'])*1000)}:all=1[a{k}]");M.append(f'[a{k}]')
    if C.get('musica'):
        subprocess.run([sys.executable,f'{QUI}/../musica.py',str(N/FPS),f'{tmp}/m.wav'],check=True);k=len(I)//2;I+=['-i',f'{tmp}/m.wav'];V='+'.join(f'between(t,{t/FPS},{max(t+s.n-XF,t+(s.c.get('voce_fino',0)*FPS-s.da))/FPS})' for s,t in zip(S,st) if isinstance(s,Ragazza) and not s.c.get('muto')) or '0';G.append(f"[{k}:a]aresample=48000,volume='{C['musica']}*if({V},0.14,1)':eval=frame[m]");M.append('[m]')
    G.append(f"{''.join(M)}amix={len(M)}:normalize=0:duration=longest,apad,atrim=0:{N/FPS},alimiter=limit=0.85,aformat=channel_layouts=stereo[o]")
    ff([*I,'-filter_complex',';'.join(G),'-map','0:v','-map','[o]','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',out]);print(f'Pronto: {out} ({N/FPS:.1f} s)')
def prova(j):
    _,S,st,N,_b=carica(j);P=[]
    for s,t in zip(S,st):P+=[t+XF+2,t+s.n//2,t+s.n-XF-2] if s.n>40 else [t+s.n//2]
    F_=[cv2.resize(quadro(S,st,min(n,N-1)),(360,640),interpolation=cv2.INTER_AREA) for n in P]
    while len(F_)%6:F_.append(np.zeros_like(F_[0]))
    cv2.imwrite('prova.jpg',cv2.vconcat([cv2.hconcat(F_[i:i+6]) for i in range(0,len(F_),6)]));print(f'prova.jpg: fotogrammi ai secondi {[round(n/FPS,1) for n in P]}; durata {N/FPS:.1f} s')
def analizza(v):
    L=leggi(v);d=len(L)/FPS;print(f'{L[0].shape[1]}x{L[0].shape[0]}, {d:.2f} s')
    P=[cv2.resize(L[min(len(L)-1,int(i*len(L)/8+3))],(360,640)) for i in range(8)];cv2.imwrite('foglio.jpg',cv2.vconcat([cv2.hconcat(P[:4]),cv2.hconcat(P[4:])]));print('foglio.jpg creato')
    Q=[angoli(f) for f in L];ok=[i for i,q in enumerate(Q) if q and not q[1]]
    if ok:
        fermo=next((i for i in ok if i+6<len(L) and all(Q[k] and not Q[k][1] for k in range(i,i+6))),ok[0]);print(f'schermo verde: nel {100*len(ok)//len(L)}% dei fotogrammi; tutto dentro dal secondo {fermo/FPS:.2f}')
    else:print('schermo verde: NON trovato')
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',v,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout,np.int16)/32768
    e=np.array([20*np.log10(np.sqrt((a[i:i+320]**2).mean())+1e-6) for i in range(0,len(a)-320,320)]);on=e>max(-38,np.percentile(e,95)-24);S_=[];i=0
    while i<len(on):
        if on[i]:
            k=i
            while k<len(on) and on[k:k+6].any():k+=1
            S_.append((i*.02,k*.02));i=k
        i+=1
    print('voce (secondi della clip):',' | '.join(f'{x:.2f}-{y:.2f}' for x,y in S_ if y-x>.08))
if __name__=='__main__':
    if len(sys.argv)<3:sys.exit(__doc__)
    {'analizza':analizza,'prova':prova,'monta':monta}[sys.argv[1]](sys.argv[2])
