# KualPhone – quadro e ripartenza (16/12/2026 sera)

## Chi e come
- Proprietario: Maurizio. Sito https://kualphone.com · repo `mauriziobevilacquaking/kualphone` (ramo `main`).
- Italiano, parole semplici. "Fai tutto tu": a Maurizio restano solo login, password, codici, termini, soldi, dati aziendali. Ogni sua azione = un clic finale con link diretto e valori pronti.
- Regole in `CLAUDE.md` (regola zero, niente prezzi/recensioni inventati, niente Kimovil). Leggere `docs/STATO.md` e `docs/DECISIONI.md`.
- Lavoro in **due chat parallele** (vedi sotto chi tocca cosa). Sempre `git pull --rebase` prima di `git push`.

## Quadro del sito (16/12 sera)
- Online, `demo: false`. Sito statico su Cloudflare Pages + D1. Build: `python3 tools/split.py && node tools/prerender.js && node tools/test.js`.
- Catalogo: **6.780 schede**. Foto: tutte (5.225 con 3+ foto). Caratteristiche: 6.359 con 15+.
- **Prezzi veri: 243 → 399 prodotti nel primo giro con eBay per nome (poi controlli più severi, 17/12 ricontrollare il numero)**. Obiettivo realistico 25–35% (eBay + Awin). È il vuoto principale.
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
