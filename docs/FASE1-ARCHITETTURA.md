# Fase 1 – Architettura e routing (proposta, nessun codice cambiato)

## Stato di fatto (verificato nel repo, 15/12)
- Stack: sito statico (Cloudflare Pages) generato da `src/prototipo.html` + `tools/split.py` + `tools/prerender.js`; dati in `public/data/*.json`; prezzi letti dal browser da `public/data/prezzi.js`; funzioni in `functions/api`. **Nessun database.**
- Sitemap: 6.935 URL = 6.501 `/scheda/<slug>`, 145 `/catalogo/...`, 126 `/categoria/...`, 88 `/confronto/...`, 25 `/telefono/...`, 11 `/tv/...`, resto guide/info.
- Slug schede: 2.305 su 6.501 (35%) superano 60 caratteri (max 74); contengono dati tecnici (es. `...-intel-celeron-n-n4500-computer-portatile`). Titolo scheda oggi: `Nome – KualPhone`.
- Il catalogo ha 20 categorie (telefoni, tv, tablet, smartwatch, cuffie, portatili, monitor, console, lavatrici, asciugatrici, frigoriferi, lavastoviglie, aspirapolvere, caffe, friggitrici, forni, rasoi, spazzolini, fotocamere, altoparlanti). Telefoni e TV hanno già pagine dedicate (`/telefono/`, `/tv/`) separate dal catalogo generico `/catalogo/`.
- Esistono già: `/marche/`, `/categoria/`, `/confronto/<a>-vs-<b>`, `/migliori-sotto/`, `/vai/` (redirect affiliati, già noindex).

## Tassonomia proposta
Gruppi (hub in home): **Telefonia** (smartphone, tablet, smartwatch, cuffie) · **TV e audio** (tv, monitor, altoparlanti, console) · **Informatica** (portatili, fotocamere) · **Elettrodomestici** (lavatrici, asciugatrici, frigoriferi, lavastoviglie, forni, aspirapolvere, caffè, friggitrici) · **Cura persona** (rasoi, spazzolini).
Filtri per categoria: già definiti in `catalogo.json` (`fil`), invariati.

## Route canoniche
| Oggi | Nuova |
|---|---|
| `/` elenco | hub di categorie |
| `/catalogo/<cat>/` (+ `--2`, `--3` paginazione) | `/<cat>/` (es. `/smartphone/`, `/tv/`, `/portatili/`) con `?pagina=` solo per utente, pagine indicizzabili `/<cat>/pagina/2/` |
| `/marche/` | `/marche/` + `/<brand>/` per ogni marca con ≥ 8 prodotti |
| `/scheda/<slug-lungo>` | `/prodotto/<brand>-<modello>[-<variante>]` (max 60 car., senza parametri tecnici) |
| `/confronto/a-vs-b` | `/confronta/a-vs-b` |
| — | `/offerte`, `/storico-prezzi/<prodotto>`, `/<cat>/<fascia>` (solo se ≥ 8 prodotti) |

Slug: brand + modello + variante chiave, troncato a confine di parola; in caso di duplicato si aggiunge il codice modello (MPN) corto. Titolo: `Brand Modello Variante — Prezzo e scheda tecnica | KualPhone`, troncato a ≤ 60 caratteri a confine di parola.

## Redirect (punto critico)
- 6.501 vecchi `/scheda/` + 145 `/catalogo/` + 88 `/confronto/` > limite di Cloudflare Pages `_redirects` (2.000 regole statiche).
- Soluzione proposta: file `public/data/redirect.json` (vecchio → nuovo) letto da una Pages Function `functions/_middleware.js` che risponde 301. Nessuna dipendenza nuova, nessun costo. Verifica: crawl di tutte le vecchie URL dalla sitemap attuale, 0 × 404.
- Le nuove pagine si generano con `prerender.js`; le vecchie non vengono più generate.

## Cose del brief che NON si adattano al sito attuale (serve una tua decisione)
1. **Database relazionale, Meilisearch/Typesense, ISR, pannello admin, alert email, recensioni utente**: richiedono un server e quasi sempre un costo. Hai detto "niente spese né piani a pagamento". Alternativa gratuita: tenere file JSON versionati su GitHub (già così), ricerca nel browser (c'è già), D1/KV di Cloudflare nel piano gratuito per click, alert e recensioni. Da decidere quali parti fare e con cosa.
2. **Storico prezzi append-only e `/offerte` da mediana 30 giorni**: servono più giri di prezzi veri; oggi ci sono 14 prodotti con prezzo. Si possono costruire, ma restano vuoti finché non arrivano eBay/Awin.
3. **Integrazioni**: Kelkoo ha la clausola di esclusiva (non firmata); Amazon dà i prezzi automatici solo con la Creators API: 10 vendite negli ultimi 30 giorni (dal 2026); PcComponentes è "in attesa" su Awin; Miravia non l'ho trovato su Awin Italia.
4. **robots.txt** blocca già i crawler AI: lo lascio così salvo tua indicazione.

## Ordine di lavoro se confermi
1. Generare la mappa vecchio→nuovo e verificare slug unici e ≤ 60 car. (nessuna modifica al sito).
2. Nuove route + titoli + breadcrumb, con 301 dalla mappa.
3. Hub home, hub marca, hub categoria+fascia (≥ 8 prodotti).
4. Sitemap divise per tipo, build completa + `tools/test.js`, crawl 404, push.
Rischio: cambiare 6.500 URL già in Google; per questo i 301 vanno online insieme alle nuove pagine, in un solo rilascio.

---
# Fase 1 – passo 1 (15/12): inventario e funzione di normalizzazione (sito NON toccato)
- `tools/slug/inventario.py` → `docs/inventario-url.csv` (479 righe: 434 in sitemap non-scheda + 45 pagine su disco fuori sitemap).
- `tools/slug/normalizza.js` (funzione pura, input = vecchio slug) e `tools/slug/genera.js` (collisioni, suffisso col codice modello, blocco se duplicati o > 60). Esce con errore se due prodotti collidono.
- Risultato: 6.501 schede, 4.067 cambiano slug, 2.434 invariate; 115 gruppi con collisione (303 prodotti) risolti con il codice modello; 0 duplicati, 0 slug > 60.
- Peso del file per il Worker: solo i casi che la funzione non riproduce da sola (303 voci) = 29,7 KB (5 KB gzip). La mappa completa (410 KB) serve solo ai test.
