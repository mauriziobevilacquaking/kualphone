# Istruzioni per Claude
- Proprietario: Maurizio. Risposte in italiano, sintetiche ma dettagliate. Lui non lavora sul codice: fai tutto tu.
- Modifica il prototipo in `src/prototipo.html` (o i file in `src/`), poi ricostruisci con `python3 tools/split.py && node tools/prerender.js && node tools/test.js`. Non modificare a mano i file generati in `public/`.
- Regole: niente prezzi, recensioni o offerte d'asta inventate presentate come vere; niente loghi di terzi disegnati; niente testi o dati copiati da Kimovil.
- Finché `config.json` ha `demo: true` le pagine restano `noindex` con l'avviso "Anteprima".
- Stato del progetto e compiti: leggere `docs/STATO.md` a inizio chat e aggiornarlo a fine lavoro.
