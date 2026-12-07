# Trasforma il prototipo (un file unico con #rotte) nel sito vero:
# CSS, JS e immagini separati, rotte con indirizzi reali (/telefono/oppo-reno-14-f/).
import re, base64, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'src/prototipo.html'), encoding='utf8').read()
out = os.path.join(ROOT, 'public'); os.makedirs(out + '/img', exist_ok=True)

def take_b64(s, marker, path):
    i = s.find(marker); j = s.find('"', i)
    data = s[i:j].split(',', 1)[1]
    open(os.path.join(out, path), 'wb').write(base64.b64decode(data))
    return s[:i] + '/' + path + s[j:]
src = take_b64(src, 'data:image/webp;base64,', 'img/kq-cervello.webp')
src = take_b64(src, 'data:image/jpeg;base64,', 'img/logo.jpg')

css = src[src.find('<style>') + 7: src.find('</style>')]
body = src[src.find('</style>') + 8: src.find('<script')]
body = body.replace(' In qualità di Affiliato Amazon, KualPhone riceve un guadagno dagli acquisti idonei.', '')  # solo dopo l'approvazione Amazon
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

shim = open(os.path.join(ROOT, 'src/router.js'), encoding='utf8').read()
open(os.path.join(out, 'app.js'), 'w', encoding='utf8').write(shim + '\n' + js)
open(os.path.join(out, 'app.css'), 'w', encoding='utf8').write(css + '\n' + open(os.path.join(ROOT, 'src/extra.css'), encoding='utf8').read())
open(os.path.join(ROOT, 'src/body.html'), 'w', encoding='utf8').write(body)
print('ok', len(js), len(css))
