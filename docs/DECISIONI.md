# Decisioni prese da Claude senza chiedere (regola zero, 16/12/2026)
Si chiede a Maurizio solo per: login, password, codici, termini, soldi. Il resto si decide qui, con il motivo.

## Definizione di "fatto" (non scritta nel brief: la fisso io)
Un turno è finito quando è tutto verde:
1. Costruzione del sito senza errori e `tools/test.js` = "NESSUN PROBLEMA".
2. "Controllo sito vero" dopo la pubblicazione = OK (0 errori).
3. Sitemap: 0 pagine di livello C, 0 liste vuote.
4. Ultimo giro prezzi riuscito e storico D1 = 200.
5. `docs/STATO.md` aggiornato; ogni cosa che dipende da Maurizio è in `docs/AZIONI-UTENTE.md` con un clic finale.
Numeri da far crescere (non bloccano il turno, guidano la prossima cosa da fare): prodotti con prezzo vero (16/12: 147), schede A in sitemap (16/12: 135).

## Decisioni
- 26/12 – **Titoli delle schede con il prezzo ("da 899 €"): NON li cambio adesso.** Motivo: le visite da Google stanno ripartendo dopo il guasto del 17-23/12; cambiare 6.800 titoli ora confonderebbe la misura del 28/12 e del 4/1. Si decide con i dati di Search Console (clic/visualizzazioni per pagina) letti con Windsor.ai.
- 26/12 – **Pagine doppie `/telefono/<x>/` e `/prodotto/<marca-x>/`** (25 telefoni, es. Galaxy A56): restano entrambe per ora. Prima si guarda in Search Console quale delle due Google mostra; poi la canonica va su quella, senza cambiare indirizzi.
- 26/12 – **Numero annuncio per `bloccati.json`**: per i link Kelkoo si usa `offerId` (il primo numero lungo del link è un orario che cambia a ogni giro, quindi il blocco non funzionava).
- 16/12 – **KQ (stile "Ki" di Kimovil)**: punteggio da 4 a 10 calcolato nel sito solo dalle caratteristiche ufficiali (percentile nella categoria di ogni valore "più alto è meglio", al contrario per peso/rumore/consumi, più 5G, OLED, IP, anno). Nessun dato copiato da Kimovil. Se un prodotto ha meno della metà dei dati, il badge KQ non compare (punteggio non affidabile). Ordine predefinito delle liste = "KQ Qualità-Prezzo": prima i prodotti con prezzo vero (KQ − log2(prezzo/mediana)), poi gli altri per KQ.
- 16/12 – **Assicurazioni non sono prodotti**: "Xiaomi Care", "protezione danno accidentale/furto", AppleCare ecc. escluse dai prezzi (erano finite su 9 telefoni a 52–139 €). Tolte anche dallo storico.
- 16/12 – **Foto**: catalogo = foto ufficiali Icecat (fino a 6 per scheda, galleria con zoom). Telefoni della prima versione: foto Icecat se il modello è in catalogo (8 su 25), altrimenti la foto del prodotto AliExpress quando c'è un'offerta. iPhone: nessuna fonte gratuita e lecita di foto, restano i disegni finché non arriva un negozio affiliato che vende Apple.
- 16/12 – **Sconti veri**: solo con ≥ 14 giorni di storico, confronto con la mediana degli ultimi 30 giorni (escluso oggi), soglia −5%. Calcolati in `tools/prezzi/aggiorna.js` (campo `cv`), mostrati in cima a `/offerte/`. Motivo: il brief vieta gli sconti dichiarati dal negozio.
- 16/12 – **Categorie a `/smartphone/`, `/tv/`…: NON le faccio.** Motivo: `/tv/` è già usato dalle nostre schede TV e `/telefono/` è indicizzato; cambiare 145 indirizzi di categoria porta rischio SEO senza guadagno. Le categorie restano a `/catalogo/<cat>/`.
- 16/12 – **Amazon sotto 30 €: rimandato.** Motivo: il catalogo non ha accessori e senza API non possiamo mostrare prezzi; i link "Cerca su Amazon" sono già su tutte le schede. Si riapre quando arriva il catalogo accessori.
- 16/12 – **Precisione prima della quantità**: un'offerta incerta non va online. Meglio 15 prezzi giusti che 30 con una ventola.
- 16/12 – **Catalogo guidato dai negozi**: i prodotti che un negozio approvato vende (con codice a barre) entrano nel catalogo se Icecat ha la scheda ufficiale. Senza scheda Icecat non creo pagine (sarebbero pagine povere).
- 16/12 – **Indirizzi fissi**: un indirizzo /prodotto/ assegnato non cambia più, anche se arriva un prodotto con nome simile (il nuovo prende il suffisso).
- 16/12 – **Solo Italia**: feed di altri paesi (CH, DE, …) esclusi anche se in lingua italiana.
- 16/12 – **Schede "dal negozio ufficiale"** (cambio rispetto alla decisione sopra): Icecat gratuito non ha i Xiaomi nuovi (prova: "GTIN can not be found", alcuni solo con Icecat a pagamento). Creo la scheda con nome, foto, versioni, colori e codici a barre presi dal negozio ufficiale del marchio, con la scritta "scheda tecnica completa non ancora disponibile". Niente specifiche inventate. Solo negozi ufficiali di marca, solo categorie del sito, niente accessori. Restano in memoria 14 giorni dopo l'ultima volta che il negozio le vende o ne ha il prezzo.
- 16/12 – **Schede dal negozio, nomi puliti**: il nome del modello si taglia a " | " (testi di marketing) e si tolgono dal fondo anche colori con nome strano (Cloud, Glacier, Nebula, Titan, Juniper, Ripple, Ceramic…). Motivo: un colore preso come modello crea una scheda doppia con una sola versione. Monitor "EU"/"2026" non uniti: senza prova non li considero lo stesso prodotto.
- 16/12 – **Telegram a 4 post al giorno** (09:00, 12:30, 19:00, 21:30 ora italiana d'inverno) e con prezzo vero (negozio + data) quando c'è; prima i prodotti con prezzo. Motivo: Maurizio chiede più traffico; i prezzi mostrati sono solo quelli già verificati dal sito, mai Amazon. Con l'ora legale: spostare i cron di un'ora.

- 16/12: ID app e ID campagna eBay messi nel workflow (non sono segreti); resta segreto solo il Cert ID. Auto mode ha bloccato una prova che stampava parti del segreto: non si ripete.

- 16/12: eBay cerca per codice a barre a fette di 400 per giro (non tutto insieme) per stare sotto il limite giornaliero; offerta tenuta 4 giorni in cache. Si prende l'annuncio nuovo più economico (prezzo + spedizione) che supera i controlli; venditori fuori Italia ammessi se spediscono in Italia (segnati come non italiani).

## 16/12 – Amazon in evidenza (Maurizio: servono 3 vendite con tag kualphone-21)
- Riga Amazon.it sempre visibile nelle schede (anche quando ci sono altri prezzi), stile Kimovil: bandierina Italia + "Consegna veloce con Prime, dove disponibile" (detto con riserva: non verificato per singolo prodotto). Niente logo Amazon disegnato (regola del progetto): lettera su fondo arancio. Prezzo non mostrato: non lo abbiamo, non si inventa.
- Per fare le 3 vendite in fretta: far girare link con tag su Telegram/social verso schede con riga Amazon.

## 16/12 – privacy del titolare e protezione dai copiatori (richiesta di Maurizio)
- Tolti da tutte le pagine: partita IVA, nome in piè di pagina, città, "Awin" e il publisher ID. Restano: "ditta individuale KualPhone" e l'email nell'informativa privacy (la legge chiede almeno chi è il titolare); dati fiscali "su richiesta scritta". Rischio noto: art. 7 D.Lgs. 70/2003 per i siti commerciali chiede nome, sede e P.IVA visibili; se un negozio o una rete li richiede, rimetterli subito in Privacy.
- Link di affiliazione: restano nel codice (non si possono nascondere: le reti vietano il cloaking).
- Anti-AI: robots.txt con 38 bot di intelligenza artificiale bloccati, meta `tdm-reservation`, file `/.well-known/tdmrep.json`, clausola nei Termini d'uso (riserva dei diritti di estrazione testo e dati, art. 70-quater L. 633/1941). Protezione vera contro i bot scorretti: attivare in Cloudflare "Block AI bots" (azione di Maurizio, un clic).
- 16/12: offerte eBay per codice a barre accettate solo se il titolo ha lo stesso modello (codice tipo a54/s22/fold7, o numero tipo "Razr 50"), nessuna parola Pro/Ultra/Plus in più o in meno. Meglio perdere qualche offerta giusta che mostrarne una sbagliata.

## 16/12 sera – chat SITO
- eBay per **nome** sul catalogo (telefoni, tablet, smartwatch, cuffie, console): resa 80% contro 2% del codice a barre, ma il primo giro ha lasciato passare usato "Come Nuovo", versioni USA (SM-…U), Cina, preordini. Decisione: solo venditori in Italia, almeno 2 annunci dello stesso modello, prezzo ≥ 60% della mediana, `NO_EB` comune. Meglio meno prezzi ma giusti (regola zero "precisione prima della quantità").
- TV, portatili, elettrodomestici restano solo con codice a barre su eBay (nomi lunghi o codici: la ricerca per nome non è affidabile).
- Finestra prezzo eBay per prodotti con listino: 60–150% (prima 45–180%): AirPods Pro 2 a 105 € e DJI Pocket 3 a 250 € non sono prezzi veri.
- "Active" aggiunto alle parole che distinguono un modello (Smart Band 9 ≠ Smart Band 9 Active).
- Schede doppie per nome (31 gruppi): **non unite**. Motivo: indirizzi /prodotto/ già assegnati e indicizzati, codici a barre diversi; unire richiederebbe redirect e rischia di mescolare prezzi.
- Tradedoubler rifiutato per "No traffic": nessuna replica. Si riprova con numeri di Search Console.
- Candidature Awin: una per volta, perché ogni modulo chiede la spunta dei termini (di Maurizio). Pixmania IT è la prima (fa elettronica, ha feed).

- 16/12 sera: Maurizio dice **no** a dati personali, nomi e a citare i dati dei produttori sul sito. Quindi: niente nome/foto/P.IVA/sede in "Chi siamo" e piè di pagina (restano solo quelli già nella Privacy, minimo di legge), testo "Come scegliamo" senza Icecat/produttori. Rischio noto per le reti (audit 16/12): senza dati aziendali visibili le reti selettive possono rifiutare.

## 17/12 – chat SITO
- Blocco GitHub (pagamenti): causa dei prezzi fermi. Non ho cambiato i cron; la scelta (pagare / repo pubblico / altro) è di Maurizio. Se paga: portare `prezzi.yml` a ogni 6 ore.
- Passo "Pubblica" di prezzi.yml: `git pull --rebase --autostash` (prima falliva con "unstaged changes").
- eBay Europa (DE/FR/ES) solo come ripiego quando l'Italia non dà 2 conferme; spedizione ≤15%; max 120 chiamate UE a giro; offerte marcate `eu`. Motivo: coprire più prodotti senza abbassare la precisione.
- 100% dei prezzi non è un obiettivo onesto: restano senza prezzo i modelli senza offerte reali; quelle schede restano scheda tecnica (noindex).
- Reti affiliate: iscrizione come editore è gratuita; la tabella ricevuta con "fee ~1.000 €" parla di costi per gli inserzionisti. Kelkoo/Twenga/Connexity/Trovaprezzi sono comparatori dove i negozi pagano a click: non sono reti per KualPhone.

## 19/12/2026 — Controllo automatico delle offerte (senza che Maurizio cerchi errori)
- Ogni giro di "Prezzi veri", prima di pubblicare: (1) verifica eBay a tappeto sulla scheda vera dell'annuncio (nuovo sigillato, venditore aziendale ≥50 recensioni e ≥98%, spedizione, dall'Italia); (2) titolo coerente: niente ricambi (display/frame/vetro/batteria…), niente altra versione (Smart, Fusion, Lite, Pro…), niente altra serie (Redmi/POCO al posto di Xiaomi); (3) prezzo assurdo: sotto il 55% degli altri negozi o sotto il 45% del listino = tolto; (4) controllo AI gratuito (GitHub Models, GITHUB_TOKEN, permesso models: read) su ogni annuncio nuovo eBay/AliExpress, giudizio tenuto 20 giorni in tools/prezzi/ai-verdetti.json. Se l'AI non risponde, restano le regole.
- Modelli fuori vendita: tolti dal sito solo dopo 4 ricerche eBay a vuoto in 7+ giorni (tools/prezzi/ricerche.json → public/data/fuori-vendita.json, applicato da filtri-extra.js). Niente cancellazione per anno: avrebbe tolto PS5, Switch, iPhone 14, friggitrici ancora in vendita.
- AliExpress: cerca solo marche presenti su AliExpress (~1.250 schede), nome pulito, 1 annuncio basta se negozio ufficiale.

## 19/12 – Lingue per chi vive in Italia (richiesta di Maurizio)
- Decisione: sì, selettore lingua sul sito attuale (kualphone.com), stessi negozi italiani, prezzi in €, stessa SIM italiane. Prima INGLESE (riusa `tools/lang/build-en.py` + `en.json`, ~870 frasi), pubblicata come sezione `/en/` con `hreflang`, non come progetto separato per il Regno Unito.
- Il Regno Unito (sterline, `.co.uk`, SIM UK) resta rimandato: prima prezzi italiani veri (Kelkoo, Awin).
- Altre lingue dopo l'inglese, nell'ordine: spagnolo, rumeno, francese, arabo, cinese (da confermare con i dati di Search Console quando ci sono visite).
- Da fare per l'inglese: nomi caratteristiche Icecat in inglese, testi legali, selettore in testata, `hreflang` e sitemap per lingua.
- 19/12: nel controllo giornaliero non blocco un annuncio se è corretto per almeno un'altra scheda (il blocco vale per annuncio, non per scheda); annoto il caso in STATO.md.
- 19/12: il servizio AI gratuito di GitHub (Models) non risponde (solo "OK"); non si cercano AI a pagamento senza il consenso di Maurizio (costi). Il controllo resta: filtri automatici + controllo giornaliero di Claude. Il codice AI resta pronto e ripartirà da solo se il servizio torna.
- 19/12 – **Prezzi Amazon senza API: nessuna scorciatoia lecita.** Regole Amazon.it (Requisiti di partecipazione 2(b), agg. 14/4/2026): il sito può mostrare prezzi Amazon solo se il link lo serve Amazon o se arrivano da Creators API/PA API. La PA API 5 è chiusa (maggio 2026); la Creators API chiede **10 vendite qualificate negli ultimi 30 giorni** sul marketplace (non più 3). Gli annunci Amazon con prezzo (Native Shopping Ads) mostrano solo Amazon.com. Keepa/Rainforest/scraper = vietati (prezzi non da Amazon + divieto di raccolta automatica dati) → rischio chiusura account e perdita commissioni. Scelto: niente prezzi Amazon finché non c'è l'accesso API; si spinge sulle vendite (accessori, regali, Telegram); il collegamento alla Creators API si scrive appena Amazon dà le chiavi (mezza giornata di lavoro di Claude).
- 19/12 – **Attenzione regola Amazon 6(y)**: "il tuo Sito non deve avere tracciamento prezzi e/o funzionalità di alert dei prezzi, salvo diversamente indicato da Amazon". KualPhone ha "Storico prezzi" e "Avvisami se scende". Deciso: per ora restano (servono per eBay/AliExpress/Xiaomi e Amazon oggi non paga nulla); Maurizio chiede il permesso ad Amazon (AZIONI-UTENTE). Se Amazon dice no, o prima di richiedere la Creators API, si nascondono sul sito.

## 19/12 – telefoni ancora venduti non vanno tolti per anno (richiesta di Maurizio)
- Tolto il taglio "anno di uscita ≤ 2023" da `tools/icecat/filtri-extra.js` (vetrina) e da `tools/prezzi/aggiorna.js` (elenco ricerche prezzi). Ora i modelli vecchi ma ancora in vendita vengono cercati e restano sul sito se hanno un prezzo vero. Escono solo dopo 4 ricerche a vuoto in 7+ giorni (`fuori-vendita.json`).
- Caso Oppo Reno13 Pro (anno 2025, nuovo ~399 € su Amazon): non era tolto per anno, ma non ha ancora un prezzo vero (Amazon non si può mostrare senza API). Compare da solo appena eBay/AliExpress/Kelkoo/Awin danno un'offerta.

## 20/12 – Perché i prezzi sul sito restavano vecchi (indagine su GitHub, richiesta di Maurizio)
- **Causa 1 – un compito cancellava il lavoro dell'altro.** "Foto vere" veniva messo in coda alle 04:12 ma partiva alle 05:02, dopo "Prezzi veri"; GitHub però gli dava la versione del sito di quando era stato messo in coda (senza i prezzi nuovi delle 04:59). Al momento di pubblicare andava in conflitto e il ripiego `git reset --soft origin/main` ripubblicava TUTTI i suoi file, compreso il vecchio `prezzi.js` → prezzi tornati a quelli del 19/12 16:49. Stesso rischio in "Catalogo Icecat" e "Prezzi veri".
  - Deciso: tutti i compiti che pubblicano partono dalla versione più nuova (`ref: main`) e pubblicano con `tools/pubblica.sh`: in caso di conflitto rimette sopra main SOLO i file di dati che il compito ha cambiato davvero e chiede la ricostruzione del sito ("Costruisci sito"). Mai più file vecchi ripubblicati. Provato in locale su due casi di conflitto.
- **Causa 2 – il giro prezzi andava oltre il tempo massimo.** Kelkoo cercava un prodotto alla volta: 52 minuti. Il giro intero superava i 75 minuti e GitHub lo annullava (3 giri su 5 tra il 19 e il 20/12).
  - Deciso: Kelkoo fa 4 ricerche insieme con un massimo di 30 minuti (rallenta da solo se Kelkoo risponde "troppe richieste"); tempo massimo del giro portato a 120 minuti.
- **Causa 3 – controllo AI.** Non è un nostro errore: GitHub ha chiuso il servizio "GitHub Models" il 30/07/2026; il suo indirizzo risponde "OK" a tutto, anche senza password. Non si può riparare. Resta: filtri automatici + controllo giornaliero di Claude. Un'AI a pagamento resta un'opzione di Maurizio (soldi), vedi AZIONI-UTENTE.
- Nota: eBay a volte esaurisce il limite giornaliero di ricerche prima delle 05 (si azzera alle 09 italiane): le offerte eBay restano quelle in memoria. Da guardare se diventa frequente.
- 20/12 – **AI a pagamento: NO per ora** (Maurizio: "scegli tu"). Motivi: i filtri automatici tolgono già ~70 annunci sbagliati a giro; il controllo giornaliero di Claude oggi ha trovato solo 2 errori su 361 (0,5%); costo stimato 2-5 € al mese più una chiave a pagamento da gestire. Si riconsidera solo se il controllo giornaliero trova più di 10 errori al giorno per una settimana di fila.
- 20/12 verifica: giro prezzi lanciato a mano finito bene in 35 minuti (prima 65-75+). Kelkoo: tutti i 6.785 prodotti in 10 minuti, nessun "troppe richieste". `pubblica.sh` ha visto che un'altra chat aveva pubblicato nel frattempo e ha chiesto la ricostruzione del sito: fatta. Prezzi sul sito con data di oggi.
- Effetto collaterale trovato e corretto: la ricostruzione chiesta stava nello stesso gruppo "prezzi" e GitHub ha annullato il giro prezzi programmato che era in attesa. "Costruisci sito" ora ha un gruppo suo ("sito").

## 21/12 – SIM di tutti gli operatori (richiesta di Maurizio)
- Mostrate subito senza aspettare Awin, con link al sito ufficiale senza affiliazione. Prezzi da pagine ufficiali e, dove non leggibili, da siti di confronto/notizie: la pagina invita a controllare sul sito dell'operatore.
- Niente pagine separate "migliori SIM": riassunto per fascia in cima a /sim/ e guida costo-sim (evitano doppioni).

## 21/12 notte
- Post programmati in anticipo senza prezzi (i prezzi cambiano prima dell'uscita).
- Il repo resta pubblico: da privato i minuti GitHub non bastano. Rivedere se si sposta il giro prezzi fuori da GitHub.

## 22/12 – lingue insieme
- en, es, fr, de sullo stesso sito, tradotte al volo (niente migliaia di file in più; il repo è già pesante).
- Il generatore non segue i link /en/ /es/ /fr/ /de/ (altrimenti copia tutto 5 volte).
- 1.000 clic in una notte non si possono garantire: niente clic finti. Fatto invece: pagine nuove indicizzabili, sitemap, IndexNow, articoli, messaggi e comunicato pronti.

## 22/12 notte (2)
- Titoli, descrizioni e dati strutturati tradotti lato server in `functions/_lang.js` (prima restavano in italiano).
- Fermato il test completo in locale (`tools/test.js`): troppo lento senza immagini; al suo posto prova mirata su 52 pagine delle 4 lingue e "Controllo sito vero" online.
- 1.000 clic entro il mattino: non garantibili; fatto solo traffico vero (ricerca, lingue, articoli, messaggi pronti da inoltrare). Nessun clic finto.

## 23/12 – Pannello account
- Accesso solo con Google: è l'unico già attivo. Niente pulsanti Facebook/Twitter finti; si aggiungono solo se Maurizio crea le app su quei servizi.
- Valuta: solo Euro (i prezzi arrivano da negozi che spediscono in Italia), mostrata come informazione e non come scelta.
- Nel pannello nessun logo di terzi disegnato: "Continua con Google" è solo testo; il pulsante ufficiale Google compare nella finestra di accesso.
- [x] Intestazione controllata a 360, 412 e 1200 px; pannello e ricerca aprono senza errori.


## 23/12 – "prodotti pochi, verifica le liste" (Maurizio)
Verifica fatta (strumento nuovo `tools/prezzi/kelkoo-esplora.js`, workflow manuale "Prova Kelkoo", solo lettura):
- **Pagine /offerte/: mostravano solo i prodotti con prezzo in `prezzi.js`** (eBay, AliExpress, Xiaomi…), non i ~7.500 prodotti dei negozi (prezzo nell'elenco, campo `pv`). Es. portatili 31 invece di 450, cuffie 92 invece di 1.459. Deciso: `tools/liste.js` conta anche `pv`; al massimo 80 per categoria (prima quelli venduti da più negozi) per tenere `liste.json` leggero (1,2 MB).
- **Console: solo 5 prodotti.** Kelkoo in Italia non ha console (cercando "PlayStation 5" escono cuffie e router). eBay non trovava le PS5/PS4/ROG Ally perché cercava il nome Icecat intero ("Sony Interactive Entertainment PlayStation 5 825 GB Wi-Fi Nero"). Deciso: in `aggiorna.js` per le console si cerca un nome corto ("Sony PlayStation 5"); le confezioni con giochi tengono il loro nome; scartati gli annunci Digital/OLED/con gioco se la scheda non lo è. I prezzi compaiono man mano che eBay gira (limite ricerche giornaliero).
- **Tablet**: Kelkoo non ha una categoria tablet separata (stanno con i portatili, già letti): nessuna aggiunta possibile da lì.
- **Negozi in più** nel catalogo dai negozi: Ecoportatil, Tirolix, Articoitaly, Gedshop, Tecnomat, Obi, Giordanoshop, Megaclima (solo nuovo; un prodotto entra solo se lo vende anche un grande negozio o un secondo negozio). NON aggiunti: Thomann (strumenti musicali/casse professionali, fuori tema), Aosom ed Expondo (articoli generici/professionali).
- Categorie nuove possibili (Kelkoo le ha): climatizzatori (144801), stampanti multifunzione (100052213). Non fatte oggi: servono pagine, filtri e menu nuovi. Prossimo passo se servono altri prodotti.
- Build locale non completata (senza accesso alle immagini è troppo lenta): la fa "Costruisci sito" su GitHub.

## 23/12 – più prodotti nelle categorie che ci sono già
- Misurato con "Prova Kelkoo" (sim=1): dei ~22.000 codici a barre buoni nei feed, **~9.000 venivano scartati** solo perché venduti da un unico negozio non "grande" (Price1 da solo ~7.600: frigoriferi 1.913, portatili 1.383, lavastoviglie 1.023, TV 396…; Notino 280 tra rasoi e spazzolini; Fotokoch 132 fotocamere; Miticoshop 410).
- Deciso: basta un negozio solo se è in `FIDATI` (Price1, Notino, Fotokoch, Miticoshop, Eudion, Fratelli Mugnaini, Smarterstore, Agrieuro): negozi grandi, con prezzi e spedizione veri, solo prodotti nuovi. Gli altri negozi piccoli restano con la regola "grande negozio o 2 negozi".
- Restano fuori da Google (noindex) le schede con un solo negozio e senza scheda tecnica completa: si vedono sul sito ma non pesano sulla qualità per Google.
- Effetto atteso: da ~8.900 a ~15.000 prodotti nelle liste, in 1-2 giri del catalogo negozi (la scheda tecnica Icecat si cerca al massimo 45 minuti per giro, il resto al giro dopo). Il repo cresce (schede in `public/data/p`): da tenere d'occhio.

## 23/12 – "più frigoriferi che telefoni" (Maurizio)
- Perché: un telefono = una scheda per modello (colori e memorie insieme: 1.220 codici a barre nei negozi diventano ~480 modelli); un frigorifero = una scheda per codice, e i produttori fanno lo stesso frigorifero con un codice diverso per ogni catena (Price1 da solo ne ha ~1.900). I 479 telefoni sono quasi tutti i modelli nuovi in vendita oggi nei nostri negozi; dei 384 telefoni Icecat senza prezzo quasi tutti sono vecchi (Galaxy A31, Note20, Moto G42…) e non si vendono più nuovi.
- Deciso: (1) eBay cerca per primi, a ogni giro, fino a 60 telefoni/console/tablet/orologi del catalogo ancora senza prezzo (ognuno al massimo ogni 20 ore), poi il giro normale; (2) NON gonfiare i telefoni con ricondizionati o con schede inventate da annunci eBay; (3) NON togliere i frigoriferi: sono prodotti veri con prezzo vero. Unire i frigoriferi "gemelli" (stesso modello, codice per catena) resta da fare con cura: abbassa il numero e mette più prezzi nella stessa scheda.
- Il menu e la home mettono comunque i telefoni per primi.

## 23/12 – ricondizionati SÌ (Maurizio: "anche ricondizionati")
- Correzione: la regola "solo nuovo" era stata scritta da una chat precedente (commento in aggiorna.js e STATO 19/12) senza una richiesta esplicita di Maurizio. Ora i ricondizionati entrano.
- Regole: offerte ricondizionate SEMPRE separate dal nuovo (prezzi.js campo `r`, mai nel "Prezzo migliore" del nuovo, nello storico, nei cali, nelle offerte Telegram). Etichetta "Ricondizionato" e avviso "non sono nuovi, garanzia di legge del venditore". Escluso l'usato "così com'è" (grado C, difettoso, per pezzi, bloccato iCloud). Tolte le offerte ricondizionate che costano quanto o più del nuovo (≥98%) o meno del 20% del nuovo (errori).
- Fonte: Kelkoo (Rehappy, Shopricondizionati e altri: ~1.300 offerte di telefoni). Ricerca per nome anche per telefoni, tablet, orologi e console già trovati col codice a barre (max 900 a giro).
- Un prodotto con SOLO offerte ricondizionate entra nelle liste (prezzo "da X € ricondizionato") e non va più in "fuori vendita": tornano molti iPhone e Galaxy degli anni passati.
- Non ancora: eBay ricondizionato certificato e schede nuove dai feed dei negozi di ricondizionati (modelli non in archivio). Da fare dopo aver visto il primo giro.
- 23/12 sera, miglioria: i ricondizionati si prendono anche dagli elenchi completi dei negozi (feed Kelkoo: ~1.300 offerte di telefoni ricondizionati da Rehappy, Shopricondizionati, Ecoportatil…), senza richieste in più. Abbinati alla scheda dello stesso modello (iPhone 13 Pro, Galaxy S23 Ultra, Z Flip4, A54…); se ci sono più schede dello stesso modello vince quella col nome più semplice (non "Enterprise Edition"). Modelli che non abbiamo in archivio (es. Redmi Note 13 Pro): non abbinati, per ora.

## 26/12 – confronti tra telefoni
- Solo 214 coppie scelte a mano (stessa fascia, modello nuovo contro vecchio, fratelli di gamma), non tutte le ~3.000 possibili: pagine quasi uguali in massa possono far perdere fiducia a Google.
- Niente voti nostri nelle pagine nuove: il verde solo dove un numero lo dice. RAM, memoria e megapixel si mostrano ma non fanno vincere nessuno.
- Se dopo 21 giorni (16/1) sono senza visualizzazioni: non aggiungerne altre.

## 28/12/2026 – Lavoro SEO senza chiedere conferma
- Maurizio: sulle scelte di traffico e SEO decide Claude, senza chiedere. Restano da chiedere soldi, password, termini.
- Deciso: su Google solo le schede dai negozi con almeno 2 negozi (`functions/_indice.js`).

## 29/12/2026 – Meno pagine per Google, stop alle pagine nuove
- Deciso con Maurizio: traduzioni e schede dai negozi fuori da Google, compito giornaliero solo di controllo, offerte nei gruppi. Usato `googlebot` e non `robots` perché i dati riguardano solo Google: Bing resta com'è.
