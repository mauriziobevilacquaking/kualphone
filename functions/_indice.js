// Quali schede "dai negozi" (feed Kelkoo) proponiamo a Google. Usato da functions/prodotto/[[path]].js e da tools/prerender.js (sitemap): una sola regola per tutti e due.
// 28/12/2026 (via libera di Maurizio): solo con almeno 2 negozi. Prima bastava 1 negozio con la scheda tecnica: ~3.900 pagine con dati uguali ad altri siti,
// mai comparse su Google, mentre dal 17/12 Google legge pochissime pagine al giorno. Restano tutte sul sito.
// u2 = ultimo giorno con 2 negozi (lo scrive tools/prezzi/feed-kelkoo.js): per 21 giorni la scheda resta, così non entra ed esce a ogni giro prezzi.
// Per tornare indietro: rimettere "t.ic ||" davanti a "n > 1".
const TIENI = new Set(["samsung-oled-ai-tv-qe42s90haexzt", "samsung-oled-ai-tv-qe48s90haexzt", "samsung-oled-ai-tv-qe55s90haexzt", "samsung-oled-ai-tv-qe65s90haexzt", "samsung-oled-ai-tv-qe77s90hatxzt"]);   // cercate su Google o citate in una pagina "Quale comprare"
// 29/12/2026 (via libera di Maurizio): per GOOGLE solo quelle in TIENI. Le altre ~3.500 in sitemap non erano mai comparse in Search Console, e Google
// legge pochissime pagine: non conosceva ancora le nostre guide. Alle altre si mette <meta name="googlebot" content="noindex,follow">: Bing e gli altri restano come prima.
// Per tornare indietro: "return daMotori(id, t)" senza il controllo su TIENI.
export function daGoogle(id, t) {
  return TIENI.has(id) && daMotori(id, t);
}
export function daMotori(id, t) {
  const n = ((t && t.pz && t.pz.o) || []).length;
  return n > 0 && (n > 1 || TIENI.has(id) || Date.now() - Date.parse(t.u2 || 0) < 21 * 864e5);
}
