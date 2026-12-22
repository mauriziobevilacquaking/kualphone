# KualPhone – quadro e ripartenza (17/12/2026 pomeriggio)

## Chi e come
- Proprietario: Maurizio. Sito https://kualphone.com · repo `mauriziobevilacquaking/kualphone` (ramo `main`).
- Italiano, parole semplici. "Fai tutto tu": a Maurizio restano solo login, password, codici, termini, soldi, dati aziendali. Ogni sua azione = un clic finale con link diretto e valori pronti.
- Regole in `CLAUDE.md` (regola zero, niente prezzi/recensioni inventati, niente Kimovil). Leggere `docs/STATO.md` e `docs/DECISIONI.md`.
- Lavoro in **due chat parallele** (vedi sotto chi tocca cosa). Sempre `git pull --rebase` prima di `git push`.

## URGENTE – 17/12: i lavori automatici GitHub sono BLOCCATI
- Dalla mattina del 17/12 **tutti** i workflow (Prezzi veri, Costruisci sito, Controllo sito vero, Vetrina Telegram) falliscono in 3 secondi: "recent account payments have failed or your spending limit needs to be increased". Causa: repo privato, "Prezzi veri" ~40 min x 8 giri/giorno = ~9.600 min/mese contro 2.000-3.000 inclusi.
- **Maurizio deve decidere (soldi):** (1) pagare/alzare il limite in GitHub → Settings → Billing and plans (~70 €/mese a questo ritmo; allora portare il cron `prezzi.yml` da 3 a 6 ore), oppure (2) rendere il repo pubblico (minuti gratis; prima togliere dai docs ogni dato personale), oppure (3) far girare i prezzi fuori da GitHub.
- Appena sbloccato: lanciare "Prezzi veri" (`gh api repos/mauriziobevilacquaking/kualphone/actions/workflows/prezzi.yml/dispatches -f ref=main`; GraphQL è bloccato dal sandbox), controllare che pubblichi (ho aggiunto `--autostash` al passo "Pubblica": prima falliva per file non tracciati), verificare "Costruisci sito" e "Controllo sito vero".

## Fatto il 17/12 (non ancora visto girare per il blocco sopra)
- `tools/prezzi/aggiorna.js`: filtro eBay più severo (ricambi display/vibratore/lcd, Global/China, "6-15 days", "aperto solo per test", parole DE/FR/ES per usato/ricambi).
- **Nuovo: eBay Europa.** Se per un prodotto (telefoni, tablet, smartwatch, cuffie, console) in Italia non ci sono 2 conferme, prova eBay DE/FR/ES con spedizione verso l'Italia: serve ≥2 annunci dello stesso modello, spedizione ≤15% del prezzo, max 120 ricerche UE per giro. Provato solo con dati finti: **il primo giro vero va guardato** (cache: campo `eu` nelle offerte).
- Provato in locale con `node -r /tmp/t/mock2.js tools/prezzi/aggiorna.js` (env EBAY_CLIENT_ID, EBAY_CLIENT_SECRET, EBAY_CAMPAIGN_ID finti): nessun errore.
- Prima del blocco: 341 schede con prezzo (su 6.780). Ultimo giro valido 16/12 sera.
- CLS pagina prodotto (era 1,19), JSON-LD Product/Offer e pagine info `resi` e `scelta`: pushati il 16/12, build non verificata dal vivo → ricontrollare PageSpeed su una scheda (obiettivo CLS < 0,1).

## COSA MANCA (in ordine)
1. Sbloccare GitHub (sopra). Senza non gira niente.
2. Guardare il primo giro prezzi con eBay Italia+Europa: numero prodotti con prezzo, offerte `eu` pulite (nessun ricambio/usato/versione estera). Stima realistica 35-45%. 100% non è possibile: modelli vecchi/fuori produzione non hanno offerte; non si inventano prezzi.
3. Mostrare/promuovere solo schede con offerta; le altre restano scheda tecnica in noindex (livello C). Valutare noindex per le schede più povere.
4. Awin: rientrare (sessione scaduta, login di Maurizio), controllare i 29 in attesa; **iscriversi ad AliExpress IT su Awin** (aperto a tutti in Italia, merchant 12251); Pixmania IT (manca spunta termini di Maurizio). Collegare al sito ogni negozio approvato.
5. Altre reti a barriera bassa, da iscrivere (come editore, gratis): Admitad, Effiliation, Kwanko; poi Webgains, TradeTracker, Adcell. Amazon Afiliazione (serve 3 vendite in 180 giorni). Servono dati e termini di Maurizio.
6. Posta info@kualphone.com: da rileggere (browser integrato; il browser cloud chiede un codice Google che solo Maurizio ha). Ultimo controllo 16/12 sera: nessuna risposta Kelkoo; Tradedoubler rifiutato ("No traffic"); Awin: solo rifiuto Darty PT.
7. Contenuti per i revisori delle reti, senza dati personali né nomi né dati dei produttori (decisione di Maurizio 16/12): guide scritte (almeno 3), meta description unica per scheda (oggi "Scheda tecnica ufficiale · codice …"), pagine Chi siamo/Come scegliamo senza nomi.
8. A fine lavoro aggiornare STATO.md, questo file e DECISIONI.md.

## Quadro del sito (16/12 sera)
- Online, `demo: false`. Sito statico su Cloudflare Pages + D1. Build: `python3 tools/split.py && node tools/prerender.js && node tools/test.js`.
- Catalogo: **6.780 schede**. Foto: tutte (5.225 con 3+ foto). Caratteristiche: 6.359 con 15+.
- **Prezzi veri: 341 prodotti (17/12, prima del blocco GitHub)**. Obiettivo realistico 25–35% (eBay + Awin). È il vuoto principale.
- Workflow: "Prezzi veri" ogni 3 ore; "Costruisci sito"; "Controllo sito vero" (ultimi tutti verdi); "Vetrina Telegram" 4 post/giorno; Icecat il lunedì.
- Storico prezzi su D1: i cali veri partono da soli verso il 28/12 (servono 14 giorni).

## Affiliazioni
| Rete | Stato |
|---|---|
| eBay Partner Network | **ATTIVO dal 16/12** (campagna 5339275499; chiave Production con esenzione account-deletion e OAuth). Per nome (144 prodotti) + tutto il catalogo per codice a barre, 400 per giro, cache 4 giorni (`tools/prezzi/ebay-cache.json`). Catalogo completo in ~2 giorni. |
| Awin (3180851) | **16/12 sera: ancora 4 approvati e 29 in attesa. Pixmania IT preparata, manca la spunta dei termini di Maurizio.** Approvati: Xiaomi, Vodafone, Lyca, GSMnet (solo accessori, scartato). In attesa 26: MediaWorld, Unieuro, Samsung, Honor, Sony, LG, Back Market, Acer, Dyson, Electrolux, Wind Tre, Sky, Very, PcComponentes, reBuy, Yeppon, Teknozone… + Whirlpool e Comet (16/12). TIM: non confermato. Rifiutati: alternate, Vodafone eSim, Sky Wifi (riprovare dopo 30 giorni). |
| AliExpress | Attivo (controlli severi su accessori). |
| Amazon `kualphone-21` | Solo link senza prezzo finché non arrivano 3 vendite. |
| Kelkoo | Domanda sulla clausola 7.1 inviata il 16/12 (modulo contact-us). Risposta a info@kualphone.com. Firmare solo se l'esclusiva vale solo per i negozi Kelkoo. |
| Tradedoubler | Account attivo ma richiesta kualphone.com **rifiutata il 16/12 ("No traffic")**. Riprovare con visite vere (Search Console). Galaxus, Philips Hue, Vogel's: dopo. |

## Social
- Metricool brand 8102838: Facebook, Instagram (kualphone), Pinterest collegati. Programmati fino al 26/12: 4 post Facebook + 28 Instagram.
- Pinterest: **nessuna bacheca** → serve login di Maurizio per crearle, poi pin programmati.
- TikTok @kualphone: da passare a Business e collegare a Metricool.
- Telegram: canale @kualphoneofferte, bot @kualphone_offerte_bot. "Vetrina" 4 post/giorno (09:00, 12:30, 19:00, 21:30 d'inverno) con foto e prezzo vero (negozio + data). Con l'ora legale spostare i cron di un'ora.

## Email
- Il Gmail collegato a Claude è ora **richieste.kw.italia@gmail.com** (lavoro KW): nessuna mail KualPhone lì.
- (16/12 sera: posta letta da Gmail /u/0 nel browser integrato, Maurizio collegato; nessuna risposta Kelkoo.) La posta di **info@kualphone.com** (risposte Kelkoo, Tradedoubler, Awin) non è leggibile dalle chat: aprirla dal browser integrato se Maurizio è collegato, oppure chiedergli un inoltro.

## Azioni di Maurizio ancora aperte
1. Pinterest: login per creare le bacheche. 2. TikTok Business + Metricool. 3. Tradedoubler: finire registrazione. 4. Kelkoo: girare la risposta quando arriva. 5. 6. Sicurezza: cambiare la password Awin (era finita in un messaggio Telegram).

## Divisione del lavoro tra le due chat
- **Chat SITO**: `src/`, `tools/prezzi/`, `tools/slug/`, `functions/`, `config.json`, workflow prezzi/sito/icecat, `docs/STATO.md`, `docs/DECISIONI.md`, `docs/AZIONI-UTENTE.md`.
- **Chat SOCIAL**: `tools/telegram/`, `social/`, workflow `vetrina.yml`, Metricool, Pinterest, TikTok, Instagram, Facebook. Scrive il suo stato in `docs/SOCIAL.md` (non in STATO.md).
- Non toccare i file dell'altra chat. Nel browser integrato aprire sempre **schede nuove**.

## 22/12 notte
Sito in 4 lingue (en, es, fr, de): vedi la sezione del 22/12 in `docs/STATO.md`. Per trovare frasi non tradotte: aprire `/en/...` e cercare testo italiano; aggiungere righe in `tools/lang/multi/`.
