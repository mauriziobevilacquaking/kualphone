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
  - 1a. **TIM**: https://ui.awin.com/merchant-profile/9773 → clic **"Iscriviti al programma"**
  - 1b. **Whirlpool IT** e **Comet IT**: https://ui.awin.com/awin/affiliate/3180851/merchant-directory/index → scrivi il nome nella ricerca → clic **"Iscriviti"**
  - 1c. **MediaWorld** e **Unieuro** sono già "in attesa": per sollecitarle c'è l'email pronta (azione 5).
- **Risultato**: quando un negozio approva, il suo elenco prodotti entra da solo nel sito.
- **Se non lo fai**: restano Xiaomi, Vodafone, Lyca e quelli già "in attesa".
- [ ] fatto

## 2. Tradedoubler – registrazione come publisher (BLOCCANTE per i negozi Tradedoubler) · 4 minuti
- **Link**: https://publisher.tradedoubler.com/public/aSignup.action?language=it&country=IT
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
- **Cosa**: quando arriva l'email di eBay "account approvato", crea le chiavi **Production**.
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
