# Costruisce la versione inglese: traduce i testi del prototipo con il dizionario tools/lang/en.json
# e poi usa gli stessi script dell'italiano (split.py, prerender.js) con cartelle di uscita diverse.
# Uso: python3 tools/lang/build-en.py [--solo-traduzione]   → src-en/ e poi public-en/
import re, json, os, sys, shutil, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = json.load(open(os.path.join(ROOT, 'tools/lang/en.json'), encoding='utf8'))
mancano = {}
CH = json.load(open(os.path.join(ROOT, 'tools/lang/chiavi.json'), encoding='utf8'))
# chiavi/nomi che nel codice compaiono anche senza virgolette (es. S.Immagine): tradotti qui, in modo uguale ovunque
DOT = {'Batteria': 'Battery', 'Immagine': 'Picture', 'Leggerezza': 'Lightness', 'Prestazioni': 'Performance', 'Schermo': 'Screen', 'Peso': 'Weight'}
KEYS = sorted(D, key=len, reverse=True)
RX = re.compile(r'(["\'`>}])(\s*)(' + '|'.join(re.escape(k).replace("'", r"\\?'") for k in KEYS) + r')(\s*)(?=["\'`<$])')

def tr(s):
    s = RX.sub(lambda m: m.group(1) + m.group(2) + D[m.group(3)].replace("'", '\u2019') + m.group(4), s)
    # attributi con testo (placeholder, title, aria-label, alt)
    s = re.sub(r'((?:placeholder|title|aria-label|alt)=\\?")([^"\\]+)(\\?")', lambda m: m.group(1) + D.get(m.group(2), m.group(2)) + m.group(3), s)
    # chiavi di oggetto senza virgolette:  {Tipo:"..."}  →  {"Type":"..."}
    s = re.sub(r'([{,])(' + '|'.join(map(re.escape, CH)) + r'):', lambda m: m.group(1) + json.dumps(CH[m.group(2)]) + ':', s)
    # accessi con il punto: sp.Peso, S.Immagine → ["Weight"], ["Picture"]
    s = re.sub(r'\b(sp|S)\.(' + '|'.join(DOT) + r')\b', lambda m: m.group(1) + '[' + json.dumps(DOT[m.group(2)]) + ']', s)
    return s

src = open(os.path.join(ROOT, 'src/prototipo.html'), encoding='utf8').read()
out = tr(src)
out = out.replace('<html lang="it">', '<html lang="en">')
dst = os.path.join(ROOT, 'src-en'); os.makedirs(dst, exist_ok=True)
open(os.path.join(dst, 'prototipo.html'), 'w', encoding='utf8').write(out)
shutil.copy(os.path.join(ROOT, 'src/extra.css'), dst)
open(os.path.join(dst, 'router.js'), 'w', encoding='utf8').write(tr(open(os.path.join(ROOT, 'src/router.js'), encoding='utf8').read()))
if '--solo-traduzione' in sys.argv: sys.exit()
env = dict(os.environ, KP_SRC=dst, KP_OUT=os.path.join(ROOT, 'public-en'), KP_LANG='en')
subprocess.check_call(['python3', os.path.join(ROOT, 'tools/split.py')], env=env)
