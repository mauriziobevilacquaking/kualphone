# Prezzi veri: le chiavi da inserire (una volta sola)

Il sistema è pronto: ogni 3 ore GitHub scarica i prezzi dai negozi, aggiorna le schede e pubblica il sito da solo.
Manca solo che Maurizio inserisca le chiavi. Le chiavi NON vanno mai scritte in chat:
si incollano in GitHub → repository **kualphone** → Settings → Secrets and variables → Actions → **New repository secret**.

| Nome del secret | Dove si trova |
|---|---|
| `EBAY_CLIENT_ID` | developer.ebay.com → Application Keys → **Production** → App ID (Client ID) |
| `EBAY_CLIENT_SECRET` | stessa pagina → Cert ID (Client Secret) |
| `EBAY_CAMPAIGN_ID` | partnernetwork.ebay.com → Campaigns → numero della campagna (10 cifre). Solo dopo l'approvazione EPN |
| `ALI_APP_KEY` | portals.aliexpress.com → Tools / API → App Key |
| `ALI_APP_SECRET` | stessa pagina → App Secret |
| `ALI_TRACKING_ID` | portals.aliexpress.com → Tracking ID (es. `kualphone`) |
| `AWIN_FEED_KEY` | Awin → Strumenti → **Create-a-Feed** → "Scarica lista Feed": la chiave è il codice lungo nell'indirizzo, dopo `/publisher/3180851/` |
| `AWIN_API_TOKEN` | Awin → User settings → API credentials → Personal Access Token (legge clic e vendite, inserita il 24/12/2026, dura 1 anno) |
| `TELEGRAM_BOT_TOKEN` | Telegram → @BotFather → il token di @kualphone_offerte_bot (il bot è già amministratore di @kualphoneofferte) |
| `KELKOO_TOKEN` | Kelkoo Publisher Center → API / Token (dopo l'approvazione, max 2 giorni lavorativi) |

Basta anche un solo negozio: quelli senza chiavi vengono saltati.
Per Awin servono anche le candidature ai negozi (MediaWorld, Unieuro, Euronics…): appena un negozio approva, i suoi prezzi entrano da soli.
Amazon: i prezzi automatici arrivano solo dopo le prime 3 vendite; fino ad allora i link Amazon portano alla ricerca con il tag `kualphone-21`.

Per provarlo subito: GitHub → Actions → **Prezzi veri** → Run workflow.

## Come funziona
- `tools/prezzi/aggiorna.js` legge `tools/prezzi/catalogo.json` (creato dalla build), cerca ogni prodotto nei negozi,
  scarta accessori (cover, cavi…) e prezzi assurdi, tiene l'offerta più economica per negozio.
- Scrive `public/data/prezzi.js` (letto dal sito) e `tools/prezzi/storico.json` (minimo giornaliero → grafico prezzi vero).
- Un prodotto con prezzi veri mostra solo quelli, con il link affiliato diretto; gli altri restano di esempio.
- Quando quasi tutti i prodotti hanno prezzi veri e offerte/aste di esempio sono sostituite, mettere `demo: false` in `config.json`
  (toglie "Anteprima" e apre il sito a Google).
