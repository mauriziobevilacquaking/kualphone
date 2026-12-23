#!/usr/bin/env python3
# Foto vere per le schede del catalogo base (144 prodotti): prima la foto ufficiale della scheda Icecat con lo stesso modello,
# altrimenti la foto dell'annuncio del negozio. Scrive public/data/foto.js (window.KP_FOTO). Nessuna foto disegnata.
import json,glob,re,unicodedata
def norm(s):
    s=unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()
    s=re.sub(r'(?<=[a-z0-9])\+(?=\W|$)',' plus ',s)   # Tab A9+ non è Tab A9
    return re.sub(r'[^a-z0-9]+',' ',s).strip()
MAP={'telefono':['telefoni'],'tv':['tv'],'buds':['cuffie'],'casse':['altoparlanti'],'watch':['smartwatch'],'caffe':['caffe'],'friggitrice':['friggitrici'],'scopa':['aspirapolvere'],'robot':['aspirapolvere'],'lavatrice':['lavatrici'],'frigo':['frigoriferi'],'lavastoviglie':['lavastoviglie'],'foto':['fotocamere'],'tablet':['tablet'],'laptop':['portatili'],'console':['console'],'monitor':['monitor']}
cat={f.split('/')[-1][:-5]:json.load(open(f)) for f in glob.glob('public/data/cat/*.json')}
for f in glob.glob('tools/icecat/cat-completo/*.json'):cat.setdefault(f.split('/')[-1][:-5],[]).extend(json.load(open(f)))   # anche i prodotti ora fuori vetrina
# foto controllate a vista (vincono su tutto) e foto da non usare mai: ricambi, altri modelli, scatole
try:SC=json.load(open('tools/icecat/foto-scelte.json'))
except Exception:SC={'scelte':{},'rifiutate':{}}
RIF=set(SC['rifiutate'])
# parole che cambiano modello: "Balance 2" non è "Balance", "Band 9 Pro" non è "Band 9"
VAR=set('pro max mini plus ultra lite fe neo se air digital active fs edge enterprise ii iii v xt submarine'.split())
old=json.load(open('tools/prezzi/catalogo.json'))
s=open('public/data/prezzi.js').read();P=json.loads(s[s.index('{'):s.rindex('}')+1])['p']
def ok(w,tt,ts):
    if w in ts:return True
    return len(w)>=5 and any(c.isdigit() for c in w) and any(x.startswith(w) for x in tt)
out={};src={'icecat':0,'negozio':0,'nessuna':[]}
for o in old:
    if SC['scelte'].get(o['k']):
        out[o['k']]=SC['scelte'][o['k']];src['scelte']=src.get('scelte',0)+1;continue
    ob=norm(o['b']).split()[0]
    ot=[w for w in norm(o['n']).split() if w!=ob and w not in('5g','4g')]
    best=None;bs=-999
    for c in MAP.get(o['c'],[]):
        for t in cat[c]:
            if not t.get('img'):continue
            tt=norm(t['n']).split();ts=set(tt)
            if ob not in ts and not (ob=='redmi' and 'xiaomi' in ts):continue
            if not all(ok(w,tt,ts) for w in ot):continue
            if any(w in VAR and w not in ot for w in tt) or t['img'] in RIF:continue
            i=tt.index(ot[-1]) if ot and ot[-1] in tt else -1
            if 0<=i<len(tt)-1 and re.fullmatch(r'[2-9]',tt[i+1]):continue
            sc=-len(tt)
            if sc>bs:best=t;bs=sc
    if best:
        out[o['k']]=[best['img']];src['icecat']+=1;continue
    e=P.get(o['k']);im=[x.get('im') for x in (e or {}).get('o',[]) if x.get('im') and x['im'] not in RIF]
    if im:out[o['k']]=im[:1];src['negozio']+=1
    else:src['nessuna'].append(o['k'])
try:
    ex=json.load(open('tools/icecat/foto-extra.json'))
except Exception:
    ex={}
for k,v in ex.items():
    if k not in out and v and v[0] not in RIF:out[k]=v;src['negozio']+=1
src['nessuna']=[k for k in src['nessuna'] if k not in out]
open('public/data/foto.js','w').write('window.KP_FOTO='+json.dumps(out,separators=(',',':'))+';')
print(src['icecat'],'icecat',src['negozio'],'negozio',len(src['nessuna']),'senza foto')
print('\n'.join(src['nessuna']))
