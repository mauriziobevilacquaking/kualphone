#!/usr/bin/env python3
# Foto vere per le schede del catalogo base (144 prodotti): prima la foto ufficiale della scheda Icecat con lo stesso modello,
# altrimenti la foto dell'annuncio del negozio. Scrive public/data/foto.js (window.KP_FOTO). Nessuna foto disegnata.
import json,glob,re,unicodedata
def norm(s):
    s=unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+',' ',s).strip()
MAP={'telefono':['telefoni'],'tv':['tv'],'buds':['cuffie'],'casse':['altoparlanti'],'watch':['smartwatch'],'caffe':['caffe'],'friggitrice':['friggitrici'],'scopa':['aspirapolvere'],'robot':['aspirapolvere'],'lavatrice':['lavatrici'],'frigo':['frigoriferi'],'lavastoviglie':['lavastoviglie'],'foto':['fotocamere'],'tablet':['tablet'],'laptop':['portatili'],'console':['console'],'monitor':['monitor']}
cat={f.split('/')[-1][:-5]:json.load(open(f)) for f in glob.glob('public/data/cat/*.json')}
old=json.load(open('tools/prezzi/catalogo.json'))
s=open('public/data/prezzi.js').read();P=json.loads(s[s.index('{'):s.rindex('}')+1])['p']
def ok(w,tt,ts):
    if w in ts:return True
    return len(w)>=5 and any(c.isdigit() for c in w) and any(x.startswith(w) for x in tt)
out={};src={'icecat':0,'negozio':0,'nessuna':[]}
for o in old:
    ob=norm(o['b']).split()[0]
    ot=[w for w in norm(o['n']).split() if w!=ob and w not in('5g','4g')]
    best=None;bs=-999
    for c in MAP.get(o['c'],[]):
        for t in cat[c]:
            if not t.get('img'):continue
            tt=norm(t['n']).split();ts=set(tt)
            if ob not in ts and not (ob=='redmi' and 'xiaomi' in ts):continue
            if not all(ok(w,tt,ts) for w in ot):continue
            sc=-len(tt)
            if sc>bs:best=t;bs=sc
    if best:
        out[o['k']]=[best['img']];src['icecat']+=1;continue
    e=P.get(o['k']);im=[x.get('im') for x in (e or {}).get('o',[]) if x.get('im')]
    if im:out[o['k']]=im[:1];src['negozio']+=1
    else:src['nessuna'].append(o['k'])
try:
    ex=json.load(open('tools/icecat/foto-extra.json'))
except Exception:
    ex={}
for k,v in ex.items():
    if k not in out:out[k]=v;src['negozio']+=1
src['nessuna']=[k for k in src['nessuna'] if k not in out]
open('public/data/foto.js','w').write('window.KP_FOTO='+json.dumps(out,separators=(',',':'))+';')
print(src['icecat'],'icecat',src['negozio'],'negozio',len(src['nessuna']),'senza foto')
print('\n'.join(src['nessuna']))
