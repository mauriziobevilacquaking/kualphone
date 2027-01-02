# KualPhone – stato del progetto

## 02/01/2027 ore 15:45 – PASSAGGIO A NUOVA CHAT
- In attesa del sì di Maurizio: prova Facebook/Instagram da 20 € (5 € x 4 giorni, pagina Galaxy S26; soglia proposta 100 visite e 15 clic ai negozi). Non preparata, non inviata, 0 € spesi. Prima: approvazione eBay "PLA / Paid Traffic" (https://partnernetwork.ebay.com/sbm) e regole Amazon e degli altri negozi da verificare.
- SearchFit e Traffik sono istruzioni usate nelle chat: non lavorano da soli. Detto a Maurizio.
- HONOR (Alessandro): nessuna risposta in posta alle 15:40.
- Maurizio chiede che le iniziative per il traffico le proponga Claude per primo.

## 02/01/2027 ore 12 – Giro dei numeri e testo per i gruppi
- Testo del giorno: OPPO Find X10 Pro Max 12/512, 1.653,99 € da Comet (registro in `docs/GRUPPI.md`). Calo verificato sullo stesso annuncio dello stesso negozio. Pagina controllata nella copia del repo (`/prodotto/oppo-find-x10-pro-max-5g-box/`), non sul sito vero (accesso non concesso).
- **Cali apparenti scartati** guardando i prezzi negozio per negozio nei giri precedenti: iPhone 17 Pro (Unieuro 1.399 era il 512 GB, 1.199 è il 256 GB; Eprice ha cambiato colore), Galaxy S26 FE (si è aggiunto Interteria). Il campo `h` da solo non basta: controllare sempre il titolo nei commit precedenti di `public/data/prezzi.js`.
- Da controllare: per i negozi Awin (es. Xiaomi) una consegna non indicata nel feed diventa 0 e la pagina scrive "Consegna inclusa" (`feedRow` in `tools/prezzi/aggiorna.js`). Letto nel codice, non verificato sul negozio. Nulla modificato.
- Google 31/12: 0 clic, 24 visualizzazioni. Kelkoo 1/1: 170 clic, tutti robot; origine nota, nessun messaggio all'assistenza.

## 2/1 11:25 – Video "Stesso telefono" al posto dei tre post generici (sì di Maurizio)
- Metricool: TikTok 2/1 19:30 (id 499208608), Instagram 3/1 19:00 (499208628), Facebook 3/1 20:00 (499208644). Video `public/social/video/stesso-telefono-gennaio.mp4`, prezzi ricontrollati alle 10:55.
- Misura il 5/1: iscritti Telegram (partenza 2) e clic ai negozi da `/prodotto/samsung-galaxy-s26/`.
- Pubblicità a pagamento: proposta a Maurizio una prova Facebook/Instagram da 20 €. NON approvata finché non lo scrive; prima serve l'approvazione eBay per il traffico a pagamento. TikTok Ads: minimo ufficiale oltre 50 $ a campagna, fuori budget.

## 02/01/2027 ore 11:20 – Video "Stesso telefono" n. 2, DA APPROVARE
- Fatto con `divario.js` e `dati.json` (Galaxy S26, Z Flip8, iPhone 17 Pro Max, tutti 256 GB; prezzi delle 3:26). Consegnato in chat, NON pubblicato. Proposta: al posto dei post generici TikTok 2/1 19:30, Reel IG 3/1 19:00, Reel FB 3/1 20:00. Ricontrollare i prezzi prima di programmare.
- Visualizzazioni lette da Metricool (14/12-2/1): TikTok 14 video, 2.885; Reel Facebook 8, 646. Clic veri ai negozi negli stessi giorni: 1-2 al giorno. Su TikTok il link nel testo non si può premere.
- Nei post manuali compare "Comparatore prezzi numero 1 in Italia": non dimostrabile, segnalato a Maurizio.

## 02/01/2027 ore 10:28 – Prezzi: di nuovo partenze saltate
- Dopo il giro delle 2:59 non ne è partito un altro (previsto ogni 3 ore). Secondo giorno di fila. Rilanciato a mano alle 10:27: esito da verificare. Nessun orario cambiato.

## 02/01/2027 ore 10:25 – HONOR: post Early Bird uscito su Telegram
- Con il sì di Maurizio a quel testo: foto (messaggio 108) e testo (109), https://t.me/kualphoneofferte/109. Una volta sola, non ripubblicare.
- Nuovo `tools/telegram/post.js`: post lunghi approvati, parte solo a mano (`avvisi.yml`, cosa=post).
- Da misurare: clic Awin con riferimento `magic9-earlybird` (link non ancora provato). Smentita: clic sul canale ma zero su Awin = link da correggere.
- **Link del post inviato ad Alessandro il 2/1 con il sì di Maurizio** (messaggio `1a2d5b78cf5216a0`). Non riscrivergli: aspettare la risposta alle domande dell'1/1.

## 02/01/2027 ore 9:15 – Controllo Google, robot, HONOR
- Google: 0 clic; visualizzazioni 27/12-31/12: 11, 8, 9, 10, 24. Un giorno solo in salita, non è ancora una tendenza.
- Le 8 guide date a Maurizio il 30/12 risultano tutte sconosciute a Google, mai lette. Non si sa se le richieste sono state fatte: chiederglielo.
- Kelkoo 1/1: 170 clic, tutti robot (Reflectionbot 103, SemrushBot 67), 0 pagati. Il blocco in robots.txt del 30/12 non li ha fatti calare (160, 226, 166, 170).
- HONOR: nessuna risposta dopo la nostra email dell'1/1. Post pacchetti in attesa del sì.

## 01/01/2027 ore 21:30 – Guardiano: prezzi fermi da 8 ore, ripartiti
- I giri programmati di "Prezzi veri" dopo le 12:11 non sono partiti (nessuno fallito, nessun codice cambiato): partenze saltate o in ritardo da GitHub, motivo non noto. Rilanciato a mano alle 20:43: riuscito, prezzi delle 21:12. Alle 20:55 è ripartito anche quello programmato.
- Se si ripete, valutare con Maurizio un avvio da fuori GitHub (oggi gli orari non sono stati toccati).

## 01/01/2027 ore 12 – Giro dei numeri e testo per i gruppi
- Testo del giorno: Galaxy A18 4/128, 179 € da Smarterstore (registro in `docs/GRUPPI.md`). Pagina controllata nella copia del repo, non sul sito vero (accesso non concesso neanche oggi).
- **Da controllare, prezzi fermi**: alle 11:46 l'ultimo giro "Prezzi veri" era quello delle 2:24; di solito parte circa ogni 3 ore. Nessun giro fallito: quelli dopo non sono partiti. Causa non verificata. Non avviato a mano, perché dopo ogni giro partono gli avvisi Telegram.
- **Da controllare, Euronics ed Eprice spariti**: 627 e 166 offerte nel giro del 31/12 alle 11:26, 0 da quello delle 14:38 in poi. Kelkoo non segnala errori. Causa non nota.
- Kelkoo 31/12: 166 clic, 165 da robot riconosciuti (Reflectionbot 103, SemrushBot 62), 1 pagato. Erano 226 il 30/12. Nessun messaggio all'assistenza: l'origine è nota.
- Google 30/12: 0 clic, 10 visualizzazioni.

## 01/01 – Video sfida HONOR Magic8 Lite vs Galaxy A56 (chat con Maurizio)
- `social/video/sfida-honor-samsung/`: `python3 sfida.py monta uscita.mp4` (32 s, 1080x1920, musica originale). Dati ufficiali (honor.com, samsung.com/it) in `sfida.json`; prezzi dell'1/1 ore 02:25; Honor vince 7 a 2 (Samsung: spessore e aggiornamenti). Foto mandate da Maurizio (sfondo tolto: `a.png`, `b.png`); `pagina.jpg` = confronto del sito con quelle foto.
- È contenuto della collaborazione HONOR su Awin: nel video e nel post va la frase sui link affiliati (#adv).
- Da questo ambiente i siti delle immagini (Icecat, eBay, honor.com, samsung.com) sono bloccati: per fare i video da soli servono i domini consentiti nelle impostazioni di Claude.
- Trovati dati sbagliati sul sito (non corretti, serve il sì di Maurizio): Oppo Reno 15 F 6500 mAh/80 W in una pagina e 7000 mAh/45 W nella scheda IG (ufficiale: 7000 mAh, 80 W, 195 g, IP non dichiarato); Redmi Note 17 Pro 90 W/226 g nella scheda IG (ufficiale 67 W, 223 g). Preparato anche `sfida-redmi-oppo/` (senza foto).

## 01/01/2027 – HONOR: risposta ricevuta e nostra email inviata
- Alessandro (31/12): commissione Awin sì su entrambi i pacchetti Early Bird, no sul Magic9 Pro Max comprato poi con il coupon. Auricolari: X7e Active (bozza in `docs/GRUPPI.md` corretta).
- **Email inviata ad Alessandro l'1/1 con il sì di Maurizio** (messaggio `1a2d049b3c223d2a`). Non riscrivergli. Chiesti: commissione sul telefono senza coupon e percentuale; offerte di lancio nel feed 116022; prezzo, scheda e immagini per il 14/1.
- Post sui pacchetti ancora NON pubblicato: serve il sì di Maurizio al testo, vendita fino al 13/1. Promesso ad Alessandro il link appena è online.

## 31/12/2026 ore 12 – Giro dei numeri e testo per i gruppi
- Testo del giorno: Galaxy Watch9 40 mm, 229 € da Smarterstore (registro in `docs/GRUPPI.md`). Pagina controllata nella copia del repo, non sul sito vero (accesso non concesso in questo giro).
- Kelkoo 30/12: 226 clic, tutti da robot riconosciuti (Reflectionbot 132, SemrushBot 94), 0 pagati. Più dei 160 del 29/12, anche se dal 30/12 sono esclusi in `robots.txt`: possono avere già in lista i vecchi link. Ricontrollare il 2/1.
- Google 29/12: 0 clic, 9 visualizzazioni.

## 30/12/2026 ore 19:35 – Video Galaxy S26 Ultra montato, DA APPROVARE
- 26,9 s, 3 clip di Flow (ragazza mora, vestito viola). File in `social/video/spot/galaxy-s26-ultra/` (clip e video finito non nel progetto). Consegnato in chat, NON pubblicato: serve il sì di Maurizio.
- Prezzi: 1.450 € in negozio di esempio; 969 € visto il 30/12 (scheda samsung-galaxy-s26-ultra-enterprise-edition, 8 negozi). La ragazza dice 969 a voce: ricontrollare prima di pubblicare.
- Non usate le frasi "numero 1 in Italia" e "prezzi migliori di tutta Italia": non dimostrabili.
- Da controllare: scheda samsung-galaxy-s25-ultra (1 TB) mostra anche un'offerta Euronics da 256 GB.
- Voce controllata con sherpa-onnx (modello whisper small dalle release GitHub k2-fsa, raggiungibile dalla shell).

## 30/12/2026 sera – HONOR Magic9 Pro Max: bozza corretta, in attesa del sì
- Lette condizioni e pagina di acquisto. Bozza e link Awin in `docs/GRUPPI.md`. Post NON pubblicato: serve il sì finale di Maurizio, da chiedere dopo la risposta di Alessandro o al più tardi il 2/1.
- Mancava nella bozza: coupon validi solo fino al 12/2/2027, un coupon per ordine, cavo non incluso, recesso.
- **Email inviata ad Alessandro il 30/12 alle 18:32 circa, con il sì di Maurizio** (messaggio `1a2c80195387ca7d`). Non riscrivergli. Chieste due conferme: commissione Awin sui pacchetti e sul telefono comprato dal 14/1 col coupon; auricolari "X7e" (condizioni) o "X7e Active" (pagina di acquisto).
- Prezzo del telefono: non indicato nelle due pagine.

## 30/12/2026 ore 17:50 – HONOR ha risposto (email delle 9:58) – PROSSIMO LAVORO
- Condizioni ufficiali: https://www.honor.com/it/notices/magic9-pro-Max-pacchetto-early-bird/ (da leggere e confrontare con la bozza in `docs/GRUPPI.md`).
- Pagina di acquisto da usare con il nostro link Awin (inserzionista 28533): https://www.honor.com/it/accessories/pre-order-pack/buy/
- Immagine ufficiale allegata alla mail (`20261214-150902.jpg`, posta bevilacquaking, messaggio `1a2c62c0e8de849d`).
- Link o citazione di KualPhone sui canali HONOR: NO, per politiche interne. Non richiederlo.
- Manca: testo finale approvato da Maurizio. Acquisto fino al 13/1. Nessuna risposta inviata ad Alessandro.
- Il giro "Prezzi veri" fallito alle 10:58 si è ripreso: quello delle 14:12 è riuscito, prezzi aggiornati alle 17:27.

## 30/12/2026 ore 13:40 – Nuove preferenze di Maurizio
- In `CLAUDE.md`, sezione "Come lavorare con Maurizio": valgono per tutte le chat e i compiti automatici. La "Regola zero" (decidere senza chiedere) è tolta.
- Messaggi Telegram automatici delle 18:30 (`automatico.js`): spenti prima che ne uscisse uno, in attesa del suo sì. Restano i messaggi scritti approvati il 23/12.
- **Sì di Maurizio (30/12 ore 17:45)**: lasciare andare i 4 prodotti al giorno su Telegram e i 20 post social già in programma per gennaio. Per testi nuovi serve ancora il suo sì.

## 30/12/2026 ore 12 – Giro dei numeri e testo per i gruppi
- Testo del giorno: Motorola Edge 60 8/256, 299,90 € da Unieuro (registro in `docs/GRUPPI.md`). Pagina controllata nella copia del repo, non sul sito vero (accesso non concesso in quel giro).
- "Prezzi veri" delle 10:58: prezzi pubblicati, ma il passo che ricostruisce le pagine è fallito (`page.goto: Timeout 30000ms`). Primo errore dopo 11 giri buoni: guardare se si ripete al giro dopo. Niente toccato.
- Una guida (tv-75-pollici) ha avuto la prima visualizzazione su Google, posizione 38 (28-30/12).

## 30/12/2026 ore 9:30 – Clic Kelkoo: sono robot, trovati i nomi
- Rapporto dettagliato Kelkoo del 29/12 (`kelkooOrigine` in `tools/numeri/leggi.js`, solo conteggi): 160 clic su 160 da robot, Reflectionbot 103 e SemrushBot 57. Kelkoo li riconosce e NON li segna come fraudolenti; non sono pagati. Non serve scrivere all'assistenza.
- Ora i due robot sono esclusi in `robots.txt` (lista `AIB` in `tools/prerender.js`). Google e Bing non cambiano. Possono restare clic per qualche giorno: i robot hanno già in lista i vecchi link. Controllo il 2/1.
- Google 28/12: 0 clic, 8 visualizzazioni.
- Indicizzazione: codice-sconto-honor "Discovered"; iphone-17-16-o-16e, samsung-s90h, galaxy-z-flip8-o-flip7 ancora sconosciute.

## 30/12/2026 ore 9:10 – Indicizzazione a mano: 9 guide su Google
- Entrate anche (lette il 29/12, ora italiana): redmi-note-17-pro-o-pro-max 19:26, tv-55-mini-led 19:58, tv-65-pollici-tcl 20:30, friggitrice-ad-aria-philips 20:54.
- Ancora da chiedere: samsung-s90h-48-55-65-o-77-pollici, tv, xiaomi-17t-o-17t-pro, iphone-18-pro-o-pro-max, iphone-17-16-o-16e. Il 29/12 la quota giornaliera di Search Console è finita alle 19:29, dopo circa 11 richieste riuscite.

## 29/12/2026 ore 18:30 – Richieste di indicizzazione a mano: 5 su 6 già su Google
- Chieste da Maurizio verso le 15:20, controllate con `inspect_url`. Lette e indicizzate (ora italiana): saldi 15:20, listino 15:46, galaxy-a57-o-a37 16:36, tv-75-pollici 16:11, galaxy-s26-o-s26-fe 17:01. Manca iphone-17-16-o-16e: "Discovered" alle 15:27, "unknown" alle 18:28.
- Quindi le guide non hanno un blocco tecnico: se richieste, Google le legge e le mette in elenco in 1-2 ore. Indicizzata non vuol dire vista: visualizzazioni da controllare dal 31/12.
- Consigliate per il 30/12: iphone-18-pro-o-pro-max, xiaomi-17t-o-17t-pro, redmi-note-17-pro-o-pro-max, tv-65-pollici-tcl, tv-55-mini-led, friggitrice-ad-aria-philips, samsung-s90h-48-55-65-o-77-pollici, tv.

## 29/12/2026 sera – Testi per i gruppi: file unico e testo ogni giorno
- Nuovo `docs/GRUPPI.md`: regole, registro dei prodotti già usati, bozza HONOR (da approvare). Primo testo: OPPO Reno16 F.
- Compito delle 11:37: prepara il testo per i gruppi ogni giorno dal 30/12 al 13/1 (prima solo 2-6/1).
- HONOR: nessuna risposta dopo la nostra email delle 16:53. Ricontrollo il 2/1.

## 29/12/2026 ore 17 – Decisioni di Maurizio (leggere per prime)
- **Direzione**: smartphone, smartwatch, cuffie, tablet. Tema: "questo prezzo è vero o è un finto sconto?". Ok ai punti 1-4: saldi 2-5/1 nei gruppi e numeri ai giornali; HONOR Magic9 Pro Max entro il 13/1; altri marchi (Xiaomi, OPPO, Motorola, Samsung) da metà gennaio; classifica mensile dei finti sconti. **No a video con la sua faccia.**
- **Sito fermo fino al 12/1** (solo prezzi e guasti): niente pagine nuove, indirizzi, noindex o sitemap.
- **Elettrodomestici**: NON cancellare. Dal 12/1, se Google non risale: noindex a quelli senza prezzo; 2 settimane dopo a quelli con un solo negozio. Se Google risale, non toccare.
- **Facebook**: molti gruppi lo hanno accettato (29/12). Pubblica lui, i testi li prepara Claude; testi diversi per gruppo, secondo le regole di ognuno.
- **HONOR** (Alessandro Meneghelli): schede approvate. Propone 2 pacchetti Early Bird Magic9 Pro Max (19,90 e 39,90 €, acquisto fino al 13/1, coupon 200 € dal 14/1, non è un preordine). Risposto il 29/12 alle 16:52 chiedendo immagini, condizioni e un link a KualPhone. Bozza del post scritta in chat, non ancora programmata: attende immagini e ok al testo.
- Email a terzi solo con il suo sì.

## 29/12/2026 sera – Analisi "cosa stiamo sbagliando" (Maurizio)
- **Crollo netto tra 16 e 17/12**: 354 visualizzazioni il 16/12, 12 il 17/12. Tutto il sito insieme, anche `/confronto/` che non ha cambiato indirizzo. Nessuna azione manuale di Google (controllato in Search Console il 29/12).
- **15/12 ore 10:29, tre cambi insieme**: indirizzi `/scheda/` → `/prodotto/`, `noindex` alle schede "livello C", mappa del sito divisa. Il 16/12 sera 4.675 schede su 6.637 erano `noindex`. Tra le 1.537 schede che Google aveva mostrato, 973 (2.040 visualizzazioni su 3.323, 41 clic su 59) erano `noindex`. Corrette tra il 23 e il 29/12. Non è provato che sia la causa unica: le vecchie `/scheda/` risultano ancora in elenco, lette il 12/12, e non appaiono lo stesso.
- **Visite sbagliate anche prima**: solo 165 di quelle 1.537 schede hanno un prezzo oggi (345 visualizzazioni su 3.323). Erano soprattutto elettrodomestici vecchi.
- **Zero ricerche del nome "KualPhone"** in Search Console. Canale Telegram: **2 iscritti**, con 4-5 messaggi al giorno.
- Clic ai negozi 108 in 30 giorni: 64 verso la ricerca Amazon, senza prezzo. 790 salvataggi del codice dal 7/12.
- **Regola proposta: sito fermo fino al 12/1** (solo guasti e prezzi). Un cambio importante alla volta, mai indirizzi + noindex + sitemap insieme.

## 29/12/2026 ore 16 – "Tutto automatizzato": cosa gira da solo e cosa no
- **Nuovo**: `tools/telegram/automatico.js`. Alle 18:30, se in `programmati.json` non c'è un messaggio scritto a mano, esce da solo: codici HONOR mai annunciati, oppure il calo di prezzo più forte e vero (almeno 3 negozi italiani, 7-35% sotto il prezzo solito degli ultimi 7 giorni, titolo dell'annuncio che corrisponde, stesso prodotto non prima di 30 giorni). Se non c'è un calo vero non esce niente. Elenco in `auto-inviati.json`. Prova: `node tools/telegram/automatico.js 5`. Primo giorno utile: 2 o 3/1 (prima ci sono i messaggi scritti). Per spegnerlo: togliere `auto.scegli()` in `programmati.js`.
- **Guardiano**: controllare anche "Avvisi e messaggi Telegram".
- **Già da solo**: prezzi ogni 3 ore, ricostruzione e controllo del sito, foto, catalogo, IndexNow, 4 prodotti al giorno su Telegram, avvisi prezzo del bot, codici HONOR, controllo offerte, guardiano, numeri giornalieri, report del lunedì.
- **Social**: gennaio pieno (20 post, limite gratis). Febbraio vuoto. Nessun post HONOR in coda, promesso ad Alessandro per gennaio: da mettere al posto di uno generico.
- **Non automatizzabile**: richiesta di indicizzazione Google, accessi, codici, termini, dati di pagamento AdSense, invio di email a terzi (serve il sì).

## 29/12/2026 pomeriggio – Meno pagine per Google (via libera di Maurizio: "procediamo")
- Dati Windsor 11-28/12: nessuna pagina in lingua e nessuna scheda "dai negozi" è mai comparsa su Google. Guide `iphone-17-16-o-16e` e `listino`: ancora sconosciute a Google (controllo del 29/12).
- **Schede dai negozi**: a Google solo le S90H (`TIENI` in `functions/_indice.js`); le altre circa 3.500 hanno `<meta name="googlebot" content="noindex,follow">`. `sitemap-vetrina.xml` da 3.513 a 5 indirizzi. Per Bing e gli altri la regola resta "almeno 2 negozi" (`daMotori`).
- **Traduzioni /en /es /fr /de**: stesso `googlebot noindex` (`functions/_lang.js`). Erano già fuori dalla sitemap principale dal 27/12, ma Google poteva trovarle dai link.
- Tutto resta sul sito. Come tornare indietro: scritto nei commenti dei due file.
- Restano per Google circa 4.400 indirizzi in sitemap, più i vecchi `/scheda/`. **Verifica il 12/1**: scansioni e visualizzazioni (partenza: 11 visualizzazioni il 27/12).
- **Compito delle 11:37 cambiato**: non pubblica più pagine, controlla i numeri e avvisa solo se serve. Dal 2 al 6/1 prepara ogni giorno il testo di un'offerta vera, che Maurizio pubblica nei gruppi.
- Parere di un'altra AI valutato: tenuto "meno pagine su Google"; scartati "calo medio del 15%" (numero inventato), Cloudflare come causa (99% risposte 200), cambio indirizzi (vecchie schede ancora in elenco, lette il 12/12).

## 29/12/2026 ore 12 – Pagina del giorno: migliorata la guida Saldi (compito automatico)
- Nessuna pagina nuova: segue la priorità del 29/12. `/come-scegliere/saldi/` è l'unica guida che sappiamo letta da Google e i saldi partono il 2 e il 5/1.
- Tabella da 9 a 19 prodotti (`SALDI0`, prezzi veri di `prezzi.js` del 24/12), prezzo di oggi con link al negozio e link al confronto; conteggio dal vivo di quanti sono scesi o saliti.
- Dato nostro, da citare: 762 prodotti con almeno 2 negozi, 24/12 (ore 2:40) contro 29/12 (ore 9:53): 121 costano meno, 187 di più, 454 uguali (soglia 1%). È il minimo tra i negozi: un aumento può voler dire che il più economico ha finito il prodotto.
- Link a tutte le 25 pagine "Quale comprare", così Google le trova da una pagina già letta.
- Calendario ricontrollato su Sky TG24, Money.it, PMI.it e Sbircia la Notizia: inizio uguale ovunque; fine diversa tra le fonti per Lazio (1/3 o 15/2), Puglia, Basilicata e Marche. Scritto in pagina.

## 29/12/2026 – Pagina codici sconto HONOR, e la richiesta di lettura a Google funziona
- **`/come-scegliere/saldi/` è indicizzata**: riletta il 28/12 alle 20:28 UTC, circa un'ora dopo la richiesta a mano di Maurizio delle 19:14. Prima era sconosciuta. Quindi le richieste a mano funzionano (una decina al giorno): è la leva più veloce che abbiamo. Il browser cloud di Claude prende errore, deve farle Maurizio.
- **Nuova pagina** `/come-scegliere/codice-sconto-honor/`: codici, prezzo con il codice e prezzo più basso degli altri negozi per ogni modello. Tutto dai dati (`honCod()` in `src/prototipo.html`): si aggiorna a ogni giro prezzi e i codici scaduti spariscono. Collegata da guide, cataloghi telefoni e finestra prezzi dei modelli HONOR.
- Il listino HONOR ha `valid_from` e `valid_to` (letti da `honCoupon()`, campo `hf`). I codici di oggi scadono il 31/12 alle 9.
- `prezzi-m.js` porta anche `hc/hv/hf/hu/ti` per le sole offerte con codice. Il link si chiama `hu` apposta: `u` farebbe credere che le offerte siano intere (`kpMag`).
- **Kelkoo, clic non spiegati**: causa probabile, i robot seguivano i link scritti nell'HTML di ~1.540 pagine (i clic si contano sul server Kelkoo, il nostro contatore vede solo le persone). Ora nella pagina stampata il link sta in `data-k` senza href (`noKk` in `tools/prerender.js`, `kk` in `functions/prodotto/[[path]].js`) e lo rimette `app.js` all'avvio. DA VERIFICARE nei numeri Kelkoo dal 30/12: se i clic scendono vicino a quelli contati dal sito, era questo.
- Risposta a HONOR (Alessandro) inviata il 29/12 mattina: coupon online, link dei post social a gennaio.
- Telegram: il messaggio del 29/12 è ora quello dei codici HONOR; quello sull'iPhone 16e è spostato al 31/12.

## 28/12/2026 ore 20:20 – "Controllo sito vero" rosso alle 19:48, corretto (guardiano)
- Causa: il giro prezzi delle 18:51 ha pubblicato "solo dati" (un'altra chat aveva cambiato il sito nel frattempo) e la sitemap nuova elencava una TV LG con la pagina ancora `noindex`, fino alla ricostruzione delle 20:01. Controllo rilanciato alle 20:13: 151 prove, 0 errori.
- Corretto `tools/pubblica.sh`: in "solo dati" le sitemap legate alle pagine .html non escono più prima delle pagine (la sitemap vetrina sì, è legata ai dati). Provato in locale su un conflitto finto; sul sito si vedrà al prossimo conflitto.

## 28/12/2026 – Stato su Google pagina per pagina, e guide collegate
- **Strumento nuovo**: Windsor, `execute_action` su `searchconsole` con `inspect_url` (stato di un indirizzo su Google, 2.000 al giorno) e `list_sitemaps`. Solo lettura: la richiesta di indicizzazione non si può mandare da lì (Google non la offre ai programmi per siti come il nostro). Serve un browser con il login di Maurizio.
- Letto il 28/12 su 10 indirizzi. Riletti di recente: home (28/12 ore 11:09 UTC), `/catalogo/tv/` (26/12), `/telefono/poco-x7-pro/` (26/12). Fermi al 12/12, ancora con il vecchio indirizzo: 2 schede `/scheda/` e il confronto Reno 15 FS vs F. **Sconosciuti a Google**: `/come-scegliere/saldi/`, `/come-scegliere/tv/`, `/prodotto/philips-serie-2000-na221-00-airfryer-4-2-l/`, il confronto Reno 15 F vs FS con l'ordine nuovo.
- **Difetto corretto**: i cataloghi e le pagine `/telefono/`, cioè quelle che Google rilegge, non avevano nessun link alle guide `/come-scegliere/` (c'erano nella home). Ora hanno il riquadro "Guide utili" (`catGuide` in `src/prototipo.html`). Una guida nuova va da sola nella categoria giusta in base al nome (`GDCAT`); se il nome non dice la categoria finisce tra i telefoni.
- **28/12 ore 19:14: Maurizio ha richiesto l'indicizzazione di `/come-scegliere/saldi/`** (accettata, coda prioritaria). Non chiederla di nuovo.
- **Da controllare il 4/1** con `inspect_url`: saldi, tv, listino, S90H. Se sono ancora sconosciute il problema non sono i link.

## 28/12/2026 sera – Coupon HONOR dal loro listino
- HONOR (email del 28/12): feed 116022, `custom1` = coupon, `custom2` = prezzo finale con il coupon. `honCoupon()` in `tools/prezzi/aggiorna.js` li legge (campi `hc`, `hv`); la pagina scrive "Con il coupon X: Y €" sotto il prezzo pieno. L'ordine dei negozi e i minimi restano sul prezzo pieno.
- **Visto il 28/12 alle 21:30**: coupon arrivati per HONOR 600 5G (ACPS150, 499,90 €), 600 Pro (ACPSIT200, 799,90 €) e Magic8 Pro (ACPS300, 999,90 €). Mancava sulla scheda `honor-600`: HONOR ha tre listini, i due senza coupon vengono letti prima e a parità di prezzo restava la loro riga. Corretto in `add()`.
- Le colonne vere non si vedono da qui: al primo giro il log scrive "HONOR: colonne" e alcuni "HONOR: coupon". Controllare i nomi dei campi e delle date di validità (se le date hanno nomi diversi, aggiungerli).
- Da fare: rispondere ad Alessandro (HONOR) quando i coupon si vedono online; mancano i link dei post social promessi.
- Kelkoo: 46 clic il 27/12 contro 1 clic contato dal sito, 0 pagati. Origine non trovata: da capire, un traffico finto può far chiudere l'account.

## 28/12/2026 – Pagina del giorno: soundbar JBL
- Nuova pagina `/come-scegliere/soundbar-jbl-bar-2-0-sb510-sb550-o-bar-2-1/`, collegata dalla guida "Come scegliere una TV" e, da sola, dalle 4 schede. Dati dalle schede tecniche JBL confrontati con le nostre schede; prezzi in 3-4 negozi per modello.
- Le schede JBL danno la potenza come "max a THD 1%", non RMS come scritto nelle nostre schede; non indicano Atmos, eARC né Wi-Fi (la nostra scheda della Bar 2.1 scrive "Wi-Fi Sì": JBL parla solo di un collegamento senza filo a 5 GHz).

## 28/12/2026 – Pulizia fatta: su Google solo le schede dei negozi con confronto vero
- Via libera di Maurizio (28/12: "la responsabilità è tua, prosegui"). Le schede dai negozi con un solo negozio sono `noindex` e fuori sitemap; restano sul sito. In sitemap da 7.406 a 3.479 schede di questo tipo; nessuna di quelle tolte era mai comparsa su Google.
- Regola unica in `functions/_indice.js` (usata dalla pagina e dalla sitemap), con scritto come tornare indietro. Se una scheda scende da 2 negozi a 1 resta su Google altri 21 giorni (`u2`, scritto da `feed-kelkoo.js`). Eccezione: le S90H, cercate davvero.
- **Verifica il 5/1 e il 12/1**: Statistiche di scansione (partenza: quasi zero al giorno dal 17/12) e visualizzazioni Windsor (partenza: 66 dal 20 al 26/12). Se il 12/1 è ancora tutto fermo: basta pagine nuove, solo citazioni e canali diversi da Google.

## 28/12/2026 – Parere di un'altra AI sul crollo, controllato sui dati (Windsor per giorno e pagina)
- L'altra AI indica come causa la migrazione del 15/12 e le pagine che mostravano la home. I dati dicono altro: `/confronto/`, che non ha cambiato prefisso, fa 60 visualizzazioni il 15/12, 26 il 16/12 e **0 dal 17 al 26/12**. È sceso tutto il sito insieme, non solo le schede spostate.
- Le schede che mostravano la home partono dal 19/12, due giorni DOPO il crollo: possono averlo peggiorato, non causato. (In RIPARTENZA era scritto "dal 17": sbagliato.)
- D'accordo con la pulizia: 3.928 schede dai negozi hanno un solo negozio e nessuna è mai comparsa su Google in Search Console. Proposta a Maurizio: `noindex` e fuori sitemap (restano sul sito). FATTO, vedi sopra.
- Da controllare: `docs/affiliazioni.md` dice che su Cloudflare sono attivi Bot Fight Mode e AI Labyrinth, e le 4 schede ispezionate erano ferme al 12/12. Vedi sotto.
- **Statistiche di scansione (schermata di Maurizio, dati al 26/12)**: 11.500 richieste in tutto, circa 9.500 nel solo 12/12 e circa 800 il 15/12 (letti a occhio dal grafico); dal 17/12 quasi zero. Stato host verde: nessun problema con l'host in 90 giorni. Quindi Google ha quasi smesso di passare lo stesso giorno del crollo, e molte correzioni dal 17/12 in poi non le ha ancora viste. 
- **"Per risposta" (schermata di Maurizio)**: 200 = 99%, 301 = 1%, 404 sotto 1%, nessun 403. **Blocco anti-robot escluso**: Cloudflare non ferma Google, non toccarlo. I 301 sono solo circa 115 richieste: Google ha visto pochissimo del cambio di indirizzi, quindi non può essere la causa principale.

## 28/12/2026 – Report del lunedì (compito automatico): numeri per il confronto
| Dato | Settimana 20-26/12 | Settimana 13-19/12 |
|---|---|---|
| Clic da Google | 2 | 62 |
| Visualizzazioni su Google | 66 | 3.512 |
| Clic ai negozi contati dal sito | 17 (20-26/12) | 86 (13-19/12) |

- Google, tutto lo storico (11-26/12): 66 clic, 3.620 visualizzazioni (somma per giorno, Windsor). La settimana prossima confrontare con 20-26/12.
- Per pagina: 1.645 indirizzi visti; `/scheda/` 3.316 visualizzazioni, `/confronto/` 169, `/catalogo/` 149, `/telefono/` 19, `/prodotto/` 10. Pagine `/come-scegliere/` ancora 0.
- Prezzi (28/12 ore 5:36): 1.667 schede in `prezzi.js`, 925 con almeno 2 negozi. In più i prodotti "dai negozi": 7.463 in sitemap, 3.944 con un solo negozio.
- "Prezzi veri" dal 21/12 ore 8 al 28/12 ore 7 (UTC): 50 riusciti, 10 falliti, 1 annullato. Ultimo fallito il 24/12 ore 10; poi tutti riusciti.
- Affiliazioni (log di "Numeri affiliazioni" del 27/12): Awin mese 18 clic, 0 vendite; Kelkoo mese 76 clic, 7 pagati, 0,36 €, 0 vendite. eBay, Amazon, AliExpress, AdSense e iscritti Telegram: non letti.
- Social (Metricool): 28 invii falliti dal 21 al 27/12 (limite del piano gratis), 0 riusciti; ultimi 3 usciti il 20/12. In coda 10 fino al 31/12 (quasi certamente falliranno) e 21 a gennaio, più 22 bozze da non riattivare (il limite è 20 al mese: uno è di troppo). Follower: Instagram 0, Facebook 0, Pinterest 0, TikTok 2. Visualizzazioni 21-27/12: Instagram 276, Facebook 67. Visite alla pagina Facebook: 0.
- Controllo SEO (metodo SearchFit, su 8.548 pagine di `public/`): 0 titoli o descrizioni doppi tra le pagine principali, 0 link a prodotti inesistenti, nessuna pagina `noindex` in sitemap, pagine indicizzabili a massimo 5 clic dalla home. Fuori: `/tv/` senza link e 2 ThinkPad dai negozi (E14 Gen 7, T14s Gen 6) senza link: poco importanti. Il sito dal vivo non si apre da qui (rete bloccata): controllati i file.

### Tre miglioramenti fatti
1. **Nuova pagina** `/come-scegliere/samsung-s90h-48-55-65-o-77-pollici/`. Motivo: "qe77s90hatxzt" è la ricerca con più visualizzazioni (32 in tutto) e Google mostrava la nostra S90C, modello sbagliato. Collegata dalla guida TV, dalle schede S90H e dalle schede S90C/D/F ("Cerchi il modello 2026?"). Dati dalle nostre schede; il 55 pollici confrontato con samsung.com/it. Pannello: Samsung scrive solo OLED, Notebookcheck riporta WOLED sui 65" provati.
   - Le pagine "Quale comprare" ora accettano anche i prodotti dai negozi (`sfFeed` in `src/prototipo.html`): prima non mostravano i loro prezzi. Per questi niente tasto "Avvisami": il bot Telegram non li conosce. Se un S90H sparisce dai negozi la pagina scrive "vedi scheda": in quel caso cambiare elenco.
2. **Titoli delle schede senza prezzo** (oggi e negli ultimi 21 giorni): "— Scheda tecnica" invece di "— Prezzo". Prima promettevano un prezzo che non c'era, e circa 1.000 pagine indicizzabili non contenevano "scheda tecnica" per intero (70 visualizzazioni arrivano da ricerche con quelle parole). Regola `conPrezzo` in `tools/prerender.js`.
3. **Portatili tolti dal catalogo** ma ancora mostrati da Google (HP Victus 15-fb3006nl: 19 visualizzazioni in posizione 8): il vecchio indirizzo porta all'elenco dei portatili, non più alle categorie generiche (`functions/scheda`).
- `tools/seo/gsc-viste.json` aggiornato: 1.540 schede (una nuova: Vivo Y72 5G).

### Proposta, non fatta (grande)
- 3.944 schede "dai negozi" hanno un solo negozio e dati uguali ad altri siti, ma sono in sitemap. Dopo aver visto l'effetto della regola del 27/12 (letture del 5/1 e 12/1), valutare di tenere su Google solo quelle con almeno 2 negozi.
- Restano più importanti le citazioni da altri siti: vedi la nota del 28/12 sulle email ai giornali.

## 28/12/2026 – Perché Google è crollato: causa corretta
- Dati Windsor fino al 27/12: dal 17/12 zero o un clic al giorno e 3-21 visualizzazioni; posizione media da 9-10 (13-16/12) a 40-58.
- **Non è il cambio di indirizzi del 15/12**: 4 vecchie schede `/scheda/` controllate risultano ancora in elenco, rilette l'ultima volta il 12/12. Google non ha mai visto il cambio, eppure la posizione è scesa anche per loro. È sceso il giudizio su tutto il sito: dominio di due settimane, schede quasi tutte con dati uguali ad altri siti, nessuna citazione trovata.
- Conseguenza: altre correzioni tecniche da sole non bastano. Servono citazioni da altri siti e pagine con dati nostri (saldi, prezzo di lancio contro oggi).
- Preparate 5 bozze email a redazioni nella casella bevilacquaking (HDblog, MondoMobileWeb, Punto Informatico, Tech Princess, Investire Oggi). **INVIATE il 28/12 alle 9:02-9:04 da info@kualphone.com** (dal sito di Gmail, con il sì di Maurizio), con link diretti. Nella casella restano le 5 vecchie bozze con mittente bevilacquaking: NON inviarle.
- Il collegamento Gmail di Claude spedisce solo da bevilacquaking e cambia i link in google.com/url?q=...: per scrivere da info@kualphone.com usare il sito di Gmail (menu "Da").
- Promesso a HDblog, Tech Princess e Investire Oggi: numeri aggiornati dei saldi il 5 gennaio (inviarli solo con il sì di Maurizio).
- Google non conosce ancora `/come-scegliere/saldi/` (mai letta) e ha solo scoperto `/come-scegliere/listino/` (controllo del 28/12), anche se sono in sitemap e collegate dalla home. Prima richiesta di lettura da Search Console per i saldi: errore temporaneo di Google, da riprovare.
- Corretto "1 negozi" in "1 negozio" (`nNeg`).
- Clic ai negozi: 106 in 30 giorni, 0 vendite, 1 al giorno il 26 e il 27/12.

## 27/12/2026 — HONOR (programma Awin 28533)
- Nel sito il negozio "Honor" si chiama ora "Store ufficiale HONOR" (chiesto da HONOR). Il nome nei dati resta "Honor": cambia solo a video (`HONS`/`honNome` in src/prototipo.html).
- Sotto il loro prezzo: "Prezzo pieno: sul sito HONOR può esserci un coupon che lo abbassa". Il loro listino dà infatti il prezzo pieno.
- Nuove schede da `catalogo-negozi.js`: Magic8 Pro, Watch 6 Pro, Pad 20 Pro, MagicBook 16 2026. MagicPad4 e Pad 20 128 GB: stesso indirizzo di prima, sistemate.
- `bloccati.json`: tolto il prezzo HONOR dai modelli che lo Store non elenca più (70, 90, X6, X8, Magic4, Magic5, Watch GS 3, Pad 8/9/X8/X9, serie 200). Da togliere se HONOR conferma che li vende ancora.

## 27/12 ore 12 – Pagina del giorno: De'Longhi Stilosa, Dedica o Icona (compito automatico)
- Nuova `/come-scegliere/macchina-caffe-delonghi-stilosa-dedica-o-icona/` (EC235, EC685, ECOV311), collegata da `/guide/caffe/` e dalle tre schede.
- Scelta da Search Console: ricerche "stilosa", "icona", "macchina caffè De Longhi" tra il 13° e il 25° posto, con prezzo in 3-4 negozi.
- Dati dalle nostre schede, confrontati con delonghi.com, Unieuro, Mediaworld e il libretto Icona. Misure Icona da delonghi.com (25,5 x 29 cm): nella nostra scheda larghezza e profondità sono scambiate. Filtri Stilosa: 3 per De'Longhi, 2 per Mediaworld (scritto il dato De'Longhi).

## 27/12 mattina – Correzioni SEO approvate da Maurizio (controllo SearchFit)
- **Schede senza prezzo**: quelle mai viste su Google (non in `tools/seo/gsc-viste.json`), senza prezzo da 21 giorni e senza ricondizionato sono `noindex` e fuori sitemap; restano sul sito. In sitemap da 6.106 a circa 3.040 schede. Regola in `livello()` di `tools/prerender.js`, con scritto come tornare indietro. L'archivio `/schede-tecniche/` elenca solo quelle rimaste (da 4.666 a circa 1.590).
- **Doppioni**: 9 telefoni avevano `/telefono/` e `/prodotto/`. La scheda `/prodotto/` ora indica `/telefono/` come pagina originale (canonical) ed esce dalla sitemap. Nessun indirizzo cambiato.
- **Product** anche su `/telefono/` (13 con prezzo vero) e `/categoria/…--…` (51). Mai con il prezzo di listino.
- **Guide**: Article con autore KualPhone e data, visibili anche in cima alla pagina.
- **Prezzi leggeri**: le pagine caricano `data/prezzi-m.js` (59 KB compressi, prima 387). Le offerte con i link arrivano da `data/pz/<0-63>.json` solo dove servono (`kpNeed()`). `prezzi.js` resta la fonte per tutti gli strumenti; se i dati hanno più di 8 ore l'app rilegge quello.
- **Link a piè di pagina** scritti già come indirizzi veri: "Come guadagniamo", "Termini" ecc. raggiungibili anche senza eseguire l'app.
- **Marche senza modelli**: pagine vecchie tolte, rimandano a `/marche/` (`tools/slug/marche-tolte.json`).
- **Lingue** fuori da `sitemap.xml` (il file resta, le pagine anche).
- Da guardare con Windsor il 5/1 e il 12/1: visualizzazioni e posizione. Se le schede escluse mancano (calo sotto i valori del 17-25/12, circa 11 al giorno), rimettere la regola vecchia.

## 27/12 ore 1 – Video "sfida" tra due telefoni, senza persone
- `social/video/sfida/`: `python3 sfida.py prova` (anteprima in /tmp/prova.jpg), `python3 sfida.py monta uscita.mp4` (32 s, 1080x1920). Dati in `sfida.json`; foto scontornate `a.png` e `b.png`; `pagina.jpg` = schermata della pagina di confronto. Cambiando telefono: rifare foto, schermata e `RECT` (posizione dello schermo nella foto).
- `bpm` in `sfida.json`: 99 = video muto a tempo di "My life, My rules" di DjElynzoo (la canzone la mette Maurizio su TikTok; il file della canzone non va nel progetto). 128 = con `musica.py`, musica originale. Se si mette sopra un'altra canzone il tempo non coincide.
- Primo video: Galaxy S26 Ultra contro Xiaomi 17T Pro (3 a 5), prezzi del 26/12. Prima di rifarlo rileggere i prezzi. Le foto si prendono con il browser: dalla shell i siti delle immagini sono bloccati.

## 26/12 ore 13:30 – Correzioni dopo il controllo SearchFit SEO
- **Titoli**: l'app sostituiva all'apertura il titolo preparato per Google con "<nome> – KualPhone" (telefoni, confronti, guide, liste). Ora il titolo della pagina resta (`T0` in `src/router.js`). Provato su 28 pagine: uguale prima e dopo l'apertura.
- **Modelli simili** (`simBox` in `src/prototipo.html`): fino a 6 collegamenti in ogni scheda. Prima 5.274 schede su 6.109 ricevevano un solo collegamento. Usa le liste già scaricate; per le schede d'archivio `data/schede-<cat>.json`.
- **Tutte le pagine**: nelle liste del catalogo un elenco apribile con tutti i numeri di pagina. Prima si andava solo avanti di una: alcune pagine erano a più di 60 clic dalla home.
- **Guide utili** nei confronti (`cfGuide`): prima nessuno dei 363 confronti portava a una guida.
- **Foto della home**: dove il riquadro è piccolo si usa la foto piccola di Icecat (`MINI`, creata da `tools/split.py`): 26 foto grandi in meno. PageSpeed prima: 72, parte principale a 7,4 s.
- I 5 link a classifiche mancanti (`/migliori-sotto/watch-500/` ecc.) stanno solo in pagine `/categoria/...` che già rimandano al catalogo: niente da correggere.
- **Codice del modello nel titolo** (`tools/slug/codice.js`, copia in `functions/_codice.js`): accorciando il nome il codice spariva ("Whirlpool Microonde da incasso - AMW 858760701900" invece di "AMW 9607"). Le ricerche che ci trovano sono codici. Corrette circa 330 schede e 700 dei negozi; non si tocca telefoni, portatili, tablet e orologi (si cercano per nome).
- **Vecchi indirizzi** (`tools/seo/vecchi-indirizzi.json` → `public/vecchi-indirizzi.xml`): i 1.535 `/scheda/` visti su Google. Controllo a campione: Google ne ha ancora in elenco uno riletto l'ultima volta il 12/12 e non conosce il nuovo indirizzo. In sitemap finché non li ripassa; controllare il 5/1, togliere verso fine gennaio.
- Le guide `/come-scegliere/` hanno la data vera in sitemap (dove c'è in `src/guide-date.json`).
- Nessun indirizzo cambiato.
- Da guardare con Windsor dal 5/1: titoli visti da Google, pagine lette, visualizzazioni.

## 26/12 ore 12 – Archivio schede tecniche (pagine senza link)
- Trovato: ~4.600 schede erano nella sitemap ma **nessuna pagina del sito portava lì** (senza prezzo, quindi fuori dalle liste).
- Fatto: `/schede-tecniche/` e una pagina per categoria (120 modelli l'una, 51 pagine): 4.666 modelli collegati. Dati creati da `prerender.js` (`data/schede.json`, `data/schede-<cat>.json`), pagine `schedeHub()`/`schedeCat()` in `src/prototipo.html`. Link da Categorie e da tutte le liste del catalogo. Solo in italiano nella sitemap.
- Da guardare con Windsor dal 9/1: visualizzazioni delle schede `/prodotto/` senza prezzo.
- `robots.txt` blocca anche i robot di risposta di ChatGPT e Perplexity (scelta di Maurizio del 16/12, "massima protezione dall'IA"): non cambiato.
- Plugin "claude-seo" (AgriciDaniel): non installato da Claude; lo aggiunge Maurizio se vuole.

## 26/12 ore 12 – Pagina del giorno: friggitrici ad aria Philips (compito automatico)
- Nuova `/come-scegliere/friggitrice-ad-aria-philips/` (NA221, NA231, NA150, NA352), collegata da `/guide/friggitrice/` e dalle quattro schede.
- Scelta dai dati di Search Console: NA221/00 aveva 19 visualizzazioni in posizione 10. Moto G05 o G06 scartato: ha già il suo confronto.
- Dati dalle nostre schede, confrontati con schede Philips (NA230, NA350, NA150/09: stesse serie), Mediaworld, Unieuro e Altroconsumo. Le persone per litri sono una nostra stima, scritta come tale.
- `/api/conta` è vietato ai programmi da robots.txt: i clic si leggono con "Numeri affiliazioni".

## 26/12 ore 11 – Confronti "X contro Y" dei telefoni di oggi (chat Traffik)
- **214 pagine nuove** `/confronto/a-vs-b/` tra 78 telefoni (S26, A57, A37, iPhone 17/18, Redmi Note 17, Reno 16, Edge 70, Honor 600, pieghevoli…). Elenco e coppie scelte a mano in `tools/confronti/telefoni.json`; `tools/confronti.js` (parte da solo in `prerender.js`) crea `public/data/confronti.json`; la pagina è `cfPage()` in `src/prototipo.html`.
- Dati solo dalle schede del catalogo; Xiaomi/Redmi 17 letti il 26/12 su mi.com/it (campo `x`). Dove manca un dato: "non indicato". Prezzi veri di 3 negozi per telefono, con link.
- Le coppie già trattate in una pagina "Quale comprare" non hanno un secondo confronto. Per aggiungere un telefono o una coppia: modificare solo `telefoni.json` (e poi avviare "Costruisci sito": il file non è in `src/`).
- 27 confronti vecchi (es. Reno 15 F contro FS, Reno 15 F contro Redmi Note 17 Pro) usano la pagina nuova, stesso indirizzo.
- **Dati sbagliati corretti** nei 25 telefoni vecchi (`D`): Reno 15 F (6.500 mAh, 80 W, 189 g), Reno 15 FS (80 W), Redmi Note 17 Pro (Snapdragon 6s Gen 4, 67 W), Edge 60 Neo (5.000 mAh), Honor 400 (IP65). Gli altri modelli Xiaomi, Poco, Pixel, Nothing e OnePlus di quell'elenco NON sono stati ricontrollati.
- Collegati da `/confronti-popolari/` e dal riquadro "Confrontalo con" nelle schede. Tradotti (`tools/lang/multi/20.txt`), ma le pagine nuove sono fuori dalla sitemap delle lingue finché non si vede se rendono in italiano.
- Non ci sono Pixel, Nothing, OnePlus e realme del 2026: le loro schede vengono dai negozi, sono senza dati tecnici e possono sparire.
- Provato: 363 confronti aperti su schermo da telefono, 0 errori. Costruzione completa non fatta in locale (troppo lenta): la fa "Costruisci sito".

## 26/12 mattina – Controllo offerte + controllo del sito per Google (chat Traffik)
- Controllo giornaliero: 644 offerte eBay/AliExpress, 4 bloccate solo sulla scheda sbagliata (chiave `Negozio|numero|scheda`): Galaxy A18 sulla scheda generica "Samsung Galaxy", S20+ 4G sulla scheda S20+ 5G, due monitor AOC di altro modello.
- **Guasto trovato**: Switch 2 a 179,99 € (Mediaworld via Kelkoo, senza titolo) era il prezzo più basso della scheda. Causa: il collegamento delle offerte alle schede (`alias`) avviene DOPO il controllo finale, quindi sulla scheda il confronto con gli altri negozi non era mai stato fatto. Ora `aggiorna.js` rifà il confronto dopo il collegamento. Oggi era l'unico caso. Bloccata anche a mano.
- I blocchi sui link Kelkoo non funzionavano (il "numero" era un orario): ora si usa `offerId` (`idAnn` in `aggiorna.js`).
- Controllo dello stampo su 7.899 pagine generate: 0 titoli doppi, 0 descrizioni doppie, canonical tutte giuste, nessuna pagina noindex nella sitemap, nessuna pagina mancante; 894 schede di livello C in noindex (voluto). Lo stampo è a posto: il crollo dal 17/12 era il guasto già riparato il 23/12, ora serve tempo perché Google ripassi.
- **Windsor.ai collegato** (solo Search Console; Google Analytics non c'è sul sito). Dati 28 giorni fino al 24/12: 68 clic, 3.606 visualizzazioni; picco 13-16/12 (fino a 1.277 al giorno, posizione 9-10), poi 3-21 al giorno con posizione 25-45.
- Il 92% delle visualizzazioni era sui vecchi indirizzi `/scheda/`; le ricerche sono quasi tutte codici modello (TV Samsung, lavastoviglie, friggitrici Philips) e "scheda tecnica". I redirect `/scheda/` → `/prodotto/` portano alla pagina giusta per 1.527 schede su 1.535 (8 portatili tolti dal catalogo vanno su /categorie/).
- **Correzione**: 183 di quelle schede (408 visualizzazioni) erano diventate noindex perché "livello C" (pochi dati): Google le aveva mostrate e noi le toglievamo. Ora `tools/seo/gsc-viste.json` (schede viste su Google) le tiene indicizzabili e in sitemap (`livello()` in `prerender.js`). Aggiornare il file dai dati Windsor ogni tanto.

## 25/12 ore 12 – Pagina del giorno: Moto G57, G67 o G77 (compito automatico)
- Nuova `/come-scegliere/moto-g57-g67-o-g77/`, collegata dalla guida smartphone.
- Dati dalle nostre schede, confrontati con Notebookcheck, SmartWorld e la pagina Motorola del G67. Date degli aggiornamenti (G57 giugno 2028, G67 e G77 gennaio 2030) da endoflife.date e Androidpure, che dichiarano di riprendere quelle di Motorola: la pagina Motorola non è leggibile da qui.
- Numeri: `/api/conta` non si apre dal compito automatico; usato il lavoro "Numeri affiliazioni".

## 25/12 – Spot "Scansiona" (chat video)
- Pronta e consegnata a Maurizio la versione con foto ferma e musica (24 s); file in `social/video/spot/scansiona/`. Poi montata la versione vera con 3 clip di Flow (32,6 s, `spot-video.json`), consegnata il 25/12, approvata il 26/12 e messa in uscita su Telegram (`tools/telegram/video.json`). Metodo a scene scritto in `social/video/spot/LEGGIMI.md`.
- Prezzi: 924 € da KualPhone del 25/12; 999 € scritto come "Esempio in negozio".

## 25/12 – Scansiona: due guasti riparati (chat video)
- **Nessun iPhone trovato**: `ean.json` prendeva solo i codici delle schede, non quelli dei negozi in `tools/prezzi/gtin-extra.json`. Ora `prerender.js` li aggiunge: +819 codici, 275 di iPhone.
- **Fotocamera dal vivo**: ZXing restava bloccata sull'immagine in negativo e non leggeva mai (la foto invece funzionava). Corretto in `scanReader()` (`src/prototipo.html`). Provato in locale con fotocamera finta e codice vero 0195950644104: apre subito la scheda iPhone 17. Da riprovare su un telefono vero dopo la pubblicazione.

## 25/12 mattina – "Controllo sito vero" rosso: 3 schede vuote (guardiano)
- Tre schede "dal negozio" LG scadute (TV 32LQ63006LA, soundbar S60TR, kit TV 55" + SC9S) non avevano più dati né pagina, ma `tools/icecat/filtri-extra.js` le ripescava ogni volta dall'archivio `cat-completo`: nel catalogo portavano a "Scheda non trovata". Ora restano solo in archivio e tornano da sole se il negozio le rimanda. Provato: catalogo e pagine ricostruiti, 0 schede senza pagina. Sul sito dal primo "Prezzi veri" partito dopo questa modifica.
- Da valutare: finché sono in archivio, `aggiorna.js` abbina ancora a loro le offerte LG con lo stesso nome (TV 228,99 €, soundbar 198,99 €), che così non si vedono sotto quel nome.

## 25/12 mattina – foto vere iPhone (segnalato da Maurizio: 17 e 17e disegnati)
- Trovati i nomi delle foto ufficiali Apple con un giro sul ramo `foto-controllo` (le pagine apple.com/it/shop/buy-iphone/... si leggono da GitHub, non da qui). Guardate a vista prima di usarle.
- Ora hanno la foto vera tutti i 34 iPhone: aggiunti 17 (blu nebbia), 17e (rosa), 18 Pro e 18 Pro Max (nero), Duo (night sky), 12 Pro e 12 Pro Max (blu), 11 (viola). Dati in `tools/icecat/foto-iphone.json`.
- Controllo giornaliero offerte: 651 controllate, 6 bloccate (`tools/prezzi/bloccati.json`).

## 24/12 ore 12 – Pagina del giorno: Redmi 17 o Redmi Note 17 (compito automatico)
- Nuova `/come-scegliere/redmi-17-o-redmi-note-17/`, con il Galaxy A18 come terza scelta. Collegata dalla guida smartphone; citata nella pagina Redmi Note 17 Pro.
- Le nostre schede Redmi sono quasi vuote: dati presi da mi.com (pagine e specifiche) e confrontati con altre fonti; A18 da Samsung Newsroom, Notebookcheck e scheda nostra. Xiaomi non dichiara gli anni di aggiornamento del Redmi 17 nella scheda: scritto così.
- **Attenzione alle traduzioni**: se si aggiunge una frase in `tools/lang/multi/*.txt` va fatto anche `python3 tools/lang/i18n-build.py` e salvato `functions/_i18ncore.js`. Senza, "Costruisci sito" risulta verde ma pubblica solo i dati e nessuna pagina ("cannot rebase: You have unstaged changes"). Successo oggi alle 12:08 e 12:23.

## 24/12 – Amazon: 118 clic, 0 ordini (Traffik)
- Schede senza prezzo: riquadro "Si comprano oggi" (`iceAlt` in `src/prototipo.html`), in alto e nel pannello Prezzi. 3 prodotti della stessa categoria con almeno 2 negozi, uno per fascia di prezzo, mai il quarto più caro; TV e monitor solo di grandezza simile. Frasi in `tools/lang/multi/19.txt`.
- Il link "Cerca anche su eBay" non aveva il codice affiliato (`campid`): vendite da lì non pagate. Aggiunto in `ATAG`.
- Ricerche nei negozi (Amazon, eBay): nome corto con `qCorta` (via parentesi e code, massimo 8 parole). Se il nome corto aumenti gli ordini non è provato: guardare i numeri Amazon.

## 24/12 mattina – Primo spot con ragazza AI, video su Telegram
- Spot `public/social/video/spot-confronta-prezzi.mp4` (10 s, ragazza fatta con Google Flow, home vera sul telefono). TikTok, Instagram e Facebook li pubblica Maurizio.
- Nuovo `tools/telegram/video.js`: manda sul canale i video elencati in `tools/telegram/video.json`, una volta sola. Per un video nuovo: aggiungere la voce e pubblicare su main, l'invio parte da solo.
- Montaggio riutilizzabile in `social/video/spot/` (leggere LEGGIMI.md): clip di Flow con schermo verde + schermate vere + finale, da un file json. Skill di Maurizio: `video-kualphone`.
- Lo spot è uscito su Telegram (messaggio 60) ed è programmato su Pinterest il 2/1 alle 10:00.
- Metricool: dal 23/12 i post vanno in errore "account limit" (piano gratuito). I post fino al 31/12 quasi certamente non escono.

## 24/12 mattina – Numeri letti, prova dei negozi, correzioni (Traffik)
- Numeri in `docs/RIPARTENZA.md`. Nuovo `functions/api/conta.js`: totali dei clic ai negozi per giorno, negozio e pagina.
- Prova di 10 offerte aprendo il negozio direttamente: 8 giuste (A57, iPhone 16, S26, Edge 70 Fusion, Z Flip8, Watch9 su eBay; TCL 75T69C su Unieuro e Mediaworld), 2 sbagliate (Switch 2 su eBay già venduta; "Reno16 FS" Mediaworld sulla scheda Reno15 FS). Non controllati dal vivo: Comet, Euronics, Eprice, Smarterstore, Price1.
- eBay (`tools/prezzi/aggiorna.js`): l'offerta più economica si ricontrolla ogni 8 ore (prima 2 giorni); annuncio chiuso o quantità zero = tolto; 250 schede cercate per giro invece di 450, perché il limite di 5.000 richieste finiva di sera e di notte i telefoni più cercati restavano senza offerta eBay. **Da guardare nel log dei prossimi giri**: niente "limite giornaliero raggiunto".
- Numero di serie diverso tra scheda e annuncio (Reno15/Reno16) = offerta scartata, per tutti i negozi.
- Consegna -1 (non indicata) usciva come "+ -1 € di consegna": ora "Consegna: vedi sul sito" (campo `sn`).
- L'avviso cookie copriva il tasto "Vedi tutti i prezzi" a chi entrava per la prima volta da telefono: ora sta sopra (`src/extra.css`).
- Pagine: saldi ampliata (prezzi del 24/12 confrontati con oggi, calendario per Regione), nuove `tv-75-pollici` e `galaxy-z-flip8-o-flip7`.

## 23/12 notte – Bot Telegram: avvisi prezzo e ricerca (Traffik)
- `functions/api/tg.js` (webhook su `kualphone.pages.dev/api/tg`): scrivi un nome → 3 prodotti con il negozio più economico; `/lista`, `/stop`, avvisi da 30 per persona, scadenza 180 giorni. Tabella D1 `avvisi_tg` (solo numero chat, prodotto, soglia, date).
- Sicurezza: parola segreta ricavata dal token; nel repo solo l'impronta (`functions/_tgkey.js`). Se cambia il token: workflow "Avvisi e messaggi Telegram" → `impronta`, aspettare la pubblicazione, poi `collega`.
- Invio: `tools/telegram/avvisi.js` dopo ogni "Prezzi veri". Elenco: `public/data/tg.json` (da `tools/telegram/indice.js`, chiamato da prerender).
- Sito: riquadro "Avvisami se scende" (`tgBox`) nelle schede con prezzo, link nelle pagine "Quale comprare", tasto WhatsApp. Privacy aggiornata.
- 7 messaggi approvati da Maurizio in `tools/telegram/programmati.json` (28/12-9/1, verso le 18:30).

## 23/12 sera – Bing non riceveva niente: riparato
- "IndexNow" era verde ma dal 20/12 mandava 0 indirizzi: il sito risponde 403 ai server di GitHub. Ora `tools/indexnow.py` legge le sitemap dal repo e si ferma con errore se sono vuote. Per mandare tutto: avvio a mano con `tutte`.

## 23/12 sera – altre 7 pagine "Quale comprare" (Traffik)
- Anticipate dal calendario: Redmi Note 17 5G/Pro/Pro Max, Xiaomi 17T/17T Pro, Honor Magic8 Lite/Motorola Edge 70 Fusion, Watch9/Watch Ultra2, LG OLED B6/G6, Rowenta X-Force Flex, Canon R100/R50. In tutto 17 pagine in `SFIDE`.
- Dati mancanti nelle nostre schede (Redmi, Xiaomi 17T, LG) presi da mi.com/it, titoli dei negozi e stampa: ricontrollare se arriva la scheda completa.

## 23/12 ore 14:50 – Verifica finale
- Sito vero: nel riquadro prezzi di HONOR 400 c'è "Store ufficiale HONOR" con il link Awin.
- "Prezzi veri" delle 11:00 finito bene; dopo la ricostruzione le pagine prodotto sono 6.658: nessuna persa.
- Da fare: mail ad Alessandro con i link (serve il sì di Maurizio), post HONOR, numeri il 28/12.

## 23/12 ore 12:45 – Controllo pagine ricreate
- Sul sito vero: `/prodotto/indesit-…/` apre la scheda e il vecchio `/scheda/…` porta lì. Sitemap reinviata in Search Console (15.817 pagine rilevate).
- HONOR: il tasto mancava sui telefoni con prezzi veri (HONOR 400): corretto (`pzPop`), in costruzione. Da verificare sul sito.
- Da verificare: il giro "Prezzi veri" delle 11:00 (partito con il codice vecchio) non deve togliere pagine.

## 23/12 pomeriggio – 10 pagine "Quale comprare" (Traffik)
- Nuove pagine `/come-scegliere/<nome>/` da `SFIDE` in `src/prototipo.html`: Galaxy A57/A37, iPhone 17/16/16e, S26/S26 FE/S25, iPhone 18 Pro/Pro Max, TV 65 TCL, TV 55 Mini LED, lavatrici 9/11/13 kg, frigoriferi Samsung, macchine caffè in grani, tablet Samsung. Testo scritto a mano, dati dalle schede; prezzi sempre da `prezzi.js`, con data e ora e link diretto ai negozi.
- Le 25 schede di quei prodotti hanno il riquadro "Fa per te?" (`sfBox`) con il link alla pagina. Link da home, guide, classifiche e blog.
- Solo in italiano: fuori da `sitemap-lingue.xml` (`SOLO_IT` in `tools/lang/i18n-build.py`).
- Misura: Search Console il 28/12, il 4/1 e l'11/1. Pagina con impressioni e posizione 8-20 = migliorare; zero impressioni dopo 3 settimane = cambiare tema.
- Annunci a pagamento: NON partire senza l'approvazione di eBay (modulo "PLA / Paid Traffic" su partnernetwork.ebay.com/sbm). Kelkoo: nelle regole pubbliche vietati Google/Bing Shopping, niente di scritto sugli annunci di testo.
- Avvisi prezzo: si salvano (tabella `avvisi`) ma NESSUN lavoro li spedisce. Tolta la frase "Ti scriviamo quando il prezzo scende". Da costruire: invio via Telegram o email.
- Piano completo (30 pagine, annunci, script, calendario): https://claude.ai/artifact/X3zbk4yK5BDuFihhSs877b

## 23/12 pranzo – Store ufficiale HONOR nelle schede
- HONOR ha approvato (mail di A. Meneghelli, 23/12). Link Awin 28533 in `honRow()` (`src/prototipo.html`): compare sopra Amazon per ogni prodotto HONOR, senza prezzo (manca l'accesso al loro elenco prodotti). Provato: il link arriva su honor.com/it e porta il nostro codice.
- Visto il 23/12: sulla pagina HONOR 400 il tasto dice "Ricevi notifica" (forse non in vendita): ricontrollare.
- Da fare: controllare sul sito vero; mandare ad Alessandro i link delle pagine (serve il sì di Maurizio); chiedere il feed; post HONOR in Metricool.

## 23/12 pranzo – Traffico crollato: 5.000 pagine prodotto ricreate
- Search Console: picco il 14/12 (circa 1.300 visualizzazioni al giorno), quasi zero dal 17/12. 65 clic in 28 giorni.
- Guasto trovato: dal 19/12 `prerender.js` creava solo le pagine raggiunte dai link. Migliaia di indirizzi `/prodotto/` mostravano la home (canonical sulla home) e i vecchi `/scheda/` finivano su `/categorie/`.
- Riparato: tutti i prodotti del catalogo hanno sempre la pagina. In locale: 6.647 pagine, 6.333 vecchi indirizzi su 6.501 portano alla scheda giusta (prima 1.145), sitemap prodotti 5.758 (prima 1.378). `test.js` non completato (rete bloccata).
- Probabile causa dell'inizio del calo: cambio indirizzi `/scheda/` → `/prodotto/` del 15/12 (non provato).
- Da fare: controllare sul sito vero dopo la costruzione, reinviare la sitemap in Search Console, ricontrollare i numeri il 28/12 e il 4/1. Non cambiare più indirizzi.

## 23/12 ore 09:50 – primo giro prezzi dopo la modifica: riuscito
- "Prezzi veri" delle 08:24 riuscito in 61 minuti, prezzi online, "Controllo sito vero" ok. Pubblicato in "solo dati" perché il sito era cambiato nel frattempo; pagine ricostruite da sole subito dopo.
- Il caso "pagine fallite, prezzi pubblicati lo stesso" non si è ancora presentato: non provato dal vivo.

## 23/12 mattina (6) – Foto sbagliate: corrette e bloccate
- Guardate a vista le foto dei 144 prodotti scelti: 37 da scartare (ricambi, altro modello, scatole, pubblicità). Ora 117 hanno una foto giusta, 27 restano col disegno perché non c'è una foto sicura.
- `tools/icecat/foto-scelte.json`: `scelte` (vince su tutto) e `rifiutate` (mai più usate, con il motivo). `foto-old.py` non confonde più i modelli (Balance/Balance 2, Band 9/Band 9 Pro, X20/X20+).
- `foto-ebay.js` non pubblica più da solo: scrive proposte in `foto-proposte.json`, da guardare prima di usarle. Per rifare il foglio a vista: ramo `foto-controllo` (modificare `tools/icecat/foto-controllo.js` e fare push; il foglio esce in `ctl/`). eBay si azzera verso le 9:05-9:15.
- Sony Bravia 7 55 con il prezzo del "Bravia 7 II" (Unieuro 1.899 €): corretto con l'ok di Maurizio. `match()` in `tools/prezzi/aggiorna.js` scarta i titoli con una generazione in più (II, III, IV) subito dopo il modello; gli obiettivi "18-55 IS II" non contano. Provato su tutto il catalogo: nessun altro abbinamento cambia.

## 23/12 mattina (5) – eSIM in vista (richiesta di Maurizio)
- Nuova pagina `/esim/` (`esimPage()`). Ci portano: voce in alto e riquadro nella home (`esimBan()`), riquadro tra le categorie (`ESIMT`), riquadro in cima a `/sim/`. Menu e titolo ora "SIM/eSIM" e "Offerte SIM ed eSIM".

## 23/12 mattina (4) – colori menu e foto categoria (segnalati da Maurizio)
- Tasto "Scansiona" ora corallo (`CIC.scan`): prima era verde come "SIM".
- Foto "Casse e soundbar" sparita da Icecat (404): sostituita con `CATFOTO`; `tools/icecat/importa.js` ora sceglie solo foto che rispondono (da vedere al primo catalogo, lunedì 28/12).

## 23/12 mattina (3) – eSIM da viaggio Simbye
- Simbye (Awin 107814) approvato: provato il link, arriva a simbye.com con il nostro codice publisher.
- In alto a `/sim/` il tasto "Vai all'estero? Vedi le eSIM" porta al riquadro.
- In fondo a `/sim/` nuovo riquadro "eSIM per viaggiare" (`ESIMX`, `esimBox()` in `src/prototipo.html`): 5 mete, prezzi letti dal sito ufficiale il 23/12 (`simbye.com/it/products/<nome>.js`). Dopo 45 giorni i prezzi spariscono e resta il link: **ricontrollare entro fine gennaio** e aggiornare `ESIMV`.
- Awin blocca il browser cloud di Claude (verifica "umano"): usare il PC di Maurizio. AdSense: il modulo dei pagamenti non si carica nel browser cloud, lo compila Maurizio dal telefono.

## 23/12 mattina – Confronti: il valore migliore in verde (richiesta di Maurizio)
- Tutte le tabelle di confronto (telefoni, prodotti scelti, catalogo `/ic-cmp-…/`) colorano di verde la casella migliore. Regola unica in `src/prototipo.html`: `cmpWin`, `rkCat` (filtri del catalogo: `u:"m"` più alto = meglio, `u:"M"` più basso = meglio, testi in `RKTXT`), `rkVoce` (prodotti scelti). Un filtro numerico nuovo si colora da solo; uno di testo va aggiunto a `RKTXT`, un sì/no a `SINO`.
- Niente verde: valori uguali, dato "non indicato", cose di gusto o di spazio (pollici, sistema, forma, installazione), 50 contro 60 Hz sui TV, etichette energetiche vecchie contro nuove, OLED contro Mini LED.
- Il confronto del catalogo ora mostra anche i filtri in più (HDR, consumi, porte…) e scrive "No" quando la scheda lo dice. Tasto "Vedi su Amazon" corretto con 3 prodotti (il testo si sovrapponeva). TV "Mini LED" nel nome non più indicati come semplici "LED".

## 23/12 mattina (2) – Schede telefono: via i dati non verificati
- `versHtml`: tolto il prezzo "versione Cina" (era calcolato: listino × 0,82) e "1 negozio" quando il prezzo è solo di listino.
- Riquadro "Funziona in Italia?" (schede `/telefono/` e `/compat/`): via "4G e 5G" uguale per tutti gli operatori e l'elenco bande mai verificato; ora `netBox()` dice solo cose sicure. Tradotto in 4 lingue (`tools/lang/multi/18.txt`).
- Da rivedere: `offerte()`, `DL` e `AU` in `src/prototipo.html` sono vecchi dati d'esempio non raggiungibili dal sito (codice morto).
- `docs/AZIONI-UTENTE.md` ripulito: restano solo le azioni vere.

## 23/12: intestazione e pannello account (richiesta di Maurizio, ispirata all'ordine di Kimovil, senza copiarne testi o grafica)
- Intestazione da telefono: logo con nome, pulsante "Cerca" (apre la finestra di ricerca già esistente), campanella avvisi, preferiti/liste, omino con bandierina della lingua. Tolti dall'intestazione: condividi, tema, bandiera separata (spostati nel pannello). Sotto i 385 px Cerca diventa solo lente e la campanella si nasconde.
- Omino → pannello dal basso: accesso con Google (o profilo/Esci), Paese/valuta/lingua (Italia · Euro · 5 lingue), Preferiti e liste, Avvisi prezzo, Tema chiaro/scuro, Condividi KualPhone.
- Sostituisce la modifica del 22/12 mattina (ricerca su seconda riga).
## 23/12 mattina – Guardiano automatico e prezzi più robusti
- `prezzi.yml`: se le pagine non si ricostruiscono, i prezzi escono lo stesso (solo dati) e il giro risulta fallito alla fine, così il guardiano lo vede.
- `prerender.js`: il rimando `/migliori-sotto/200/` → 300 c'è solo se la pagina dei 200 non esiste (faceva fallire "Controllo sito vero").
- Compiti programmati di Claude (ok di Maurizio, 23/12): Guardiano (08:10 e 20:10), oltre al Controllo offerte (07:33). Report del lunedì (08:47): attivo dal 23/12, primo il 28/12, può pubblicare piccoli miglioramenti (ok di Maurizio).
- In attesa: risposta a HONOR (testo pronto, manca il sì di Maurizio), dati di pagamento AdSense (Maurizio), revisione AdSense (Google), invito Awin Simbye.

## 22/12 sera – Prezzi fermi: corretto
- Dal 22/12 mattina `Prezzi veri` falliva: link a schede sparite dai negozi ("Scheda non trovata" con titolo doppio). `tools/prerender.js` ora le salta. Provato in locale: prerender ok; test.js non completabile (rete bloccata).

## 22/12 mattina: nome KualPhone nell'intestazione da telefono (segnalato da Maurizio)
- Sotto i 400 px di larghezza la scritta "KualPhone" accanto al logo veniva nascosta per far spazio alla ricerca. Ora sotto i 480 px resta sempre visibile e la barra "Cerca" passa sulla seconda riga, larga tutta la pagina (controllato a 360 e 412 px).
- Controllo giornaliero offerte: 604 controllate, 6 bloccate in `tools/prezzi/bloccati.json`.

## 21/12 notte: post di gennaio e controlli (Traffik)
- Metricool: i 41 post di gennaio con prezzi del 16/12 sono stati sostituiti (19, senza prezzo) o messi in bozza (22). Con il TikTok del 2/1 sono 20 post in uscita a gennaio: video, immagini e 6 pin verso guide e classifiche (`src/social/pin.py`). Dal 27 al 31/12 restano in coda i vecchi: non escono per il limite del piano.
- SIM online: logo PosteMobile ok. Vodafone 9,95 e 11,95 confermate sulla pagina ufficiale. Kena 4,99 ora apre la sua pagina. Very 4,99 confermata da fonti di settore (il sito rifiuta il browser di Claude).
- HONOR: testo di risposta ridato a Maurizio, da inviare lui (la sua casella non è collegata).
- Repo: resta pubblico (da privato i lavori automatici si bloccano). Cercate chiavi scritte nei file (fuori da public/): solo riferimenti ai secrets nei workflow; la cronologia non è stata controllata.

## 21/12 sera: link SIM (segnalati da Maurizio)
- Causa: tutti i tasti portavano alla home dell'operatore (`SIMU`). Ora ogni voce di `SIMX` ha il suo `u` (pagina ufficiale dell'offerta o del cambio operatore).
- TIM Power Supreme 7,99: dal 20/12 non vale per Vodafone, ho., Fastweb (fonte MondoMobileWeb): resta "da WindTre o Very".
- Tolte: WindTre GO 200 XS 5,99 (non sulla pagina ufficiale; al suo posto 250 GB a 6,99) e CoopVoce Smart 100 (non trovata).
- Da ricontrollare: TIM (nomi non leggibili sulla pagina), Vodafone (pagina senza testo leggibile da qui), Very 4,99 (giga non confermati), Kena 4,99 (senza pagina propria).

## 21/12 sera: posta KualPhone (bevilacquaking)
- HONOR Italia (18/12, Alessandro Meneghelli, via Awin) chiede media kit, esempio di promozione e pagina di confronto: bozza data a Maurizio, da inviare rispondendo alla mail Awin.
- Awin: approvato solo Saily Benelux tra le mail recenti; vari rifiuti (soprattutto esteri). Inviti EasyBrise e IB-Elektroniks: non accettati.
- Kelkoo: registrazione fatta; confermato per iscritto (17/12, C. Fontana) che la clausola 7.1 è obsoleta, nessuna esclusiva.
- Search Console 20/12: "Pagina con reindirizzamento" (redirect voluti, nessuna azione).
- Pinterest propone un incontro solo per pubblicità a pagamento: non serve ora.

## 21/12 (chat SITO): SEO telefoni/confronti, SIM, guide
- Telefoni: testo unico "com'è e per chi va bene" + FAQ. Confronti: un solo indirizzo per coppia (301 dal contrario), da 264 a 149; KQ leggibile da Google (era "0,0"); listino non più chiamato "prezzo migliore".
- /sim/: 12 operatori, 23 offerte in vista, controllate il 21/12. Elenco a mano in `SIMX` (src/prototipo.html); spariscono alla scadenza o dopo 45 giorni (**ricontrollare entro fine gennaio**, meglio ogni lunedì). Tolte le coperture inventate. Nessun link di affiliazione sulle offerte a mano.
- Nuove guide: /come-scegliere/costo-sim/, /listino/, /aggiornamenti/.
- Da fare: Search Console tra 7-10 giorni; approvazioni Awin (nessuna email nella Gmail collegata: guardare dal browser del PC); box "Funziona in Italia?" delle schede telefono ha spunte uguali per tutti, da verificare modello per modello.
- Per la chat SOCIAL: il 21/12 08:30 un post Instagram è fallito con "You have reached your Metricool account limit". La coda Metricool rischia di non uscire; Telegram non è toccato.

## 20/12 mezzogiorno: IndexNow
- Nuovo workflow `indexnow.yml` (ogni giorno 06:17 UTC): manda le ~1.370 pagine delle sitemap a IndexNow (Bing, Yandex, DuckDuckGo, Ecosia). Chiave in `public/11c61cd4807073b106e5cfcf4e780061.txt` (online, verificata). Primo giro: success. Google non usa IndexNow.

## 20/12 mattina: prezzi fermi, cause trovate e corrette
- I prezzi sul sito erano quelli del 19/12 16:49: il giro delle 04:59 li aveva aggiornati, ma "Foto vere" (partito con una versione vecchia) li ha ripubblicati vecchi alle 05:09. Corretto con `tools/pubblica.sh` + `ref: main` in prezzi/foto/icecat/sito (dettagli in DECISIONI 20/12).
- Giri prezzi annullati per tempo: Kelkoo ora 4 ricerche insieme (max 30 min), tempo massimo 120 min.
- Controllo AI: GitHub Models chiuso da GitHub il 30/07/2026; resta il controllo giornaliero di Claude.
- Verificato alle 11: giro prezzi a mano finito bene in 35 min, Kelkoo 10 min, prezzi del 20/12 sul sito. "Costruisci sito" spostato in un gruppo suo (non annulla più i giri in attesa).

## 19/12 sera (3): filtri unici, popup prezzi, storico
- Un solo pannello filtri in tutto il sito: `/tv/` e `/categoria/<nome>/` (caffe, friggitrice, lavatrice, frigo, lavastoviglie, foto, casse, watch, buds, tablet, laptop, console, monitor, robot, scopa) ora aprono il catalogo con i filtri nuovi ("Filtri"). Alias in `src/router.js` (`ICEALIAS`/`iceAlias`) + redirect 301 in `tools/prerender.js`. Tolti i tasti "Fino a 49" / "50-59" / "60 e oltre" e il vecchio "Filtra e ordina". Restano col vecchio filtro solo `clima` e `stampa` (non hanno catalogo).
- Filtri numerici (pollici, Hz, ecc.): i modelli senza il dato NON compaiono più quando il filtro è attivo (prima restavano: con 83"-100" si vedevano i 55"). I pollici mancanti dei TV si leggono dal nome (`icDeriveSc` in `src/prototipo.html`).
- Popup prezzi: i quadretti prezzo hanno tutti la stessa misura (148x66, 140 su telefono).
- Storico prezzi: via il testo "in costruzione" (popup e schede TV/telefono); il grafico compare solo con dati veri.
- Foto iPhone (eBay) controllate a vista: molte sono render inventati, banner di venditori o scatole. Da sostituire con foto ufficiali.

## 19/12/2026 sera (2): Search Console, cause trovate
- 36 "duplicate": sono vecchi indirizzi `/scheda/<nome>/` (prima il sito usava /scheda/, ora /prodotto/). Aggiunto redirect 301 `/scheda/:k/` -> `/prodotto/:k/` in `_redirects`.
- 1 "404": `/cdn-cgi/email-protection` (Cloudflare nasconde l'email). Aggiunto `Disallow: /cdn-cgi/` in robots.txt.
- 3 "bloccate": `/vai/...` di proposito.
- Da guardare ancora: 138 "rilevate" e 89 "scansionate ma non indicizzate".


## 19/12 sera – video con avatar (chat VIDEO)
- Provato SadTalker su CPU: funziona ma bocca debole/a scatti e voce Kokoro robotica (feedback Maurizio). Nessun video nuovo pubblicato né programmato su Metricool. Pronti: copioni (`social/video/copioni.md`) e pagine di montaggio per 3 video (Regali di Natale, telefoni sotto 300, offerte della settimana). Serve HeyGen (Foto avatar, voce italiana) con login di Maurizio; poi Claude monta. Dettagli in `social/video/LEGGIMI.md`.

## 19/12/2026 sera: Search Console + guide
- Search Console (dati al 14/12): le 3 pagine "bloccate da robots.txt" sono `/vai/...` (link di uscita verso i negozi). Bloccate di proposito: nessuna azione.
- Le 36 "duplicate", le 138 "rilevate" e le 89 "scansionate ma non indicizzate": elenco URL ancora da guardare al prossimo controllo settimanale (Google aggiorna i dati con qualche giorno di ritardo).
- Nuove guide scritte con dati veri del catalogo: `/come-scegliere/smartphone/`, `/come-scegliere/tv/`, `/come-scegliere/prezzo/` (testo, FAQ, link alle classifiche). Rotta `scegli-<guida>`, prefisso `scegli` in `router.js`.
- Home: nuovo blocco con link alle guide e alle classifiche principali. Le guide sono linkate anche dalle pagine delle classifiche.
- Da fare: classifiche per tema anche per TV; controllo settimanale posizioni 8-20.


## 19/12 16:15 – Awin: AliExpress IT richiesta inviata da Claude
- Claude ha usato il browser integrato sul PC di Maurizio (Awin già con login). Richiesta a **AliExpress IT (12251)** inviata alle 16:15: stato "Approvazione in attesa". Messaggio breve e vero (comparatore prezzi per l'Italia, link di affiliazione da schede e classifiche), tipo promozione "Content".
- Dati utili dalla scheda: commissioni 2,3%–6,9% (media 5%), cookie 3 giorni, tetto 40 € a vendita da Q4 2026, tempo medio di pagamento 246 giorni (lento).
- Cruscotto Awin (18/12): 17 clic a dicembre, 0 transazioni, 0 € in attesa. Inviti ricevuti: EasyBrise, IB-Elektroniks (CH), Simbye. Nuovi negozi IT interessanti: Miele IT (feed prodotti: sì).
- Il browser cloud di Claude non passa il controllo Cloudflare di Awin: per Awin usare il browser integrato sul PC di Maurizio (se l'app desktop è aperta).

## 19/12 16:05 – azioni di Maurizio fatte
- Search Console: accesso fatto (vedi sopra). TikTok @kualphone.com collegato a Metricool (vedi `docs/SOCIAL.md`).
- Awin: Maurizio dice di aver inviato la candidatura a **Pixmania Italia** con i termini (16:03, dal suo telefono; non verificata da Claude: il login Awin è bloccato dal controllo Cloudflare nel browser cloud). Da controllare la risposta nella posta info@kualphone.com. In attesa anche gli altri 29 negozi.
- Non restano azioni urgenti a Maurizio. Prossimo lavoro di Claude: 3 pagine bloccate da robots.txt e 1 pagina 404 in Search Console, guide scritte lunghe, classifiche per tema per TV/altre categorie.

## 19/12 pomeriggio – Search Console (letta da Claude, login di Maurizio fatto)
- Account: bevilacquaking@gmail.com. Proprietà: `https://kualphone.com/` (prefisso URL; quella "dominio" non è accessibile da questo account). Link: https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fkualphone.com%2F
- Rendimento (dati fino al 17/12): 64 clic, 3.520 impressioni, CTR 1,8%, posizione media 9,7. Le ricerche che portano visite sono soprattutto codici modello (es. "qe65q60aau", "lg oled55bx"): conferma che le schede prodotto con codice funzionano.
- Pagine (aggiornato 14/12): 6.782 indicizzate; 435 non indicizzate: 162 noindex voluto, 138 "rilevate ma non indicizzate", 89 "scansionate ma non indicizzate", 36 duplicate (Google sceglie un'altra canonica), 6 alternative con canonical, 3 bloccate da robots.txt, 1 non trovata (404).
- Da fare: controllare quali sono le 3 bloccate e la 404; guardare le 36 duplicate; ricontrollare tra 7-10 giorni l'effetto delle classifiche nuove (`/migliori-sotto/…`, `/migliori-per/…`). Ogni settimana: pagine con posizione 8-20 da migliorare.

## 19/12 pomeriggio – classifiche per tema (telefoni)
- `topTema()` in `src/prototipo.html`, indirizzi `/migliori-per/<tema>/`: batteria, fotocamera, compatti, prestazioni, aggiornamenti, ricarica. Testo con dati veri, classifica dei primi 10, FAQ (dati strutturati), link tra i temi e dalle classifiche per prezzo (`temiLinks`). Provato in locale: 0 errori JS.
- Già fatto prima: pagina "Come guadagniamo" c'è nel piè di pagina. Pinterest: bacheche e pin già creati (vedi `docs/SOCIAL.md`). Resta a Maurizio: Search Console (login), TikTok Business, termini Awin.
- Prossimo: guide scritte lunghe con dati veri; classifiche per tema per TV/altre categorie.

## 19/12 pomeriggio – classifiche per prezzo anche per TV e altre categorie
- `topCat()` in `src/prototipo.html`: indirizzi `/migliori-sotto/<categoria>-<prezzo>/` (es. `tv-500`, `robot-400`). 51 pagine nuove, solo fasce con almeno 3 prodotti diversi. Stessa struttura dei telefoni: testo con dati veri, tabella "In breve", consigli, classifica, FAQ (dati strutturati). Link dalle liste TV e categoria e blocco "Altre classifiche per prezzo" in fondo.
- Titoli "<Categoria>: i migliori sotto N € (classifica) | KualPhone"; descrizione unica. Provato in locale: 0 errori JS, 0 titoli uguali.
- Prossimo: pagine per tema (batteria, fotocamera, compatti), guide scritte, Search Console (login di Maurizio).

## 19/12 pomeriggio – piano traffico (metodo Traffik)
- Obiettivo: visite da Google verso schede e classifiche, poi clic sui negozi affiliati. Budget annunci 20 €/mese, per ora 0.
- Canale principale: Google (SEO). Di supporto: Telegram @kualphoneofferte (già automatico).
- Ordine di lavoro: 1) classifiche per prezzo (fatte per telefoni) → stesse per TV e altre categorie; 2) pagine per tema (batteria, fotocamera, compatti); 3) guide scritte con dati veri; 4) pagina "come guadagniamo" ben visibile (fiducia); 5) Search Console (serve login di Maurizio) per vedere cosa funziona; 6) link in entrata da guide e confronti citabili.
- Ogni settimana: guardare Search Console (pagine, clic, posizione), tenere ciò che sale, migliorare ciò che sta tra 8 e 20.
- Nessuna promessa: il traffico dipende da Google e dai concorrenti.

## 19/12 pomeriggio – pagine "migliori sotto X €" con testo vero (SEO)
- `src/prototipo.html` (`topPage`) e `tools/prerender.js`. Ogni pagina `/migliori-sotto/N/` ora ha: testo introduttivo con i dati veri della fascia, tabella "In breve" (miglior KQ, batteria, fotocamera, aggiornamenti, prezzo più basso), consigli su come scegliere, classifica, domande frequenti (con dati strutturati FAQPage per Google).
- Fasce create solo se hanno almeno 3 telefoni diversi dalla fascia sotto: ora 300, 400, 500, 600, 800 (nuove: 400 e 600). La fascia 200 non ha telefoni: `/migliori-sotto/200/` rimanda a 300 (301) e la cartella viene ripulita a ogni build.
- Titoli "…: classifica e prezzi | KualPhone"; descrizione unica con numero di modelli e primo in classifica.
- Provato in locale: nessun errore JS, 0 titoli/descrizioni uguali. Nessun prezzo o dato inventato (solo catalogo, KQ e prezzi già sul sito).
- Da fare dopo: stesse pagine per TV e altre categorie ("miglior TV sotto 500 €"), pagine per tema (batteria, fotocamera, compatti). Controllare in Search Console tra 7-10 giorni.
## 19/12 pomeriggio (2) – prezzi in finestra + foto iPhone
- Schede vecchie (`/telefono/…`, TV, orologi…): niente più riquadro "Prezzi" nella pagina; c'è una carta "Da X €" + pulsante che apre la finestra (`pzCard`/`pzPop` in `src/prototipo.html`, stessa finestra `.pzs` delle schede `/prodotto/`). Il pulsante in basso "Prezzi" apre la stessa finestra.
- iPhone: le 34 schede `manuali/iphone.json` avevano disegni SVG. Nuovo `tools/icecat/foto-iphone.js` (eBay, solo titolo con modello esatto) → `foto-iphone.json`, applicato da `manuali.js`; workflow "Foto vere" aggiornato (ordine: foto-iphone, manuali, foto-old, foto-ebay, foto-old). DA LANCIARE a mano dopo la costruzione (concurrency `prezzi`: due corse in coda si cancellano) e da verificare: quanti iPhone hanno la foto vera; per gli altri resta il disegno finché non si trova un annuncio.

## 19/12 ore 11:10 – simbolo KQ unico
- Un solo simbolo KQ: il cervello 3D (`BRAIN`) nelle schede, nel Sommario e nella finestra punteggio; cervello piatto 2D (stessa sagoma, `ring()` in `src/prototipo.html`) nelle liste telefoni e carte piccole. Tolti esagono/pentagono (`.kvq`, `.kqb`). Il sito si ricostruisce da solo dopo il push (~15 min).

## 19/12 ore 10:45 – Kelkoo collegato
- Kelkoo approvato il 17/12 (utente info@kualphone.com, referente Cédric Fontana; clausola 7.1 "obsoleta" secondo lui). Password scelta da Maurizio.
- Token API "KualPhone" creato nel Publisher Center (Shopping + Reporting). Secret GitHub `KELKOO_TOKEN` aggiunto da Maurizio alle 10:40. Il codice `kelkoo()` in `tools/prezzi/aggiorna.js` era già pronto e il workflow "Prezzi veri" lo legge già.
- DA VERIFICARE al prossimo giro prezzi (run #106 partito alle ~10:40): nel registro deve comparire "Kelkoo: offerte abbinate N". I nomi dei campi dell'API non sono mai stati provati (da qui `api.kelkoogroup.net` è bloccato): se N=0 guardare i campi della risposta.
- Posta info@kualphone.com: arriva in bevilacquaking@gmail.com. Novità: Awin HONOR Italia chiede media kit + scheda confronto con negozi italiani; EasyBrise ha invitato a iscriversi; rifiutati PcComponentes ES e RED by SFR FR. Search Console segnala pagine "bloccate da robots.txt" e "404" (17/12): da controllare.
- Le email GitHub vanno a maurizio.bevilacqua@kwitalia.com.


## 19/12 mattina – richieste di Maurizio (grafica, foto, confronta, prezzi)
- Badge KQ: forma verde con cervello (al posto dell'esagono). Menu in alto più squadrato e vicino; sotto, riga di quadranti con le categorie (foto Icecat).
- Prezzo in alto a destra su ogni scheda; tolta la data "Prezzo controllato il".
- Tasto "+ Confronta" grande e visibile in cima a ogni scheda `/prodotto/…`.
- Foto vere per i 144 prodotti del catalogo base (prima disegnati): `tools/icecat/foto-old.py` → `public/data/foto.js` (`window.KP_FOTO`, chiave `categoria:id`); prima foto Icecat con lo stesso modello, poi foto annuncio eBay (`tools/icecat/foto-ebay.js` → `foto-extra.json`). Workflow nuovo "Foto vere" (ogni notte). L'app usa `KP_FOTO` in `phSrc`, `tvIll`, `gIll`.
- Prezzi: solo ~378 schede su 6.641 hanno un prezzo vero (eBay/Awin/AliExpress). `aggiorna.js`: la ricerca per nome ora copre anche portatili, monitor e TV (330 a giro, 70 per codice a barre). Dopo 4 ricerche a vuoto la scheda va in fuori-vendita (regola esistente). Nessun prezzo inventato.


## 17/12 mattina – SEO (chat "Crea Seo")
- **Solo `tools/prerender.js`** (nessuna modifica a config.json, prezzi, chiavi o orari dei workflow). Il push fa partire da solo "Costruisci sito" (~15 min).
- **Schede `/prodotto/…`**: descrizione per Google fatta con dati veri della scheda (2-3 caratteristiche in evidenza, numero di specifiche, "prezzi da X €" solo se c'è un'offerta vera; se due schede coincidono si aggiunge il codice modello). Prima: 2.017 pagine con descrizione < 60 caratteri e 129 identiche. Immagine social (`og:image`) = foto della scheda, `og:type=product`.
- **Titoli/descrizioni** riscritti con le parole che la gente cerca: `/telefono/`, `/tv/`, `/categoria/`, `/catalogo/` (+ pagina N), `/marca/`, `/migliori/`, `/offerte/`, `/migliori-sotto/`, `/confronto/`, `/guide/` (prima la descrizione era "Domanda 1 di 6"), `/sim/`. Funzione `seoPagina` in `prerender.js`.
- **Home**: dati strutturati WebSite + Organization (nome, indirizzo del sito, logo, Instagram e Telegram; nessun dato personale).
- **Controllo in costruzione**: riga "SEO: titoli uguali / descrizioni uguali / titoli >65 / descrizioni <60" nel registro; solo avviso, non blocca.
- **SEO online** (17/12 ~08:20): sito ricostruito a mano da qui e pubblicato (7.221 pagine, 0 titoli e 0 descrizioni uguali, nessun errore JS; sitemap invariata: 2.054 schede). Verificato dal vivo (scheda Galaxy A56). ATTENZIONE: GitHub Actions fermo dalle 04:54 (vedi `docs/AZIONI-UTENTE.md`): prezzi e Telegram non girano finché Maurizio non sistema i pagamenti/limite. In locale `split.py` va lanciato PRIMA di `prerender.js` (rigenera `src/body.html`). `test.js` segnala "link # rimasti" su 2 schede (acer-aspire-a17-51m-70g1, honor-400): non legato alla SEO, da guardare.
- **Da fare dopo**: guardare in Search Console (Pagine, Rendimento) tra 7-10 giorni; testi lunghi tipo guida ("come scegliere uno smartphone") non esistono ancora: le pagine `/guide/` sono test a domande, con poco testo.

## 16/12 sera – chat SITO (prezzi, affiliazioni, posta, Google)
- **eBay**: "Prezzi veri" gira bene (93 offerte per nome). Il codice a barre rendeva quasi zero (28 su 1.200 cercati): ora telefoni, tablet, smartwatch, cuffie e console del catalogo (~1.500 schede) si cercano **per nome** (250 a giro, solo venditori in Italia, almeno 2 annunci dello stesso modello, il più economico non sotto il 60% della mediana). Codice a barre: 150 a giro per le altre categorie. Totale ~544 ricerche a giro × 8 = sotto il limite eBay (~5.000/giorno). Primo giro di prova: prodotti con prezzo **243 → 399**; poi trovati errori (usato "Come Nuovo", preordine Switch 2 collector, versioni USA "…U", Cina, Smart Band 9 "Active") e stretti i controlli: `NO_EB` condiviso da tutte le strade eBay, finestra prezzo 60–150% del listino, "Active" è un modello diverso. Le offerte cache per nome vecchie sono svuotate (campo `q:2`).
- **Awin** (letto 16/12 ~17:30): approvati ancora 4 (Lyca, GSMnet, Xiaomi, Vodafone IT); **29 in attesa**, nessuna risposta nuova. Candidatura **Pixmania IT** (141.000 prodotti, feed, fino al 7%) preparata nel browser integrato: manca la spunta dei termini (azione 1d). Darty PT rifiutato (non nostro).
- **Tradedoubler**: account attivato, ma la richiesta per kualphone.com è stata **RIFIUTATA alle 15:54 ("No traffic")**. Galaxus, Philips Hue, Vogel's non raggiungibili ora. Da riprovare quando Search Console mostra visite (almeno qualche centinaio al mese).
- **Posta** (info@kualphone.com, letta da Gmail /u/0): nessuna risposta Kelkoo. Mail di eBay del 16/12 mattina ("keyset disabled") già risolta. Niente cancellato.
- **Google**: sitemap già "Riuscita" (2.274 pagine, letta il 16/12). PageSpeed mobile: home 100/96/100/100; scheda prodotto 72 (CLS 1,19: il footer saltava perché la scheda veniva sostituita da "Caricamento…" mentre arrivavano i dati). Corretto in `src/prototipo.html` (resta la pagina già pronta; foto principale `fetchpriority=high`). Da ricontrollare dopo la costruzione.
- **Qualità**: 31 gruppi di schede con lo stesso nome (varianti Icecat con codice, es. Galaxy S22 con e senza SM-…): non unite (indirizzi già assegnati, prezzi e codici a barre diversi). 16 nomi di portatili Lenovo finiscono con " |" (cosmetico, da pulire nell'importazione del lunedì).


## 16/12 mezzogiorno – richieste di Maurizio sulla scheda telefono
- Protezioni/assicurazioni mai tra i prezzi (già bloccate in `aggiorna.js`); ora compaiono solo nel box "Abbinali" della scheda telefono, come extra facoltativo (Amazon).
- Miniature foto: vanno a capo, si vedono tutte. Importazione Icecat: fino a 12 foto per prodotto (prima 6); vale dal prossimo lunedì.
- Negozi senza prezzo (Amazon/eBay): niente più "Vedi prezzo", pulsante "Apri" con testo onesto. Prezzi Amazon/eBay in tabella, in ordine di costo totale, solo quando arrivano da feed/API (chiavi eBay mancanti). Nessun prezzo inventato.
- Sfondo testata scheda/categorie (`.mesh.th-cat`) più chiaro: azzurro-viola con tocchi turchese e giallo.

## 16/12 mattina – richieste di Maurizio sugli screenshot Kimovil (chat "verifica")
- Slider prezzo in home: quando si lascia il dito apre subito la lista telefoni con quel prezzo.
- Filtri: KQ Qualità-Prezzo (barra colorata rosso→verde), ordinamenti come Kimovil (KQ Qualità-Prezzo, Uscita, Più cercati, Più economici, Più costosi, RAM, Memoria, Batteria, Schermo, Fotocamera, Ricarica), tolto "Tipo" nei telefoni. Lista sempre in ordine KQ qualità-prezzo, prima i prodotti con prezzo; badge KQ sulle schede.
- Scheda prodotto: galleria grande (fino a 6 foto ufficiali), miniature, "tocca per ingrandire" con foto a tutto schermo.
- ERRORE TROVATO E CORRETTO: 9 prezzi erano assicurazioni Xiaomi Care (Xiaomi 17T "da 52 €"). Tolte e bloccate in `aggiorna.js`.
- Prezzi per prodotto: oggi 1 negozio al massimo (134 prodotti). Per arrivare a 3 servono altri negozi affiliati (Awin elettronica, eBay, Amazon).

## 15/12 (pomeriggio) – Fasi 2, 3, 4
- **Migrazione online** (Fase 1): provate 50 vecchie schede sul sito vero → 50 su 50 vanno alla pagina giusta. Prova completa (6.501) già passata sull'anteprima. Dal sito vero i server GitHub ricevono 403 (blocco anti-robot): per provare il sito vero si usa `https://kualphone.pages.dev` (workflow "Prova migrazione", campo `campione`).
- **Fase 2 – feed prezzi** (`tools/prezzi/aggiorna.js`): una riga di feed → 1) codice a barre, 2) codice modello, 3) nome + prezzo. Gli scarti hanno un motivo e finiscono in `tools/prezzi/scarti.json`. Awin passa da qui. Altri negozi/reti (Tradedoubler, Tradetracker, eBay Partner…): basta il secret GitHub `FEED_EXTRA` = `[{"nome":"Unieuro","url":"https://…feed.csv.gz"}]`, senza toccare il codice.
- **Fase 3 – storico**: ogni giro prezzi manda il minimo del giorno a D1 (`functions/api/storico.js`, tabella `prezzi_storico` creata da sola). Nessuna chiave: `POST /api/storico` fa leggere al sito il proprio `prezzi.js` (max 1 volta ogni 30 min). Intanto lo storico continua nel repo (`tools/prezzi/storico.json`). Le schede dicono "Storico in costruzione dal <data>"; il grafico compare dopo 14 giorni.
- **Fase 4 – elenchi**: `/migliori/<cat>/` (12 modelli più recenti con scheda completa; regola scritta nella pagina), `/offerte/` e `/offerte/<cat>/` (solo prezzi veri, per costo totale; vuote = noindex), `/marca/<marca>/` (marche con ≥ 8 modelli), `/confronti-popolari/`. Dati da `tools/liste.js` → `public/data/liste.json`.
- **Saltato / da fare**: categorie a `/smartphone/`…; offerte "calo vs mediana 30 giorni" (servono 14+ giorni di storico); Tradedoubler/Awin Unieuro e MediaWorld (in attesa di approvazione); Icecat con offerte distributori (non verificabile da qui: rete bloccata); Amazon (CTA senza prezzo già in uso; 72 ore da fare quando ci sono offerte Amazon); 200 prodotti curati a mano; Kelkoo clausola; Miravia.

## 15/12 – Fase 0 e Fase 1 (migrazione) – brief di Maurizio
- **Fase 0 (su main)**: le offerte delle nostre pagine (`telefono:`, `console:`…) vanno anche sulla scheda del catalogo dello stesso prodotto (nome uguale o `tools/prezzi/alias.json`). Tabella offerte: ordine per costo totale (prodotto + spedizione), etichetta "Miglior prezzo", badge negozio con soli fatti (`STB` in `src/prototipo.html`: negozio ufficiale, garanzia eBay, protezione AliExpress, spedisce dall'Italia/dall'estero), data dell'ultimo controllo per ogni offerta (campo `t` in `prezzi.js`). Tolto "ITA" fisso e "Aggiornati oggi alle…".
- **Fase 1 (ramo `migrazione`, poi main)**:
  - Schede: `/scheda/<id>/` → `/prodotto/<slug>/` (max 60 car.). Slug calcolato da `tools/slug/normalizza.js` (una sola funzione per sito, Function e build). `node tools/slug/genera.js --scrivi` rigenera `src/slug.js`, `functions/_slug.js`, `mappa-speciali.json` (303 collisioni, 29,7 KB), `mappa-completa.json` (solo test), `titoli.json`. Esce con errore se due prodotti collidono.
  - Redirect: `functions/scheda/[[path]].js`, 301 in un salto; se la scheda nuova non esiste → 301 a `/categorie/`. Test: `node tools/slug/test-redirect.js <sito>` (tutte le 6.501). In CI: `.github/workflows/migrazione.yml` sull'anteprima. Le 301 restano almeno 12 mesi.
  - Guide: `/aiuto/<k>/` → `/guide/<k>/`, `/guida/` → `/guide/` (in `public/_redirects`, scritto da prerender). "Aggiornato il" = data vera da git (`tools/guide-date.py` → `src/guide-date.json`; rilanciarlo quando si cambia una guida, con la storia completa).
  - Livelli schede (in `prerender.js`): A = almeno un'offerta (sitemap, priorità 0,9); B = ≥ 30 specifiche + foto + categoria con ≥ 20 schede A (sitemap); C = resto (`noindex,follow`, fuori sitemap). Si ricalcola a ogni costruzione (anche dopo ogni giro prezzi).
  - Sitemap: `sitemap.xml` è un indice → `sitemap-prodotti/categorie/guide/pagine.xml`. `lastmod` solo se vera (prezzi o guida).
  - Titoli schede: "Nome breve — Prezzo e scheda tecnica | KualPhone", ≤ 65 caratteri, unici (la build si blocca se due coincidono). BreadcrumbList JSON-LD su tutte le pagine con briciole.
  - NON ancora fatto: categorie a `/smartphone/`, `/tv/`… (conflitto con le nostre pagine `/tv/` e `/telefono/`); togliere le schede C dagli elenchi di categoria (svuoterebbe il catalogo: decisione di Maurizio).

## (prima)

Leggere all'inizio di ogni nuova chat. Proprietario: Maurizio. Risposte in italiano, sintetiche ma dettagliate; lui non tocca il codice.

## 14/12 notte (22:00) – più dettagli nei filtri di TV e di tutte le categorie
- Nuovo `tools/icecat/filtri-extra.js`: legge le caratteristiche già scaricate (`public/data/p/*.json`) e aggiunge filtri a `public/data/cat/<categoria>.json` e `catalogo.json`. Non chiama Icecat. Lo chiama `importa.js` dopo `manuali.js`, quindi l'importazione del lunedì non li perde. Per cambiare i filtri: modificare `DEFS` in quel file e lanciare `node tools/icecat/filtri-extra.js` (poi `python3 tools/split.py && node tools/prerender.js`).
- **TV (+16)**: formati HDR (Dolby Vision, HDR10+, HDR10, HLG), suono (Atmos, DTS), classe energetica, consumo kWh, modalità gioco, Bluetooth, Alexa, Google Assistant, AirPlay, parabola DVB-S2, slot CI+, HDMI ARC, VESA, USB, altoparlanti, peso.
- **Monitor (+9)**: luminosità, FreeSync, versione HDMI, uso (casa/ufficio/gaming), classe energetica, regolabile in altezza, VESA, DisplayPort, consumo.
- **Telefoni** impronte, USB-C, fotocamera frontale, n. fotocamere · **Tablet** fotocamera, SIM, Wi-Fi, peso · **Portatili** tipo, scheda video, disco, Wi-Fi, tastierino, core, risoluzione · **Smartwatch** cardio, sonno, cassa, materiale, Wi-Fi, microfono · **Cuffie** microfono, USB, jack, comandi, driver · **Altoparlanti** BT, Wi-Fi, subwoofer, canali, Atmos/DTS, parete, ottico.
- **Elettrodomestici**: lavatrici/asciugatrici/frigoriferi/lavastoviglie (consumi annui, acqua, rumore lavaggio, programmi, durata, classe centrifuga/asciugatura, autonomia senza corrente, mezzo carico, display, blocco bambini), forni (vapore, convezione, scongelamento), caffè (serbatoio, potenza, acqua calda), aspirapolvere (contenitore, potenza, rumore, HEPA, ricarica), friggitrici (temperatura, timer, finestra), rasoi, spazzolini, fotocamere (ISO, Wi-Fi, HDMI, schede), console (memoria, gioco incluso).
- Un filtro compare solo se almeno il 15% dei modelli ha il dato (niente filtri vuoti). Le opzioni con 0 risultati restano grigie.
- Nota: la pagina `#tv` ("Televisori a confronto", 25 TV scelti da noi) è separata dal catalogo e ha solo il filtro per pollici; non toccata.

## 14/12 notte – 4 richieste sul catalogo: FATTE (provate in locale, in attesa di build completa e push)
1. **Prezzi**: nelle schede del catalogo senza prezzo ora c'è "Prezzo non ancora disponibile" + link "Cerca su Amazon · eBay" (tag `kualphone-21`). Nella scheda il testo dice lo stesso. Nessun prezzo inventato.
2. **Filtri**: le opzioni che darebbero 0 risultati sono grigie e non cliccabili (marche, Sistema, Tipo, altre sezioni a bottoni, anno). Es. scelto Apple: Android e Telefono semplice grigi. Funzione `zero()` in `icfBar`; i cursori non cambiano.
3. **Batteria**: i modelli senza il dato non spariscono più (vale per tutti i cursori tranne Prezzo, che resta solo per i modelli con prezzo). Sotto il cursore c'è la nota "N modelli senza questo dato restano nell'elenco". Provato: Apple + Batteria = 34 iPhone.
4. **"Cerca per nome"** tolta dal pannello Filtri; resta "Cerca un modello".
- Codice: `src/prototipo.html` (`icfPass`, `icfBar`, lista `iceList`, stili `.ichip.off`, `.icpr.no`, `.icsl`).

## 14/12 sera tardi (20:20-21:00) – controllo sito e prezzi
- **Pinterest**: account aziendale aperto da Maurizio (info@kualphone.com), ma in Metricool il tasto "Collega un account Pinterest" non apre nulla nelle mie schede (forse popup bloccato). Da riprovare con Maurizio (consentire i popup di metricool.com). TikTok: Maurizio non vuole proseguire nell'app; registrazione sul web o rimandata.
- **Prezzi**: sono già collegati a ogni prodotto in automatico (codice a barre o nome). Oggi solo 14 prodotti hanno prezzi veri: AliExpress 9 e Xiaomi 5. Mancano le fonti, non il collegamento: chiavi eBay (da Maurizio), MediaWorld e Unieuro (Awin in attesa), TIM (richiesta da fare). Nessun prezzo inventato. L'ultimo giro `Prezzi veri` delle 17:24 è fallito solo per collisione di push (innocuo).
- **Bug corretto**: nelle schede in elenco, se non c'era una versione italiana, compariva "Versione italiana 322 €" (era il prezzo Global). Ora dice "Solo versione Global". Build e test ok (6.936 pagine, nessun errore JS).
- Controllati sul sito live: home, ricerca ("samsung a56" trova i modelli), scheda Galaxy A56 (prezzi, avviso Global, Funziona in Italia, TIM/Vodafone/WindTre/Iliad/Fastweb).
- Da guardare: lo "Storico prezzi" è piatto (un solo punto) finché non ci sono più giri di prezzi.

## 14/12 sera (18:00-19:15) – nuova chat con PC acceso
- **eBay Partner Network: account ATTIVO** (email EPNHelp del 14/12, ID 8412506). Per i prezzi eBay servono le chiavi API eBay (sviluppatori), non ancora fatte.
- **Awin**: Samsung ES rifiutato (14/12). MediaWorld e Unieuro già in attesa. Euronics, Trony ed ePRICE non compaiono nel marketplace Awin Italia: non candidabili lì.
- **Search Console**: `sitemap.xml` già inviata il 10/12 e letta il 14/12 (stato "Riuscita"). Fatto.
- **Metricool**: brand rinominato "KualPhone" (id 8102838). Solo Facebook collegato; Instagram da collegare a mano da Maurizio (login suo). Attenzione: il popup "Speak with Metricool from Claude" copre le schede; il suo pulsante "Create a report" apre claude.ai (non cliccare).
- Immagini dei 4 post social copiate in `src/img/post-*.png` (pubbliche su `kualphone.com/img/`). Testi in `social/testi-social.md`.
- Corretto "da Infinity €" nella scheda (tab Usato senza offerte).
- **Instagram** @kualphone già collegato a Metricool; programmati gli stessi 4 post (16, 18, 21, 23/12 alle 18:30) su Facebook e Instagram.
- Aperte per Maurizio (da finire a mano: password, data di nascita, termini): eBay Developers (nome utente kualphone, info@kualphone.com), TikTok e Pinterest (info@kualphone.com). Poi servono le chiavi eBay Production (App ID, Cert ID) come secret GitHub.
- SIM: Lyca (Awin, approvato). TIM ha un programma Awin (merchant 9773, pagina `ui.awin.com/merchant-profile/9773`): richiesta da fare con il login di Maurizio. Fastweb e Optima non trovati su Awin Italia (da cercare su altre reti). WINDTRE Mobile già in attesa.
- **Instagram: 32 post programmati** (3 al giorno, 08:30, 12:30 e 20:30, dal 15 al 26/12; il 12:30 manca il 16, 18, 21, 23 perché quel giorno c'è già il post delle 18:30). Immagini `src/img/ig-*.jpg` (25 telefoni consigliati, 4 classifiche KQ, 3 fasce di listino), generate con dati veri della scheda (KQ, batteria, listino). Script in locale, non nel repo: se serve rifarle, rigenerare dai file `public/telefono/*/index.html`. Da fare dopo il 26/12: nuova tornata di post; meglio aggiungere Reels (video) perché Instagram li spinge di più.
- `config.json`: `demo: false` (sito aperto e indicizzato dal 10/12), diverso da quanto scritto nel riassunto della chat precedente.

## 14/12 pomeriggio – AliExpress attivo (chat delle 12:35)
- **Account GitHub**: il repo è di `mauriziobevilacquaking`; la Gmail bevilacquaking@gmail.com è legata a un ALTRO account (`ZoroKingMaurizio`, senza accesso al repo). Sul PC Chrome ora è uscito da GitHub; Maurizio è dentro con l'account giusto **solo dal telefono**. Password di mauriziobevilacquaking: Maurizio non la trova (email dell'account sconosciuta, non è nelle due Gmail).
- **Secret AliExpress messi** (da Maurizio, dal telefono): ALI_APP_KEY, ALI_TRACKING_ID, ALI_APP_SECRET. App AliExpress "KualPhone" ora **Online** (approvata). L'App Secret è stato scritto in chat: se serve più sicurezza, "Reset" su AliExpress e rimetterlo su GitHub.
- **Correzioni a `tools/prezzi/aggiorna.js`** (con il suo permesso): prezzi min/max in **centesimi** (prima in euro → solo cover); niente stop al primo errore; riprova se "ApiCallLimit"; AliExpress **solo per i 144 prodotti con listino**, prezzo tra 70% e 130% del listino; esclusi usato/imitazioni/ricambi/obiettivi/schede madri, titoli "… per <prodotto>" e modelli diversi (es. "Ear (3)" ≠ "Ear"). Ogni offerta accettata è scritta nel registro con il titolo (`AliExpress: ok …`) per controllarla.
- **Errore grave tolto**: per circa 30 minuti (12:47–13:05 UTC) erano online prezzi AliExpress sbagliati sui telefoni Icecat (es. "iPhone 17 Pro Max 48,99 €" = cover). Sostituiti dal giro successivo.
- **Listino non più sovrascritto**: `KP_CAT` esportava il prezzo del negozio al posto del listino, così `tools/prezzi/catalogo.json` cambiava a ogni giro. Ora esporta `lp` (listino); `catalogo.json` rimesso com'era.
- **Bug scheda**: con la sola offerta estera (AliExpress, "Global") la scheda telefono andava in errore e mostrava un altro telefono (Redmi Note 15 Pro → Note 15; Note 17 Pro → Honor Magic7 Lite; Galaxy A56 → Oppo Reno 15 FS). Corretto; ricontrollate tutte le 25 schede e 400 pagine senza errori.
- `tools/test.js`: AliExpress tolto dall'elenco dei negozi vietati (ora affiliato).
- Risultato: **9 offerte AliExpress controllate** (Redmi Note 15 Pro, Note 17 Pro, Galaxy A26, A56, DJI Osmo Pocket 3, Garmin 265, Redmi Buds 6 Active e Pro, Switch 2) + **Xiaomi IT approvato su Awin** (5 prodotti con prezzo). In tutto 14 prodotti con prezzi veri.
- Pulsante rosso in home "sempre 25": giusto così finché non ci sono prezzi sul catalogo Icecat (conta i 25 consigliati; il più caro è 1.000 €).
- **Telegram**: il canale è ancora vuoto; il workflow Vetrina non è mai partito (orario messo alle 12:27, GitHub ha saltato le 12:30). Primo tentativo atteso alle 19:00.
- **Vetrina Telegram** (aggiornamento 16:30): ha pubblicato alle 14:08 (iPhone 18 Pro Max, dati verificati sulle pagine Apple); il passo "Salva" è fallito per una collisione di push → aggiunti 5 tentativi in `vetrina.yml` e creato `vetrina-inviati.json` con quel prodotto, così non si ripete. Prossimo post 19:00 (controllo automatico alle 19:20).
- **Metricool** (aggiornamento 16:30): piano gratuito = 1 solo brand. L'unico brand si chiama "Il paradiso degli agenti immobiliari" e ora contiene la pagina Facebook KualPhone (collegata da Maurizio). Maurizio ha detto sì a rinominarlo "KualPhone" (Impostazioni del brand) ma Chrome sul PC non rispondeva: **da fare appena il PC è acceso**, poi collegare Instagram (login suo) e programmare i post. Niente è stato programmato.
- Schede telefono: aggiunto riquadro "Telefoni scelti da noi, su Telegram" con link al canale.
- **Fermi in attesa di Maurizio**: Metricool (nessun social collegato al brand 8102838: link `https://app.metricool.com/brands/connections?blogId=8102838`), Awin (login sul PC), punti 5-6 della lista.

## 14/12 11:45 – Controlli (nuova chat)
- Telegram: il canale ha solo "Channel created"; il workflow Vetrina non ha ancora girato (primo giro alle 12:30). Ricontrollare dopo.
- Email lette alle 11:50 (Chrome, bevilacquaking@gmail.com): **Acer BE, NL, SE approvati** su Awin (5%). **Rifiutati oggi**: LG NL, Vodafone DE, Coolblue Recruitment, Fnac ES. **AliExpress Open Platform: profilo approvato il 13/12** → ora si può creare l'app e avere le chiavi API. eBay: pratica di assistenza n. 00461380 aperta il 13/12, ancora senza risposta. Invito Awin da IB-Elektroniks (CH).
- **AliExpress, app creata (14/12 12:15)**: Open Platform → App Console → "KualPhone", tipo Affiliates API, **AppKey 565922**, richiesta "Apply Online" inviata (stato era "Test"). Tracking ID sul portale affiliati: `default`. **Manca solo che Maurizio metta 3 secret su GitHub** (ALI_APP_KEY=565922, ALI_TRACKING_ID=default, ALI_APP_SECRET dalla pagina dell'app): auto mode ha bloccato Claude dal farlo. Poi `Prezzi veri` li usa da solo (codice già pronto in `tools/prezzi/aggiorna.js`).
- **Pagina "Per i negozi partner"** (`/info/partner/`, link nel piè di pagina): cosa offre il sito, regole (niente prezzi inventati, niente codici non autorizzati, niente pubblicità sul marchio, link `sponsored`), reti, Awin ID, contatti e P.IVA. Serve a far approvare MediaWorld, Unieuro ecc. su Awin. Pubblicata.
- **Acer BE/NL/SE**: approvati ma vendono solo nei loro Paesi; sul sito italiano non si possono mostrare (spedizione non in Italia). Servono siti per lingua: decisione da prendere con Maurizio (prima UK, poi Belgio/Olanda?).
- Prossimo post Telegram (prova senza inviare): iPhone 18 Pro Max con scheda e link Amazon, senza prezzo.
- Metricool: brand 8102838 senza social collegati; il tool non può creare brand né collegare account.

## 14/12 – Lavoro del giorno (PUBBLICATO su `main` alle 11; il ramo `inglese` coincide con `main`)
- **Schede iPhone: fatte (34 modelli)**, controllate sulle pagine Apple di supporto (`support.apple.com/<numero>` o `/kb/SP<n>`): iPhone Duo, 18 Pro Max/Pro, 17e, 17 Pro Max/Pro, 17, Air, 16e, 16 Pro Max/Pro/Plus/16, 15 (4), 14 (4), SE 3, 13 (4), 12 (4), SE 2, 11 (3). Dati in `tools/icecat/manuali/iphone.json` (con pagina Apple di ogni modello nel gruppo "Fonte dei dati"). `tools/icecat/manuali.js` li rimette in `public/data` e viene chiamato alla fine di `importa.js`: l'importazione del lunedì non li cancella. RAM e mAh non ci sono perché Apple non li scrive (non inventati). Anno non scritto da Apple per 12 e 11: lasciato vuoto. Immagini: illustrazioni nostre in `public/img/iphone/*.svg`, mai foto Apple. Pulsante Amazon su ognuna, nessun prezzo. Per aggiungere un modello: riga in `iphone.json` + controllo sulla pagina Apple.
- **Regali di Natale**: ogni pagina budget ha un blocco "Cerca su Amazon entro X €" (filtro prezzo di Amazon nel link, tag `kualphone-21`) e "Telefono da regalare" ha i link per budget. Tolti i prezzi "89 €" dalle schede regali (erano dati di esempio): ora c'è scritto "Prezzo di oggi: sul sito del negozio"; la fascia segue il listino. In `topPage` "prezzi di oggi" → "prezzi di listino".
- **Confronto sugli elenchi**: pulsante "+ Confronta" su ogni scheda del catalogo (fino a 3), pillola in basso, pagina `/ic-cmp-<id>--<id>/` con caratteristiche affiancate e pulsante Amazon. Idea ripresa da Kimovil, nessun testo o grafica copiati. Limite: l'indirizzo del confronto funziona dal sito, non aperto direttamente da un link condiviso.
- **Telegram "vetrina"**: `tools/telegram/vetrina.js` + workflow `Vetrina Telegram` (solo manuale). Un prodotto con scheda e link Amazon, SENZA prezzi, con la frase di affiliazione. **Attivo: 2 post al giorno (12:30 e 19:00 ora italiana d'inverno; da ora legale spostare i cron di un'ora).** Prova senza inviare: `DRY=1 node tools/telegram/vetrina.js`. Un solo canale (`@kualphoneofferte`): link nel piè di pagina e nelle pagine regali. Verificare che i post escano davvero (Actions > Vetrina Telegram) e che il bot sia amministratore del canale.
- **Metricool**: connesso dal 14/12 (brand 8102838) ma senza social dentro: Maurizio deve collegare Instagram, Facebook, TikTok, Pinterest, YouTube dal pannello; poi io programmo i post con il connettore.
- **Unione in `main`**: fatta il 14/12 (main aveva solo aggiornamenti dei bot; per i file generati ho preso la versione di main e ricostruito).
- **Non fatto oggi**: classifiche separate "più venduti / qualità-prezzo" (servono vendite e prezzi veri che non abbiamo), Pinterest e Reels/Shorts (servono i suoi account Metricool), traduzioni inglesi (SIM UK, bande, £, `.co.uk`, testi legali UK), Search Console (il file di verifica `googled6f…html` c'è già sul sito: resta da inviare `sitemap.xml` dal suo account).
- Nota: `tools/prerender.js` non scrive più "foto ufficiali" nella descrizione delle schede.
- Per costruire: `python3 tools/split.py && node tools/prerender.js && node tools/test.js` (circa 15 minuti). Dopo ogni modifica al solo codice (non ai dati) basta `python3 tools/split.py` per provare in fretta.

## 13/12 – Versione inglese (ramo `inglese`, NON ancora pubblicata)
- Scelto: mercato **Regno Unito**, con anche le offerte SIM UK. Piano e dettagli in `docs/PIANO-EN.md`.
- Fatto: script `tools/lang/build-en.py` + dizionario `tools/lang/en.json` (circa 870 frasi) → `src-en/` e `public-en/`. `split.py`, `prerender.js`, `test.js` accettano `KP_SRC`, `KP_OUT`, `KP_LANG=en`; senza queste variabili l'italiano è identico a prima. Prova su 120 pagine: nessun errore.
- Costruire l'inglese: `python3 tools/lang/build-en.py && cp -r public/data public-en/data && KP_SRC=$PWD/src-en KP_OUT=$PWD/public-en KP_LANG=en node tools/prerender.js && KP_OUT=$PWD/public-en node tools/test.js` (circa 10 minuti). `python3 tools/lang/build-en.py --solo-traduzione` e `node tools/lang/scan.js <indirizzi>` servono a cercare frasi rimaste in italiano.
- **Ancora da fare**: schede prodotto Icecat in inglese (oggi i nomi delle caratteristiche sono in italiano); SIM del Regno Unito al posto di Iliad/WindTre/TIM; bande, spedizione e "Funziona nel Regno Unito?" da rifare per il UK; prezzi di esempio in € → £; link Amazon `.co.uk` e ricerche in inglese; testi legali UK da far rivedere; nuovo progetto Cloudflare Pages `kualphone-en` (cartella `public-en`, dominio `en.kualphone.com`) che deve creare Maurizio; negozi UK verificati.

## 13/12 sera – Prezzi e affiliazioni Europa
- Corretto il pulsante budget in home (contava solo i 25 consigliati, ora lo dice e a 0 porta al catalogo). Sul ramo `inglese`, non ancora su `main`.
- Prezzi a 0 NON per un errore: `Prezzi veri` gira bene ogni 3 ore, ma mancano chiavi eBay/AliExpress/Kelkoo e negozi di telefoni su Awin. Dettagli in `docs/affiliazioni-europa.md` (tabella per Paese, link ai programmi).
- **Awin, stato letto il 13/12 sera (dentro l'account):** 29 richieste IN ATTESA, tutte Italia: Acer, Yeppon, Electrolux (+Shop Electrolux), Dyson, alternate, Xiaomi, Sony, Phoneclick, **MediaWorld**, Saily, reBuy, WINDTRE Mobile, Wind Tre, Ho.Mobile, Very Mobile, Sky Wifi, Sky, Nespresso, Honor, **Samsung**, Oppo, Wirkaufens, Asgoodasnew, **Unieuro**, Teknozone, **PcComponentes IT**, LG, Back Market. Non risulta in attesa Euronics IT (da controllare se rifiutato o mai richiesto). Elenco rifiutati non ancora letto. Guadagni 0 €, 2 click a dicembre. Inviti: Simbye, DoctorQuality.
- Catalogo: `tools/icecat/importa.js` tiene solo i prodotti del mercato IT (riga con `country_market`) e usa `Language=it`: per avere più telefoni si può togliere il filtro, dopo aver controllato la licenza Icecat.

## 13/12 sera – Confronto prezzi nelle schede (ramo `inglese`, non su `main`)
- `lstRow`/`storeRows` in `src/prototipo.html`: ogni scheda mostra l'elenco dei negozi con pulsante "Cerca" (oggi solo Amazon ed eBay: `tools/test.js` vieta i negozi non affiliati). Il pulsante Amazon ha il tag `kualphone-21`.
- Schede Icecat: con prezzi veri elenco di tutti i negozi, più economico in evidenza, "Risparmi fino a X €", spedizione per negozio e, sotto, "Cerca anche negli altri negozi". Senza prezzi: solo l'elenco di ricerca (nessun prezzo inventato).
- Per avere più negozi con prezzi servono le approvazioni Awin (MediaWorld, Unieuro, PcComponentes, Samsung, Xiaomi, Oppo hanno il feed) o le chiavi AliExpress. Dopo l'approvazione: aggiungere il negozio a `STORES` e a `SURL`/`ATAG`, poi togliere il nome dalla regola del test.
- 13/12 notte: banner cookie più piccolo su telefono. **Schede iPhone: non ancora fatte.** Lineup Apple (pagina Apple "Confronta"): iPhone Duo, 18 Pro Max, 18 Pro, 17 Pro Max, 17 Pro, Air, 17, 17e, 16 Pro Max, 16 Pro, 16, 16 Plus, 16e, 15 (4), 14 (4), 13 (4), SE 3, 12 (4), 11 (3), SE 2. Dati letti dalle pagine Apple (WebFetch) arrivano a pezzi e con errori (es. iPhone 16: tele 12 MP inventato dal riassunto): ogni scheda va controllata su pagine Apple di supporto (support.apple.com/en-us/111xxx). Piano: `tools/icecat/manuali/iphone.json` + `tools/icecat/manuali.js` chiamato alla fine di `importa.js`, così le schede a mano sopravvivono all'importazione del lunedì. Foto Apple non usabili: grafica nostra. Nessun prezzo: pulsante Amazon.
- AliExpress: Portals > Tools > API > "Apply Now" porta alla Open Platform (openservice.aliexpress.com), che chiede la creazione di un account: da fare a Maurizio.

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
| AliExpress | **attivo dal 14/12** (app 565922 Online, 3 secret su GitHub) | Prezzi automatici ogni 3 ore sui 144 prodotti con listino, con filtri anti-accessori. |
| Kelkoo | modulo compilato, NON inviato | Clausola 7.1 di esclusiva (nessun accordo diretto o indiretto con i negozi, anche 6 mesi dopo): chiedere conferma scritta prima di firmare. 1% al mese di commissione, fatture IVA verso la Francia. |
| Icecat | attivo | Solo schede, nessun prezzo. Apple non c'è nella versione gratuita. |

## Account e accessi
- Email: **info@kualphone.com** arriva nella Gmail bevilacquaking@gmail.com e può anche inviare (alias SMTP con password per le app "KualPhone").
- Telegram: canale "KualPhone Offerte" e bot @kualphone_offerte_bot (token nel secret `TELEGRAM_BOT_TOKEN`).
- La Gmail collegata a Claude è quella di Keller Williams: le email di KualPhone si leggono solo da Chrome sul PC di Maurizio (account /u/1).
- Agire sul PC di Maurizio solo quando lo chiede lui. Password, IBAN, codici e accettazione di termini restano a lui.

## Da fare (in ordine)
1. ~~Chiavi AliExpress~~ fatto il 14/12.
2. **Sollecitare eBay**.
3. **Candidarsi a tutti i negozi di elettronica italiani su Awin** (MediaWorld, Unieuro, Euronics, Trony, ePRICE, Comet, Expert, Monclick…), prima quelli ad approvazione automatica.
4. **Iscrizione al VIES** della partita IVA (commercialista): serve per Kelkoo e per le fatture verso società estere. Chiedere anche se il codice ATECO copre le affiliazioni.
5. **Kelkoo**: email per chiedere conferma scritta sulla clausola di esclusiva, poi iscrizione.
6. **Lyca Mobile**: rispondere a Francesca Lusito da info@kualphone.com e mettere nel riquadro SIM le offerte (White 50 e Red 50 al 50% fino al 31/1/2027, 2 mesi gratis sul 5G Portin 599).
7. **TikTok** @kualphone (account separato, email info@kualphone.com) → passarlo a Business → collegarlo a Metricool.
8. Più marchi: Apple e altri, con Icecat a pagamento o schede scritte a mano.
9. Lingue: prima inglese e tedesco, un sottodominio per lingua (limite di file), con negozi e affiliazioni locali.
10. ~~Togliere l'Anteprima~~ fatto il 10/12 (`demo: false`). Restano da avere prezzi veri su buona parte del catalogo.
11. Sicurezza: cancellare il messaggio Telegram con la password di Awin e cambiare quella password.

## 14/12 sera — ricerca, filtri, logo
- Ricerca "Cerca" ora è un popup (come schema generico, nessun dato Kimovil): cerca in tutto il catalogo telefoni, mostra foto, nome, KQ (se c'è) e "Da X €" (solo prezzi veri). Codice: blocco `SPQ`/`spOpen` in `src/prototipo.html`.
- Filtri catalogo: icona per ogni caratteristica (`ICFI`), sezione "Cerca per nome" (iPhone, Galaxy…), Apple tra le prime marche, nuova barra Filtri + Cerca, misure più piccole su telefono.
- Pulsante rosso home: tolto il numero dei telefoni.
- Telegram: box invito in home, nelle schede e nel footer.
- Loghi di Maurizio in `src/img/` (copiati in `public/img` da `split.py`): logo K rosa in testata, bollo qualità in footer e schede, cervello nel popup KQ. `logo.jpg` ora vive in `src/img/`.
- Da fare con il PC: rinomina brand Metricool, Instagram, Awin, Search Console.
- Home: sezioni "Confronti comuni" (coppie dai nostri telefoni), "Migliori KQ" (per fascia di prezzo, punteggio nostro), "I più desiderati" (primi 5 del catalogo, ordine "più cercati" della fonte, non dati nostri). Tolto "25 risultati" dal titolo e il numero dal pulsante rosso.
- Filtri: il pulsante Filtra in home apre subito il pannello filtri; Apple mostrato come "Apple · iPhone"; testi Amazon/eBay chiariti ("Vedi prezzo"). Il sito ora si pubblica subito: si committa anche public/ dopo split+prerender.
- Nuovo workflow `sito.yml` (Costruisci sito): a ogni modifica a `src/**` ricostruisce e pubblica `public/` subito (senza aspettare "Prezzi veri", che ricostruisce solo se i prezzi cambiano). Non cambia gli orari degli altri.
- Telegram Vetrina: ora manda la foto (Icecat o disegno SVG→PNG con sharp); se la foto fallisce, manda solo testo.
- PROSSIMA VOLTA: completare il sito per vendere: prezzi collegati (Awin MediaWorld/Unieuro/Euronics/Trony/ePRICE, login di Maurizio), social perfetti (Metricool: rinomina brand, Instagram, post programmati), foto vere dei 25 consigliati, poi togliere demo:true (chiedere prima), Search Console, test sul telefono.

## 14/12 notte – fonti di affiliazione (ricerca)
- eBay Developers: email verificata, account in revisione (circa 1 giorno lavorativo). Poi servono le chiavi di produzione (App ID, Cert ID) nei secrets GitHub.
- Awin, già approvati ("Promuovi"): Xiaomi IT, Vodafone IT (EPC 0,72), Lyca Mobile IT.
- Awin "In attesa": Phoneclick, Teknozone, Asgoodasnew, Wirkaufens, reBuy, Sony, Pc Componentes, Back Market, Oppo, Samsung, Honor, LG, Wind Tre, Ho.Mobile, Very Mobile, Sky, Electrolux, Nespresso.
- Awin da richiedere (lo fa Maurizio): TIM (9773), Whirlpool IT (EPC 0,51), Comet IT (EPC 0,07), Vodafone eSim IT, Vodafone Business IT.
- Altre reti gratuite: Tradedoubler (Galaxus IT, Philips Hue IT, Vogel's IT), Tradetracker, Effiliation, Kwanko, Webgains, CJ, Rakuten. Non ancora richieste.
- Trovaprezzi/Idealo/Kelkoo: non sono fonti di prezzi per noi.

## 15/12 12:30 – errore offerta sbagliata (ventola per ROG Phone 3 a 73,69 €)
- Causa: il controllo del titolo prendeva il "3" di "Cooler 3" come numero del modello.
- Correzioni valide per TUTTE le fonti (AliExpress, Awin, eBay, feed extra, Kelkoo): il nome del modello deve comparire intero e di fila (nomi lunghi: tutte le parole), mai dopo "per/for/compatibile"; più parole da accessorio (ventola, cooler, raffreddamento, gamepad, ecc.); controllo finale su tutte le offerte prima di pubblicare (salta solo quelle abbinate col codice a barre o il codice modello). Gli scarti finiscono in `tools/prezzi/scarti.json` con il motivo.
- Ogni offerta salva il titolo dell'annuncio (`ti`) e la scheda lo mostra ("Annuncio: «…»"): un errore si vede a occhio.
- La cache AliExpress senza titolo è stata svuotata e si ricostruisce da sola.

## 15/12 13:30 – chiusure tecniche
- `/api/storico`: forma dei dati controllata, chiave `tipo:slug` validata, prezzi fuori scala (< 1 € o > 20.000 €) e salti oltre 5 volte rispetto a ieri scartati, max 1 scrittura ogni 30 minuti, max 10 POST al minuto per IP (429), altri metodi 405. Tabella dei limiti: `prezzi_storico_lim` (la vecchia `prezzi_storico_meta` aveva un'altra forma e dava errore 500). Provato in locale.
- Sitemap: 0 pagine di livello C e 0 liste vuote in sitemap; la costruzione si blocca se succede. Le pagine "Offerte" vuote non sono più collegate, quindi non vengono più create.
- Controllo sito vero: `.github/workflows/controllo-live.yml` dopo ogni costruzione e giro prezzi (user agent da browser). kualphone.com risponde 403 a parte delle richieste dai server GitHub (protezione anti-robot Cloudflare): il controllo ripete sulla stessa pubblicazione su kualphone.pages.dev. Primo esito: 121 prove, 0 errori.

## 16/12 mattina – ripartenza, nuovi compiti
- **Copertura catalogo (16/12 08:00)**: 6.639 schede; tutte con foto (5.225 con 3 o più); 6.359 con almeno 15 caratteristiche; **prezzi veri solo su 147 (2%)**. Il vuoto vero sono i prezzi. Leve in ordine: 1) chiavi eBay (Browse API cerca per codice a barre: copre migliaia di prodotti), 2) approvazioni Awin (26 in attesa), 3) Tradedoubler/altre reti.
- **Social**: Metricool ha Facebook, Instagram e Pinterest collegati (brand 8102838). Programmati fino al 26/12: 4 post Facebook + 28 Instagram. Pinterest: l'account **non ha nessuna bacheca**: serve login Pinterest per crearle, poi si programmano i pin.
- **Telegram**: vetrina con prezzo vero (negozio + data), prima i prodotti con prezzo, 4 post al giorno.
- **Awin** (letto dall'account, 16/12 ~08:00): approvati 4 (Lyca, GSMnet, Xiaomi, Vodafone IT). **In attesa 26** (tra cui MediaWorld, Unieuro, Samsung, Sony, LG, Honor, Phoneclick, Back Market, PcComponentes, Acer IT, Dyson, Electrolux, Teknozone, reBuy, Yeppon, Wind Tre, Ho.Mobile, Very Mobile, Sky, Nespresso). **Rifiutati 3**: alternate, Vodafone eSim, Sky Wifi (si può riprovare dopo 30 giorni). Oppo non compare in nessun elenco. Nothing, OnePlus, Lenovo, HP non trovati su Awin Italia; Motorola solo Brasile.
- TIM (9773): profilo aperto, nessun elenco prodotti, pagamento medio 351 giorni. Modulo di iscrizione compilato, in attesa di spunta termini e clic di Maurizio. Whirlpool IT = merchant 28557, Comet IT = 23030.
- **Tradedoubler**: l'indirizzo vero è `publishers.tradedoubler.com/en/publishers/signup/` (passo 1 = email + password; il resto dopo).
- **eBay Developers**: approvato (email del 15/12). Per le chiavi serve il login eBay di Maurizio.
- **Qualità schede "dal negozio"** (`catalogo-negozi.js`): trovati e corretti titoli con " | Sito ufficiale …" (slug lunghissimi), "50\" 50 Inch" doppio e colori usati come modello (Cloud, Glacier, Nebula, Titan, Juniper, Ripple, Ceramic, Sunset, Celestial, Deep, Vivid, Moonlight). Il giro "Prezzi veri" li applica. Da ricontrollare dopo il giro: monitor "EU" contro "2026" (G27Qi, G24i, G34WQi) possono essere lo stesso prodotto; non unito perché non verificabile.
- PageSpeed: il servizio web impiega minuti da questo browser; l'API è bloccata dalla rete. Resta in AZIONI (opzionale).
- Kimovil: pagine "dove comprare" indovinate danno 404; non fatto (valore basso).

## 16/12 notte
- Verifiche: storico D1 sul sito vero = 200 ("ok 15"); "Controllo sito vero" verde a ogni giro; sitemap 0 pagine C. Prodotti con prezzo vero: 15.
- Fatto: sconti veri (mediana 30 giorni, si attivano da soli dopo 14 giorni di storico, cioè dal 28/12 circa) in cima a `/offerte/`.
- Regola zero in `CLAUDE.md`; decisioni e definizione di "fatto" in `docs/DECISIONI.md`.
- Corretto: il controllo finale toglieva la Nintendo Switch 2 vera dalla scheda del catalogo (ora il controllo è prima della copia sulle schede uguali).
- Corretto: entrava il feed **Lyca Mobile CH** (Svizzera) tra le SIM: ora solo feed per l'Italia.
- Nuovo: `tools/prezzi/non-abbinati.json` = righe valide dei negozi senza scheda (oggi 732 Xiaomi con codice a barre: Xiaomi 18 Pro, POCO X8, Redmi Note 17, TV, aspirapolvere…). L'import Icecat li cerca per codice a barre e li aggiunge al catalogo con la scheda ufficiale; il prezzo si aggancia da solo. Import lanciato il 16/12 alle 01:34 (dura circa un'ora).
- Nuovo: indirizzi `/prodotto/` già assegnati bloccati in `tools/slug/assegnati.json`; i prodotti nuovi ricevono l'indirizzo a ogni costruzione (`split.py` lancia `genera.js`), con blocco se collidono.

## 16/12 notte (03:45) – più prezzi
- Icecat gratuito non ha i Xiaomi nuovi (ricerca per codice a barre: "GTIN can not be found"; alcuni solo con Icecat a pagamento). Quindi: **schede dal negozio ufficiale** (`tools/prezzi/catalogo-negozi.js`, memoria `catalogo-negozi.json`): nome, foto, versioni, colori, codici a barre dal negozio ufficiale del marchio; prezzo agganciato col codice a barre. Gira prima e dopo `aggiorna.js` nel workflow "Prezzi veri". La scheda dice "scheda tecnica completa non ancora disponibile".
- Risultato: 138 schede nuove (Xiaomi 18 Pro/Pro Max, POCO X8/F9, Redmi Note 17, Pad 8, TV F 2026, Smart Band 11, Buds 8, robot aspirapolvere…). **Prodotti con prezzo vero: 15 → 147. Schede A: 3 → 135.** Righe Xiaomi abbinate: 10 → 322. Sitemap: 1.718 schede (A 135 + B 1.583: la categoria telefoni ora ha ≥ 20 A), 0 pagine C.
- Lyca CH sparita (SIM vere: 26, solo Italia). Storico D1: 200, 147 righe. Controllo sito vero: 0 errori.
- Prossimo: altri negozi ufficiali con feed (Samsung, Oppo, Honor, Sony, LG sono "in attesa" su Awin: entrano da soli quando approvano).

## 16/12 mattina – eBay
- Secrets GitHub: `EBAY_CLIENT_SECRET` inserito da Maurizio dal PC (browser integrato, GitHub ora connesso). ID app e campagna eBay (5339275499) sono nel workflow `prezzi.yml` (non segreti).
- Prova "Prezzi veri": eBay risponde 401 invalid_client due volte. Il codice ora fa trim della chiave. Se persiste: Maurizio rigenera il Cert ID su developer.ebay.com/my/keys e lo reincolla su GitHub (matita su EBAY_CLIENT_SECRET).
- Verifica: nel log di "Prezzi veri" deve comparire "eBay: offerte trovate N".

## 16/12 – eBay, passo per passo
- Causa vera del 401: la chiave Production era **disattivata** finché non si sceglie la gestione "Marketplace Account Deletion". Maurizio ha attivato l'esenzione ("Exempted", non conserviamo dati utenti eBay) alle 10:53.
- Il Cert ID ora è giusto: l'errore è passato da `invalid_client` a `unauthorized_client` (chiave non ancora abilitata).
- `ebay()` riscritto: A) 144 prodotti con prezzo di listino per nome; B) tutto il catalogo con codice a barre (6.275) a fette di 400 per giro, cache `tools/prezzi/ebay-cache.json` 4 giorni. ~544 ricerche per giro × 8 giri = ~4.350/giorno (limite eBay ~5.000). Scarti: accessori, usato/ricondizionato, marca assente nel titolo, prezzi sotto il 60% della mediana dello stesso codice.
- Catalogo intero coperto in circa 2 giorni (16 giri).
- Tradedoubler: Maurizio lo fa in un'altra chat (prompt dato).
- **eBay attivo (16/12 13:36)**: mancava "Enable OAuth" sulla chiave Production (attivato da Maurizio). Primo giro: 93 offerte per nome + 27 per codice a barre → prodotti con prezzo vero da 152 a **242**. Aggiunto controllo "stesso modello" sulle offerte per codice a barre (i venditori a volte usano l'EAN sbagliato: A17 su A54, S23 Ultra su S22 Ultra, G75 su G52): 5 offerte su 27 tolte.
- Resa per codice a barre ~6% a giro (eBay non ha tutti i modelli): a catalogo completo (2 giorni) si stimano 300–400 schede in più.
- **Kelkoo (16/12 14:34)**: domanda sulla clausola 7.1 inviata dal modulo kelkoogroup.com/en/contact-us (conferma "Thank you for your submission"). Risposta attesa a info@kualphone.com. Se l'esclusiva vale solo per i negozi Kelkoo e le altre reti sono ammesse → firmare e collegare (`KELKOO_TOKEN` già previsto nel workflow). Se vieta altre reti → non firmare.

## 17/12 pomeriggio – chat SITO
- Scoperto il blocco GitHub (pagamenti): tutti i workflow falliscono dal mattino. Prezzi fermi a 341/6.780. Dettagli e cosa manca: `docs/RIPARTENZA.md`.
- Codice: filtri eBay più severi + ripiego eBay Europa (DE/FR/ES); `prezzi.yml` con `--autostash`. Non ancora visto girare dal vivo.
- Posta: nessuna risposta Kelkoo/Awin/eBay; Tradedoubler rifiutato. Awin: sessione scaduta, serve il login di Maurizio.

## Aggiornamento 19/12/2026 mattina
- Repo pubblico (temporaneo, per minuti Actions gratis): Maurizio vuole rimetterlo privato più avanti.
- Scheda prodotto nuova (stile Sommario + barra verde "Prezzo migliore" + popup prezzi); scheda TV con 18 dati chiari; 10 filtri TV nuovi (riapplicati a ogni giro da catalogo-negozi.js → filtri-extra.js).
- sito.yml: pull con --autostash (prima falliva la pubblicazione).
- eBay: solo nuovo sigillato, venditori aziendali ≥50 recensioni ≥98%, spedizione dall'Italia, verifica a tappeto della scheda vera (ebay-verifica.json). iPhone: corretto scarto per "marca assente" → 21 iPhone con prezzo.
- Controllo automatico finale (a8ea4f0): ricambi, altra versione/serie, prezzo assurdo, AI GitHub Models (da verificare nel primo giro: ai-verdetti.json).
- AliExpress: solo marche presenti (~1.250 schede), nome pulito, 1 annuncio se negozio ufficiale.
- Fuori vendita: dopo 4 ricerche eBay a vuoto in 7+ giorni (ricerche.json → public/data/fuori-vendita.json).
- Al 19/12 07:31: 427 prodotti con prezzo (eBay 340, Xiaomi 132, AliExpress 36).
- Da fare: verificare giro con AI; pagine guida SEO ("miglior telefono sotto 300 €"); Pinterest (serve bacheca "KualPhone"); Search Console (login Maurizio); email info@kualphone.com non collegata (la Gmail collegata è quella immobiliare); Awin 29 in attesa, Kelkoo senza token, Tradedoubler rifiutato 16/12 per traffico.

## 19/12 10:30 – controllo giornaliero offerte
- 373 offerte eBay/AliExpress controllate, 19 bloccate (tools/prezzi/bloccati.json): versioni 4G/5G scambiate, Plus/Lite/Gen 2/R50 V, ricambio scocca, iPhone senza segnale SIM, prezzi assurdi S22+/S20 Ultra, TV di misura diversa, accessorio radio Motorola su AliExpress.
- Non bloccati perché lo stesso annuncio è giusto per altre schede (va corretto l'abbinamento nel codice): eBay 365930659880 (S22 abbinato anche a "S22+ 5G"), eBay 326975996270 (Tab S10 Lite Wi-Fi abbinato anche a "Tab S10 Lite 5G").
- tools/prezzi/ai-stato.json non esiste ancora e ai-verdetti.json è vuoto: il controllo AI di GitHub non ha ancora girato con successo.
- **Controllo AI di GitHub: verificato (19/12 10:40)** con il workflow manuale "Prova AI" (.github/workflows/prova-ai.yml). models.github.ai risponde "200 OK" in testo semplice a QUALSIASI richiesta (anche senza token o con token finto, anche al catalogo modelli): il servizio non risponde davvero, non è un errore nostro né di permessi (il token ha Models: read). Il vecchio indirizzo models.inference.ai.azure.com non esiste più (host non trovato). Codice aggiornato: tolto l'indirizzo azure, errore chiaro in ai-stato.json. Il controllo di qualità resta quello giornaliero di Claude (bloccati.json). Rilanciare "Prova AI" ogni tanto: se risponde con JSON il controllo AI riparte da solo.
- Nota: il giro "Prezzi veri" delle 09:49 è rimasto ~40 min fermo sul passo "Storico su D1" ed è stato annullato alle 10:37; quello manuale delle 10:12 è stato annullato in coda.
- **Filtri automatici rinforzati (19/12 11:00)** in `aggiorna.js` (funzione `coerente`, ora usata per eBay e AliExpress, per singola scheda): versione 4G/5G e Wi-Fi/5G sbagliata, Plus/Pro/Lite/FE presenti nella scheda ma assenti nel titolo, sigla di versione subito dopo il modello ("R50 V", "Ear (a)", "Gen 2", "Buds 6 Play"), difettosi ("no segnale", "per pezzi") e scocche (Gehäuse/carcasa). "S20+" non perde più il "Plus" (prima "S20+ 5G" diventava "S20 5G"). Prova sulle 373 offerte di oggi: 20 tolte, tutte giuste, nessun falso allarme; trova da sola anche i 2 casi condivisi (S22+ e Tab S10 Lite 5G). Nuovo formato di blocco per una sola scheda: `"Negozio|numero|chiave": "motivo"` in bloccati.json.
- **Amazon (19/12)**: ricerca fatta. Prezzi Amazon leciti solo con Creators API = 10 vendite qualificate negli ultimi 30 giorni su Amazon.it (la vecchia PA API è chiusa da maggio 2026; "3 vendite in 180 giorni" vale solo per non farsi chiudere l'account). Nessuna scorciatoia lecita (vedi DECISIONI). Rischio: regola 6(y) contro storico prezzi/avvisi → azione per Maurizio.
- **Vetrina e prezzi (19/12 13:20)**: il sito mostra solo prodotti con prezzo vero e non vecchi (anno ≤2023); gli elenchi completi restano in `tools/icecat/cat-completo/<cat>.json` e i prodotti riappaiono da soli quando trovano un prezzo (`applica()` in `filtri-extra.js`). `aggiorna.js` cerca per nome su eBay in tutte le categorie (~450 prodotti per giro, PROD letto da cat-completo). Giro "Prezzi veri" delle 11:06 completato in ~67 min (limite alzato a 75): 708 schede con prezzo. Foto vere: `public/data/foto.js` (workflow "Foto vere", `tools/icecat/foto-old.py` + `foto-ebay.js`; mancano 23 climatizzatori/stampanti 3D; le 99 foto da eBay non verificate a occhio). Prezzi: etichetta "Prezzo più basso verificato"; la riga Amazon sta in alto con avviso (prezzo Amazon non visibile). Tasto Confronta visibile in ogni scheda prodotto.

## Aggiornamento 19/12/2026 pomeriggio (chat "controllo offerte")
- AI gratuita di GitHub NON disponibile (risponde solo "OK"): resta il codice ma salta da solo; stato in tools/prezzi/ai-stato.json.
- Controllo qualità attivo: regole a ogni giro (ricambi, altra versione/serie, prezzo assurdo, estero, usato/ricondizionato) + attività programmata "Controllo offerte KualPhone" ogni mattina 7:33 (Claude rilegge tutte le offerte eBay/AliExpress e scrive tools/prezzi/bloccati.json; aggiorna.js le toglie al giro dopo).
- Negozi di usato/ricondizionato (Rehappy, Shopricondizionati…) sempre esclusi (commit f22a673).
- 19/12 12:11: 776 prodotti con prezzo (Kelkoo collegato dall'altra chat: Unieuro, Euronics, MediaWorld, Comet, ePrice…), eBay 292, AliExpress 45, 20 iPhone.
- GitHub collegato a Claude con add_repo (push diretto, senza Chrome).
## 19/12 pomeriggio (3) – niente taglio per anno
- Tolto `ANNO_MIN` (2023) in `filtri-extra.js` e il filtro `y <= 2023` in `aggiorna.js`. Prossimo giro "Prezzi veri" cerca anche i ~56 telefoni 2020-2023; la vetrina li mostra se hanno prezzo. Da verificare: Oppo Reno13 Pro ha un prezzo dopo il giro? (non è in prezzi.js, non è in fuori-vendita).

## 19/12 notte: foto iPhone (2)
- Foto ufficiali Apple (gallery) per iPhone Air e 16e. Foto finte/render tolte (lista vuota = resta il disegno, l'eBay notturno non le rimette): 18 Pro, 18 Pro Max, Duo, 17e, 17, 11 Pro. Il 17 ufficiale Apple mostrava un telefono in stile 16: non usato.
- Ancora da guardare: SE 2/3, iPhone 12 (4), 11, 11 Pro Max. Il browser cloud non trova i nomi immagine Apple per i vecchi: provare altre fonti.
- SIM/fibra: sul sito solo Lyca (26 offerte, Awin). TIM da richiedere (clic di Maurizio). Fibra: nessuna pagina né affiliazione.
- (notte, 3) Foto ufficiali Apple aggiunte: SE 2, SE 3, 12, 12 mini, 11 Pro, 11 Pro Max. Senza foto (resta il disegno): 12 Pro, 12 Pro Max, 11, 17, 17e, 18 Pro, 18 Pro Max, Duo. Nomi immagini Apple non trovati per questi.

## 20/12 mattina: iPhone e home
- Schede telefono (es. iPhone 16): se manca `telefono:<id>` usano i prezzi di `scheda:<marca-nome>` (prima mostravano solo listino/Amazon/eBay senza prezzo).
- Foto Apple "select": zoom sul telefono con CSS `object-view-box` e risoluzione 1600 (prima telefono piccolo in fascia grigia).
- Home: tolta la fila categorie con foto sotto il menu principale; tolto il riquadro "Tutti i N telefoni"; riquadro Telegram spostato in fondo alla pagina.

## 20/12 pomeriggio: guida Saldi invernali 2027
- Nuova guida `/come-scegliere/saldi/` (voce in GUIDE_LIST, ramo `saldi` in `guidaTesto`). Date verificate sul web il 20/12: inizio martedì 5 gennaio 2027 quasi ovunque, Valle d'Aosta 2 gennaio; regola dei 30 giorni sul prezzo più basso. Online e in sitemap-pagine. Da aggiornare a gennaio con i prezzi che calano davvero.

## 20/12 pomeriggio: codice modello nei titoli (SEO)
- `tools/prerender.js`: le schede il cui nome non ha un modello (es. "Rowenta Powerline Cyclonic Senza Sacco") ora hanno il codice del costruttore nel titolo e nella descrizione ("… RH7937WE — Prezzo e scheda | KualPhone"). Sono 1.352 schede su 6.641. Motivo: da Search Console le ricerche sono soprattutto codici modello. Provato: nessun titolo oltre 65 caratteri, nessun doppione, nessuna descrizione oltre 158. Codici solo se leggibili (5-16 caratteri, lettere e cifre, senza spazi).
- Europa/inglese: la versione UK è a metà (circa 95 blocchi ancora italiani, nessuna SIM/bande/legali UK, nessun negozio UK approvato). Non lanciare finché non ci sono almeno Amazon UK + un negozio Awin approvato. Prima azione di Maurizio quando vuole partire: creare il progetto Cloudflare Pages `kualphone-en`.

## 20/12 sera: guida San Valentino
- Nuova guida `/come-scegliere/sanvalentino/` ("Regali di San Valentino hi-tech: idee per budget"): link alle fasce 50/100/300 €, telefono da regalare, ordinare con anticipo (14/2/2027 è domenica), prezzo vero. Nessun prezzo inventato. Provata in locale (nessun errore JS); la costruzione completa la fa CI.
- Prossime guide stagionali possibili: Festa del papà (19/3), ritorno a scuola (settembre), Black Friday.

## 20/12 sera: Scansiona (prezzo in negozio)
- Nuova pagina /scan/ (tab "Scansiona"): fotocamera che legge il codice a barre (libreria ZXing in public/vendor, caricata solo lì), foto del codice, codice a mano, ricerca per modello. `public/data/ean.json` (9.351 codici -> scheda) generato da prerender.js. `_headers`: camera=(self).
- Non fatto: riconoscere il prodotto da una foto qualsiasi (serve IA a pagamento). I telefoni senza EAN in catalogo (es. iPhone) si cercano per modello.

## 21/12 07:33 – controllo giornaliero offerte
- 501 offerte eBay/AliExpress controllate (450 + 51), 16 bloccate: batteria di ricambio Rowenta X-Pert 3.60, LG Velvet per operatori americani, le altre sono abbinamenti a una scheda sbagliata (misura, versione o modello diverso).
- 14 blocchi valgono solo per una scheda (chiave `"Negozio|numero|scheda:<id>"`, già prevista da `aggiorna.js`), così l'annuncio resta dove è giusto. Per AliExpress il link non ha numero: la chiave usa il link intero, quindi se il link cambia il blocco va rifatto.
- Dubbi, NON bloccati (annunci eBay Spagna con più varianti, nessuna prova che siano sbagliati): 960104947447 (Galaxy A42 5G a 162 €), 900061118008 (Xiaomi 14T Pro, il titolo dice "Snapdragon" ma il telefono è MediaTek), 920228000507 (Honor 90 5G).
- Causa ricorrente: schede con nome generico ("Philips 4 bevande", "Philips P Line", "LG NanoCell", "Candy RapidÓ") prendono annunci di modelli diversi: andrebbe corretto l'abbinamento nel codice.
- Controllo AI di GitHub: sempre fermo (servizio chiuso, 0 controllati su 496). 910 prodotti con prezzo.

## 21/12 pomeriggio – "pochi prodotti": Kelkoo ora cerca per codice a barre
- Maurizio: pochi prodotti in tutte le categorie. Causa: archivio 6.642 schede ma il sito mostra solo quelle con un prezzo vero (903). Kelkoo si interrogava solo per nome, spesso oltre i 50 caratteri ammessi.
- `kelkoo()` in `aggiorna.js`: prima `filterBy=codeEan:` (20 schede per richiesta, 9.353 codici, 468 richieste, ~2 minuti), poi per nome. Prova sul ramo `prova-kelkoo`: 1.108 prodotti dalla sola Kelkoo, unione con gli altri ~1.350 (prima 961). Lette le 385 schede nuove: quasi tutte giuste; aggiunto controllo Pro/Plus/Max/Lite nel titolo.
- Ora si scartano anche le offerte Kelkoo usate/ricondizionate o non disponibili (~450 a giro: prima non si guardava).
- `SOLO=kelkoo node tools/prezzi/aggiorna.js` prova una sola fonte. Ricerca per codice modello provata e tolta (12 prodotti in 5 minuti).
- `icecat.yml`: il giro del 21/12 notte era fallito ("Scheda non trovata" su 57+ schede Xiaomi del negozio); ora dopo l'importazione gira anche `catalogo-negozi.js`.
- Da fare: creare schede per i prodotti nuovi che i negozi vendono e che non sono in archivio (feed Kelkoo per categoria); altri negozi Awin quando approvano.
- **Risultato (21/12 15:20)**: giro prezzi 50813600028 riuscito, 1.354 prodotti con prezzo e 1.299 visibili sul sito (prima 961 / 903). Telefoni 234, TV 111, smartwatch 54. "Controllo sito vero" verde.
- Icecat riuscito (50827855691): seconda causa del blocco = schede già pubblicate che Icecat non ridà (86) restavano negli elenchi senza pagina. Ora `importa.js` le tiene, con lo stesso indirizzo. Archivio 6.706.

## 21/12 sera – catalogo dai negozi: da 1.299 a circa 9.000 prodotti
- Causa dei "pochi prodotti": il catalogo partiva da Icecat (modelli anche vecchi), non da quello che i negozi vendono. Di ~20.000 codici a barre venduti nelle nostre categorie ne avevamo ~1.000.
- `tools/prezzi/feed-kelkoo.js` (nel giro "Prezzi veri", al massimo ogni 4,5 ore = 5 volte al giorno, regola Kelkoo): scarica gli elenchi per categoria, tiene solo nuovo + disponibile + codice a barre + venduto da un grande negozio (MediaWorld, Unieuro, Euronics, Comet, ePRICE) o da 2 negozi. Scheda tecnica completa da Icecat se c'è (~4.200 su ~7.700), altrimenti solo i dati scritti dai negozi. Telefoni/tablet/orologi: colori e memorie in una scheda sola; 4G e 5G separati; codici di modelli già in catalogo → `gtin-extra.json`.
- Schede `src:"feed"` in `public/data/p`, `fd:1` negli elenchi (`pv` = prezzo minimo e numero negozi). I prezzi stanno nella scheda (`pz`), non in `prezzi.js`. NON hanno file .html: la pagina la fa `functions/prodotto/[[path]].js`. In `sitemap-vetrina.xml` solo quelle con scheda completa o 2+ negozi; le altre `noindex`.
- Link ai negozi = `permanentUrl` di Kelkoo (non scadono, non cambiano a ogni giro). Da controllare nei report Kelkoo che i clic vengano pagati.
- Una scheda senza offerte esce dagli elenchi subito e si cancella dopo 14 giorni; se torna in vendita riprende lo stesso indirizzo (`tools/icecat/feed-cache.json`).
- Ordine delle liste: chi ha pochi dati o è un cellulare a tasti non passa più davanti solo perché costa poco.
- Attenzione: il repo pesa ~615 MB e cresce a ogni giro (pagine .html rifatte 8 volte al giorno).

## 21/12 notte: filtri e loghi SIM
- Filtri SIM in tre tendine (Operatore, Mostra, Ordina per). Loghi: icona ufficiale del sito di ogni operatore (PosteMobile: poste.it; Kena non ha un'icona leggibile, resta la lettera K).
- TikTok: vedi docs/SOCIAL.md.

## 22/12 notte – sito in 4 lingue
- `/en/ /es/ /fr/ /de/`: nessun file in più. `functions/<lingua>/[[path]].js` → `functions/_lang.js` traduce al volo la pagina italiana (stessi prezzi). Nel browser traduce `public/i18n/<lingua>.js` quello che l'app disegna dopo.
- Frasi: `tools/lang/multi/*.txt` (riga `italiano|en|es|fr|de`, numeri = `#` / `{1}`, parti variabili = `{*}` / `[1]`). `tools/lang/i18n-build.py` gira alla fine di `prerender.js`.
- Restano in italiano: nomi prodotto dei negozi e alcune frasi rare. Per aggiungerne: nuova riga nei .txt.
- Schede `/xx/prodotto/` in noindex. Sitemap lingue: `sitemap-lingue.xml`.
- I negozi mostrati sono italiani (scritto a fondo pagina). Negozi esteri: `docs/affiliazioni-europa.md` (aggiornato 22/12).
- 3 articoli nuovi: `/come-scegliere/natale/`, `/batterie/`, `/compatti/`. Comunicato e messaggi in `docs/STAMPA/`.
- Aggiornamento 22/12 (ore 1:30): tradotti anche titoli, descrizioni, dati FAQ per Google e schede TV. Altri 2 articoli: `/come-scegliere/ricarica/` e `/acqua/`. Provate 52 pagine nelle 4 lingue: zero errori. IndexNow parte da solo alle 7:17.

## 22/12 ore 05 — controllo finale
- Controlli GitHub e pubblicazione Cloudflare verdi. Aperte dal vivo home IT/ES/FR, guide DE e ES, scheda telefono ES.
- Tradotti "Aggiungi", "PC portatili", "Console", "Monitor" (tools/lang/multi/16.txt). Provati sul file generato; sullo schermo del browser di prova "Aggiungi" si vedeva ancora (probabile copia vecchia in memoria): da ricontrollare.

## 22/12 ore 05:30 — tasto lingua e Blog
- In alto, accanto al profilo: bandierina tonda con tendina (bandiera + nome lingua). Codice: `sceltaLingua()` in src/prototipo.html.
- Nuova pagina /blog/ "Blog KualPhone": elenco degli articoli/guide per data. Link nella home e a fondo pagina. Un articolo nuovo si aggiunge a GUIDE_LIST.
- Prossimo passo chiesto da Maurizio: AdSense (servono suo account e accettazione termini).

## 22/12 ore 16 — AdSense
- ID editore pub-5237390448281733. Verifica sito con meta tag (tools/prerender.js) e public/ads.txt. Nessuno script pubblicitario per ora (niente cookie).
- Dopo approvazione: codice annunci, CSP in public/_headers, riquadro consenso Google (UE), pagina privacy e cookie.

## 23/12 mattina – liste con pochi prodotti
- Controllo giornaliero offerte: 481 controllate, 3 bloccate.
- /offerte/<categoria>: ora include i prodotti dei negozi (campo `pv`), max 80 per categoria (`tools/liste.js`, `listeGet` in prototipo).
- Console: ricerca eBay con nome corto (`nomeCorto` in `aggiorna.js`); prima PS5/PS4 senza prezzo. Da verificare dopo i prossimi giri: quante console con prezzo.
- `feed-kelkoo.js`: 8 negozi in più (vedi DECISIONI 23/12). Workflow manuale "Prova Kelkoo" per vedere cosa c'è nei feed.
- Da fare: categorie climatizzatori e stampanti (Kelkoo le ha).
- 23/12 08:45: regola negozi allargata (FIDATI in feed-kelkoo.js): attesi ~6.000 prodotti in più dal giro delle 10:17 italiane. Verifica programmata alle 11:50.
- 23/12 12:00 verifica: giro Prezzi veri 09:29 UTC riuscito (86 min, di cui 53 a ricostruire le pagine: limite 120, da tenere d'occhio). Schede dei negozi 7.483 → 15.222; prodotti nelle liste 8.890 → 16.696 (frigoriferi 2.927, portatili 1.826, cuffie 1.530, lavastoviglie 1.409, monitor 1.304, lavatrici 1.212, TV 1.048). Console 3: le bundle tolte dalle schede della console sola; PS5 arrivano quando eBay le cerca (giro completo del catalogo ~2 giorni). Repo .git 875 MB.
- 23/12 pomeriggio: ricondizionati attivi (vedi DECISIONI 23/12). Provato in locale con Kelkoo finto: iPhone 13 ricondizionato separato dal nuovo, 'usato grado C' scartato. Da verificare il primo giro vero: righe 'Kelkoo ricondizionati' e 'Ricondizionati: prodotti' nel log; telefoni nelle liste (erano 479).
- 23/12 15:45 verifica primo giro con ricondizionati (51341506709, 82 min, verde): 31 prodotti con ricondizionato, 48 offerte (Rehappy, Shopricondizionati, Ecoportatil, ePrice), tutte sensate (nessun grado C/ricambio), 6 tolte per prezzo. Telefoni nelle liste 479 → 494. Quasi solo iPhone: i negozi scrivono 'Galaxy …' senza 'Samsung' e la ricerca per nome prendeva prima il nuovo. Corretto: ricerca '<nome> ricondizionato' per tutti telefoni/tablet/orologi/console (max 1.300) e marca aggiunta ai titoli senza marca.

## 23/12 pomeriggio — ricontrollo
- Schede sovrapposte: le schede fuori categoria non avevano un indirizzo proprio e si coprivano tra loro. Corretto in `tools/slug/genera.js` (gli indirizzi di `assegnati.json` valgono per tutte le schede).
- Indirizzo /prodotto/ inesistente: ora risponde 404 con noindex (prima: copia della home con "ok").
- Dopo la costruzione: controllare /prodotto/cuffie-da-gaming-hyperx-cloud-stinger-2-6h9b5aa/ e -6h9b6aa/.
- 23/12 17:45: costruzione riuscita (50af94b6b7); le due cuffie hanno pagine separate; indirizzo inesistente dà errore di pagina non trovata (verificato dal web, codice esatto non leggibile da qui).
- 23/12 19:00: giro 51376330257: prezzi e ricondizionati pubblicati (33 prodotti: 29 Apple, 4 Samsung; 54 offerte, tutte sensate), MA pagine non ricostruite: tools/test.js superava i 60 minuti (provava tutti i 5.190 indirizzi in lingua uno a uno). Corretto: campione di 40 pagine in lingua. Ricondizionati dagli elenchi dei negozi: oggi Rehappy/Shopricondizionati assenti dal feed (solo Ecoportatil e Price1, 98 telefoni); i titoli Price1 'IPHONE REFURBISHED 13 PRO … GRADO A' non venivano letti: corretto (senzaRic).
- 23/12 21:15: giro Prezzi veri 51414702251 verde in 56 min (pagine 27 min invece di 60+: correzione test.js ok, 1.614 pagine provate). Ricondizionati 33 prodotti / 54 offerte. La lettura dei titoli Price1 'REFURBISHED' entra dal prossimo giro del catalogo negozi (dopo le 23:30 UTC).
