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

## Prezzi veri
- `.github/workflows/prezzi.yml` gira ogni 3 ore: `tools/prezzi/aggiorna.js` scarica i prezzi (eBay, AliExpress, Awin), poi ricostruisce e pubblica.
- Chiavi da inserire nei Secrets di GitHub: vedi `docs/chiavi.md`.

## Prossimi passi
1. Inserire le chiavi (docs/chiavi.md) e lanciare "Prezzi veri" da Actions.
2. Sostituire offerte lampo, aste e codici sconto di esempio con quelli dei feed.
3. `demo: false` quando i prezzi sono reali.
