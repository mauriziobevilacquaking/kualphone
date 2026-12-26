# Trasforma il prototipo (un file unico con #rotte) nel sito vero:
# CSS, JS e immagini separati, rotte con indirizzi reali (/telefono/oppo-reno-14-f/).
import subprocess, sys
import re, base64, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.environ.get('KP_SRC') or os.path.join(ROOT, 'src')   # per la versione inglese: cartella con i testi tradotti
src = open(os.path.join(SRC, 'prototipo.html'), encoding='utf8').read()
out = os.environ.get('KP_OUT') or os.path.join(ROOT, 'public'); os.makedirs(out + '/img', exist_ok=True)
import shutil
# indirizzi /prodotto/ dei prodotti nuovi (quelli vecchi restano fissi: tools/slug/assegnati.json); si ferma se due prodotti collidono
_r = subprocess.run(['node', __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), 'slug', 'genera.js'), '--scrivi'], capture_output=True, text=True)
if _r.returncode: sys.exit('slug: ' + _r.stdout[-400:] + _r.stderr[-400:])
if os.path.isdir(os.path.join(SRC, 'img')):
    for _f in os.listdir(os.path.join(SRC, 'img')): shutil.copy(os.path.join(SRC, 'img', _f), os.path.join(out, 'img', _f))

def take_b64(s, marker, path):
    i = s.find(marker); j = s.find('"', i)
    data = s[i:j].split(',', 1)[1]
    open(os.path.join(out, path), 'wb').write(base64.b64decode(data))
    return s[:i] + '/' + path + s[j:]
src = take_b64(src, 'data:image/webp;base64,', 'img/kq-cervello.webp')

css = src[src.find('<style>') + 7: src.find('</style>')]
body = src[src.find('</style>') + 8: src.find('<script')]
js = src[src.find('<script>') + 8: src.rfind('</script>')]

rep = [
    ('location.hash.slice(3)', 'R().slice(2)'),
    ('location.hash.slice(1)', 'R()'),
    ('location.hash.startsWith("#cx-")', 'R().startsWith("cx-")'),
    ('location.hash.startsWith("#cmp-")', 'R().startsWith("cmp-")'),
    ('if(location.hash&&location.hash!=="#home")location.hash="home"', 'if(R()!=="home")go("home")'),
    ('location.hash="home"', 'go("home")'),
    ('window.addEventListener("hashchange",', 'window.addEventListener("popstate",'),
]
for a, b in rep:
    if a not in js: sys.exit('manca: ' + a)
    js = js.replace(a, b)
if 'location.hash' in js: sys.exit('restano location.hash')

shim = 'const GUIDE_DATE=' + open(os.path.join(ROOT, 'src', 'guide-date.json'), encoding='utf8').read().replace('\n', '') + ';\n' + open(os.path.join(ROOT, 'src', 'slug.js'), encoding='utf8').read() + '\n' + open(os.path.join(SRC, 'router.js'), encoding='utf8').read()
# MINI: per le foto di home e categorie, dalla foto grande (gallery_mediums) a quella piccola (gallery_lows) dello stesso prodotto
import json, glob
_low, _mini = {}, {}
for _f in glob.glob(os.path.join(ROOT, 'public/data/cat/*.json')) + glob.glob(os.path.join(ROOT, 'tools/icecat/cat-completo/*.json')):
    for _x in json.load(open(_f, encoding='utf8')):
        if str(_x.get('img') or '').startswith('~gallery_lows/'): _low[_x['id']] = _x['img'].split('/')[-1]
_testo = js + open(os.path.join(ROOT, 'public/data/catalogo.json'), encoding='utf8').read()
_serve = set(re.findall(r'gallery_mediums/([0-9A-Za-z_-]+)\.', _testo))
for _f in sorted(glob.glob(os.path.join(ROOT, 'public/data/p/*.json'))):
    for _id, _p in json.load(open(_f, encoding='utf8')).items():
        if _id not in _low: continue
        _m = re.search(r'gallery_mediums/([0-9A-Za-z_-]+)\.', str(_p.get('img') or ''))
        if _m and _m[1] in _serve: _mini[_m[1]] = _low[_id]
shim = 'const MINI=' + json.dumps(dict(sorted(_mini.items())), separators=(',', ':')) + ';\n' + shim
open(os.path.join(out, 'app.js'), 'w', encoding='utf8').write(shim + '\n' + js)
print('foto piccole:', len(_mini), 'su', len(_serve))
open(os.path.join(out, 'app.css'), 'w', encoding='utf8').write(css + '\n' + open(os.path.join(SRC, 'extra.css'), encoding='utf8').read())
open(os.path.join(SRC, 'body.html'), 'w', encoding='utf8').write(body)
print('ok', len(js), len(css))
