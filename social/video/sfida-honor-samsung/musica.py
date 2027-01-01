# Musica originale (nessun diritto di terzi), 128 bpm: cassa, basso in levare, lead, crescendo prima dei cambi. Uso: python3 musica.py battute uscita.wav
import sys, wave, numpy as np
from scipy.signal import butter, sosfilt
SR=44100; BARRE=int(sys.argv[1]); b=60/128; N=int(SR*BARRE*4*b)+SR//2
rng=np.random.default_rng(3); hz=lambda m:440*2**((m-69)/12)
filt=lambda x,f,t='low',o=2:sosfilt(butter(o,f,t,fs=SR,output='sos'),x)
L={k:np.zeros(N) for k in('cassa','basso','lead','perc','fx')}
def metti(k,t,s,g=1):
    i=int(t*SR); 
    if i<N: L[k][i:i+len(s)]+=g*s[:N-i]
def saw(f,d,det=(0,)):
    t=np.arange(int(d*SR))/SR; return sum(2*((t*f*2**(c/1200))%1)-1 for c in det)/len(det)
def env(n,a=.004,r=.03,dec=0):
    t=np.arange(n)/SR; return np.minimum(1,t/a)*np.minimum(1,(n/SR-t)/r)*np.exp(-t*dec)
x=np.arange(int(.32*SR))/SR
KICK=np.tanh(2.2*np.sin(2*np.pi*(46*x+150*(1-np.exp(-x*38))/38))*np.exp(-x*9))
CL=filt(rng.standard_normal(int(.2*SR)),[900,7000],'band')*np.exp(-np.arange(int(.2*SR))/SR*22)
HH=filt(rng.standard_normal(int(.06*SR)),8000,'high')*np.exp(-np.arange(int(.06*SR))/SR*70)
ACC=[(41,(65,68,72)),(37,(61,65,68)),(44,(63,68,72)),(39,(63,67,70))]   # Fa- Reb Lab Mib
RIFF=[0,None,2,1,None,2,0,None]
DROP={2,12}; FINE=BARRE-1
for br in range(BARRE):
    r,ac=ACC[br%4]; t0=br*4*b; intro=br<2; vuoto=br in(1,11)
    for q in range(4):
        t=t0+q*b
        if not(vuoto and q>=2): metti('cassa',t,KICK,.95)
        if q%2 and not intro: metti('perc',t,CL,.5)
        for h in(0,.5): metti('perc',t+h*b,HH,.32 if h else .12)
        if not intro or br==1:
            for off,ln,g in((.5,.42,1),(.25,.2,.55),(.75,.22,.7)):
                n=saw(hz(r),ln*b*1.05,(0,-9,9)); n=np.tanh(2.4*filt(n,520))*env(len(n),dec=2); s=np.sin(2*np.pi*hz(r-12 if r>40 else r)*np.arange(len(n))/SR)*env(len(n))
                metti('basso',t+off*b,.42*n+.5*s,g)
    if br!=1:
        for j,p in enumerate(RIFF):
            if p is None: continue
            d=.5*b; n=filt(saw(hz(ac[p]+(12 if br%8>=4 else 0)),d,(0,7,-7)),2600 if br>=2 else 900+600*br)*env(int(d*SR),dec=9); 
            metti('lead',t0+j*b/2,n,.36); metti('lead',t0+j*b/2+.75*b,n,.12)
    for m in ac: metti('lead',t0,filt(saw(hz(m-12),4*b,(0,11,-11)),700)*env(int(4*b*SR),.05,.1),.07)
    if br+1 in DROP:
        n=int(4*b*SR); z=np.arange(n)/n; metti('fx',t0,filt(rng.standard_normal(n),[1200,9000],'band')*z**2.2,.38)
        for j in range(16):
            if j>=8: metti('perc',t0+j*b/4,CL,.12+.03*(j-8))
    if br in DROP or br==14:
        n=int(1.6*SR); metti('fx',t0,filt(rng.standard_normal(n),5000)*np.exp(-np.arange(n)/SR*3.2),.45)
        x2=np.arange(int(.9*SR))/SR; metti('fx',t0,np.sin(2*np.pi*(34*x2+60*(1-np.exp(-x2*9))/9))*np.exp(-x2*3.5),.6)
# suono del punto: sul terzo tempo delle sfide
for br in list(range(2,10))+[11]:
    for j,m in enumerate((77,84)):
        d=int(.35*SR); t=np.arange(d)/SR; metti('fx',(br*4+2)*b+j*.06,np.sin(2*np.pi*hz(m)*t)*np.exp(-t*11),.24)
duck=np.ones(N)
for br in range(BARRE):
    for q in range(4):
        i=int((br*4+q)*b*SR); n=int(.24*SR); s=.25+.75*(np.arange(n)/n)**.8; duck[i:i+n]=np.minimum(duck[i:i+n],s[:max(0,N-i)][:len(duck[i:i+n])])
mono=L['cassa']+duck*(.75*L['basso']+L['lead'])+.55*L['perc']+.7*L['fx']
rit=int(.011*SR); side=np.concatenate([np.zeros(rit),(duck*L['lead']+.3*L['perc'])[:-rit]])*.4
st=np.tanh(1.15*np.stack([mono+side,mono-side],1)); M=int(BARRE*4*b*SR); st=st[:M]; f=int(.5*SR); st[-f:]*=np.linspace(1,0,f)[:,None]
st=st/np.abs(st).max()*.89
w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype('<i2').tobytes()); w.close()
