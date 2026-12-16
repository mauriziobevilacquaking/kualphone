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
open(os.path.join(out, 'app.js'), 'w', encoding='utf8').write(shim + '\n' + js)
open(os.path.join(out, 'app.css'), 'w', encoding='utf8').write(css + '\n' + open(os.path.join(SRC, 'extra.css'), encoding='utf8').read())
open(os.path.join(SRC, 'body.html'), 'w', encoding='utf8').write(body)
print('ok', len(js), len(css))
