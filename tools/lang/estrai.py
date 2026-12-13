# Estrae le frasi italiane del sito (testi HTML, modelli JS, etichette) in /tmp/it_all.json
import re,json,sys,os
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
s=open(ROOT+'/src/prototipo.html',encoding='utf8').read()+'\n'+open(ROOT+'/src/body.html',encoding='utf8').read()
out={}
def add(p):
    p=p.strip()
    if len(p)<2 or not re.search(r'[A-Za-zÀ-ù]{2}',p): return
    if re.search(r'[{}=;()\[\]<>]|=>|\bfunction\b|^[a-z]+[A-Z]|^\.|^#|^[a-z-]+$',p) and not re.search(r'\s[a-zà-ù]{3,}\s',p): return
    out[p]=1
for m in re.finditer(r'"((?:[^"\\\n]|\\.)*)"|\'((?:[^\'\\\n]|\\.)*)\'|`((?:[^`\\]|\\.)*)`',s):
    x=m.group(1) or m.group(2) or m.group(3) or ''
    for piece in re.split(r'<[^>]*>|\$\{[^}]*\}',x): add(piece)
# testo HTML tra tag (body e prototipo)
for m in re.finditer(r'>([^<>{}`]{2,}?)<',s): add(m.group(1))
json.dump(list(out),open('/tmp/it_all.json','w'),ensure_ascii=False,indent=0)
print(len(out))
