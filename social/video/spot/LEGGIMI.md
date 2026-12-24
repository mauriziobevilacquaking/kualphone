# Spot KualPhone con ragazza AI (metodo approvato da Maurizio il 24/12/2026)
Maurizio crea le clip su Google Flow (gratis, 50 crediti al giorno, 10 a clip di 8 s), Claude monta tutto il resto con `spot.py`.
- `python3 spot.py analizza clip.mp4` → `foglio.jpg`, tempi della voce, da che secondo lo schermo verde è tutto dentro
- `python3 spot.py prova spot.json` → `prova.jpg`, da guardare prima di montare
- `python3 spot.py monta spot.json` → video 1080x1920, 24 fps, con audio. Servono ffmpeg, opencv, numpy, Pillow.
## spot.json (vedi `esempio.json`; i file si cercano accanto al json, poi in questa cartella)
- `ragazza`: `file`, `da`/`a` (secondi della clip; `a` va messo DOPO l'ultima sillaba, guardando anche i suoni brevi finali che `analizza` elenca), `tieni` (secondi in cui l'ultimo fotogramma resta fermo, 0.4), `schermo` (screenshot messo sul verde; toglierlo se non c'è verde), `zoom` [inizio, fine, quanto], `testi` [[da, a, "parole *rosa*"]] in secondi della clip originale
- `schermo`: `sec`, `titolo` (righe corte), `immagini` (screenshot veri del telefono, scorrono uno dopo l'altro)
- fuori dalle scene, `musica`: volume della musica originale (0.9 va bene; si abbassa da sola quando parla la ragazza); si può non mettere
- `finale`: `sec`, `titolo`, `schermo`, `freccia` (scritta con freccia che si muove, es. "Clicca qui sotto")
## File
`home.jpg` home del sito (24/12/2026, rifarla se la home cambia), `ragazza.jpg` viso da usare come riferimento in Flow, `ragazza-rossa.jpg` seconda ragazza (capelli rossi, maglione lilla), `icona.png` logo, `pj*.ttf` Plus Jakarta Sans (licenza OFL).
