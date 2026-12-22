# Azioni che restano a Maurizio

Regola: ogni azione finisce con **un solo clic**. Tutto il resto è già pronto.
Pagina comoda con tutti i link e i pulsanti "copia": `docs/AZIONI/index.html` (aprila dal telefono o dal PC).
Mentre aspetti, il sito funziona: prezzi AliExpress e Xiaomi, link "Cerca su Amazon · eBay", storico che si riempie da solo.

Già fatto da Claude, **non serve nessuna azione**: storico prezzi su D1 (nessuna chiave da inserire), sitemap (stesso indirizzo già inviato a Google, ora è un indice), pipeline dei feed, redirect delle vecchie schede.

---

## 1. Awin – registrazione come publisher · GIÀ FATTA
- **Stato**: account publisher **KualPhone, ID 3180851**, attivo. Non serve rifarla.
- Link (solo se un giorno servisse un nuovo account): https://ui.awin.com/publisher-signup/it/awin/step1
- Candidature ai singoli programmi (BLOCCANTI per più negozi) · 3 minuti, un clic ciascuna:
  - 1a. **TIM**: https://ui.awin.com/awin/affiliate/3180851/merchant-profile/9773 → clic **"Iscriviti al programma"** → incolla il messaggio sotto, spunta i termini, clic **"Iscriviti"**. (16/12: il modulo era già compilato nel browser integrato; manca solo la spunta dei termini e il clic.) Nota: TIM paga in media dopo 351 giorni e non ha elenco prodotti: serve solo per SIM e fibra.
  - 1b. **Whirlpool IT** (EPC 0,51 €, ha elenco prodotti): https://ui.awin.com/awin/affiliate/3180851/merchant-profile/28557 · **Comet IT**: https://ui.awin.com/awin/affiliate/3180851/merchant-profile/23030 → stesso schema.
  - Messaggio da incollare: «Gestiamo kualphone.com, sito italiano di confronto prezzi e schede tecniche di telefoni, tablet, TV ed elettrodomestici. Mostriamo solo offerte vere dei negozi partner, con data dell'ultimo controllo, e link sponsorizzati (rel sponsored). Pagina per i partner: https://kualphone.com/info/partner/»
  - 1d. **Pixmania IT** (elettronica, 141.000 prodotti, feed, fino al 7%): https://ui.awin.com/awin/affiliate/3180851/merchant-profile/126341 → clic **"Iscriviti al programma"** → il messaggio è già scritto, spunta i termini, clic **"Iscriviti"**. (16/12: il modulo era già compilato nel browser integrato.)
  - 1c. **MediaWorld** e **Unieuro** sono già "in attesa": per sollecitarle c'è l'email pronta (azione 5).
- **Risultato**: quando un negozio approva, il suo elenco prodotti entra da solo nel sito.
- **Se non lo fai**: restano Xiaomi, Vodafone, Lyca e quelli già "in attesa".
- [ ] fatto

## 2. Tradedoubler – **RIFIUTATO il 16/12 ("No traffic")**: non fare nulla ora; si riprova quando Search Console mostra visite. (Testo sotto = vecchio piano.)
- **Link** (verificato 16/12; il vecchio indirizzo non esiste più): https://publishers.tradedoubler.com/en/publishers/signup/ · passo 1: email `info@kualphone.com` + password (la scegli tu).
- Dati da usare: sito `https://kualphone.com` · email `info@kualphone.com` · tipo di sito `Comparatore prezzi` · categoria `Computer ed Elettronica`
- **Clic finale**: invio del modulo (password e termini li metti tu).
- **Risultato**: approvazione in 1–3 giorni lavorativi (email a info@kualphone.com).
- Candidature ai singoli programmi, dopo l'approvazione (un clic ciascuna, dall'elenco pubblico https://directory.tradedoubler.com/it/programs):
  - 2a. **Galaxus IT**: https://directory.tradedoubler.com/it/programs/335078
  - 2b. **Philips Hue IT**: https://directory.tradedoubler.com/it/programs/354184
  - 2c. **Vogel's IT**: https://directory.tradedoubler.com/it/programs/376211-Vogel-s-IT
- Quando un programma approva: mandami il link del suo elenco prodotti (lo dà Tradedoubler nella pagina "Product feeds"); lo collego io.
- **Se non lo fai**: niente negozi Tradedoubler; il resto funziona.
- [ ] fatto

## 3. eBay – chiavi per i prezzi (BLOCCANTE per i prezzi eBay) · 3 minuti
- **Cosa**: l'account eBay Developers è **approvato** (email "Welcome to the eBay Developers Program" del 15/12). Crea le chiavi **Production**. Utente: `kualphone`.
- **Link**: https://developer.ebay.com/my/keys
- **Clic finale**: "Create a keyset" nella colonna Production. Se chiede le notifiche di cancellazione account: "Not persisting eBay data".
- **Se non lo fai**: niente prezzi eBay; restano i link "Cerca su eBay".
- [ ] fatto

## 4. eBay – incolla le 2 chiavi su GitHub (BLOCCANTE, segue la 3) · 2 minuti
GitHub non permette a Claude di scrivere i segreti da qui.
- **Link**: https://github.com/mauriziobevilacquaking/kualphone/settings/secrets/actions/new
  - Nome `EBAY_CLIENT_ID` · valore: l'**App ID** · clic "Add secret"
  - Nome `EBAY_CLIENT_SECRET` · valore: il **Cert ID** · clic "Add secret"
- **Risultato**: prezzi eBay entro 3 ore.
- [ ] fatto

## 5. Due email già scritte (OPZIONALE) · 1 minuto ciascuna
Sono in `docs/EMAIL/` (e nella pagina `docs/AZIONI/index.html` con pulsante copia). In cima a ogni file c'è dove incollarla: Kelkoo e Awin non hanno un indirizzo email pubblico, si usa il loro modulo.
- `kelkoo-clausola-esclusiva.txt` → chiede il testo esatto della clausola (se vale solo per singolo negozio, possiamo usarlo).
- `awin-sollecito-mediaworld-unieuro.txt` → chiede l'esito delle candidature MediaWorld e Unieuro.
- [ ] fatto

## 6. Controllo velocità (OPZIONALE) · 1 minuto
- **Link**: https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fkualphone.com%2F&form_factor=mobile
- **Clic finale**: nessuno, la pagina parte da sola. Se il punteggio è sotto 70, mandami uno screenshot.
- [ ] fatto

## 7. Search Console – sitemap (OPZIONALE) · 1 minuto
La sitemap ha lo stesso indirizzo di prima, Google la rilegge da solo. Solo se vuoi accelerare:
- **Link**: https://search.google.com/search-console/sitemaps?resource_id=sc-domain%3Akualphone.com (se la proprietà è "prefisso URL": https://search.google.com/search-console/sitemaps?resource_id=https%3A%2F%2Fkualphone.com%2F)
- Valore: `sitemap.xml` · **Clic finale**: "Invia"
- [ ] fatto

---
Azioni rimaste: 6 (1 già fatta, 3 bloccanti, 3 opzionali). Non delegabili: Awin (candidature), Tradedoubler, eBay.


## 17/12 – GitHub Actions fermo (URGENTE)
Dalle 04:54 (ora italiana) 17/12 tutti i compiti automatici (Prezzi veri, Vetrina Telegram, Costruisci sito) non partono: "pagamenti falliti o limite di spesa". Maurizio: GitHub → Settings → Billing and plans → controllare metodo di pagamento e limite di spesa (può essere che i minuti gratis del mese siano finiti). Nessuna spesa senza averlo guardato prima. Nel frattempo il sito si ricostruisce a mano da qui (`python3 tools/split.py && node tools/prerender.js`, poi commit di `public/`).

## 17/12 – NUOVE (soldi e login)
- **0. GitHub bloccato per pagamento** (priorità assoluta): Settings → Billing and plans → sistemare il metodo di pagamento e alzare il limite di spesa (oppure decidere di rendere il repo pubblico). Senza, prezzi e sito non si aggiornano.
- **1e. Awin**: rifare il login (sessione scaduta) e iscriversi ad AliExpress IT (merchant 12251, aperto a tutti in Italia).
- **1f. Admitad / Effiliation / Kwanko**: iscrizione come editore (dati e termini suoi).
- **1g. Gmail bevilacquaking@gmail.com**: il browser cloud chiede il codice di sicurezza (g.co/sc); usare il browser integrato dell'app desktop (già collegato) oppure "Take control".
- **1h. TikTok**: tre mail su @iolandasardisco5 (nuovo accesso, codice, cambio password): controllare se era lui.

## 19/12 – Controllo AI degli annunci (NON SERVE per ora: deciso 20/12, vedi DECISIONI)
Il servizio AI gratuito di GitHub è stato chiuso da GitHub il 30/07/2026 (non si può riparare, verificato 20/12). Fallback già attivo: filtri automatici più severi (4G/5G, Wi-Fi/5G, Plus/Lite mancanti, "Gen 2", "(a)", "V", "Play", difettosi) + controllo giornaliero di Claude. Solo se Maurizio vuole un controllo AI a ogni giro: chiave API a pagamento (stima pochi euro al mese per ~400 annunci, solo quelli nuovi) da mettere nei Secrets di GitHub; il codice è già pronto a usarla.
- [ ] opzionale

## 19/12 – Amazon (prezzi)
- [ ] **Chiedere ad Amazon il permesso per storico prezzi e avvisi** (programma-affiliazione.amazon.it → Contattaci): "KualPhone è un comparatore; mostra uno storico prezzi e avvisi di calo per negozi non Amazon. Posso mantenerli? (Requisiti di partecipazione, punto 6(y))". Fallback se no o nessuna risposta: Claude li nasconde prima della richiesta delle chiavi API.
- [ ] Quando Associates Central mostra **10 vendite negli ultimi 30 giorni**: Strumenti → Creators API → crea credenziali, metterle nei Secrets GitHub (`AMAZON_CREATORS_ID`, `AMAZON_CREATORS_SECRET`). Fallback: restano i link "Cerca su Amazon" senza prezzo.
- Vietato: comprare tramite i propri link (anche per altri), offrire premi a chi compra.


## 22/12 – Traffico, lingue e negozi esteri
- [ ] **Inoltra i messaggi** di `messaggi-whatsapp.txt` (pagina azioni, pulsante copia) a persone e gruppi che conosci: è il modo più veloce per avere clic veri. 1 link per volta.
- [ ] **Manda il comunicato** `comunicato-natale-giornali.txt` a 2–3 siti o giornali locali o di tecnologia, dal loro modulo "Contatti". Nessuna garanzia che lo pubblichino.
- [ ] **Awin, negozi esteri**: entra su https://ui.awin.com/awin/affiliate/3180851 e candidati in quest'ordine (elenco completo in `docs/affiliazioni-europa.md`): Currys UK https://ui.awin.com/merchant-profile/1599 · Mobiles.co.uk https://ui.awin.com/merchant-profile/380 · MediaMarkt AT https://ui.awin.com/merchant-profile/13996 · Cyberport https://ui.awin.com/merchant-profile/11657 · Fnac FR https://ui.awin.com/merchant-profile/12665 · Cdiscount https://ui.awin.com/merchant-profile/6948 · PcComponentes https://ui.awin.com/merchant-profile/20982 · Powerplanet https://ui.awin.com/merchant-profile/82531
  Messaggio da incollare: «KualPhone (kualphone.com) is an independent price comparison site for phones and electronics, available in Italian, English, Spanish, French and German. We show only real offers from partner shops, with sponsored links.»
