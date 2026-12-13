# KualPhone

Sito per confrontare prezzi e caratteristiche di telefoni, TV e altri prodotti nei negozi italiani (kualphone.com), con guadagno da affiliazione.

## Come è fatto
- `src/prototipo.html` – il prototipo approvato (un file unico).
- `tools/split.py` – lo divide in `public/app.js`, `public/app.css` e immagini, con indirizzi veri (`/telefono/oppo-reno-14-f/`).
- `tools/prerender.js` – crea una pagina HTML per ogni indirizzo, più `sitemap.xml` e `robots.txt`.
- `tools/test.js` – apre ogni pagina e controlla errori, testi rotti, link e tasto indietro.
- `public/` – il sito pronto, pubblicato da Cloudflare Pages (nessun comando di build).
- `config.json` – `demo: false` dal 10/12/2026: pagine indicizzate, nessun prezzo o offerta d'esempio.

## Ricostruire
```
python3 tools/split.py && node tools/prerender.js && node tools/test.js
```

## Prezzi veri
- `.github/workflows/prezzi.yml` gira ogni 3 ore: `tools/prezzi/aggiorna.js` scarica i prezzi (eBay, AliExpress, Awin), poi ricostruisce e pubblica.
- Chiavi da inserire nei Secrets di GitHub: vedi `docs/chiavi.md`.

## Prossimi passi
1. **Chiavi AliExpress** (`ALI_APP_KEY`, `ALI_APP_SECRET`, `ALI_TRACKING_ID`) nei Secrets di GitHub, poi Actions → "Prezzi veri" → Run workflow. Le fa Maurizio (vedi `docs/chiavi.md`).
2. Sollecitare eBay Partner Network, poi chiavi `EBAY_*`.
3. Candidarsi ai negozi di elettronica italiani su Awin (MediaWorld, Unieuro, Euronics…), poi chiave `AWIN_FEED_KEY`.
4. Quando arrivano i feed, mostrare offerte lampo, aste e codici sconto veri (il codice c'è già, oggi le liste sono vuote).

Elenco completo e dettagli: `docs/STATO.md`.

## Stato lavori
- **10/12/2026** – Fatti i vecchi passi 2 e 3: tolti prezzi, aste, offerte lampo e coupon d'esempio; `demo: false`. `tools/test.js` blocca il ritorno di negozi o offerte d'esempio.
- **12/12/2026** – Tolti i prezzi sbagliati degli accessori GSMnet. Oggi nessun prezzo di negozio sul sito: si vedono il prezzo di listino e il pulsante Amazon.
- **13/12/2026** – README aggiornato allo stato reale. Il workflow "Prezzi veri" gira ogni 3 ore ma senza chiavi non trova prezzi.
