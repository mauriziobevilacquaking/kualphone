#!/usr/bin/env python3
"""Inventario delle URL del sito che NON sono /scheda/: tipo, titolo, date, noindex, link verso /scheda/.
Uso: python3 tools/slug/inventario.py > docs/inventario-url.csv"""
import re, os, csv, sys
R = os.path.join(os.path.dirname(__file__), "..", "..", "public")
sm = open(os.path.join(R, "sitemap.xml")).read()
inmap = {}
for e in re.findall(r"<url>(.*?)</url>", sm, re.S):
    u = re.search(r"<loc>(.*?)</loc>", e).group(1).replace("https://kualphone.com", "")
    inmap[u] = (re.search(r"<lastmod>(.*?)</lastmod>", e) or [0, ""])[1]
disk = set()
for root, d, f in os.walk(R):
    if "index.html" in f:
        p = "/" + os.path.relpath(root, R).replace("\\", "/") + "/"
        disk.add("/" if p == "/./" else p)
SKIP = ("/scheda/", "/data/", "/img/")
TIPO = [("/catalogo/", "catalogo-elenco"), ("/categoria/", "categoria-marca"), ("/confronto/", "confronto"), ("/telefono/", "scheda-telefono-nostra"),
        ("/tv/", "scheda-tv-nostra"), ("/aiuto/", "guida-acquisto"), ("/guida/", "guida-acquisto"), ("/info/", "legale-info"), ("/migliori-sotto/", "classifica-fascia"),
        ("/regali-", "regali"), ("/regalo-", "regali"), ("/marche/", "hub"), ("/categorie/", "hub"), ("/sim/", "sim"), ("/giramondo/", "altro-giramondo"), ("/profilo/", "utente"), ("/", "home")]
def tipo(u):
    if u == "/": return "home"
    for p, t in TIPO:
        if u.startswith(p): return t
    return "altro"
w = csv.writer(sys.stdout); w.writerow(["url", "tipo", "in_sitemap", "lastmod", "noindex", "titolo", "date_nel_testo", "link_a_scheda", "canonical"])
for u in sorted(set(inmap) | disk):
    if u.startswith(SKIP): continue
    f = os.path.join(R, u.strip("/"), "index.html") if u != "/" else os.path.join(R, "index.html")
    h = open(f, errors="ignore").read() if os.path.exists(f) else ""
    t = (re.search(r"<title>(.*?)</title>", h, re.S) or [0, ""])[1].strip()
    ni = "noindex" in (re.search(r'<meta name="robots"[^>]*>', h) or [""])[0]
    dates = sorted(set(re.findall(r'(?:datePublished|dateModified)"\s*:\s*"([^"]+)"', h)))
    can = (re.search(r'rel="canonical" href="([^"]+)"', h) or [0, ""])[1]
    w.writerow([u, tipo(u), "si" if u in inmap else "no", inmap.get(u, ""), "si" if ni else "no", t, ";".join(dates), len(set(re.findall(r'href="(?:https://kualphone.com)?/scheda/[^"#?]+', h))), can])
