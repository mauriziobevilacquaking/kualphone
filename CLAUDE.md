# Istruzioni per Claude
- Proprietario: Maurizio. Risposte in italiano, sintetiche ma dettagliate. Lui non lavora sul codice: fai tutto tu.
- Modifica il prototipo in `src/prototipo.html` (o i file in `src/`), poi ricostruisci con `python3 tools/split.py && node tools/prerender.js && node tools/test.js`. Non modificare a mano i file generati in `public/`.
- Regole: niente prezzi, recensioni o offerte d'asta inventate presentate come vere; niente loghi di terzi disegnati; niente testi o dati copiati da Kimovil.
- Finché `config.json` ha `demo: true` le pagine restano `noindex` con l'avviso "Anteprima".
- Stato del progetto e compiti: leggere `docs/STATO.md` a inizio chat e aggiornarlo a fine lavoro.
- REGOLA ZERO: arrivare in fondo senza fermarsi. Mai chiudere un turno con una domanda ("vuoi che", "dimmi se", "fammi sapere"). Chiedere solo per login, password, codici, termini, soldi. Ogni altro dubbio: decidere, scrivere in `docs/DECISIONI.md`, andare avanti. Le azioni di Maurizio vanno in `docs/AZIONI-UTENTE.md` (pagina `docs/AZIONI/index.html` con `python3 tools/azioni-html.py`) con fallback attivo. "Fatto" = checklist in `docs/DECISIONI.md` tutta verde.
- Riassunto per ripartire: `docs/RIPARTENZA.md`.
