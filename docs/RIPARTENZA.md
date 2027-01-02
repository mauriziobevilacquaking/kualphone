# KualPhone – ripartenza (24/12/2026, ore 8)

> **29/12, priorità traffico.** Google non sta leggendo le pagine nuove: prima di aggiungerne altre, migliorare e collegare quelle esistenti (il "Piano 5000 clic" può farlo già oggi: punto 3 del suo compito). Le richieste a mano di Maurizio in Search Console funzionano (saldi letta in un'ora): dargli ogni giorno al massimo 8 link pronti. Se il 3/1 visite e clic sono ancora fermi, niente pagine nuove.

> **29/12 pomeriggio: BASTA PAGINE NUOVE** (deciso con Maurizio). Vale per tutte le chat, fino al 12/1. Prova in corso: meno pagine per Google, richieste di indicizzazione a mano, offerte vere nei gruppi dal 2 al 6/1. Controlli: 6/1 almeno 50 clic ai negozi dai gruppi; 12/1 Google legge di nuovo il sito? Se no, si lavora su gruppi e Telegram e non più su Google.

## Obiettivo
Prime vendite, poi 5.000 clic cumulati con almeno il 15% che va a un negozio. Budget 50 €, spesi 0.
Regola nuova: una cosa conta solo se porta visite o clic ai negozi. Prima i numeri, poi altro lavoro.

## Numeri veri (letti il 24/12 mattina)
- Google, ultimi 28 giorni: 66 clic, 3.592 visualizzazioni, posizione media 10,1. Quasi tutto tra il 12 e il 16/12; dal 17/12 quasi zero. Nessuna penalità di Google. 7.003 pagine indicizzate, 2.395 no (dato del 21/12).
- Clic ai negozi contati dal sito dal 12 al 23/12: 100 in tutto (Amazon 59, eBay 23, AliExpress 6, Kelkoo 6, Awin 6). Dentro ci sono anche clic di prova nostri, non separabili. Dal 20/12: 12 clic in 4 giorni.
- eBay, 17-23/12: 9 clic, 0 vendite, 0 €.
- Kelkoo, 1-23/12: 6 clic, 0 vendite, 0,31 €. **Kelkoo paga a clic**: circa 5 centesimi l'uno.
- Awin, 1-24/12: 18 clic (Lyca 13, Xiaomi 3, Honor 1, GSMnet 1), 0 vendite. Si legge da solo.
- Amazon, dicembre fino al 24/12 (screenshot di Maurizio): **118 clic, 0 ordini, 0 €**. Dentro ci sono anche prove nostre. Molti clic del sito partono da modelli vecchi senza prezzo (M53, TCL 306, OPPO A74, ROG Phone 3).
- AliExpress: guadagni mai letti.

## Search Console con Windsor.ai (26/12)
Maurizio sta collegando il connettore Windsor.ai (fonte: Google Search Console di kualphone.com). Se nella chat ci sono strumenti Windsor, usarli per leggere clic, visualizzazioni, posizione e ricerche per pagina invece del browser. Prime cose da guardare: pagine in posizione 8-20 con visualizzazioni (da migliorare) e, per i 25 telefoni con pagina doppia `/telefono/` + `/prodotto/`, quale delle due mostra Google.

## Approvazioni di Maurizio (26/12, "sì a tutto")
- Report del lunedì aggiornato: legge Search Console da Windsor e aggiorna `tools/seo/gsc-viste.json` ogni settimana.
- Email a blog e giornali per farsi citare: APPROVATE, quando c'è la pagina con i nostri dati sui cali di prezzo (storico valido dal 28/12). Testo utile e personale per ogni destinatario, niente invii a raffica, firma KualPhone.
- Video sui social: li pubblica Maurizio.

## Dove può arrivare il traffico (dati Search Console, 26/12)
- Le ricerche che ci trovano sono codici modello e "scheda tecnica" (TV, elettrodomestici, telefoni): il traffico viene dalle schede prodotto, non dalla home o dai social.
- Pagine inviate a Google: 19.707 (sitemap scaricata il 25/12, 0 errori). Schede con pagina fissa 6.817 (6.105 in sitemap); schede "dai negozi" 15.746, di cui 7.332 in sitemap e quasi tutte collegate dalle pagine del catalogo.
- Al picco (13-16/12, ~1.200 visualizzazioni al giorno, posizione 9-10) arrivavano 16-28 clic al giorno. Per 5.000 clic al mese servono circa 170 clic al giorno: più schede indicizzate, posizioni migliori e citazioni da altri siti.
- Confronti "X vs Y": 38 pagine con 169 visualizzazioni, 3 clic, posizione media 7,7 (28 giorni fino al 24/12). **FATTO il 26/12**: 214 pagine nuove per i telefoni di oggi (vedi `docs/STATO.md`). Da guardare con Windsor dal 9/1: quante sono viste e in che posizione.
- Pagine doppie `/telefono/` + `/prodotto/` (letto il 26/12): `/telefono/` 8 pagine, 17 visualizzazioni, posizione 40; le schede degli stessi modelli poche unità, con il vecchio indirizzo `/scheda/`. Troppo poco per scegliere: rileggere il 4/1.

## Numeri ogni giorno
Awin, Kelkoo e **clic ai negozi contati dal sito**: workflow "Numeri affiliazioni" (`numeri.yml`), da avviare a mano o dal compito giornaliero; i totali escono nel log (righe AWIN, KELKOO, SITO). Dal 25/12 non serve più aprire `/api/conta` dal browser. Chiave `AWIN_API_TOKEN`: scade verso dicembre 2027.
Letti il 25/12 alle 8: SITO 100 clic in 30 giorni (Amazon 59, eBay 23, AliExpress 6, Kelkoo 6, Awin 6), **0 il 24/12**. Awin ieri 0, mese 18, 0 vendite. Kelkoo ieri 14 clic ma 0 pagati; mese 25, pagati 6, 0 vendite, 0,31 €.
I 14 clic Kelkoo del 24/12 non passano dal nostro contatore, che in prova funziona: origine non nota (possibili link diretti nei post Telegram o programmi automatici). Non contarli come crescita.

Letti il 26/12 alle 11:44: SITO 104 clic in 30 giorni (Amazon 62, eBay 23, Kelkoo 7, AliExpress 6, Awin 6). Awin mese 18 clic, 0 vendite. Kelkoo 25/12: 24 clic, 1 pagato; mese 49 clic, 7 pagati, 0 vendite, 0,36 €. Google (Windsor, ultimo giorno disponibile 24/12): dal 17 al 24/12 2 clic e 93 visualizzazioni; pagine `/come-scegliere/` ancora 0 visualizzazioni.

Letti il 27/12 alle 11:45: SITO 105 clic in 30 giorni (Amazon 62, eBay 23, AliExpress 7, Kelkoo 7, Awin 6), 1 il 26/12. Awin mese 18 clic, 0 vendite. Kelkoo 26/12: 27 clic, 0 pagati; mese 76 clic, 7 pagati, 0 vendite, 0,36 €. Google (Windsor, fino al 25/12): 66 clic in tutto dall'11/12, 3.610 visualizzazioni; dal 17 al 25/12 2 clic e 98 visualizzazioni. Pagine `/come-scegliere/` ancora 0 visualizzazioni.

Letti il 28/12 alle 11:45: SITO 108 clic in 30 giorni (Amazon 64, eBay 24, AliExpress 7, Kelkoo 7, Awin 6), 1 il 27/12. Awin mese 19 clic, 0 vendite. Kelkoo 27/12: 46 clic, 0 pagati; mese 122 clic, 7 pagati, 0 vendite, 0,36 €. Google (Windsor, fino al 26/12): 66 clic in tutto dall'11/12; dal 17 al 26/12 2 clic e 105 visualizzazioni. eBay, Amazon e AliExpress: non letti.

Letti il 29/12 alle 11:46: SITO 108 clic in 30 giorni (Amazon 64, eBay 24, AliExpress 7, Kelkoo 7, Awin 6), 2 il 28/12. Awin mese 19 clic, 0 vendite. Kelkoo 28/12: 78 clic, 0 pagati; mese 200 clic, 7 pagati, 0 vendite, 0,36 € (il contatore del sito ne vede 7 in tutto: vedi nota clic non spiegati in STATO). Google (Windsor, fino al 27/12): 66 clic in tutto dall'11/12; dal 17 al 27/12 2 clic e 116 visualizzazioni. eBay, Amazon e AliExpress: non letti.

**Regola dei 14 giorni** (punto 6 del compito): visite ferme dal 17/12, clic ai negozi fermi dal 20/12. Al 28/12 non sono ancora 14 giorni. Se il 3/1 sono ancora ferme tutte e due, NON aggiungere altre pagine: scrivere a Maurizio e proporre l'alternativa (citazioni e canali diversi da Google).

| Giorno | Visite Google | Clic ai negozi | Vendite | Pagina del giorno |
|---|---|---|---|---|
| 22/12 | circa 1 | 4 | 0 (eBay, Kelkoo) | |
| 23/12 | non ancora disponibile | 4 | 0 (eBay, Kelkoo) | 17 pagine "Quale comprare" |
| 24/12 | 0 | 0 | Awin 0, Kelkoo 0 (mese); eBay e Amazon non letti | saldi, TV 75 pollici, Galaxy Z Flip8 o Flip7, Redmi 17 o Redmi Note 17 |
| 25/12 | 0 | 4 | Awin 0, Kelkoo 0; eBay e Amazon non letti | Moto G57, G67 o G77 |
| 26/12 | 0 | 1 | Awin 0, Kelkoo 0; eBay e Amazon non letti | Friggitrice ad aria Philips da 4, 6, 7 o 9 litri |
| 27/12 | 0 | 1 | Awin 0, Kelkoo 0; eBay e Amazon non letti | Macchina caffè De'Longhi: Stilosa, Dedica o Icona |
| 28/12 | 0 (8 visualizzazioni) | 2 | Awin 0, Kelkoo 0; eBay e Amazon non letti | Soundbar JBL: Bar 2.0, SB510, SB550 o Bar 2.1 (dal report del lunedì: Samsung S90H) |
| 29/12 | 0 (9 visualizzazioni) | 2 | Awin 0 (1 clic), Kelkoo 0 (160 clic, 0 pagati: robot); eBay e Amazon non letti | Nessuna nuova: migliorata `/come-scegliere/saldi/` |
| 30/12 | 0 (10 visualizzazioni) | 2 | Awin 0 (0 clic), Kelkoo 0 (226 clic, 0 pagati: tutti robot); eBay, Amazon e AliExpress non letti | Nessuna. Testo gruppi: Motorola Edge 60 |
| 31/12 (scritto alle 12) | non ancora disponibile | 1 (giorno chiuso) | mese: Awin 20 clic e 0 vendite; Kelkoo fino al 30/12 586 clic, 7 pagati, 0 vendite, 0,36 €; sito 113 clic in 30 giorni; eBay, Amazon e AliExpress non letti | Nessuna. Testo gruppi: Galaxy Watch9 40 mm. Google: saldi, listino e tv-75-pollici indicizzate; iphone-17-16-o-16e sconosciuta |
| 1/1 (scritto alle 12) | non ancora disponibile | giorno in corso, non letto | 31/12: Awin 0 clic, 0 vendite; Kelkoo 166 clic (165 robot, 1 pagato). Dicembre Kelkoo: 752 clic, 8 pagati, 0 vendite, 0,41 €. Sito 113 clic in 30 giorni; eBay, Amazon e AliExpress non letti | Nessuna. Testo gruppi: Galaxy A18. Google: saldi, listino e tv-75-pollici indicizzate (lette il 29/12); iphone-17-16-o-16e sconosciuta |
| 2/1 (scritto alle 12) | 31/12: 0 (24 visualizzazioni, posizione 51); 1/1 non ancora disponibile | 1/1: 0 (giorno chiuso); 2/1 in corso, non letto | 1/1: Awin 0 clic, 0 vendite; Kelkoo 170 clic (tutti robot), 0 pagati, 0 vendite. Sito 113 clic in 30 giorni; eBay, Amazon e AliExpress non letti | Nessuna. Testo gruppi: OPPO Find X10 Pro Max. Google: saldi, listino e tv-75-pollici indicizzate (lette il 29/12); iphone-17-16-o-16e sconosciuta |

## Temi suggeriti per le prossime pagine (25/12)
Dalle ricerche più frequenti su Trovaprezzi (pagina senza data) e dai clic idealo ottobre-novembre. Il primo senza pagina nostra è il Moto G57:
1. (FATTO il 25/12) Moto G57, G67 o G77. 2. (COPERTO il 26/12 da `/confronto/moto-g05-vs-moto-g06/`: non fare una seconda pagina) Moto G05 o G06. 3. Pixel 10a, solo se ha prezzi in almeno 2 negozi.
4. (FATTO il 26/12) Friggitrici ad aria Philips: scelte perché "philips na221/00 serie 2000" aveva 19 visualizzazioni in posizione 10. I telefoni di oggi hanno ormai i confronti: per le prossime pagine meglio elettrodomestici e TV con ricerche vere in Search Console.
5. (FATTO il 27/12) De'Longhi Stilosa, Dedica o Icona: "macchina caffè stilosa" e simili, 10 visualizzazioni in posizione 20 sulla scheda Stilosa. Altri temi con ricerche vere e prezzo in più negozi: soundbar JBL Bar 2.0 (posizione 10), TV Philips 32 pollici 32PHS5500 (posizione 11), De'Longhi Magnifica S (posizione 26).
6. (FATTO il 28/12 dal report del lunedì) TV Samsung S90H, 48-77 pollici: non rifarla.
7. (FATTO il 28/12) Soundbar JBL: "jbl bar 2.0 all in one mk2" in posizione 11 prima del calo. Altre soundbar con prezzo in 3-5 negozi: Hisense HS2100 o HS3100, LG S40T o S70TY, TCL S55H.
8. (FATTO il 29/12) Saldi: 19 prodotti con prezzo del 24/12 e di oggi, link diretto al negozio e a tutte le pagine "Quale comprare". Dal 2 al 5/1 conviene rifare il conto dei prezzi saliti e scesi (testo fisso, datato 29/12).
Già coperti: iPhone 17, 18 Pro/Pro Max, Galaxy S26, A57 (con A27), Redmi Note 17, Honor Magic8 Lite.

## Perché non vende
1. Visite quasi zero. Con 17 clic ai negozi zero vendite è normale: di solito ne servono 50-100 per una (regola pratica, non un nostro dato).
2. Dal 17 al 23/12 migliaia di schede mostravano la home: visite crollate. Riparato il 23/12.
3. Bing non riceveva le pagine dal 20/12 (avviso vuoto ma "verde"). Riparato il 23/12: 11.128 pagine inviate.
4. Le schede nuove hanno poca fiducia su Google: nessun sito ci cita.

## Fatto il 23/12 (chat Traffik)
- 17 pagine "Quale comprare" (`SFIDE` in `src/prototipo.html`) con prezzi dal vivo.
- Bot Telegram @kualphone_offerte_bot: cerca il prezzo e avvisa se scende. Tasto su 1.454 schede.
- 7 messaggi Telegram programmati, 28/12-9/1.
- Tasto WhatsApp nelle 17 pagine. Piano: https://claude.ai/artifact/X3zbk4yK5BDuFihhSs877b

## Cosa non è riuscito
- Nessuna visita o vendita nuova dimostrata: le pagine sono di ieri e i numeri non sono stati riletti.
- Avvisi del bot: mai provati con una persona vera.
- Annunci Bing fermi: eBay vuole un'approvazione per il traffico a pagamento.
- Compito automatico "Piano 5000 clic KualPhone": creato il 24/12, ogni giorno alle 11:37.

## Da fare, in quest'ordine
1. (24/12: letti Google, eBay, Kelkoo, Awin e Amazon; manca AliExpress) LEGGERE I SOLDI: Kelkoo, eBay Partner Network, Awin, Search Console, conteggio `clic` nel database. Serve il login di Maurizio nel browser. Scrivere i numeri qui.
2. (FATTO il 24/12 senza cliccare i link Kelkoo, che vieta i clic automatici) PROVARE L'ACQUISTO da telefono, senza comprare: 10 prodotti, tasto → negozio giusto, stesso prodotto, stesso prezzo. Pochi clic: servono solo a controllare. Mai comprare dai nostri link.
3. PRIME VISITE VERE entro il 5/1: canali pubblici e gruppi con il bot. Maurizio non manda messaggi diretti a nessuno (24/12): non proporglielo. Nei gruppi Facebook solo dove le regole lo permettono, un testo utile e non copie uguali a raffica.
4. (FATTO il 24/12: saldi, TV 75, Z Flip8) PAGINE SALDI entro il 4/1 (i saldi partono il 5/1 in quasi tutta Italia), poi TV 75 pollici, Galaxy Z Flip8, Switch 2. Controllare prima `/come-scegliere/saldi/`, che c'è già.
5. FARSI CITARE: una pagina con dati nostri (cali di prezzo veri, storico disponibile dal 28/12 circa) da proporre a blog e giornali. Email solo con il sì di Maurizio.
6. Prima di toccare altro nella grafica: vietato finché i punti 1-4 non sono fatti.

## Soglie
- 4/1: visite Bing ancora zero → cercare cosa blocca.
- 6/1: bot sotto 5 avvisi → cambiare posizione e testo del tasto; 20 = promosso.
- 11/1: pagine "Quale comprare" tra 8° e 20° posto → migliorarle; zero visualizzazioni dopo 21 giorni → cambiare tema.

## Restano a Maurizio
- Modulo eBay "PLA / Paid Traffic": https://partnernetwork.ebay.com/sbm
- AdSense, dati di pagamento: https://adsense.google.com/adsense/u/0/pub-5237390448281733/onboarding/payments
- HONOR: approvato e tasto online; prime schede promesse entro una settimana.

## Regole
- La scadenza dell'abbonamento Claude riguarda un altro account: non ricordarla a Maurizio (24/12).
- Più chat lavorano sullo stesso repo: `git pull --rebase`, mai force push. Modificare solo `src/`, poi "Costruisci sito" pubblica (15-30 minuti) e si controlla la pagina vera.
- Non toccare config.json, chiavi, orari, regole prezzi, indirizzi delle pagine. Non cancellare prodotti. Niente prezzi o recensioni inventati, niente clic finti.
- Un lavoro "verde" non basta: guardare il risultato (IndexNow era verde e vuoto).
- Automatici attivi: Prezzi ogni 3 ore, Controllo offerte 7:33, Guardiano 8:10 e 20:10, Report lunedì 8:47, Telegram 4 post al giorno.

---
# Archivio: quadro del 17/12 (superato)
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
