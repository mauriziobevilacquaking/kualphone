# Piano versione inglese (13 dicembre 2026)

## Com'è fatto oggi
- Sito unico in italiano: testi dentro `src/prototipo.html` (circa 370 frasi tra testi e modelli) e `src/body.html`.
- `prerender.js` crea una pagina HTML per ogni indirizzo (`lang="it"`, descrizioni in italiano).
- Schede prodotto da Icecat con `Language=it` (`tools/icecat/importa.js`): nomi di caratteristiche e testi in italiano.
- Circa 7.500 file in `public/`: il limite di Cloudflare è 20.000 → la versione inglese NON può stare nello stesso progetto.
- Prezzi e negozi: `tools/prezzi/aggiorna.js`, solo negozi italiani.

## Come lo facciamo
1. **Un secondo progetto Cloudflare Pages** (`kualphone-en`), stesso repo, cartella di uscita `public-en`, dominio `en.kualphone.com`. (Questo lo crea Maurizio nel pannello Cloudflare.)
2. **Testi**: file `src/lang/en.json` (italiano → inglese). Script `tools/en.py` che crea la versione inglese partendo dal prototipo, senza toccare quella italiana.
3. **Pagine**: `lang="en"`, titoli e descrizioni inglesi, `hreflang` tra le due versioni, sitemap e robots propri, selettore lingua IT/EN.
4. **Schede prodotto**: importazione Icecat con `Language=en` in una cartella dati separata (nuovo flusso, nuovo workflow; quelli esistenti restano com'erano).
5. **Negozi**: solo negozi verificati per il mercato inglese scelto. Link di affiliazione solo da programmi già approvati.
6. **Controllo**: `tools/test.js` su entrambe le versioni + prova di tutti i link.

## Da decidere con Maurizio
- Mercato inglese: Regno Unito, USA o internazionale? Cambiano valuta, negozi e affiliazioni.
- Affiliazioni oggi utili in inglese: Lyca Mobile UK (Awin, approvato). Amazon `.co.uk`/`.com` e eBay UK/US da aggiungere. Nessun altro negozio inglese è approvato.
- Prezzi: senza negozi approvati la versione inglese parte, come l'italiana oggi, senza prezzi.

## Non toccare senza chiedere
`config.json`, `tools/prezzi`, chiavi, Secrets, orari dei workflow.
