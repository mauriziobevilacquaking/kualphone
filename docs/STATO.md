# KualPhone – stato del progetto (12 dicembre 2026)

Leggere all'inizio di ogni nuova chat. Proprietario: Maurizio. Risposte in italiano, sintetiche ma dettagliate; lui non tocca il codice.

## Il sito
- **kualphone.com** su Cloudflare Pages, codice nel repo privato GitHub `mauriziobevilacquaking/kualphone`. È **aperto** dal 10/12 (`config.json` → `demo: false`, pagine indicizzate), senza prezzi o offerte d'esempio.
- **Catalogo Icecat** (Open Icecat gratuito, utente `kualphone`, password nel secret `ICECAT_PASSWORD`): circa 6.500 modelli in 20 categorie, 587 telefoni (smartphone dal 2020 + telefoni semplici per anziani). Workflow `Catalogo Icecat` ogni lunedì (`tools/icecat/importa.js`). Le schede stanno raggruppate in 512 file (`public/data/p/<n>.json`) per restare sotto il limite Cloudflare di 20.000 file (oggi circa 7.500).
- **Filtri stile Kimovil** per ogni categoria: sezioni apribili, cursori doppi verdi con − e +, bottoni e "Vedi i N risultati". Prezzo fino a 2.000 € nella home.
- **Prezzi**: workflow `Prezzi veri` ogni 3 ore (`tools/prezzi/aggiorna.js` → `public/data/prezzi.js`). Si abbinano ai prodotti del catalogo (chiave `scheda:<id>`) per codice a barre EAN o per nome. Compaiono in automatico "da X €", il filtro e l'ordinamento Prezzo e i negozi dal più economico.
- **Registro dei clic**: link sempre diretti al negozio (mai mascherati), con notifica in parallelo a `/api/out` (tabella `clic` nel database D1) e codice `clickref` per Awin e `customid` per eBay, per abbinare le vendite.
- Pagina **"Negozi verificati"** (`#info-negozi`) e frase "Solo negozi partner ufficiali e verificati". **Impegno: controllare ogni nuovo negozio prima di mostrarlo.**

## 12/12 – problema risolto
GSMnet (Awin) vende solo accessori: i suoi prezzi di cover e pellicole (1–30 €) erano stati abbinati a 215 telefoni. Prezzi tolti, negozi di soli accessori esclusi (`ACC_SHOP`) e prezzo minimo per categoria (`MINP`). **Oggi non ci sono prezzi di prodotti sul sito.**

## Affiliazioni
| Programma | Stato | Note |
|---|---|---|
| Amazon (`kualphone-21`) | attivo, IBAN ING inserito | Prezzi automatici solo dopo 3 vendite. **3 vendite entro 180 giorni dal 9/12, o l'account viene chiuso.** Moduli fiscali USA e Canada incompleti (facoltativi). |
| Awin (ID 3180851) | attivo, 2FA, dati fiscali e IBAN, soglia 20 € | Approvati: Lyca Mobile IT/UK/BE, Lebara NL, Vodafone IT, GSMnet (solo accessori). Rifiutati i negozi esteri. Mancano i negozi di elettronica italiani. Inviti da valutare: Simbye, DoctorQuality. |
| eBay Partner Network | in attesa dall'8/12 | Da sollecitare. |
| AliExpress | account approvato | **Mancano le chiavi API** (portals.aliexpress.com): è il passo più veloce per avere prezzi veri. |
| Kelkoo | modulo compilato, NON inviato | Clausola 7.1 di esclusiva (nessun accordo diretto o indiretto con i negozi, anche 6 mesi dopo): chiedere conferma scritta prima di firmare. 1% al mese di commissione, fatture IVA verso la Francia. |
| Icecat | attivo | Solo schede, nessun prezzo. Apple non c'è nella versione gratuita. |

## Account e accessi
- Email: **info@kualphone.com** arriva nella Gmail bevilacquaking@gmail.com e può anche inviare (alias SMTP con password per le app "KualPhone").
- Telegram: canale "KualPhone Offerte" e bot @kualphone_offerte_bot (token nel secret `TELEGRAM_BOT_TOKEN`).
- La Gmail collegata a Claude è quella di Keller Williams: le email di KualPhone si leggono solo da Chrome sul PC di Maurizio (account /u/1).
- Agire sul PC di Maurizio solo quando lo chiede lui. Password, IBAN, codici e accettazione di termini restano a lui.

## 13/12 – velocità
- Font di Google caricato senza bloccare la pagina (`id="gf"` in `tools/prerender.js`, attivato da `src/router.js`).
- Foto principale delle schede e prime foto degli elenchi con `fetchpriority="high"` (non più "lazy").
- Provata la compressione di app.js con esbuild: guadagno solo 2%, non adottata.
- Prossimo passo velocità (facoltativo): ospitare il font sul sito invece che su Google.

## Da fare (in ordine)
1. **Chiavi AliExpress** (App Key, App Secret, Tracking ID) → secret su GitHub → primi prezzi veri. 13/12: profilo Open Platform approvato, ma l'accesso è bloccato. Portals (account da cliente, entra con Google) → Tools → API → Apply Now porta all'autorizzazione di Open Platform, che offre solo "Seller login" (rifiuta gli account da cliente). Email Login: "nessun account". Prossimo tentativo: scrivere all'assistenza AliExpress (testo pronto in chat) oppure provare dal Chrome normale. Nel frattempo si va avanti con eBay e Awin. **Cambiare la password AliExpress** (è stata mostrata in una foto in chat).
2. **eBay**: sollecito inviato il 13/12 dal modulo assistenza EPN (Other Issue, email bevilacquaking@gmail.com, Account ID 8412506). Il numero del caso arriva per email: aspettare la risposta.
3. **Candidarsi a tutti i negozi di elettronica italiani su Awin** (MediaWorld, Unieuro, Euronics, Trony, ePRICE, Comet, Expert, Monclick…), prima quelli ad approvazione automatica. 13/12: MediaWorld IT e Unieuro IT sono già "In attesa" di approvazione. Euronics IT: programma chiuso (pagina 404). Trony, ePRICE, Comet, Expert e Monclick non risultano su Awin: cercarli su altri network. Login Awin: email + password + codice dall'app di autenticazione (lo inserisce Maurizio). Nel browser di Claude gli script sono disattivati sulle pagine Awin.
4. **Iscrizione al VIES** della partita IVA (commercialista): serve per Kelkoo e per le fatture verso società estere. Chiedere anche se il codice ATECO copre le affiliazioni.
5. **Kelkoo**: email per chiedere conferma scritta sulla clausola di esclusiva, poi iscrizione.
6. **Lyca Mobile**: rispondere a Francesca Lusito da info@kualphone.com e mettere nel riquadro SIM le offerte (White 50 e Red 50 al 50% fino al 31/1/2027, 2 mesi gratis sul 5G Portin 599).
7. **TikTok** @kualphone (account separato, email info@kualphone.com) → passarlo a Business → collegarlo a Metricool.
8. Più marchi: Apple e altri, con Icecat a pagamento o schede scritte a mano.
9. Lingue: prima inglese e tedesco, un sottodominio per lingua (limite di file), con negozi e affiliazioni locali.
10. ~~Togliere l'Anteprima~~ fatto il 10/12 (`demo: false`). Restano da avere prezzi veri su buona parte del catalogo.
11. Sicurezza: cancellare il messaggio Telegram con la password di Awin e cambiare quella password.
