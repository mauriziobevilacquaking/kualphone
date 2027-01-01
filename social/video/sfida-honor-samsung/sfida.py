# Video "sfida" tra due telefoni, senza persone. Uso: python3 sfida.py prova|monta  (dati in sfida.json, foto a.png b.png, pagina.jpg del sito)
import sys, json, subprocess, os, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
Q=os.path.dirname(os.path.abspath(__file__)); D=json.load(open(Q+"/sfida.json")); W,H,FPS=1080,1920,30; MUTO=D.get("bpm",128)!=128; BT=60/D.get("bpm",128); BAR=4*BT
TOT=(15 if MUTO else 17)*BAR; VT=(lambda t:t if t<BAR else t+BAR) if MUTO else (lambda t:t); F8,F6=Q+"/../spot/pj800.ttf",Q+"/../spot/pj600.ttf"
VERDE,ROSA,VIOLA=(110,235,160),(255,70,130),(124,92,255)
_c={}
def txt(s,z,col=(255,255,255),f=F8,maxw=None,ombra=True,al="center"):
    k=(s,z,col,f,maxw,ombra)
    if k in _c: return _c[k]
    while True:
        ft=ImageFont.truetype(f,z); L=s.split("\n"); w=max(ft.getlength(l) for l in L)
        if not maxw or w<=maxw: break
        z-=2
    lh=int(z*1.16); p=24; im=Image.new("RGBA",(int(w)+2*p,lh*len(L)+2*p),col+(0,)); 
    d=ImageDraw.Draw(im)
    for i,l in enumerate(L): d.text((p+(w-ft.getlength(l))/2,p+i*lh),l,font=ft,fill=col+(255,))
    a=np.array(im)
    if ombra:
        m=cv2.GaussianBlur(a[...,3],(0,0),9).astype(np.float32)/255*.75; ta=a[...,3:].astype(np.float32)/255; oa=ta[...,0]+m*(1-ta[...,0]); rgb=a[...,:3]*ta/np.maximum(oa,1e-3)[...,None]
        a=np.dstack([rgb,oa*255]).clip(0,255).astype(np.uint8)
    _c[k]=a; return a
def metti(fr,s,cx,cy,sc=1.,al=1.):
    if al<=.01 or sc<=.02: return
    if abs(sc-1)>.004: s=cv2.resize(s,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA if sc<1 else cv2.INTER_LINEAR)
    h,w=s.shape[:2]; x,y=int(round(cx-w/2)),int(round(cy-h/2)); x0,y0,x1,y1=max(x,0),max(y,0),min(x+w,W),min(y+h,H)
    if x1<=x0 or y1<=y0: return
    p=s[y0-y:y1-y,x0-x:x1-x]; r=fr[y0:y1,x0:x1]; a=cv2.merge([p[...,3]]*3)
    if al<.99: a=cv2.convertScaleAbs(a,alpha=al)
    r[:]=cv2.add(cv2.multiply(p[...,:3],a,scale=1/255),cv2.multiply(r,cv2.bitwise_not(a),scale=1/255))
def rr(w,h,r,c1,c2=None,bordo=None,al=255):
    S=2; m=Image.new("L",(w*S,h*S),0); ImageDraw.Draw(m).rounded_rectangle((0,0,w*S-1,h*S-1),r*S,fill=al); m=np.array(m.resize((w,h),Image.LANCZOS))
    g=np.linspace(0,1,h)[:,None,None]; c=(np.array(c1)*(1-g)+np.array(c2 or c1)*g)*np.ones((h,w,1)); im=np.dstack([c.astype(np.uint8),m])
    if bordo:
        i=Image.fromarray(im); b=Image.new("RGBA",(w*S,h*S)); ImageDraw.Draw(b).rounded_rectangle((3,3,w*S-4,h*S-4),r*S,outline=bordo+(255,),width=5); i.alpha_composite(b.resize((w,h),Image.LANCZOS)); im=np.array(i)
    return im
su=lambda t,a,d=.28:float(np.clip((t-a)/d,0,1))
def back(x): x=np.clip(x,0,1); return 1+2.7*(x-1)**3+1.7*(x-1)**2 if x>0 else 0.
eo=lambda x:1-(1-np.clip(x,0,1))**3
def bump(t,v=9): return float(np.exp(-((t/BT)%1)*BT*v))
# ---- telefoni e schermate con il prezzo ----
PW=480
def tel(f): i=cv2.cvtColor(cv2.imread(Q+"/"+f,-1),cv2.COLOR_BGRA2RGBA); return cv2.resize(i,(PW,int(PW*i.shape[0]/i.shape[1])),interpolation=cv2.INTER_AREA)
TEL=[tel("a.png"),tel("b.png")]; RECT=[(.402,.02,.972,.98,.05),(.40,.025,.963,.97,.05)]
logo=Image.open(Q+"/../../../public/img/logo-k.webp").convert("RGBA")
def schermo(i):
    x0,y0,x1,y1,r=RECT[i]; h,w=TEL[i].shape[:2]; sw,sh=int((x1-x0)*w)+2,int((y1-y0)*h)+1; S=2
    base=Image.fromarray(rr(sw*S,sh*S,int(r*w*S),(70,58,190),(128,60,205))); d=ImageDraw.Draw(base); cx=sw*S/2
    def t(s,y,z,c=(255,255,255),f=F8):
        ft=ImageFont.truetype(f,z*S)
        while ft.getlength(s)>sw*S*.88: z-=1; ft=ImageFont.truetype(f,z*S)
        d.text((cx,y*S),s,font=ft,fill=c,anchor="mm")
    lg=logo.copy(); lg.thumbnail((74*S,74*S)); d.rounded_rectangle((cx-46*S,30*S,cx+46*S,122*S),22*S,fill=(255,255,255,255)); base.alpha_composite(lg,(int(cx-lg.width/2),76*S-lg.height//2))
    t("KualPhone",152,30); d.rounded_rectangle((14*S,190*S,(sw-14)*S,378*S),20*S,fill=(18,178,110,255)); t("PREZZO MIGLIORE",218,17); t(D["tel"][i]["prezzo"],280,72); t(D["tel"][i]["taglio"],344,20,f=F6)
    t("su "+D["tel"][i]["negozio"],408,19,(230,225,255),F6); t("consegna inclusa",436,17,(230,225,255),F6)
    return np.array(base.resize((sw,sh),Image.LANCZOS)),(int(x0*w)-1,int(y0*h))
SCH=[schermo(0),schermo(1)]
def acceso(i,k):
    if k<=0: return TEL[i]
    s,(x,y)=SCH[i]; o=TEL[i].copy(); r=o[y:y+s.shape[0],x:x+s.shape[1]]; a=s[...,3:].astype(np.float32)/255*k; r[...,:3]=(s[...,:3]*a+r[...,:3]*(1-a)).astype(np.uint8); return o
ON=[acceso(0,1),acceso(1,1)]
def alone(col,w,h):
    a=np.zeros((h,w),np.float32); cv2.ellipse(a,(w//2,h//2),(int(w*.3),int(h*.33)),0,0,360,1,-1); a=cv2.GaussianBlur(a,(0,0),w*.085); return np.dstack([np.full((h,w,3),col,np.uint8),(a*200).astype(np.uint8)])
AL=[alone((90,140,255),760,860),alone((255,120,60),760,860),alone(VERDE,760,860)]
# ---- sfondo a tempo ----
gy,gx=np.mgrid[0:240,0:135].astype(np.float32); gx=(gx/135-.5)*2; gy=(gy/240-.5)*3.55
rng=np.random.default_rng(5); FASI=rng.random(24)*6.28; VEL=.6+rng.random(24)
def sfondo(t,forza):
    k=bump(t,8)*forza; o=t*.55
    a=np.exp(-((gx-.75*np.sin(o))**2+(gy+.9-.4*np.cos(o*1.3))**2)*(1.5-.6*k)); b=np.exp(-((gx+.8*np.cos(o*.8))**2+(gy-.95+.35*np.sin(o))**2)*(1.5-.6*k)); c=np.exp(-(gx**2+gy**2)*(1.7-.7*k))
    L=(.75+.45*k); im=np.stack([22+a*110*L+b*200*L*.55+c*60*k,12+a*50*L+b*20*L+c*30*k,58+a*215*L+b*110*L+c*110*k],-1)
    fr=cv2.resize(im.clip(0,255).astype(np.uint8),(W,H),interpolation=cv2.INTER_CUBIC)
    ov=np.zeros_like(fr)
    # cerchi che partono a ogni cassa
    for j in range(3):
        e=(t/BT)%1+j; r=int(120+e*430); v=max(0,1-e/3)**2*.55*forza; cv2.circle(ov,(W//2,700),r,tuple(int(c*v) for c in (170,130,255)),5,cv2.LINE_AA)
    # onde del sito, piu' alte sui bassi
    xs=np.arange(-10,W+30,18); bas=.35+.65*float(np.exp(-(((t/BT)+.5)%1)*BT*5))*forza
    for y,am,fq,ph,col in((760,70,.0062,1.9,(60,225,130)),(840,85,.0052,-1.5,(255,70,130)),(690,60,.0071,1.1,(150,140,255))):
        ys=y+am*bas*np.sin(xs*fq+t*ph*1.6)+am*.4*np.sin(xs*.013-t*2.3); P=np.stack([xs,ys],1).astype(np.int32)[None]
        cv2.polylines(ov,P,False,tuple(int(c*.28) for c in col),16,cv2.LINE_AA); cv2.polylines(ov,P,False,tuple(int(c*.8) for c in col),4,cv2.LINE_AA)
    # barre dell'equalizzatore in basso
    n=24; bw=W/n
    for i in range(n):
        q=abs(i-(n-1)/2)/(n/2); h=(60+250*(1-q)*bump(t,6.5)+150*q*float(np.exp(-(((t/BT)+.5)%1)*BT*8))+45*np.sin(t*VEL[i]*7+FASI[i]))*(.45+.55*forza); h=int(max(18,h)); u=i/(n-1)
        col=(int(90+165*u),int(110-30*u),int(255-110*u)); cv2.rectangle(ov,(int(i*bw)+6,H-h),(int((i+1)*bw)-6,H),tuple(int(c*.62) for c in col),-1)
    return cv2.add(fr,ov)
# ---- scene ----
N=[t["nome"] for t in D["tel"]]; X=[278,802]; XC=[304,764]; Y=690; R=D["sfide"]
def punti(t):
    p=[0,0]
    for j,s in enumerate(R):
        if s["vince"]>=0 and t>=(2+j)*BAR+2*BT: p[s["vince"]]+=1
    if t>=11*BAR+2*BT: p[D["prezzo_vince"]]+=1
    return p
CART=rr(436,300,34,(38,26,92),(26,16,66),al=205); CARTV=rr(436,300,34,(16,150,92),(10,104,78),bordo=VERDE,al=240); PILL=rr(620,96,48,(255,255,255)); PT=rr(150,130,34,(30,20,76),(20,12,54),bordo=(150,130,255),al=225)
OK=Image.new("RGBA",(168,168)); dd=ImageDraw.Draw(OK); dd.ellipse((4,4,164,164),fill=(22,190,110,255)); dd.line((46,88,74,116,124,58),fill=(255,255,255,255),width=18,joint="curve"); OK=np.array(OK.resize((84,84),Image.LANCZOS))
def duo(fr,t,vin=-1,kv=0,acc=0,ent=1.,y=Y):
    for i in(0,1):
        k=back(ent); s=1+.028*bump(t,9); x=X[i]+(1-k)*(-620 if i==0 else 620); v=vin==i and kv>0
        metti(fr,AL[2] if v else AL[i],x,y,1+.08*bump(t,7),(.55+.45*kv) if v else .5)
        metti(fr,ON[i] if acc>=1 else acceso(i,acc),x,y,s*(1+.05*kv if v else 1-.04*kv if vin>=0 else 1))
def tabellone(fr,t):
    p=punti(t); 
    for i in(0,1):
        g=0
        for j,s in enumerate(R):
            if s["vince"]==i: g=max(g,bumpda(t,(2+j)*BAR+2*BT))
        if D["prezzo_vince"]==i: g=max(g,bumpda(t,11*BAR+2*BT))
        xx=(W/2-105,W/2+105)[i]; metti(fr,PT,xx,262,1+.22*g); metti(fr,txt(str(p[i]),88,VERDE if g>.05 else (255,255,255),ombra=False),xx,258,1+.3*g)
    metti(fr,txt("-",60),W/2,258)
def bumpda(t,a): return float(np.exp(-(t-a)*5)) if t>=a else 0.
def nomi(fr,y=1040,al=1):
    for i in(0,1): metti(fr,txt(N[i],50,maxw=440),X[i],y,1,al)
def frame(t):
    br=t/BAR; forza=1. if br>=2 and not 11.5<=br<12 else .55
    fr=sfondo(t,forza)
    if br<2:
        duo(fr,t,ent=su(t,0,.45)); nomi(fr,al=su(t,.3)); 
        metti(fr,txt("VS",190,(255,255,255)),W/2,1172,back(su(t,.45,.3))*(1+.12*bump(t,8)))
        metti(fr,txt(D["gancio"],84,maxw=880),W/2,262,back(su(t,.1,.35)))
        metti(fr,txt(D["gancio2"],54,(255,226,120),maxw=880),W/2,1330,back(su(t,BAR*.5,.3)))
    elif br<10:
        j=int(br)-2; s=R[j]; u=t-(2+j)*BAR; kv=eo(su(u,2*BT,.2)) if s["vince"]>=0 else 0
        duo(fr,t,s["vince"],kv); nomi(fr); tabellone(fr,t)
        metti(fr,PILL,534,1112,back(su(u,0,.22))); metti(fr,txt(s["nome"],52,(44,24,110),ombra=False,maxw=560),534,1110,back(su(u,0,.22)))
        for i in(0,1):
            v=s["vince"]==i and kv>0; g=back(su(u,.12+.12*i,.24)); metti(fr,CARTV if v else CART,XC[i],1332,g*(1+.05*kv if v else 1),1 if v or s["vince"]<0 else 1-.45*kv)
            metti(fr,txt(s["val"][i],92 if "\n" not in s["val"][i] else 50,maxw=390),XC[i],1306 if s.get("sotto") else 1332,g*(1+.08*bumpda(t,(2+j)*BAR+2*BT) if v else 1),1 if v or s["vince"]<0 else 1-.45*kv)
            if s.get("sotto"): metti(fr,txt(s["sotto"][i],34,(214,208,255),F6,maxw=390,ombra=False),XC[i],1412,g)
            if v: metti(fr,OK,XC[i]+190,1192,back(su(u,2*BT,.22)))
        if s["vince"]<0: metti(fr,txt("PARI",60,(255,226,120)),534,1530,back(su(u,2*BT,.2)))
    elif br<12:
        u=t-10*BAR; acc=su(u,.1,.25); kv=eo(su(u,BAR+2*BT,.2)); pv=D["prezzo_vince"]
        duo(fr,t,pv,kv,acc); nomi(fr); tabellone(fr,t)
        metti(fr,PILL,534,1112,back(su(u,0,.22))); metti(fr,txt("Prezzo su KualPhone",48,(44,24,110),ombra=False,maxw=570),534,1110,back(su(u,0,.22)))
        for i in(0,1):
            v=pv==i and kv>0; g=back(su(u,.3+.2*i,.26)); metti(fr,CARTV if v else CART,XC[i],1332,g*(1+.05*kv if v else 1),1 if v else 1-.4*kv)
            metti(fr,txt(D["tel"][i]["prezzo"],116,maxw=390),XC[i],1306,g,1 if v else 1-.4*kv); metti(fr,txt(D["tel"][i]["taglio"],36,(214,208,255),F6,ombra=False),XC[i],1412,g)
            if v: metti(fr,OK,XC[i]+190,1192,back(su(u,BAR+2*BT,.22)))
        metti(fr,txt(D["nota_prezzo"],30,(226,222,255),F6,maxw=860),534,1524,1,su(u,.6))
        for i in(0,1): metti(fr,txt("altri negozi:\n"+"\n".join(D["altri_prezzi"][i]),30,(226,222,255),F6,maxw=430),XC[i],1650,1,su(u,.9))
    elif br<14:
        u=t-12*BAR; p=punti(t); v=0 if p[0]>p[1] else 1; k=back(su(u,0,.4))
        metti(fr,AL[2],W/2,800,1.5*(1+.08*bump(t,7)),.9*su(u,0)); metti(fr,ON[v],W/2,820,k*1.42*(1+.025*bump(t,9)))
        metti(fr,txt("VINCE",80,(255,226,120)),W/2,232,back(su(u,.12))); metti(fr,txt(N[v],98,maxw=960),W/2,342,back(su(u,.2)))
        metti(fr,CARTV,W/2-250,1390,back(su(u,.45))*.98); metti(fr,txt(f"{p[v]} a {p[1-v]}",108),W/2-250,1366,back(su(u,.45))*(1+.05*bump(t,8))); metti(fr,txt("sfide vinte",36,(225,255,238),F6,ombra=False),W/2-250,1468,back(su(u,.45)))
        metti(fr,CARTV,W/2+250,1390,back(su(u,.65))*.98); metti(fr,txt(D["tel"][v]["prezzo"],108,maxw=410),W/2+250,1366,back(su(u,.65))*(1+.05*bump(t,8))); metti(fr,txt("prezzo migliore oggi",36,(225,255,238),F6,ombra=False,maxw=420),W/2+250,1468,back(su(u,.65)))
        metti(fr,txt(D["nota_prezzo"],30,(226,222,255),F6,maxw=900),W/2,1582,1,su(u,.9))
    else:
        u=t-14*BAR; metti(fr,txt(D["finale"][0],82,maxw=960),W/2,212,back(su(u,.1))); metti(fr,txt(D["finale"][1],54,(255,226,120),maxw=940),W/2,308,back(su(u,.35)))
        sc=eo(su(u,1.0,.9))*.42+eo(su(u,2.7,.9))*.58; h=FIN.shape[0]; maxs=PAG.shape[0]-(h-36); y0=int(sc*min(maxs,2060)); f=FIN.copy(); r=f[18:18+h-36,18:18+PAG.shape[1]]; q=PAG[y0:y0+h-36]; m=FM; r[...,:3]=np.where(m[...,None]>127,q,r[...,:3])
        metti(fr,AL[0],W/2,860,1.5*(1+.06*bump(t,7)),.8*su(u,0)); metti(fr,f,W/2,850+(1-back(su(u,0,.45)))*900,1+.012*bump(t,9))
        metti(fr,BOT,W/2,1424,back(su(u,.7))*(1+.05*bump(t,8))); metti(fr,txt("kualphone.com",68,ombra=False),W/2,1421,back(su(u,.7))*(1+.05*bump(t,8)))
        metti(fr,txt("Clicca qui sotto",46),W/2,1530,back(su(u,1.2))); metti(fr,txt(D["avviso"],30,(226,222,255),F6,maxw=980),W/2,1700,1,su(u,1.5)); cx,cy=W//2,int(1584+12*bump(t,5)); 
        if u>1.3: cv2.polylines(fr,[np.array([[cx-34,cy],[cx,cy+30],[cx+34,cy]])],False,(255,255,255),12,cv2.LINE_AA)
    return fr
p=cv2.cvtColor(cv2.imread(Q+"/pagina.jpg"),cv2.COLOR_BGR2RGB); PAG=cv2.resize(p,(520,int(520*p.shape[0]/p.shape[1])),interpolation=cv2.INTER_AREA)
FIN=rr(556,970,66,(16,14,28),(28,24,44),bordo=(150,140,190)); FM=np.array(rr(520,934,50,(0,0,0)))[...,3]; BOT=rr(640,120,60,(255,70,130),(222,40,110))
if __name__=="__main__":
    if sys.argv[1]=="prova":
        T=[float(x) for x in sys.argv[2].split(",")] if len(sys.argv)>2 else [1.2,3.2]+[(2+j)*BAR+1.35 for j in range(8)]+[10*BAR+1,11*BAR+1.4,12*BAR+1.6,14*BAR+.95,14*BAR+2.4,14*BAR+5]
        L=[cv2.resize(frame(t),(360,640),interpolation=cv2.INTER_AREA) for t in T]; n=min(6,len(L)); L+=[L[0]*0]*(-len(L)%n); g=np.vstack([np.hstack(L[i:i+n]) for i in range(0,len(L),n)]); cv2.imwrite("/tmp/prova.jpg",cv2.cvtColor(g,cv2.COLOR_RGB2BGR))
    else:
        out=sys.argv[2]
        if not MUTO: subprocess.run([sys.executable,Q+"/musica.py","17","/tmp/musica.wav"],check=True)
        ff=subprocess.Popen(["ffmpeg","-y","-v","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-"]+([] if MUTO else ["-i","/tmp/musica.wav","-af","loudnorm=I=-13:TP=-1.2:LRA=7","-ar","44100"])+["-c:v","libx264","-preset","veryfast","-crf","20","-pix_fmt","yuv420p","-movflags","+faststart",out],stdin=subprocess.PIPE)
        for i in range(int(TOT*FPS)): ff.stdin.write(frame(VT(i/FPS)).tobytes())
        ff.stdin.close(); ff.wait()
