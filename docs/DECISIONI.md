# Decisioni prese da Claude senza chiedere (regola zero, 16/12/2026)
Si chiede a Maurizio solo per: login, password, codici, termini, soldi. Il resto si decide qui, con il motivo.

## 17/12 – Prezzi giusti, eBay solo "Nuovo", schede lista (richiesta di Maurizio, chat "Modifica Kualphone")
- **Divari di prezzo**: causa = offerte abbinate al modello vicino ("Honor 600 Smart 5G 128GB" preso per "Honor 600 5G"; "Redmi Watch 5" per "Xiaomi Watch 5"; "Redmi Buds 6 Play" per "Xiaomi Buds 6"; 128 GB contro 512 GB). `tools/prezzi/aggiorna.js`: nuova `varianteDiversa()` (parola prima/dopo il nome, 4G contro 5G, tablet con/senza SIM, memoria diversa dalla scheda) dentro `modelloIntero()` e `stessoModello()`; regola "prezzo sospetto" (offerta sotto il 55% della successiva = tolta). Modalità `node tools/prezzi/aggiorna.js --ricontrolla`: ripulisce `prezzi.js` senza chiamare i negozi.
- **eBay "Aperto - mai usato"**: il filtro `NEW` di eBay include anche "nuovo altro" (1500). Ora `conditionIds:{1000}` + controllo `conditionId` su ogni annuncio + parole "aperto/mai usato" nei titoli scartati. Le offerte eBay vecchie senza verifica sono state tolte da `prezzi.js` (campo `cn:1` = condizione verificata); tornano da sole nei giri successivi (cache voci senza `cond` rifatta). Effetto temporaneo: meno prodotti con prezzo → alcune schede passano a livello B/C per qualche ora/giorno.
- **Amazon senza prezzo**: non si può oggi. Il prezzo Amazon.it arriva solo dall'API Amazon (si sblocca dopo 3 vendite col tag kualphone-21) o da servizi a pagamento. Niente prezzi inventati né letti dal sito Amazon. Si riapre quando Maurizio ha le 3 vendite: servono le chiavi PA-API/Creators API e un modulo in `aggiorna.js`.
- **Lista telefoni**: scheda ridisegnata (foto, nome, marca, 4 dati, e riga "Miglior prezzo" sempre in fondo e allineata; prima il prezzo si sovrapponeva alla marca). Righe offerta su telefono: testo a tutta larghezza, sotto prezzo e pulsante. Schede Preferiti/Visti/Confronto: icona a larghezza fissa. Nessuno sforamento orizzontale a 320/360/390 px su 34 pagine campione.
- **Ordina per** (richiesta 17/12, 08:22): menu a tendina sulla lista, ogni voce con la sua icona colorata (KQ cervello, Uscita, Più cercati, €↓/€↑, RAM, Memoria, Batteria, Schermo, Fotocamera, Ricarica); tolto "Ordina" dal pannello Filtri. **Bollino KQ** sulle schede lista = cervello verde (`kq-cervello.webp`) con il punteggio in una pastiglia colorata.

## Definizione di "fatto" (non scritta nel brief: la fisso io)
Un turno è finito quando è tutto verde:
1. Costruzione del sito senza errori e `tools/test.js` = "NESSUN PROBLEMA".
2. "Controllo sito vero" dopo la pubblicazione = OK (0 errori).
3. Sitemap: 0 pagine di livello C, 0 liste vuote.
4. Ultimo giro prezzi riuscito e storico D1 = 200.
5. `docs/STATO.md` aggiornato; ogni cosa che dipende da Maurizio è in `docs/AZIONI-UTENTE.md` con un clic finale.
Numeri da far crescere (non bloccano il turno, guidano la prossima cosa da fare): prodotti con prezzo vero (16/12: 147), schede A in sitemap (16/12: 135).

## Decisioni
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
