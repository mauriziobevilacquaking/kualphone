# Spot KualPhone con ragazza AI (metodo approvato da Maurizio il 24/12/2026)
Maurizio crea le clip su Google Flow (gratis, 50 crediti al giorno, 10 a clip di 8 s), Claude monta tutto il resto con `spot.py`.
- `python3 spot.py analizza clip.mp4` → `foglio.jpg`, tempi della voce, da che secondo lo schermo verde è tutto dentro
- `python3 spot.py prova spot.json` → `prova.jpg`, da guardare prima di montare
- `python3 spot.py monta spot.json` → video 1080x1920, 24 fps, con audio. Servono ffmpeg, opencv, numpy, Pillow.
## spot.json (vedi `esempio.json`; i file si cercano accanto al json, poi in questa cartella)
- `ragazza`: `file`, `da`/`a` (secondi della clip; `a` va messo DOPO l'ultima sillaba, guardando anche i suoni brevi finali che `analizza` elenca), `tieni` (secondi in cui l'ultimo fotogramma resta fermo, 0.4), `schermo` (screenshot messo sul verde; toglierlo se non c'è verde), `zoom` [inizio, fine, quanto], `testi` [[da, a, "parole *rosa*"]] in secondi della clip originale
- `schermo`: `sec`, `titolo` (righe corte), `immagini` (screenshot veri del telefono, scorrono uno dopo l'altro)
- fuori dalle scene, `musica`: volume della musica originale (0.9 va bene; si abbassa da sola quando parla la ragazza); si può non mettere
- `foto`: `file`, `sec`, `centro` [x, y], `zoom` [inizio, fine], `testi` (foto ferma, se manca la clip)
- `filmato`: `sec`, `titolo`, `cartella` di fotogrammi dello schermo (avanti e indietro), `ogni`
- `confronto`: `titolo`, `negozio` e `sito` [scritta, prezzo], `meno`, `note` (sempre data del prezzo e "Esempio" per il negozio)
- `bip`: secondi dall'inizio della scena, suono dello scanner (vale per ogni scena)
- `finale`: `sec`, `titolo`, `schermo`, `freccia` (scritta con freccia che si muove, es. "Clicca qui sotto")
## File
`home.jpg` home del sito (24/12/2026, rifarla se la home cambia), `ragazza.jpg` viso da usare come riferimento in Flow, `ragazza-rossa.jpg` seconda ragazza (capelli rossi, maglione lilla), `icona.png` logo, `pj*.ttf` Plus Jakarta Sans (licenza OFL).

## Regole di Maurizio per ogni spot
- La ragazza deve dire **a voce**, come ultima frase, "Clicca qui sotto!". Scriverlo e basta non vale.
- Dire sempre "sul sito KualPhone.com": KualPhone non deve sembrare un telefono.
- La ragazza deve parlare a lungo: due clip da 8 secondi (vedi `esempio-due-clip.json`), stessa ragazza (`ragazza-bionda.jpg`).
- Prima di consegnare, trascrivere la voce del video finito e controllare che le frasi siano intere.

## Spot Scansiona (25/12/2026)
`scansiona/spot.json`: ragazza mora (`ragazza-mora.jpg`), schermate vere di /scan/. Quando arrivano le 2 clip di Flow, sostituire le due scene `foto` con `ragazza` (schermo `scansiona/scan.jpg` nella prima, `scansiona/trovato.jpg` nella seconda). Prima di rifarlo ricontrollare il prezzo.
- **Versione finale con 3 clip**: `scansiona/spot-video.json` (32,6 s). Le clip di Flow non sono nel progetto. Opzioni nuove per `ragazza`: `mosso` (telefono inclinato o in movimento), `muto`, `voce_fino` (la voce continua sulla scena dopo); `sfondo` per `schermo` e `filmato`; `dissolvenza` (fotogrammi, fuori dalle scene). In Flow funziona dare come Riferimenti la foto della ragazza e un fotogramma della clip prima: stesso negozio, stesso viso.
- Maurizio (25/12/2026): fare la scena esattamente come la descrive; vuole la ragazza che si muove e parla, mai una foto ferma.

## Metodo a scene (approvato da Maurizio il 26/12/2026: "Perfetto")
1. Lui descrive la scena: non cambiarla. Dividerla in 3 clip da 8 s e dargli **un testo di Flow alla volta**; il successivo solo dopo aver guardato la clip arrivata.
2. Clip 1: Riferimenti = foto della ragazza. Dalla clip 1 estrarre un fotogramma nitido e senza scritte (`negozio.jpg`) e mandarglielo: per le clip 2 e 3 i Riferimenti sono foto della ragazza + quel fotogramma. Così viso, vestito e luogo restano uguali.
3. Schermo verde solo nella clip in cui mostra il telefono a noi (`"mosso": true`). Quando usa il telefono si vede il retro.
4. Nei testi di Flow: vestito e capelli descritti sempre uguali, "Absolutely no text on screen, no subtitles, no captions", frase massimo 18 parole, "Kual Phone punto com", ultima frase "Clicca qui sotto!".
5. Difetti di Flow (scritte finte, oggetti che compaiono): tagliare lì e coprire con un primo piano o con lo schermo del sito, lasciando continuare la voce (`voce_fino`).
6. Schermate vere del sito in locale con Chrome (`/opt/npm-tools/node_modules/playwright`), larghezza 300 per il telefono in mano: i numeri si leggono meglio.
7. Prezzi: solo veri, letti in `public/data/prezzi.js`, con data e "può cambiare"; il prezzo del negozio con "esempio".
