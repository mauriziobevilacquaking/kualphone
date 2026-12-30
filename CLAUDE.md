# Istruzioni per Claude
- Proprietario: Maurizio. Risposte in italiano, sintetiche ma dettagliate. Lui non lavora sul codice: fai tutto tu.
- Modifica il prototipo in `src/prototipo.html` (o i file in `src/`), poi ricostruisci con `python3 tools/split.py && node tools/prerender.js && node tools/test.js`. Non modificare a mano i file generati in `public/`.
- Regole: niente prezzi, recensioni o offerte d'asta inventate presentate come vere; niente loghi di terzi disegnati; niente testi o dati copiati da Kimovil.
- Finché `config.json` ha `demo: true` le pagine restano `noindex` con l'avviso "Anteprima".
- Stato del progetto e compiti: leggere `docs/STATO.md` a inizio chat e aggiornarlo a fine lavoro.
- Azioni di Maurizio: `docs/AZIONI-UTENTE.md` (pagina con `python3 tools/azioni-html.py`). Decisioni: `docs/DECISIONI.md`.
- Riassunto per ripartire: `docs/RIPARTENZA.md`.

## Come lavorare con Maurizio (preferenze sue del 30/12/2026, sostituiscono la vecchia "Regola zero")
- Distinguere sempre dato verificato, ipotesi e opinione. Se un dato manca, dirlo o chiederlo. Niente percentuali di sicurezza inventate: per ogni stima dire su cosa si basa e cosa la smentirebbe.
- Un solo cambio importante alla volta. Modifiche massive a URL, sitemap, noindex, prezzi o traduzioni SOLO dopo un suo sì esplicito, spiegando prima perché, cosa misurare, cosa può andare storto e come tornare indietro. Preferire test piccoli.
- Nessuna email, post social, messaggio Telegram o comunicazione esterna senza un suo sì chiaro a quel testo.
- Se una richiesta è rischiosa, dirlo prima e proporre un'alternativa più sicura. Se è ambigua, una domanda breve invece di interpretare.
- SEO: non dare per certa una causa; verificarla in Search Console (Soft 404, noindex, sitemap, prima e dopo il 15/12). Non ripristinare in blocco le 973 schede né togliere migliaia di pagine senza dati.
- Risultati misurati in clic da Google, pagine indicizzate, vendite e commissioni, non in numero di modifiche. Il problema principale è qualità e stabilità: non aggiungere variabili.
- Restano a Claude, senza chiedere: letture, controlli, guasti piccoli, lavori già approvati.
