#!/usr/bin/env python3
"""Avvisa Bing e gli altri motori IndexNow. Legge le sitemap dal repo: il sito risponde 403 ai server di GitHub.
Ogni giorno le pagine principali (poche) e quelle con lastmod degli ultimi 2 giorni; TUTTE=1 le manda tutte."""
import datetime, json, os, re, sys, urllib.error, urllib.request
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
HOST, KEY = 'kualphone.com', '11c61cd4807073b106e5cfcf4e780061'
tutte = os.environ.get('TUTTE') == '1'
limite = (datetime.date.today() - datetime.timedelta(days=2)).isoformat()
urls, totale = [], 0
for s in ('guide', 'pagine', 'categorie', 'prodotti', 'lingue'):
    x = open(os.path.join(ROOT, f'sitemap-{s}.xml'), encoding='utf8').read()
    for b in re.findall(r'<url>(.*?)</url>', x, re.S):
        u = re.search(r'<loc>([^<]+)</loc>', b).group(1).replace('&amp;', '&'); d = re.search(r'<lastmod>([^<]+)', b); totale += 1
        if tutte or s == 'pagine' or (d and d.group(1)[:10] >= limite): urls.append(u)
urls = list(dict.fromkeys(urls))
print(f'Indirizzi: {len(urls)} su {totale}')
if not totale: sys.exit('Sitemap vuote: qualcosa non va')
if os.environ.get('DRY'): print(urls[:3]); sys.exit()
for i in range(0, len(urls), 9000):
    corpo = json.dumps({'host': HOST, 'key': KEY, 'keyLocation': f'https://{HOST}/{KEY}.txt', 'urlList': urls[i:i + 9000]}).encode()
    r = urllib.request.Request('https://api.indexnow.org/IndexNow', corpo, {'Content-Type': 'application/json; charset=utf-8'})
    try: c, t = (lambda a: (a.status, a.read(500)))(urllib.request.urlopen(r, timeout=60))
    except urllib.error.HTTPError as e: c, t = e.code, e.read(500)
    print(f'Risposta IndexNow: {c} per {len(urls[i:i + 9000])} indirizzi', t.decode('utf8', 'replace'))
    if c not in (200, 202): sys.exit(1)
