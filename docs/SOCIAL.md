# KualPhone – stato SOCIAL (chat SOCIAL, aggiornato 16/12/2026 sera)

Ambito: `tools/telegram/`, `social/`, workflow `vetrina.yml`, Metricool (brand 8102838), Pinterest, TikTok, Instagram, Facebook.

## Telegram (@kualphoneofferte)
- Workflow "Vetrina Telegram": 4 post/giorno (09:00, 12:30, 19:00, 21:30 ora d'inverno; con l'ora legale spostare i cron di 1 ora).
- 16/12: il post delle 12:30 era stato annullato perché il workflow usava la stessa coda dei prezzi. Ora ha una coda sua (`concurrency: vetrina`).
- Testi: caratteristiche scelte per utilità (schermo, RAM/memoria, batteria, processore, fotocamera), titolo pulito, prezzo vero + negozio + data, link alla scheda, link all'offerta eBay (campagna 5339275499) quando il prezzo viene da eBay, invito a inoltrare il canale.
- Prima i prodotti con prezzo vero (oggi 175 schede con prezzo + foto, soprattutto telefoni, Xiaomi, eBay).
- Prova senza inviare: `DRY=1 VETRINA_N=4 node tools/telegram/vetrina.js`.

## Instagram e Facebook (Metricool)
- Già presenti prima: 4 post Facebook + 28 Instagram fino al 26/12 (KQ, classifiche).
- Nuovi: **45 post dal 27/12 al 25/01**: 30 Instagram (ogni giorno 19:00), 14 Facebook (ogni 2 giorni 20:00, con link alla scheda nel testo), 1 carosello Instagram (27/12 12:30, 5 telefoni).
- Tutti con prezzo vero da `public/data/prezzi.js` (con negozio e data "visto il 16/12"), foto del sito (Icecat), frase "il prezzo può cambiare".
- Instagram non ha link cliccabili: il link alla scheda è nel **primo commento**; "link in bio" porta a kualphone.com. Metricool: il brand non ha SmartLinks → da creare a mano (poi si possono collegare ai post).
- Piano generato da `social/genera-piano.js` → `social/piano-post.json` (rigenerabile con prezzi aggiornati).
- Non programmato: post S26 Ultra (nome variante "Enterprise Edition" non coincideva col prezzo). Reel: non fatti (serve video; la shell non raggiunge le foto).

## Pinterest e TikTok
- Pinterest: login fatto da Maurizio (account "info"). Pinterest manda tutto alla procedura "Descrivi la tua azienda" (Business hub): scelto "Altro", manca "Avanti" e i passi seguenti (sito, termini). Dopo: creare 6 bacheche (Smartphone, Smartwatch, Cuffie e audio, Tablet, TV e monitor, Casa e robot) e programmare i pin con Metricool (pinterestData.boardId + pinLink alla scheda). Nessuna bacheca creata finora. Nota: un secondo tentativo di login ha dato "Too Many Requests"; non ripetere il login.
- TikTok @kualphone: da passare a Business e collegare a Metricool (accessi di Maurizio).

## Piano 30 giorni (17/12 → 15/01)
| Settimana | Cosa | Misura |
|---|---|---|
| 1 (17–23/12) | Telegram 4/giorno; IG/FB già in coda fino al 26/12; Pinterest bacheche; TikTok Business | iscritti canale, follower IG/FB |
| 2 (24–30/12) | Parte la coda 27/12; primi pin; primi video TikTok | click da IG/FB/Pinterest (Metricool), visite sito |
| 3 (31/12–6/1) | Rigenerare piano con prezzi nuovi (`node social/genera-piano.js`) e riempire dal 26/1 | post con più interazioni |
| 4 (7–15/1) | Duplicare i formati migliori; più caroselli e Reel | confronto settimana per settimana |
Ogni lunedì: statistiche Metricool (follower, copertura, interazioni, click) e iscritti Telegram → riga in fondo a questo file.

## Regole che seguo
Niente prezzi/recensioni inventati; niente loghi di terzi disegnati; ogni post con prodotto rimanda alla sua scheda; prezzi sempre con negozio e data.

## Misure (da compilare ogni lunedì)
| Data | Telegram iscritti | IG follower | FB follower | Note |
|---|---|---|---|---|
| 16/12 | da leggere | da leggere | da leggere | partenza |
| 28/12 | non letto | 0 | 0 | TikTok 2, Pinterest 0; 28 invii falliti dal 21 al 27/12 (limite gratis) |

## Aggiornamento 16/12 sera
- Immagini "card" (foto prodotto + prezzo grande + negozi + kualphone.com) generate da `social/cards.js` (workflow vetrina.yml, input cards=1) in `public/social/cards/<id>.jpg`, servite da kualphone.com/social/cards/. Verificato: Metricool le scarica.
- Tutti i 45 post Metricool dal 27/12 al 25/01 (30 IG, 14 FB, 1 carosello) ora usano le card. IG: link scheda nel primo commento. FB: link scheda nel testo.
- Telegram: post con fino a 3 negozi (link affiliazione diretto), link scheda, invito a inoltrare, messaggio di benvenuto fissato.
- Da fare: Pinterest (onboarding aperto, login già fatto dall'utente, non rifare), TikTok Business, Reels con musica, SmartLink link-in-bio.
- Per la chat SITO: prezzi eBay sospetti (Galaxy S24 873,70 €, Motorola signature 1218,99 €); aggiunta cartella public/social/.
- Pinterest: account Business creato (KualPhone). 5 bacheche: Smartphone, Smartwatch, Cuffie e audio, Console e gaming, Tablet e PC. 10 pin programmati in Metricool (27/12–18/01, ore 10), ognuno con card e link scheda.
- TikTok: da collegare a Metricool (https://app.metricool.com/brands/connections?blogId=8102838) dopo il passaggio a Business: serve login utente. Nessun video ancora.
- Video v3 (19/12 13:31): sfondo verde sfumato del sito (#0a6b52→#12b886→#5fd9a6, bagliore #ff4d8d), accenti rosa-viola (#ff4d8d→#a03cff), foto vere dei telefoni (Icecat). Messaggio: "Il prezzo più basso tra i negozi, in un colpo d'occhio" / "Offerte verificate, una per una". Scartato "prezzi migliori solo su KualPhone, tutti i prodotti verificati": non vero alla lettera = pubblicità ingannevole. Avatar: Maurizio lo crea con Gemini (persona inventata) e lo manda; qui solo immagine con voce, il labiale si fa nell'app HeyGen (Foto avatar).
- Video v4 (19/12 15:04): HyperFrames gratis finito (3 video/mese). Rifatto da Claude in locale: `social/video/` (Playwright + ffmpeg + voce Kokoro italiana), 26 s, sfondo della home, telefoni veri, una scritta per volta, sottotitoli. Mandato a Maurizio per approvazione.
- 19/12: Maurizio approva il video di presentazione ("va bene"). Avatar presentatrice in `social/video/avatar.png` da usare in tutti i prossimi video. Fatto video "Regali di Natale" con avatar (27 s). Pubblicazione su Metricool solo dopo "pubblica".
- Video pronti (senza labiale) in `public/social/video/`: `presentazione.mp4` (approvato da Maurizio), `regali-natale.mp4` (con avatar fermo). Pubblicazione Metricool solo dopo "pubblica". Foto originale avatar: `social/video/avatar-originale.jpg`.

- 19/12 sera: video con avatar che parla provati con SadTalker (CPU): scartati per bocca debole e voce robotica. Niente pubblicato. Prossimo passo: clip da HeyGen (Foto avatar) con i copioni di `social/video/copioni.md`; nel post sempre "Presentatrice virtuale creata con IA" e "voce generata con IA".
- 19/12 16:00: TikTok **@kualphone.com** (KualPhone.com) collegato a Metricool come account *personale* (Metricool non richiede il passaggio a Business). Fatto da Maurizio in scheda privata del telefono, perché il browser era entrato con l'altro account (bevilacquamauro, scollegato). Ora si possono programmare video su TikTok da Metricool (solo dopo "pubblica" di Maurizio).
- 20/12 10:36: aggiunti 2 post Facebook con link (22/12 ore 12:00 'sotto 350 €'; 24/12 ore 10:00 '350-500 €'), stesse immagini dei post Instagram già in Metricool. Search Console (dati al 18/12): 64 clic, 3.540 impressioni, posizione media 9,8.
- 20/12 12:13: video presentazione (approvato da Maurizio) programmato come Reel IG + Reel FB il 22/12 ore 18:00 e TikTok il 22/12 ore 19:30 (dichiarato 'voce generata con IA'). Maurizio 20/12: non aspettare più il suo 'pubblica'. Nota: Metricool non scarica gli mp4 da kualphone.com, ma sì da raw.githubusercontent.com (repo pubblico): usare quell'indirizzo per i video.

## 21/12 sera – post Telegram rifatti (chiesto da Maurizio)
- `tools/telegram/comune.js`: foto cercate in scheda, `foto.js` e offerta; senza foto il post non esce. Tasti grandi (offerta, confronto, Amazon), testo più corto, prezzi solo se controllati nelle ultime 48 ore.
- Prova senza inviare: `DRY=1 node tools/telegram/vetrina.js` (o `posta.js`). Primo post vero da controllare nel canale.

## 21/12 sera – Metricool bloccato dal limite gratuito
- Piano gratis: 20 post pubblicati al mese, si azzera il 1°. Dal 21/12 mattina i post falliscono ("account limit"): anche il Reel del 22/12 è a rischio. Niente piani a pagamento (scelta di Maurizio).
- Reel del 22/12: mandato a Maurizio il video da pubblicare a mano.
- DA FARE prima del 1/1: i post di gennaio hanno prezzi "visti il 16/12" (anche dentro le immagini): sostituirli con contenuti senza prezzo o aggiornati, massimo 20 al mese, prima i video.
- 21/12 sera: nuovo Reel/TikTok `public/social/video/quale-prenderesti.mp4` (12 s, senza voce, musica da aggiungere nell'app; sorgente `social/video/reel-quale.py`). Da pubblicare a mano.
- 21/12: Maurizio trova la voce Kokoro troppo robotica: video senza voce, con musica originale (`social/video/musica.py`). Versioni: `*-musica.mp4`.

## 21/12 notte – TikTok (chiesto da Maurizio: sistema profilo e pubblica)
- Profilo @kualphone.com senza foto, bio e video. Nel browser del computer è collegato l'account personale (Chrome: nessuno); il riquadro password non funziona sulla pagina di accesso di TikTok.
- A mano (Maurizio): foto `social/immagine-profilo.png`, bio (max 80): "📱 Il telefono giusto al prezzo giusto / Confronta i negozi su kualphone.com"; primo video `quale-prenderesti-musica.mp4`.
- Metricool: il TikTok del 22/12 (limite gratuito) spostato al 2/1 ore 19:30 con `presentazione-musica.mp4`.

## 21/12 notte – gennaio rifatto (Traffik)
- Obiettivo: clic sul sito. Google è il canale principale, i social fanno da supporto. Niente prezzi nei post programmati in anticipo.
- In uscita a gennaio (20): TikTok 2/1 e 9/1; Reel IG+FB 3/1 e 6/1; IG 8, 13, 19, 25/1; FB 10, 15, 20, 24/1; Pinterest 1, 4, 7, 12, 18, 22/1.
- 22 vecchi post con prezzi: in bozza (testo "Bozza: prezzo vecchio"). Non riattivarli.
- `social/genera-piano.js` mette i prezzi nei testi: non usarlo più per post programmati settimane prima.

## 28/12/2026 – Video "Stesso prodotto, prezzi diversi"
- Numeri letti (Metricool): TikTok 8 video, 1.209 visualizzazioni in tutto (da 71 a 282 l'uno); Instagram 6 reel, 274. Vanno meglio: "Quale prenderesti" (282), prezzo iPhone 17 (257), Scansiona (231), sfida S26 Ultra-17T Pro (118 persone su Instagram). Vanno male gli spot generici "Confronta i prezzi" (6-11 su Instagram). Quindi: prodotti e prezzi precisi, niente spot generici.
- Nuovo `public/social/video/stesso-prodotto.mp4` (17 s, musica nostra). Si rifà con `social/video/divario/` cambiando `dati.json`. Regole: stessa versione nei due negozi, prezzi riletti lo stesso giorno, mai il nome del negozio caro.
- Mandato su Telegram. TikTok, Instagram e Facebook: li pubblica Maurizio (Metricool bloccato fino al 1/1).
- Attenzione: Motorola Edge 60 Pro 12/512 GB, l'offerta ePrice a 407,99 € era in realtà la 8/256 GB: bloccata.
- **Stile dei video chiesto da Maurizio (28/12 sera)**: sfondo del sito (viola con le onde), e in OGNI schermata logo, "Confronta i prezzi con KualPhone", "www.KualPhone.com" e "Comparatore di prezzi dei migliori negozi". Già pronto in `social/video/divario/`. Il video uscito su Telegram (messaggio 84) ha ancora lo sfondo verde: non rimandarlo.
- Nei video il prezzo migliore sta sempre sul bianco, più grande, con scritto "Prezzo migliore"; quello caro su fondo scuro, senza colori accesi (Maurizio, 28/12).
