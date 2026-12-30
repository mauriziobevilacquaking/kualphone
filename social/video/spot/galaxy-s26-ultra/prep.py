import cv2,numpy as np,subprocess,os,shutil
from PIL import Image,ImageDraw,ImageFont
Q='/home/claude/kualphone/social/video/spot/'
def rd(p):
    c=cv2.VideoCapture(p);L=[]
    while 1:
        o,f=c.read()
        if not o:return L
        L.append(f)
def wr(fr,src,out):
    h,w=fr[0].shape[:2];p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {w}x{h} -r 24 -i - -i {src} -map 0:v -map 1:a -c:v libx264 -crf 12 -preset fast -pix_fmt yuv420p -c:a copy {out}'.split(),stdin=subprocess.PIPE)
    for f in fr:p.stdin.write(f.tobytes())
    p.stdin.close();assert p.wait()==0
# clip1: cartellino
L=rd('clip1.mp4');x0,y0,x1,y1=480,850,660,1100;T=L[134][y0:y1,x0:x1];P=[]
for f in L:
    s=f[y0-40:y1+40,x0-40:x1+60];r=cv2.matchTemplate(s,T,cv2.TM_CCOEFF_NORMED);_,v,_,(a,b)=cv2.minMaxLoc(r)
    def sub(m,c,p):d=m-2*c+p;return 0 if abs(d)<1e-6 else .5*(m-p)/d
    dx=sub(r[b,a-1],r[b,a],r[b,a+1]) if 0<a<r.shape[1]-1 else 0;dy=sub(r[b-1,a],r[b,a],r[b+1,a]) if 0<b<r.shape[0]-1 else 0
    P.append((a+dx-40,b+dy-40,v))
P=np.array(P);bad=np.where(P[:,2]<.8)[0];print('persi',bad);ok=np.where(P[:,2]>=.8)[0]
for z in(0,1):P[:,z]=np.interp(range(len(P)),ok,P[ok,z])
print('traccia min',P[:,2].min(),P[:,:2].min(0),P[:,:2].max(0))
k=np.array([1,2,3,2,1])/9.;S=np.stack([np.convolve(np.pad(P[:,i],2,'edge'),k,'valid') for i in(0,1)],1)
lw,lh=480,880;im=Image.new('RGBA',(lw,lh),(0,0,0,0));d=ImageDraw.Draw(im);F=lambda w,s:ImageFont.truetype(f'{Q}pj{w}.ttf',s)
d.rectangle((14,765,lw-16,lh-26),fill=(217,213,213,255))
c=(18,20,32,255)
d.text((240,190),'Samsung Galaxy',font=F(800,50),fill=c,anchor='mm');d.text((240,265),'S26 Ultra',font=F(800,72),fill=c,anchor='mm');d.text((240,335),'256 GB',font=F(600,48),fill=c,anchor='mm')
d.text((240,425),'Prezzo di esempio',font=F(600,46),fill=c,anchor='mm');d.text((240,530),'1.450 €',font=F(800,110),fill=(225,20,100,255),anchor='mm')
lab=np.array(im)[...,[2,1,0,3]].astype(np.float32);lab[...,:3]*=lab[...,3:]/255
q0=np.float32([[513,858],[629,864],[605,1080],[484,1076]]);src=np.float32([[0,0],[lw,0],[lw,lh],[0,lh]]);O=[]
for f,(dx,dy) in zip(L,S):
    g=cv2.resize(f,(1080,1920),interpolation=cv2.INTER_CUBIC);w=cv2.warpPerspective(lab,cv2.getPerspectiveTransform(src,(q0+np.float32([dx,dy]))*1.5),(1080,1920),flags=cv2.INTER_AREA);w=cv2.GaussianBlur(w,(3,3),0);a=w[...,3:]/255;O.append(np.clip(g*(1-a)+w[...,:3],0,255).astype(np.uint8))
wr(O,'clip1.mp4','c1.mp4')
# clip3: scritta di Flow
L=rd('clip3.mp4');bx=np.s_[1010:1068,310:625];m=np.min([L[i][bx].min(2) for i in range(168,186,2)],0);m=(m>150).astype(np.uint8);print('pixel scritta',m.sum());m=cv2.dilate(m,np.ones((9,9),np.uint8))
for i in range(154,len(L)):
    r=L[i][985:1095,285:650].copy();M=np.zeros(r.shape[:2],np.uint8);M[25:83,25:340]=m;L[i][985:1095,285:650]=cv2.inpaint(r,M,5,cv2.INPAINT_TELEA)
wr(L,'clip3.mp4','c3.mp4')
# lista prezzi che scorre
A=cv2.imread('A.jpg')[:,:485];B=cv2.imread('B.jpg')[:,:485];full=cv2.vconcat([A[99:966],B[139:962]]);print(full.shape)
shutil.rmtree('lista',ignore_errors=True);os.mkdir('lista');H=923-99;mx=full.shape[0]-H;N=int(4.0*24/2)+1;e=lambda x:(lambda x:x*x*(3-2*x))(min(1,max(0,x)))
for i in range(N):
    t=i*2/24;y=round(mx*e((t-1.5)/1.7));cv2.imwrite(f'lista/{i:03d}.png',cv2.vconcat([A[:99],full[y:y+H]]))
cv2.imwrite('scheda.jpg',cv2.imread('A0.jpg')[:,:485],[1,95]);cv2.imwrite('prezzi.jpg',A[:985],[1,95])
