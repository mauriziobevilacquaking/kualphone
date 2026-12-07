# KualPhone

Sito per confrontare prezzi e caratteristiche di telefoni, TV e altri prodotti nei negozi italiani (kualphone.com), con guadagno da affiliazione.

## Come è fatto
- `src/prototipo.html` – il prototipo approvato (un file unico).
- `tools/split.py` – lo divide in `public/app.js`, `public/app.css` e immagini, con indirizzi veri (`/telefono/oppo-reno-14-f/`).
- `tools/prerender.js` – crea una pagina HTML per ogni indirizzo, più `sitemap.xml` e `robots.txt`.
- `tools/test.js` – apre ogni pagina e controlla errori, testi rotti, link e tasto indietro.
- `public/` – il sito pronto, pubblicato da Cloudflare Pages (nessun comando di build).
- `config.json` – `demo: true` finché i prezzi sono di esempio (pagine non indicizzate + avviso in alto).

## Ricostruire
```
python3 tools/split.py && node tools/prerender.js && node tools/test.js
```

## Prossimi passi
1. Pubblicazione su Cloudflare Pages + dominio kualphone.com.
2. Feed prezzi reali (Awin, eBay Partner Network, AliExpress) aggiornati ogni ora con Cloudflare.
3. `demo: false` quando i prezzi sono reali.
