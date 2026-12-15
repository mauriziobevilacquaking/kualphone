# Azioni che restano a Maurizio

Regola: ogni azione finisce con **un solo clic**. Tutto il resto è già pronto.
Pagina comoda con tutti i link e i pulsanti "copia": `docs/AZIONI/index.html` (aprila dal telefono o dal PC).
Mentre aspetti, il sito funziona: prezzi AliExpress e Xiaomi, link "Cerca su Amazon · eBay", storico che si riempie da solo.

Già fatto da Claude, **non serve nessuna azione**: storico prezzi su D1 (nessuna chiave da inserire), sitemap (stesso indirizzo già inviato a Google, ora è un indice), pipeline dei feed, redirect delle vecchie schede.

---

## 1. eBay – chiavi per i prezzi (BLOCCANTE per i prezzi eBay) · 3 minuti
- **Cosa**: quando arriva l'email di eBay "account approvato", apri la pagina delle chiavi e crea le chiavi **Production**.
- **Perché**: senza chiavi eBay non mostriamo i prezzi eBay (nuovi e ricondizionati).
- **Link**: https://developer.ebay.com/my/keys
- **Clic finale**: "Create a keyset" nella colonna **Production**. Se chiede delle notifiche di cancellazione account: scegli "Not persisting eBay data" (esenzione).
- **Risultato**: vedi App ID e Cert ID.
- **Se non lo fai**: niente prezzi eBay; restano i link "Cerca su eBay".
- [ ] fatto

## 2. eBay – incolla le 2 chiavi su GitHub (BLOCCANTE, segue la 1) · 2 minuti
GitHub non permette a Claude di scrivere i segreti da qui, quindi servono 2 incolla.
- **Link 1**: https://github.com/mauriziobevilacquaking/kualphone/settings/secrets/actions/new
  - Nome: `EBAY_CLIENT_ID` · Valore: l'**App ID** della pagina eBay · Clic: "Add secret"
- **Link 2**: stesso link
  - Nome: `EBAY_CLIENT_SECRET` · Valore: il **Cert ID** · Clic: "Add secret"
- (`EBAY_CAMPAIGN_ID` va già messo con l'ID campagna di eBay Partner Network; se non c'è: nome `EBAY_CAMPAIGN_ID`, valore dalla pagina https://partner.ebay.com/ › Campagne.)
- **Risultato**: al giro prezzi successivo (ogni 3 ore) compaiono i prezzi eBay.
- [ ] fatto

## 3. Awin – iscrizione a 3 programmi (BLOCCANTE per più negozi) · 3 minuti
Serve accettare i termini di ogni negozio: lo può fare solo il titolare.
- **TIM**: https://ui.awin.com/merchant-profile/9773 → clic **"Iscriviti al programma"**
- **Whirlpool IT** e **Comet IT**: https://ui.awin.com/awin/affiliate/3180851/merchant-directory/index → scrivi il nome nella ricerca → clic **"Iscriviti"**
- **Risultato**: quando approvano, il loro elenco prodotti entra da solo nel sito (nessuna modifica al codice).
- **Se non lo fai**: restano Xiaomi, Vodafone, Lyca e quelli già "in attesa".
- [ ] fatto

## 4. Tradedoubler – registrazione publisher (OPZIONALE, più negozi) · 4 minuti
- **Link**: https://publisher.tradedoubler.com/public/aSignup.action?language=it&country=IT
- Dati da usare: sito `https://kualphone.com`, email `info@kualphone.com`, categoria "Comparatore prezzi / Elettronica".
- **Clic finale**: invio del modulo (password e termini li metti tu).
- Dopo l'approvazione: programmi da chiedere (elenco pubblico: https://directory.tradedoubler.com/it/programs): Galaxus IT, Philips Hue IT, Vogel's IT, più Unieuro/ePrice/Monclick se compaiono.
- **Se non lo fai**: niente negozi Tradedoubler. Il resto funziona.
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
Azioni rimaste: 7 (3 bloccanti, 4 opzionali). Non delegabili all'API: eBay (1+2), Awin (3), Tradedoubler (4).
