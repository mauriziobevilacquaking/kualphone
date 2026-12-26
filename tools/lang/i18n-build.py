# Sito in inglese, spagnolo, francese e tedesco: costruisce i dizionari (public/i18n/<lingua>.js),
# il traduttore per le funzioni Cloudflare e la sitemap delle lingue. Uso: python3 tools/lang/i18n-build.py
import json, os, re, glob, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
M = os.path.join(ROOT, 'tools/lang/multi')
LANGS = ['en', 'es', 'fr', 'de']
K = json.load(open(os.path.join(M, 'chiavi.json'), encoding='utf8'))
D = {l: {} for l in LANGS}; P = {l: [] for l in LANGS}
for f in sorted(glob.glob(os.path.join(M, '*.txt'))):
    for n, line in enumerate(open(f, encoding='utf8'), 1):
        line = line.rstrip('\n')
        if not line or line.startswith('//'): continue
        c = line.split('|')
        if len(c) != 5: sys.exit(f'{f}:{n}: servono 5 campi: {line[:80]}')
        key = c[0]
        if key.isdigit(): key = K[int(key)]
        for l, v in zip(LANGS, c[1:]):
            if '{*}' in key: P[l].append([key, v])
            else: D[l][key] = v
core = open(os.path.join(M, 'core.js'), encoding='utf8').read()
os.makedirs(os.path.join(ROOT, 'public/i18n'), exist_ok=True)
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
for l in LANGS:
    P[l].sort(key=lambda p: -len(p[0].replace('{*}', '')))
    open(os.path.join(ROOT, f'public/i18n/{l}.js'), 'w', encoding='utf8').write(
        f'window.KPD={J([D[l], P[l]])};\n{core}window.KPT=kpMake(KPD[0],KPD[1],{J(l == "en")});window.KPL={J(l)};\n'
        + open(os.path.join(M, 'rt.js'), encoding='utf8').read())
open(os.path.join(ROOT, 'functions/_i18ncore.js'), 'w', encoding='utf8').write('// generato da tools/lang/i18n-build.py\n' + core + 'export { kpMake };\n' + 'export const KPVER = "' + __import__('hashlib').md5(b''.join(open(os.path.join(ROOT, f'public/i18n/{l}.js'), 'rb').read() for l in ['en', 'es', 'fr', 'de'])).hexdigest()[:8] + '";\n')
# sitemap con le alternative per lingua (solo pagine con testo tradotto: non le schede prodotto)
urls = []
for s in ['pagine', 'categorie', 'guide']:
    urls += re.findall(r'<loc>([^<]+)</loc>', open(os.path.join(ROOT, f'public/sitemap-{s}.xml'), encoding='utf8').read())
site = json.load(open(os.path.join(ROOT, 'config.json')))['site']
def alt(p):
    return ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{site}{"" if l == "it" else "/" + l}{p}"/>' for l in ['it'] + LANGS)
out = ['<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
# pagine "quale comprare" (SFIDE in src/prototipo.html): solo in italiano, quindi fuori dalla sitemap delle lingue
SOLO_IT = set(re.findall(r'^"([a-z0-9-]+)":\{t:"', open(os.path.join(ROOT, 'src/prototipo.html'), encoding='utf8').read(), re.M))
# confronti nuovi del 26/12/2026: tradotti, ma per ora fuori dalla sitemap delle lingue (prima si guarda se rendono in italiano)
try: SOLO_IT |= set(json.load(open(os.path.join(ROOT, 'public/data/confronti.json'), encoding='utf8'))['nuove'])
except Exception: pass
for u in dict.fromkeys(urls):
    p = u[len(site):] or '/'
    if p.startswith('/schede-tecniche/'): continue  # per ora solo in italiano
    if p.startswith(('/come-scegliere/', '/confronto/')) and p.strip('/').split('/')[-1] in SOLO_IT: continue
    for l in ['it'] + LANGS:
        out.append(f'<url><loc>{site}{"" if l == "it" else "/" + l}{p}</loc>{alt(p)}</url>')
open(os.path.join(ROOT, 'public/sitemap-lingue.xml'), 'w', encoding='utf8').write('\n'.join(out) + '\n</urlset>\n')
print('frasi', len(D['en']), 'modelli', len(P['en']), 'indirizzi sitemap', len(out) - 1)
