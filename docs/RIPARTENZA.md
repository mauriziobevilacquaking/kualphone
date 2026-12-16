# KualPhone – riassunto per una nuova chat (16/12/2026)

## Chi e come
- Proprietario: Maurizio. Sito: https://kualphone.com · repo GitHub `mauriziobevilacquaking/kualphone` (ramo `main`).
- Rispondere in italiano, parole semplici e frasi corte. "Fai tutto tu": a Maurizio restano solo login, password, codici, termini. Ogni sua azione = un clic finale, con link diretto e valori pronti.
- Niente spese o piani a pagamento. Niente prezzi, recensioni, offerte inventati. Niente copie da Kimovil.
- Chiedere prima di toccare `config.json` e gli orari dei workflow.
- A inizio chat leggere `CLAUDE.md` e `docs/STATO.md`; a fine lavoro aggiornare `docs/STATO.md`.

## Com'è fatto il sito
- Sito statico su Cloudflare Pages (con D1 gratis). Si modifica `src/prototipo.html` (e `src/*`), poi `python3 tools/split.py && node tools/prerender.js && node tools/test.js`. Non toccare a mano `public/`.
- Prezzi ogni 3 ore (workflow "Prezzi veri"); sito ricostruito da solo a ogni modifica di `src/` ("Costruisci sito").

## Fatto il 14–15/12
- Filtri per tutte le 20 categorie; "Prezzo non ancora disponibile" con link Amazon/eBay; filtri a 0 risultati grigi.
- Migrazione: schede da `/scheda/<id>/` a `/prodotto/<slug>/` (max 60 caratteri), redirect 301 in un salto (`functions/scheda/[[path]].js`), guide da `/aiuto/` a `/guide/` con "Aggiornato il". Titoli unici e brevi, briciole (BreadcrumbList).
- Sitemap a 3 livelli: A con offerta (in sitemap), B scheda completa (in sitemap se la categoria ha ≥ 20 A), C resto (noindex, fuori sitemap). Oggi: 0 pagine C e 0 liste vuote in sitemap; la costruzione si blocca se succede.
- Tabella offerte: ordine per costo totale, "Miglior prezzo", badge negozio, data del controllo, titolo dell'annuncio.
- Prezzi: pipeline dei feed (codice a barre → codice modello → nome), scarti con motivo in `tools/prezzi/scarti.json`; nuovi negozi via secret `FEED_EXTRA`. AliExpress su tutto il catalogo con controlli severi (dopo l'errore "ventola per ROG Phone 3": nome modello intero, niente "per/compatibile", parole da accessorio, controllo finale per tutte le fonti).
- Storico prezzi su D1 (`functions/api/storico.js`), senza chiavi, con validazione e limiti; grafico dopo 14 giorni.
- Pagine nuove: `/migliori/<cat>/`, `/offerte/`, `/marca/<marca>/`, `/confronti-popolari/`.
- Controllo automatico sul sito vero dopo ogni pubblicazione (`controllo-live.yml`): ultimo esito 121 prove, 0 errori (kualphone.com dà 403 ai server GitHub, si prova su kualphone.pages.dev).

## Numeri oggi
- 6.783 schede (138 "dal negozio ufficiale"); prodotti con prezzo vero: 147. Schede A in sitemap: 135.

## Affiliazioni
- Awin publisher ID 3180851. Approvati: Xiaomi IT, Vodafone IT, Lyca. In attesa: MediaWorld, Unieuro, Back Market, Phoneclick, Samsung, Oppo, Honor, LG, Sony, Wind Tre, Sky e altri.
- eBay Partner Network 8412506; eBay Developers: account in revisione (poi chiavi Production → secret `EBAY_CLIENT_ID`, `EBAY_CLIENT_SECRET`).
- AliExpress attivo. Amazon `kualphone-21`: servono 3 vendite entro circa l'8/6/2027 (mai comprare dai propri link).
- Kelkoo: clausola di esclusiva non firmata. Tradedoubler: da registrare.

## Azioni di Maurizio
Tutte in `docs/AZIONI-UTENTE.md` (pagina con pulsanti copia: `docs/AZIONI/index.html`, email in `docs/EMAIL/`):
1. Awin: candidature TIM, Whirlpool, Comet (registrazione già fatta). 2. Registrazione Tradedoubler, poi Galaxus, Philips Hue, Vogel's. 3–4. Chiavi eBay quando arriva l'approvazione. 5–7 facoltative: email Kelkoo e sollecito MediaWorld/Unieuro, PageSpeed, sitemap su Search Console.

## Ancora da fare (lato Claude)
- Collegare i feed appena Awin/Tradedoubler approvano; prezzi eBay quando arrivano le chiavi.
- Offerte "vero calo" rispetto alla mediana 30 giorni (servono 14+ giorni di storico).
- Categorie con indirizzi `/smartphone/`, `/tv/`… (conflitto con le pagine `/telefono/`, `/tv/` esistenti).
- Offerte Amazon sotto 30 € (senza prezzo, con data di verifica e scadenza 72 ore); 200 prodotti controllati a mano; Icecat con offerte dei distributori.
- Lista precedente: Pinterest e TikTok su Metricool, più offerte SIM, Reels, foto vere dei 25 telefoni, siti esteri (UK, poi BE/NL), post Instagram dopo il 26/12, spostare di un'ora i post Telegram con l'ora legale (chiedere prima).
