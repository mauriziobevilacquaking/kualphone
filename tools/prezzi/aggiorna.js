// Aggiorna i prezzi veri di KualPhone dai programmi di affiliazione.
// Uso: node tools/prezzi/aggiorna.js   (gira da solo ogni 3 ore con GitHub Actions)
// Legge le chiavi dalle variabili d'ambiente (Secrets di GitHub). Un negozio senza chiavi viene saltato.
//   eBay:       EBAY_CLIENT_ID, EBAY_CLIENT_SECRET, EBAY_CAMPAIGN_ID
//   AliExpress: ALI_APP_KEY, ALI_APP_SECRET, ALI_TRACKING_ID
//   Awin:       AWIN_FEED_KEY (chiave di Create-a-Feed), AWIN_PUBLISHER_ID (3180851)
// Scrive public/data/prezzi.js (letto dal sito) e tools/prezzi/storico.json (minimo giornaliero).
"use strict";
const fs = require("fs"), path = require("path"), zlib = require("zlib"), crypto = require("crypto"), readline = require("readline");
const { Readable } = require("stream");
const ROOT = path.join(__dirname, "..", "..");
const CAT0 = JSON.parse(fs.readFileSync(path.join(__dirname, "catalogo.json"), "utf8"));
// + tutti i prodotti del catalogo Icecat (chiave "scheda:<id>"), con i codici a barre (EAN) per l'abbinamento esatto
const GTIN = new Map(), MPN = new Map();
const CAT = (() => {
  const out = [...CAT0], dir = path.join(ROOT, "public", "data");
  try {
    const cats = JSON.parse(fs.readFileSync(path.join(dir, "catalogo.json"), "utf8")).cats || [];
    for (const c of cats) for (const t of (() => { const m = path.join(ROOT, "tools", "icecat", "cat-completo", c.k + ".json"); return JSON.parse(fs.readFileSync(fs.existsSync(m) ? m : path.join(dir, "cat", c.k + ".json"), "utf8")); })()) out.push({ k: "scheda:" + t.id, n: t.n, b: t.b, c: c.k, ice: 1 });
    for (const f of fs.readdirSync(path.join(dir, "p"))) for (const [id, p] of Object.entries(JSON.parse(fs.readFileSync(path.join(dir, "p", f), "utf8")))) { for (const g of p.gtin || []) GTIN.set(String(g).replace(/^0+/, ""), "scheda:" + id); if (p.code && String(p.code).length >= 5) MPN.set(String(p.code).toLowerCase().replace(/[^a-z0-9]/g, ""), "scheda:" + id); }
    // codici a barre di altri colori/memorie dello stesso modello (li trova feed-kelkoo.js)
    try { for (const [g, id] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, "gtin-extra.json"), "utf8")))) if (!GTIN.has(g)) GTIN.set(g, "scheda:" + id); } catch (e) {}
  } catch (e) { console.log("catalogo Icecat non letto:", e.message); }
  return out;
})();
const STO_F = path.join(__dirname, "storico.json");
const OUT_F = path.join(ROOT, "public", "data", "prezzi.js");
const env = process.env;
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

// ---------- riconoscimento del prodotto giusto ----------
const norm = s => String(s || "").toLowerCase().replace(/(^|[^a-z0-9])(\d{1,2})\s*\+\s*(\d{2,4})(?!\d)/g, "$1$2 $3").replace(/\+/g, " plus ").replace(/["”″]/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
const toks = s => norm(s).split(" ").filter(Boolean);
const MOD = new Set(["pro", "plus", "max", "ultra", "lite", "fe", "mini", "neo", "se", "fold", "flip", "edge", "air", "slim", "oled", "combo", "active", "smart", "power", "prime", "fusion"]);
const NO = /\b(protezione|danno accidentale|danni accidentali|danno|xiaomi care|applecare|samsung care|assicurazion|garanzia estesa|estensione (di )?garanzia|furto|ventola|ventole|cooler|raffreddamento|dissipatore|gamepad|joystick|trigger|controller per|pellicola|tastiera per|cuffie per|ricambio|sostituzione|cover|custodia|custodie|pellicol|vetro temperato|case|cavo|caricatore|caricabatter|alimentatore|supporto|ricambi|compatibile|per iphone|per samsung|per xiaomi|staffa|telecomando|cinturino|skin|adesiv|batteria di ricambio|display lcd|scocca|guscio|portafoglio|stand|dock|filtro|sacchett|cialde|capsule|accessori)\b/;
// console: i nomi Icecat ("Sony Interactive Entertainment PlayStation 5 825 GB Wi-Fi Nero", "... console da gioco portatile") non li scrive nessun venditore:
// per cercare e riconoscere si usa un nome corto (23/12: prima PS5, PS4, ROG Ally ecc. non trovavano mai un prezzo)
const COLC = /\b(nero|nera|bianco|bianca|grigio|grigia|grigi|rosso|blu|black|white|grey|glacier white|gamma|turquoise|coral|corallo|turchese)\b/gi;
const nomeCorto = p => { if (p.c !== "console") return ""; const n0 = String(p.n).replace(/\s+con joy-con\b/i, " "); if (/\s(\+|&|con)\s|bundle/i.test(n0)) return "";   // le confezioni con giochi tengono il loro nome: mai il prezzo della console sola
  return n0.replace(/sony interactive entertainment/i, "Sony").replace(/\(modello oled\)/i, "OLED").replace(/\(model group\s*[–-]\s*slim\)/i, "Slim").replace(/\[[^\]]*\]|\([^)]*\)/g, " ")
  .replace(/console da gioco( portatile)?|gioco per computer|\bwi-?fi\b|\b\d+([.,]\d+)?\s?(gb|tb)\b|\b(c|d|e|f) chassis\b|\bmodello\b/gi, " ").replace(COLC, " ").replace(/[,;:]+/g, " ").replace(/\s+/g, " ").trim(); };
const PROD = CAT.map(p => {
  const q = nomeCorto(p); if (q) p = { ...p, q };
  const t = toks(q || p.n).filter(w => w !== "5g" && w !== "4g");
  if (p.b && !t.includes(norm(p.b)) && !/^(apple|google)$/i.test(p.b)) t.unshift(norm(p.b).split(" ")[0]);
  return { ...p, t, mods: new Set(t.filter(w => MOD.has(w))) };
});
// negozi che vendono solo accessori/ricambi: mai abbinati ai prodotti (es. GSMnet = cover, pellicole, ricambi)
const ACC_SHOP = /gsmnet|mobiparts|cover|custodi|ricamb|accessor/i;
// prezzo minimo credibile per categoria (sotto è quasi sempre un accessorio)
const MINP = { telefoni: 45, telefono: 45, tv: 90, tablet: 60, portatili: 180, laptop: 180, monitor: 70, lavatrici: 180, asciugatrici: 200, frigoriferi: 150, lavastoviglie: 180, smartwatch: 20, watch: 20, cuffie: 12, buds: 12, console: 120, aspirapolvere: 40, caffe: 30, friggitrici: 30, forni: 50, rasoi: 15, spazzolini: 15, fotocamere: 90, altoparlanti: 15 };
const GEN = /^(ii|iii|iv)$/;   // generazione del modello, scritta in numeri romani
function match(title, price, ric) {   // ric: annuncio ricondizionato (costa molto meno del listino: soglia bassa)
  const lt = toks(title);
  if (!lt.length || NO.test(" " + norm(title) + " ")) return null;
  const set = new Set(lt);
  let best = null;
  for (const p of PROD) {
    if (price < (MINP[p.c] || 15)) continue;
    if (!p.t.every(w => set.has(w))) continue;
    if (lt.some(w => MOD.has(w) && !p.mods.has(w))) continue;          // "16 Pro" non è il "16"
    if (lt.some((w, i) => GEN.test(w) && !p.t.includes(w) && p.t.includes(/^(mark|mk)$/.test(lt[i - 1]) ? lt[i - 2] : lt[i - 1]))) continue;   // "Bravia 7 II" non è "Bravia 7" (ma "18-55 IS II" è l'obiettivo: va bene)
    if (p.pr && (price < p.pr * (ric ? 0.15 : 0.45) || price > p.pr * 1.8)) continue;  // scarta accessori e prezzi assurdi
    if (p.ice && p.t.length < 2) continue;                              // nomi troppo corti: solo con il codice a barre
    if (!best || p.t.length > best.t.length) best = p;                  // il nome più specifico vince
  }
  return best;
}
const found = {}; // chiave prodotto -> { negozio -> offerta più economica }
// 23/12 (Maurizio: "anche ricondizionati"): le offerte RICONDIZIONATE stanno a parte (in prezzi.js sotto "r"), mai mescolate al prezzo del nuovo
const RICO = {}; // chiave prodotto -> { negozio -> offerta ricondizionata più economica }
const USATO = /\busat[oa]\b|seconda mano|second ?hand|\bgrado c\b|difettos|non funzionant|per (pezzi|ricambi)|bloccat|icloud/i;
function addR(p, o) {
  if (!(o.v > 0) || !o.u) return;
  o.t = o.t || NOW; o.r = 1;
  const s = (RICO[p.k] ||= {}), cur = s[o.s];
  if (!cur || o.v + (o.sp || 0) < cur.v + (cur.sp || 0)) s[o.s] = o;
}
const NOW = Date.now();
function add(p, o) {
  if (!(o.v > 0) || !o.u) return;
  o.t = o.t || NOW;                                   // quando abbiamo controllato questo prezzo
  const s = (found[p.k] ||= {});
  const tot = o.v + (o.sp || 0), cur = s[o.s];
  // 28/12: HONOR ha tre listini e solo uno ha i coupon: a parità di prezzo vince la riga con il coupon (con il suo link)
  if (!cur || tot < cur.v + (cur.sp || 0) || o.hc && !cur.hc && tot === cur.v + (cur.sp || 0)) s[o.s] = o;
}

// nome "pulito" del catalogo: senza memoria (128 GB) e senza 5G/4G, che i venditori scrivono come vogliono
const brandOk = (b0, ti) => !b0 || toks(ti).includes(b0) || (b0 === "apple" && /\b(iphone|ipad|airpods|macbook|imac|apple watch|homepod|airtag|mac mini)\b/i.test(String(ti)));
// controllo per ogni annuncio eBay: solo nuovo sigillato, venditore con molte recensioni positive, spedizione vera (no ritiro in zona)
const eKo = it => {
  const c = String(it.conditionId || ""); if (c && c !== "1000") return "non sigillato: " + (it.condition || c);
  const s = it.seller || {};
  if (!(+s.feedbackScore >= 50)) return "venditore con poche recensioni";
  if (s.feedbackPercentage !== undefined && +s.feedbackPercentage < 98) return "venditore con feedback sotto il 98%";
  if (!(it.shippingOptions || []).length) return "senza spedizione (ritiro in zona)";
  return "";
};
const lite = p => { const t = p.t.filter((w, i, a) => !/^\d+(gb|tb)$/.test(w) && !/^(gb|tb|5g|4g)$/.test(w) && !(/^\d+$/.test(w) && /^(gb|tb)$/.test(a[i + 1] || ""))); return { ...p, t, mods: new Set(t.filter(w => MOD.has(w))) }; };
// ---------- eBay (Browse API) ----------
// Limite eBay: circa 5.000 ricerche al giorno. Il lavoro gira 8 volte al giorno:
//  A) i ~144 prodotti con prezzo di listino, cercati per nome (come prima)
//  B) tutto il catalogo con codice a barre, a fette di 400 per giro; i risultati restano in tools/prezzi/ebay-cache.json per 4 giorni
// titoli da escludere sempre: usato mascherato, preordini, edizioni da collezione, esemplari difettosi
const RICAMBIO = /^\W*(display|schermo|lcd|oled|amoled|vetro|batteria|scocca|cover|cornice|flex|fotocamera|camera|connettore|altoparlante|tasto|cassa|back)\b|service ?pack|\bframe\b|touch ?screen (nero|bianco|originale|completo)|\bdigitizer\b|\bricambio\b|\bscheda madre\b|\b(no|senza) segnale\b|\bnon funzionant|\bdifettos|\bper pezzi\b|\bfor parts\b|\bicloud lock|\bbloccato icloud|\bfrontgeh|\bgeh(ä|a)use\b|\bcarcasa\b/i;
const NO_EB = /ricondizionat|refurbish|usat[oa]\b|used|difettos|per ricambi|non funzionante|solo scatola|box only|dummy|vetrina|pari al nuov|come nuov|seminuov|semi nuov|open ?box|preorder|pre-order|preordine|pre ordine|collector|esposizione|grade [a-c]\b|exdemo|ex demo|b-?stock|eccellente|ottim[eo] condizioni|buone condizioni|scatola aperta|versione cina|versione globale|global version|us version|\bchina\b|\bcina\b|\b(sm-)?[a-z]\d{3,4}u1?\b|gebraucht|generalüberholt|defekt|bastler|ersatzteil|occasion|reconditionn|d.occasion|pi[eè]ces d|reacondicionad|segunda mano|usado|repuesto|para piezas|vibrat|digitizer|\blcd\b|touch frame|schermo (gl|lcd|di ricambio)|\bglass\b|testarlo|aperto solo|delivery in|\d+-\d+ days|\bglobal\b|ricambio|sostituzione/i;
const EBAY_CAT = { telefono: "9355", tv: "11071", tablet: "171485", laptop: "177", watch: "178893", buds: "112529", console: "139971", monitor: "80053" };
const EBAY_CF = path.join(__dirname, "ebay-cache.json");
let EBAY_H = null;
// registro delle ricerche: per ogni scheda quante volte l'abbiamo cercata senza trovare nessun negozio (eBay, AliExpress)
// dopo 4 ricerche a vuoto in almeno 7 giorni la scheda va in public/data/fuori-vendita.json e sparisce dal sito (filtri-extra.js)
const RIC_F = path.join(__dirname, "ricerche.json");
const RIC = (() => { try { return JSON.parse(fs.readFileSync(RIC_F, "utf8")); } catch (e) { return {}; } })();
const cercato = (k, trovato) => { if (trovato) { delete RIC[k]; return; } const r = (RIC[k] ||= { n: 0, t: Date.now() }); r.n++; r.u = Date.now(); };
async function ebay() {
  if (!env.EBAY_CLIENT_ID || !env.EBAY_CLIENT_SECRET || !env.EBAY_CAMPAIGN_ID) return log("eBay: chiavi mancanti, salto");
  const tr = await fetch("https://api.ebay.com/identity/v1/oauth2/token", {
    method: "POST",
    headers: { Authorization: "Basic " + Buffer.from(env.EBAY_CLIENT_ID.trim() + ":" + env.EBAY_CLIENT_SECRET.trim()).toString("base64"), "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials&scope=" + encodeURIComponent("https://api.ebay.com/oauth/api_scope")
  });
  if (!tr.ok) return log("eBay: accesso rifiutato", tr.status, (await tr.text()).slice(0, 200));
  const tok = (await tr.json()).access_token;
  const H = { Authorization: "Bearer " + tok, "X-EBAY-C-MARKETPLACE-ID": "EBAY_IT",
    "X-EBAY-C-ENDUSERCTX": `affiliateCampaignId=${env.EBAY_CAMPAIGN_ID.trim()},affiliateReferenceId=kualphone` };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let stop = false, err = 0;
  EBAY_H = H;
  const cerca = async (q, mp) => {
    for (let k = 0; k < 3; k++) {
      const r = await fetch("https://api.ebay.com/buy/browse/v1/item_summary/search?" + q, { headers: mp ? { ...H, "X-EBAY-C-MARKETPLACE-ID": mp } : H });
      if (r.status === 429) { stop = true; log("eBay: limite giornaliero raggiunto, mi fermo"); return null; }
      if (r.ok) return r.json();
      if (r.status === 400 && /sellerAccountTypes/.test(String(q))) { q = String(q).replace(/,sellerAccountTypes:\{BUSINESS\}/g, "").replace(/%2CsellerAccountTypes%3A%7BBUSINESS%7D/gi, ""); log("eBay: filtro venditori aziendali non accettato, lo tolgo (il controllo resta sul singolo annuncio)"); continue; }
      if (r.status >= 500) { await sleep(1500); continue; }
      if (++err <= 5) log("eBay: errore", r.status, (await r.text()).slice(0, 160));
      return null;
    }
    return null;
  };
  // A) prodotti con prezzo di listino, per nome
  let n = 0;
  for (const p of PROD.filter(p => p.pr > 0)) {
    if (stop) break;
    const q = new URLSearchParams({ q: p.n, limit: "50", sort: "price",
      filter: `buyingOptions:{FIXED_PRICE},conditionIds:{1000},sellerAccountTypes:{BUSINESS},price:[${Math.round(p.pr * 0.6)}..${Math.round(p.pr * 1.5)}],priceCurrency:EUR,deliveryCountry:IT,itemLocationCountry:IT` });
    if (EBAY_CAT[p.c]) q.set("category_ids", EBAY_CAT[p.c]);
    const j = await cerca(q); if (!j) continue;
    for (const it of j.itemSummaries || []) {
      const v = +it.price?.value, sp = +(it.shippingOptions?.[0]?.shippingCost?.value || 0);
      if (NO_EB.test(it.title || "") || match(it.title, v) !== p) continue;
      { const ko = eKo(it); if (ko) { scarta("eBay", "annuncio: " + ko, it.title); continue; } }
      add(p, { s: "eBay", v, sp, u: it.itemAffiliateWebUrl || it.itemWebUrl, it: true, ti: it.title }); n++; break;
    }
    await sleep(120);
  }
  log("eBay (per nome): offerte trovate", n);
  // B) catalogo per codice a barre, a fette
  const KG = new Map(); for (const [g, k] of GTIN) { if (!KG.has(k)) KG.set(k, []); KG.get(k).push(g); }
  const BYK = new Map(PROD.map(p => [p.k, p]));
  let cache = { cur: 0, o: {} }; try { cache = JSON.parse(fs.readFileSync(EBAY_CF, "utf8")); } catch (e) {}
  const now = Date.now();
  for (const k of Object.keys(cache.o)) if (now - cache.o[k].t > 5 * 864e5 || !BYK.has(k) || cache.o[k].q !== 3) delete cache.o[k];   // q:2 = versione con controlli più severi (16/12 sera)
  const NAME_CATS = { telefoni: "9355", tablet: "171485", smartwatch: "178893", cuffie: "112529", console: "139971", portatili: "177", monitor: "80053", tv: "11071", lavatrici: "", asciugatrici: "", frigoriferi: "", lavastoviglie: "", aspirapolvere: "", caffe: "", friggitrici: "", forni: "", rasoi: "", spazzolini: "", fotocamere: "", altoparlanti: "" };   // categorie dove la ricerca per nome è affidabile
  const L = PROD.filter(p => p.ice && KG.has(p.k) && !(p.c in NAME_CATS)), SLICE = 20;
  const sub = []; for (let i = 0; i < Math.min(SLICE, L.length); i++) sub.push(L[(cache.cur + i) % L.length]);
  const ACC = new RegExp(NO.source + "|" + ALI_ACC_SRC, "i");
  // il codice a barre dei venditori a volte è sbagliato: il titolo deve avere lo stesso modello (es. "s22", "a54", "50" di "Razr 50")
  const MEM = /^\d+(gb|tb|mb|mah|mp|hz|w|mm|cm|l|kg)$/;
  const stessoModello = (p, ti) => {
    const lt = toks(p.mods.has("plus") ? ti : String(ti).replace(/\+/g, " ")), set = new Set([...lt, ...lt.slice(1).map((w, i) => lt[i] + w)]);   // "fold 7" vale come "fold7"
    const nome = p.t.filter(w => w !== "5g" && w !== "4g" && !MEM.test(w));
    const codici = nome.filter(w => /^[a-z]{1,5}\d{1,3}[a-z]?$/.test(w));          // a54, s22, g52, fold7 (non i codici prodotto lunghi)
    if (!codici.every(w => set.has(w))) return false;
    const num = codici.length ? null : nome.find(w => /^\d{1,3}$/.test(w));       // "Razr 50", "Edge 30", "Note 17"
    if (num && !set.has(num)) return false;
    const pm = new Set([...p.mods, ...[...MOD].filter(m => p.t.some(w => w.startsWith(m) && /\d/.test(w)))]);
    if (lt.some(w => MOD.has(w) && !pm.has(w))) return false;
    if ([...p.mods].some(w => !set.has(w))) return false;
    return true;
  };
  for (const [k, o] of Object.entries(cache.o)) if (NO_EB.test(o.ti || "") || !stessoModello(lite(BYK.get(k)), o.ti)) { scarta("eBay", "controllo modello in cache: diverso", o.ti); delete cache.o[k]; }
  // C) ricerca per NOME per telefoni, tablet, smartwatch, cuffie, console del catalogo (resa molto più alta del codice a barre)
  const LN = PROD.filter(p => p.ice && (p.c in NAME_CATS)), NSLICE = 250;   // 24/12: con 450 il limite eBay (5.000 al giorno) finiva verso le 22 e di notte sparivano le offerte dei telefoni più cercati; 250 fa il giro del catalogo in circa 3,5 giorni
  const MINN = { telefoni: 90, tablet: 90, smartwatch: 40, cuffie: 25, console: 150, portatili: 180, monitor: 70, tv: 90, lavatrici: 180, asciugatrici: 200, frigoriferi: 150, lavastoviglie: 180, aspirapolvere: 40, caffe: 40, friggitrici: 25, forni: 40, rasoi: 20, spazzolini: 10, fotocamere: 80, altoparlanti: 15 };
  let nf = 0, nn = 0, eub = 0;
  const EUBUD = 120;
  // 23/12: prima i telefoni, le console, i tablet e gli orologi del catalogo ancora senza prezzo (max 60 per giro, ognuno al massimo una volta ogni 20 ore),
  // poi il giro normale di tutto il catalogo. Così i telefoni (il cuore del sito) non aspettano 2 giorni il loro turno.
  let OLDP = {}; try { const s0 = fs.readFileSync(OUT_F, "utf8"); OLDP = JSON.parse(s0.slice(s0.indexOf("{"), s0.lastIndexOf("}") + 1)).p || {}; } catch (e) {}
  const PRI = LN.filter(p => /^(telefoni|console|tablet|smartwatch)$/.test(p.c) && !cache.o[p.k] && !(OLDP[p.k] && OLDP[p.k].o && OLDP[p.k].o.length) && !(RIC[p.k] && now - (RIC[p.k].u || 0) < 20 * 36e5)).slice(0, 60);
  const PRIK = new Set(PRI.map(p => p.k)), ORD = [...PRI];
  for (let i = 0; ORD.length < Math.min(NSLICE, LN.length) && i < LN.length; i++) { const x = LN[((cache.cur2 || 0) + i) % LN.length]; if (!PRIK.has(x.k)) ORD.push(x); }
  let nrot = 0;
  log("eBay (per nome): prima", PRI.length, "telefoni/console/tablet/orologi senza prezzo");
  for (let i = 0; i < ORD.length; i++) {
    if (stop) break;
    const p = lite(ORD[i]); if (!PRIK.has(p.k)) nrot++;
    const b0 = norm(p.b || "").split(" ")[0];
    const nomeQ = String(p.q || p.n).replace(/\([^)]*\)/g, " ").replace(/[®™|]/g, " ").replace(/\b\d+\s?(gb|tb)\b/gi, "").replace(/\b(intel|core|amd|ryzen|windows \d+( pro| home)?)\b/gi, " ").replace(/\s+/g, " ").trim().split(" ").filter((w, i, a) => a.indexOf(w) === i).slice(0, 9).join(" ");
    if (/^(portatili|monitor|tv|lavatrici|asciugatrici|frigoriferi|lavastoviglie|aspirapolvere|caffe|friggitrici|forni|rasoi|spazzolini|fotocamere|altoparlanti)$/.test(p.c)) { p.t = toks(nomeQ); p.mods = new Set(); }   // nomi lunghi del catalogo: contano solo le parole pulite (senza Intel/Core/Windows…)
    const q = new URLSearchParams({ q: toks(nomeQ).includes(b0) ? nomeQ : (p.b || "") + " " + nomeQ, limit: "50", ...(NAME_CATS[p.c] ? { category_ids: NAME_CATS[p.c] } : {}),
      filter: "buyingOptions:{FIXED_PRICE},conditionIds:{1000},sellerAccountTypes:{BUSINESS},priceCurrency:EUR,deliveryCountry:IT,itemLocationCountry:IT" });
    let j = await cerca(q); nf++;
    if (!j) { await sleep(120); continue; }
    let ok = [], eu = "";
    const prova = (jj) => { const r = [];
    for (const it of jj.itemSummaries || []) {
      const v = +it.price?.value, sp = +(it.shippingOptions?.[0]?.shippingCost?.value || 0), ti = it.title || "";
      if (!(v >= (MINN[p.c] || 50))) continue;
      { const ko = eKo(it); if (ko) { scarta("eBay", "annuncio: " + ko, ti); continue; } }
      if (sp > v * 0.5) continue;
      if (ACC.test(" " + norm(ti) + " ") || NO_EB.test(ti)) { scarta("eBay", "nome: titolo da accessorio/usato", ti); continue; }
      if (!brandOk(b0, ti)) { scarta("eBay", "nome: marca assente", ti); continue; }
      if (!modelloIntero(p, ti) || !stessoModello(p, ti)) { scarta("eBay", "nome: modello diverso", ti); continue; }
      if (p.c === "console" && (/digital|digitale/i.test(ti) !== /digital/i.test(p.n) || /\b(oled)\b/i.test(ti) !== /oled/i.test(p.n) || p.q && /\s(\+|&|con)\s|bundle/i.test(ti.replace(/con joy-con/i, "")))) { scarta("eBay", "console: edizione o confezione diversa", ti); continue; }
      r.push({ v, sp, ti, u: it.itemAffiliateWebUrl || it.itemWebUrl, it: (it.itemLocation?.country || "IT") === "IT" });
    }
    return r; };
    ok = prova(j);
    // Europa: se in Italia non c'è conferma, provo eBay DE/FR/ES con spedizione verso l'Italia (stesso giro, 1 chiamata in più, max EUBUD per giro)
    if (ok.length < 2 && eub < EUBUD && !stop) {
      const mp = ["EBAY_DE", "EBAY_FR", "EBAY_ES"][(i + eub) % 3]; eub++;
      const q2 = new URLSearchParams(q); q2.delete("category_ids"); q2.set("filter", "buyingOptions:{FIXED_PRICE},conditionIds:{1000},sellerAccountTypes:{BUSINESS},priceCurrency:EUR,deliveryCountry:IT");
      const j2 = await cerca(q2, mp);
      if (j2) { const o2 = prova(j2).filter(o => o.sp <= o.v * 0.15); if (o2.length >= 2) { ok = o2; eu = mp; } }
    }
    // senza prezzo di listino servono almeno 2 annunci italiani dello stesso modello (conferma reciproca); il più economico non può stare sotto il 60% della mediana
    if (ok.length >= 2) { const vs = ok.map(o => o.v).sort((a, b) => a - b), med = vs[Math.floor((vs.length - 1) / 2)]; ok = ok.filter(o => o.v >= med * 0.6); } else ok = [];
    ok.sort((a, b) => (a.v + a.sp) - (b.v + b.sp));
    if (ok[0]) { cache.o[p.k] = { ...ok[0], t: now, via: "nome", q: 3, ...(eu ? { eu } : {}) }; nn++; }
    cercato(p.k, !!ok[0] || (j.itemSummaries || []).some(it => modelloIntero(p, it.title || "") && !ACC.test(" " + norm(it.title) + " ")));
    await sleep(120);
  }
  cache.cur2 = ((cache.cur2 || 0) + nrot) % Math.max(1, LN.length);
  log("eBay (per nome, catalogo): schede", LN.length, "- questo giro", nf, "- trovati ora", nn);
  let fatti = 0, n2 = 0;
  for (const p of sub) {
    if (stop) break;
    const gtin = KG.get(p.k)[0].padStart(13, "0");
    const q = new URLSearchParams({ gtin, limit: "20", sort: "price",
      filter: "buyingOptions:{FIXED_PRICE},conditionIds:{1000},sellerAccountTypes:{BUSINESS},priceCurrency:EUR,deliveryCountry:IT" });
    const j = await cerca(q); fatti++;
    if (!j) { await sleep(120); continue; }
    const b0 = norm(p.b || "").split(" ")[0];
    let ok = [];
    for (const it of j.itemSummaries || []) {
      const v = +it.price?.value, sp = +(it.shippingOptions?.[0]?.shippingCost?.value || 0), ti = it.title || "";
      if (!(v >= (MINP[p.c] || 15))) continue;
      { const ko = eKo(it); if (ko) { scarta("eBay", "annuncio: " + ko, ti); continue; } }
      if (ACC.test(" " + norm(ti) + " ") || NO_EB.test(ti)) { scarta("eBay", "codice a barre ma titolo da accessorio/usato", ti); continue; }
      if (!brandOk(b0, ti) && !modelloIntero(p, ti)) { scarta("eBay", "codice a barre ma marca assente", ti); continue; }
      if (!stessoModello(p, ti)) { scarta("eBay", "codice a barre ma modello diverso", ti); continue; }
      ok.push({ v, sp, ti, u: it.itemAffiliateWebUrl || it.itemWebUrl, it: (it.itemLocation?.country || "IT") === "IT" });
    }
    // prezzi troppo bassi rispetto agli altri annunci dello stesso codice: sospetti, scartati
    if (ok.length >= 3) { const vs = ok.map(o => o.v).sort((a, b) => a - b), med = vs[Math.floor((vs.length - 1) / 2)]; ok = ok.filter(o => o.v >= med * 0.6); }
    ok.sort((a, b) => (a.v + a.sp) - (b.v + b.sp));
    if (ok[0]) { cache.o[p.k] = { ...ok[0], t: now, q: 3 }; n2++; } else delete cache.o[p.k];
    if ((j.itemSummaries || []).length) cercato(p.k, true);   // codice a barre: un vuoto non prova niente (i venditori spesso non lo scrivono)
    await sleep(120);
  }
  cache.cur = (cache.cur + fatti) % Math.max(1, L.length);
  fs.writeFileSync(EBAY_CF, JSON.stringify(cache));
  let usati = 0;
  for (const [k, o] of Object.entries(cache.o)) { const p = BYK.get(k); if (!p) continue;
    add(p, { s: "eBay", v: o.v, sp: o.sp, u: o.u, it: o.it, ti: o.ti, t: o.t, via: o.via || "gtin" }); usati++; }
  log("eBay (codice a barre): catalogo", L.length, "- questo giro", fatti, "- trovati ora", n2, "- in cache", usati);
}

// ---------- AliExpress (Affiliate API) ----------
const ALI_ACC_SRC = "ventol|cooler|raffredd|dissipat|gamepad|joystick|controller per|trigger|pellicola|ricambio|scheda madre|motherboard|compatibil|sostituzion|caricatore per|batteria per|tastiera per";
function modelloIntero(p, title) {
  const lt = toks(title), b0 = norm(p.b || "").split(" ")[0], mod = p.t.filter(w => w !== b0);
  if (!mod.length) return false;
  const PER = w => /^(per|for|compatibile|compatible|para|pour|fur)$/.test(w);
  if (mod.length > 4) {   // nomi lunghi del catalogo: tutte le parole presenti, e nessun "per" prima della prima
    if (!mod.every(w => lt.includes(w))) return false;
    const f = Math.min(...mod.map(w => lt.indexOf(w)));
    return !lt.slice(0, f).some(PER);
  }
  for (let k = 0; k + mod.length <= lt.length; k++) if (mod.every((w, j) => lt[k + j] === w)) {
    if (lt.slice(0, k).some(w => /^(per|for|compatibile|compatible|para|pour|fur)$/.test(w))) return false;
    return !(/^\d{1,3}$/.test(lt[k + mod.length] || "") && !/^(gb|tb)$/.test(lt[k + mod.length + 1] || ""));
  }
  return false;
}
async function aliexpress() {
  if (!env.ALI_APP_KEY || !env.ALI_APP_SECRET || !env.ALI_TRACKING_ID) return log("AliExpress: chiavi mancanti, salto");
  let n = 0, err = 0;
  // solo prodotti del catalogo base e telefoni Icecat (tutto il catalogo richiederebbe troppo tempo)
  // solo prodotti con prezzo di listino: senza un riferimento AliExpress restituisce cover, ricambi e imitazioni
  const LISTA = PROD.filter(p => p.pr > 0);
  const ALI_NO = /ricondizionat|refurbish|usat[oa]|used|second hand|copia|replica|clone|versione cinese|china version|cn version|rom globale|global rom|demo|vetrina|solo scatola|box only|modello|dummy|giocattolo|toy/i;
  log("AliExpress: prodotti da cercare", LISTA.length);
  const ALI_ACC = /ventol|cooler|raffredd|dissipat|gamepad|joystick|controller per|trigger|tasti(ere)? per|cuffie per|auricolari per|vetro|obiettiv|lente|scheda madre|motherboard|ricambio|driver|adatt[oa] (per|a)|compatibil|sostituzion|alimentazione materiale|pellicola|protezione|custodia|borsa|ugello|estrusore|tastiera per|batteria per|caricatore per/i;
  // il titolo deve parlare del prodotto, non di un accessorio "per" il prodotto, e non di un altro modello (es. "Ear (3)" al posto di "Ear")
  const aliTitoloOk = modelloIntero;
  for (const p of LISTA) {
    const prm = { method: "aliexpress.affiliate.product.query", app_key: env.ALI_APP_KEY, timestamp: String(Date.now()), sign_method: "sha256",
      keywords: p.n, target_currency: "EUR", target_language: "IT", ship_to_country: "IT", tracking_id: env.ALI_TRACKING_ID,
      page_size: "40", sort: "SALE_PRICE_ASC" };
    // AliExpress vuole i prezzi in centesimi; senza prezzo di listino usa solo il minimo della categoria
    prm.min_sale_price = String(Math.round(p.pr * 0.7 * 100)); prm.max_sale_price = String(Math.round(p.pr * 1.3 * 100));
    const base = Object.keys(prm).sort().map(k => k + prm[k]).join("");
    prm.sign = crypto.createHmac("sha256", env.ALI_APP_SECRET).update(base).digest("hex").toUpperCase();
    let r, j;
    for (let k = 0; k < 3; k++) {   // "ApiCallLimit": aspetta e riprova
      r = await fetch("https://api-sg.aliexpress.com/sync", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" }, body: new URLSearchParams(prm) });
      if (!r.ok) break;
      j = await r.json();
      if (!(j.error_response && j.error_response.code === "ApiCallLimit")) break;
      await new Promise(res => setTimeout(res, 2000));
    }
    if (!r.ok) { log("AliExpress:", p.n, r.status); continue; }
    if (j.error_response) {
      const e = j.error_response;
      log("AliExpress: errore", p.n, JSON.stringify(e).slice(0, 200));
      if (/sign|appkey|app_key|auth|permission/i.test(String(e.code) + String(e.msg)) || ++err >= 20) return log("AliExpress: troppi errori, stop");
      continue;
    }
    const list = j.aliexpress_affiliate_product_query_response?.resp_result?.result?.products?.product || [];
    for (const it of list) {
      const v = +(it.target_sale_price || it.sale_price);
      if (match(it.product_title, v) !== p) continue;
      if (ALI_NO.test(it.product_title) || ALI_ACC.test(it.product_title) || v < p.pr * 0.7 || v > p.pr * 1.3) continue;   // AliExpress: niente usato/imitazioni/ricambi, prezzo vicino al listino
      if (!aliTitoloOk(p, it.product_title)) continue;
      log("AliExpress: ok", p.n, "→", v, "€ |", String(it.product_title).slice(0, 120));
      const pc = it.promo_code_info || {};
      const c = pc.promo_code && (!pc.code_mini_spend || +String(pc.code_mini_spend).replace(/[^0-9.]/g, "") <= v) ? String(pc.promo_code) : "";
      add(p, { s: "AliExpress", v, sp: 0, u: it.promotion_link, it: false, z: "cn", ti: it.product_title, ...(c ? { c } : {}), ...(it.product_main_image_url ? { im: String(it.product_main_image_url) } : {}) }); n++; break;
    }
    await new Promise(r => setTimeout(r, 250));
  }
  log("AliExpress: offerte trovate", n);
  // ---- tutto il catalogo Icecat (senza prezzo di listino): una fetta a ogni giro, risultati tenuti in cache ----
  const CF = path.join(__dirname, "ali-cache.json");
  let cache = { cur: 0, o: {} }; try { cache = JSON.parse(fs.readFileSync(CF, "utf8")); } catch (e) {}
  // solo marche che su AliExpress hanno negozi ufficiali o molti venditori seri: le altre (Whirlpool, HP, LG...) non ci sono e sprecavano le ricerche
  const ALI_BR = /^(xiaomi|mi|redmi|poco|oppo|honor|amazfit|vivo|dreame|roborock|realme|oneplus|lenovo|motorola|tcl|huawei|nothing|ugreen|anker|soundcore|baseus|cosori|tecno|infinix|ulefone|doogee|blackview|oukitel|dji|hisense|cmf|xgimi|eufy|insta360)$/i;
  const ALI_SAM = new Set(["telefoni", "tablet", "smartwatch", "cuffie"]);
  const ICE = PROD.filter(p => p.ice && !p.pr && p.t.length >= 2 && (MINP[p.c] || 15) >= 20 && (ALI_BR.test(String(p.b || "").trim()) || (/^samsung$/i.test(String(p.b || "").trim()) && ALI_SAM.has(p.c))));
  const SLICE = 350, now = Date.now();
  for (const k of Object.keys(cache.o)) if (now - cache.o[k].t > 5 * 864e5) delete cache.o[k];
  const sub = []; for (let i = 0; i < Math.min(SLICE, ICE.length); i++) sub.push(ICE[(cache.cur + i) % ICE.length]);
  cache.cur = (cache.cur + SLICE) % Math.max(1, ICE.length);
  log("AliExpress catalogo: modelli", ICE.length, "- questo giro", sub.length, "- in cache", Object.keys(cache.o).length);
  let n2 = 0, err2 = 0;
  for (const p of sub) {
    const lo = Math.round((MINP[p.c] || 15) * 1.5);
    const prm = { method: "aliexpress.affiliate.product.query", app_key: env.ALI_APP_KEY, timestamp: String(Date.now()), sign_method: "sha256",
      keywords: toks(p.n).includes(norm(p.b || "").split(" ")[0]) ? p.n : (p.b || "") + " " + p.n, target_currency: "EUR", target_language: "IT", ship_to_country: "IT", tracking_id: env.ALI_TRACKING_ID,
      page_size: "40", sort: "SALE_PRICE_ASC", min_sale_price: String(lo * 100) };
    const base = Object.keys(prm).sort().map(k => k + prm[k]).join("");
    prm.sign = crypto.createHmac("sha256", env.ALI_APP_SECRET).update(base).digest("hex").toUpperCase();
    let r, j;
    for (let k = 0; k < 3; k++) {
      r = await fetch("https://api-sg.aliexpress.com/sync", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" }, body: new URLSearchParams(prm) });
      if (!r.ok) break; j = await r.json();
      if (!(j.error_response && j.error_response.code === "ApiCallLimit")) break;
      await new Promise(res => setTimeout(res, 2000));
    }
    if (!r.ok) continue;
    if (j.error_response) { if (++err2 >= 15) { log("AliExpress catalogo: troppi errori, stop"); break; } continue; }
    const ok = [];
    for (const it of j.aliexpress_affiliate_product_query_response?.resp_result?.result?.products?.product || []) {
      const v = +(it.target_sale_price || it.sale_price);
      const pl = lite(p), lt = new Set(toks(it.product_title).concat(toks(String(it.product_title).replace(/\+/g, " "))));
      const b0 = norm(p.b || "").split(" ")[0];
      if (!(v >= lo) || ALI_NO.test(it.product_title) || ALI_ACC.test(it.product_title)) continue;
      if (b0 && !lt.has(b0) && !(b0 === "xiaomi" && /redmi|poco/i.test(it.product_title))) continue;
      if (!pl.t.filter(w => w !== b0).every(w => lt.has(w)) || !aliTitoloOk(pl, it.product_title)) continue;
      if (toks(it.product_title).some(w => MOD.has(w) && !pl.mods.has(w) && !/^(5g|4g)$/.test(w))) continue;
      ok.push({ v, it });
    }
    // servono almeno 2 annunci che si somigliano: si prende quello di mezzo, mai il più basso
    ok.sort((a, b) => a.v - b.v);
    const uff = ok.filter(o => /official|ufficiale/i.test(String(o.it.shop_name || o.it.shop_url || "")));
    if (ok.length < 2 && uff.length === 1) ok.push(uff[0]);
    if (ok.length) cercato(p.k, true);   // AliExpress non vende tutto: un vuoto non conta
    if (ok.length >= 2 && ok[ok.length - 1].v <= ok[0].v * 1.7) {
      const m = ok[Math.floor((ok.length - 1) / 2)], pc = m.it.promo_code_info || {};
      const c = pc.promo_code && (!pc.code_mini_spend || +String(pc.code_mini_spend).replace(/[^0-9.]/g, "") <= m.v) ? String(pc.promo_code) : "";
      cache.o[p.k] = { v: m.v, u: m.it.promotion_link, c, t: now, ti: String(m.it.product_title || "").slice(0, 200) }; n2++;
    }
    await new Promise(r => setTimeout(r, 250));
  }
  log("AliExpress catalogo: nuove offerte", n2);
  fs.writeFileSync(CF, JSON.stringify(cache));
  for (const [k, o] of Object.entries(cache.o)) { const p = PROD.find(x => x.k === k); if (!p || !o.ti || ALI_ACC.test(o.ti) || ALI_NO.test(o.ti) || !aliTitoloOk(p, o.ti)) { delete cache.o[k]; continue; } add(p, { s: "AliExpress", v: o.v, sp: 0, u: o.u, it: false, z: "cn", t: o.t, ti: o.ti, ...(o.c ? { c: o.c } : {}) }); }
}

// ---------- Awin (cataloghi dei negozi approvati) ----------
function csvRow(line) { const out = []; let cur = "", q = false;
  for (let i = 0; i < line.length; i++) { const c = line[i];
    if (q) { if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true; else if (c === ",") { out.push(cur); cur = ""; } else cur += c; }
  out.push(cur); return out; }
const shopName = s => String(s).replace(/\s*(IT|Italia|Italy|\.it)\s*$/i, "").trim();
const SIM = [];
const TELCO = /lyca|very mobile|ho\.? ?mobile|windtre|wind tre|vodafone|iliad|kena|fastweb|tim\b|sky wifi|lebara|saily|holafly|airalo|o2|congstar|giffgaff|voxi|smarty|simyo|odido|sfr|ee mobile|three/i;
// ---------- pipeline feed: una riga -> offerta abbinata, oppure uno scarto con il motivo ----------
// Ordine di abbinamento: 1) codice a barre (GTIN/EAN)  2) codice modello (MPN)  3) nome + prezzo (match(), con soglie di prezzo)
// Gli scarti sono contati per motivo e salvati in tools/prezzi/scarti.json (con alcuni esempi), così si vede cosa non entra e perché.
const SCARTI = { per_motivo: {}, esempi: {} }, NONABB = [];   // righe valide senza scheda: base per allargare il catalogo
function scarta(src, motivo, titolo) {
  const k = src + " | " + motivo; SCARTI.per_motivo[k] = (SCARTI.per_motivo[k] || 0) + 1;
  const e = (SCARTI.esempi[k] ||= []); if (e.length < 5 && titolo) e.push(String(titolo).slice(0, 90));
}
const numf = x => { let t = String(x || "").replace(/[^0-9.,]/g, ""); if (!t) return NaN; if (t.includes(",") && t.includes(".")) t = t.replace(/\./g, "").replace(",", "."); else if (t.includes(",")) t = t.replace(",", "."); const v = parseFloat(t); return isNaN(v) ? NaN : v; };
// 28/12 (HONOR, email del 28/12): nel loro listino "price" è il prezzo pieno, custom1 il coupon, custom2 il prezzo finale con il coupon.
// Il prezzo dell'offerta resta quello pieno (ordine e minimi non cambiano): il coupon si mostra sotto, con hc = codice e hv = prezzo finale.
let honLog = 0;
function honCoupon(o, shop, v) {
  if (!/^honor\b/i.test(shop)) return {};
  const camp = n => { const k = Object.keys(o).find(k => new RegExp("^custom[\\s_]*(label[\\s_]*)?" + n + "$", "i").test(k)); return k ? String(o[k] || "").trim() : ""; };
  const c = camp(1), hv = numf(camp(2)), date = Object.entries(o).filter(([k, x]) => x && /valid|expir|scaden|effective|start_?date|end_?date/i.test(k));
  if (c && honLog++ === 0) log("HONOR: colonne del listino con i coupon", Object.keys(o).join(","));
  if (c && honLog <= 12) log("HONOR: coupon", o.title || o.product_name, v, c, camp(2), JSON.stringify(date));
  // date di validità: "inizio/fine" oppure campi separati; se è fuori dalle date, niente coupon
  const now = Date.now(), giorno = (t, fine) => { const m = String(t).trim(), d = Date.parse(fine && /^\d{4}-\d\d-\d\d$/.test(m) ? m + "T23:59:59+01:00" : m); return isNaN(d) ? 0 : d; };
  for (const [k, x] of date) { const [a, b] = String(x).split("/");
    if (b !== undefined) { if (giorno(a) > now || giorno(b, 1) && giorno(b, 1) < now) return {}; }
    else if (/from|start|inizio/i.test(k)) { if (giorno(a) > now) return {}; }
    else if (/to$|until|end|expir|scaden|fine/i.test(k)) { if (giorno(a, 1) && giorno(a, 1) < now) return {}; } }
  return /^[A-Z0-9_-]{4,24}$/i.test(c) && hv > v * .4 && hv < v ? { hc: c, hv: Math.round(hv * 100) / 100, ...(/^\d{4}-\d\d-\d\d/.test(o.valid_to || "") ? { hf: o.valid_to } : {}) } : {};
}
function feedRow(o, f) {
  const title = o.title || o.product_name, shop = o.advertiser_name || o.merchant_name || f.nome;
  if (!title) return "senza titolo";
  if (/out.of.stock|esaurit|non disponibil/i.test(o.availability || "") || o.in_stock === "0" || o.stock_status === "out_of_stock") return "non disponibile";
  if (o.condition && !/new|nuovo/i.test(o.condition)) return "non nuovo";
  const v = numf(o.sale_price) || numf(o.price) || numf(o.search_price);
  if (!(v > 0)) return "senza prezzo";
  const sp = numf((o.shipping || "").split(":").pop()) || numf(o.delivery_cost) || 0;
  const link = o.aw_deep_link || o.link;
  if (!link) return "senza link";
  if (!f.telco && ACC_SHOP.test(shop + " " + f.nome)) return "negozio di accessori";
  if (f.telco) { SIM.push({ op: shopName(shop), n: title, v, u: link, img: o.image_link || o.aw_image_url || "", d: String(o.description || "").slice(0, 220) }); return "sim"; }
  const ean = String(o.gtin || o.ean || o.product_gtin || "").replace(/^0+/, ""), mpn = String(o.mpn || o.model_number || o.product_model || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  let pk = (ean && GTIN.get(ean)) || (mpn.length >= 5 && MPN.get(mpn)) || "", via = ean && GTIN.get(ean) ? "gtin" : pk ? "mpn" : "nome";
  let p = pk ? PROD.find(x => x.k === pk) : null;
  if (p && (v < (MINP[p.c] || 15))) return "prezzo troppo basso (accessorio?)";
  if (!p) { if (NO.test(" " + norm(title) + " ")) return "accessorio o ricambio"; p = match(title, v); via = "nome"; }
  if (!p) { if (NONABB.length < 3000) NONABB.push({ s: shop, t: String(title).slice(0, 140), v, ean, mpn: o.mpn || "", img: o.image_link || o.aw_image_url || o.merchant_image_url || "", u: link, cat: o.merchant_category || o.category_name || o.product_type || "" }); return "nessun prodotto del catalogo"; }
  return { p, off: { s: shopName(shop), v, sp, u: link, it: true, via, ti: title, ...honCoupon(o, shopName(shop), v) } };
}
function salvaScarti() {
  try {
    const tot = Object.values(SCARTI.per_motivo).reduce((a, b) => a + b, 0);
    fs.writeFileSync(path.join(__dirname, "non-abbinati.json"), JSON.stringify(NONABB));
    fs.writeFileSync(path.join(__dirname, "scarti.json"), JSON.stringify({ agg: new Date().toISOString(), totale_scartati: tot, ...SCARTI }, null, 1));
    const top = Object.entries(SCARTI.per_motivo).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => v + " × " + k).join("; ");
    if (tot) log("Scarti dei feed:", tot, "→", top);
  } catch (e) {}
}
// legge un feed CSV (anche .gz) e passa ogni riga alla pipeline
async function leggiFeed(f, url) {
  const r = await fetch(url);
  if (!r.ok || !r.body) { log("Feed", f.nome, "errore", r.status); return 0; }
  let st = Readable.fromWeb(r.body); if (/\.gz(\?|$)/i.test(url) || /gzip/i.test(r.headers.get("content-type") || "")) st = st.pipe(zlib.createGunzip());
  const rl = readline.createInterface({ input: st, crlfDelay: Infinity });
  let head = null, buf = "", ok = 0, tot = 0;
  for await (const line of rl) {
    buf = buf ? buf + "\n" + line : line;
    if ((buf.match(/"/g) || []).length % 2) continue;
    const c = csvRow(buf); buf = "";
    if (!head) { head = c.map(x => x.trim()); continue; }
    const o = Object.fromEntries(head.map((k, i) => [k, c[i]])); tot++;
    const x = feedRow(o, f);
    if (x === "sim") continue;
    if (typeof x === "string") { scarta(f.nome, x, o.title || o.product_name); continue; }
    add(x.p, x.off); ok++;
  }
  log("Feed", f.nome, "- righe", tot, "- abbinate", ok);
  return ok;
}
// Altri negozi/reti (Tradedoubler, eBay Partner, Tradetracker…): secret FEED_EXTRA = [{"nome":"Unieuro","url":"https://…"}]
async function feedExtra() {
  if (!env.FEED_EXTRA) return log("Feed extra: nessuno configurato, salto");
  let L; try { L = JSON.parse(env.FEED_EXTRA); } catch (e) { return log("Feed extra: FEED_EXTRA non valido"); }
  for (const f of L) { try { await leggiFeed({ nome: f.nome, telco: !!f.telco }, f.url); } catch (e) { log("Feed", f.nome, "errore", e.message); } }
}
async function awin() {
  // Nuovo formato Awin (feed Google): elenco feed e download con publisher ID + chiave di Create-a-Feed
  const key = env.AWIN_FEED_KEY, pub = env.AWIN_PUBLISHER_ID || "3180851";
  if (!key) return log("Awin: chiave mancante, salto");
  const base = `https://ui.awin.com/productdata-darwin-download/publisher/${pub}/${key}/1`;
  const lr = await fetch(`${base}/feedList`);
  if (!lr.ok) return log("Awin: elenco feed non disponibile", lr.status);
  const rows = (await lr.text()).split(/\r?\n/).filter(Boolean).map(csvRow), h = rows.shift().map(x => x.toLowerCase());
  const col = n => h.findIndex(x => x === n);
  const iS = col("membership status"), iL = col("language"), iN = col("advertiser name"), iU = col("url"), iR = col("primary region");
  const feeds = rows.filter(r => /^(joined|active)$/i.test(r[iS] || "") && /ital/i.test(r[iL] || "") && (!r[iR] || /^(it|italy|italia)$/i.test(r[iR].trim())) && !/\s(CH|DE|AT|FR|ES|UK|GB|NL|BE|PL|SE|DK|NO|FI|PT|IE|US)$/i.test((r[iN] || "").trim())).map(r => ({ nome: r[iN], url: r[iU], reg: r[iR], telco: TELCO.test(r[iN]) || /telco/i.test(r[col("vertical")] || "") }));
  log("Awin: feed dei negozi approvati", feeds.map(f => f.nome).join(", ") || "nessuno");
  const num = x => { const m = String(x || "").replace(",", ".").match(/[0-9]+(\.[0-9]+)?/); return m ? +m[0] : NaN; };
  let n = 0;
  for (const f of feeds) { try { n += await leggiFeed(f, f.url); } catch (e) { log("Awin:", f.nome, "errore", e.message); } }
  log("Awin: righe abbinate", n);
}

// ---------- Kelkoo (prezzi di migliaia di negozi, pagamento a clic) ----------
// Secret KELKOO_TOKEN (token JWT dal Publisher Center Kelkoo). Da verificare i nomi dei campi al primo collegamento.
async function kelkoo() {
  const tok = env.KELKOO_TOKEN;
  if (!tok) return log("Kelkoo: token mancante, salto");
  // 20/12: 4 richieste insieme e al massimo 30 minuti: se il tempo finisce, il resto aspetta il giro dopo.
  // 21/12: prima si cerca per CODICE A BARRE (filterBy=codeEan, più codici per richiesta), poi per nome.
  // La ricerca libera di Kelkoo accetta meno di 50 caratteri: i nomi lunghi si accorciano a parole intere.
  const FINE = Date.now() + 30 * 60e3, LAV = 4;
  const BYK = new Map(PROD.map(p => [p.k, p])), conta = { ean: 0, nome: 0 }, trovati = { ean: new Set(), nome: new Set() }, err = {};
  let stop = false, attesa = 120;
  async function chiedi(par) {
    for (let a = 0; a < 6 && !stop; a++) {
      if (Date.now() > FINE) { stop = true; log("Kelkoo: tempo finito"); return null; }
      let r;
      try { r = await fetch("https://api.kelkoogroup.net/publisher/shopping/v2/search/offers?" + new URLSearchParams({ country: "it", fieldsAlias: "all", ...par }), { headers: { Authorization: "Bearer " + tok, "Accept-Encoding": "gzip" }, signal: AbortSignal.timeout(30000) }); }
      catch (e) { err.rete = (err.rete || 0) + 1; continue; }
      if (r.status === 401 || r.status === 403) { stop = true; log("Kelkoo: token non valido", r.status); return null; }
      if (r.status === 429) { attesa = Math.min(attesa * 2, 5000); await new Promise(z => setTimeout(z, attesa)); continue; }
      if (!r.ok) { err[r.status] = (err[r.status] || 0) + 1; if (err[r.status] <= 2) log("Kelkoo: errore", r.status, (await r.text()).slice(0, 200)); return null; }
      const j = await r.json().catch(() => ({}));
      await new Promise(z => setTimeout(z, attesa));
      return j.offers || [];
    }
    return null;
  }
  // nuovo e disponibile; un prezzo da accessorio o un titolo da ricambio/usato non passa mai, nemmeno col codice a barre giusto
  function usa(p, it, via) {
    const v = +(it.price ?? it.priceWithoutRebate), sp = +(it.deliveryCost || 0), ti = it.title || "", shop = it.merchant?.name || "Negozio";
    if (!(v >= (MINP[p.c] || 15))) return;
    if (/not_in_stock|out_of_stock|pre_order/i.test(it.availabilityStatus || "")) return scarta("Kelkoo", "non disponibile", ti);
    const ric = /^refurbished$/i.test(it.condition || "") || /ricondizionat|rigenerat|refurbish/i.test(ti + " " + shop);
    if (ric) {   // ricondizionato: niente usato "così com'è", niente ricambi, stesso modello
      if (USATO.test(ti) || RICAMBIO.test(ti)) return scarta("Kelkoo", "usato o ricambio", ti);
      if (via === "ean" && /^(telefoni|tablet|smartwatch|cuffie)$/.test(p.c)) { const tt = toks(ti).join(" "), m = [...p.mods].find(w => /^(pro|plus|max|ultra|lite|fe|mini)$/.test(w) && !tt.includes(w)); if (m) return scarta("Kelkoo", "ricondizionato: manca la versione (" + m + ")", ti); }
      addR(p, { s: shopName(shop), v, sp, u: it.goUrl || it.offerUrl, it: !/cn|hk/i.test(it.merchant?.country || ""), ti }); conta.ric = (conta.ric || 0) + 1; return;
    }
    if (it.condition && !/^(new|unknown)$/i.test(it.condition)) return scarta("Kelkoo", "non nuovo", ti);
    if (via !== "nome" && (RICAMBIO.test(ti) || /ricondizionat|rigenerat|refurbish|\busat[oa]\b|grado [abc]\b|seconda mano/i.test(ti))) return scarta("Kelkoo", "ricambio o usato", ti);
    // codice a barre messo sul modello sbagliato (es. "OpenRun" sulla scheda "OpenRun Pro"): la versione deve essere nel titolo
    if (via === "ean" && /^(telefoni|tablet|smartwatch|cuffie)$/.test(p.c)) { const tt = toks(ti).join(" "), m = [...p.mods].find(w => /^(pro|plus|max|ultra|lite|fe|mini)$/.test(w) && !tt.includes(w)); if (m) return scarta("Kelkoo", "manca la versione (" + m + ")", ti); }
    add(p, { s: shopName(shop), v, sp, u: it.goUrl || it.offerUrl, it: !/cn|hk/i.test(it.merchant?.country || ""), ...(via === "ean" ? { via: "gtin", ti } : {}) });
    conta[via]++; trovati[via].add(p.k);
  }
  async function insieme(coda, fai) { await Promise.all(Array.from({ length: LAV }, async () => { while (coda.length && !stop) await fai(coda.shift()); })); }
  // A) codici a barre
  const ean = [...GTIN.entries()].filter(([g, k]) => /^\d{8,14}$/.test(g.padStart(8, "0")) && BYK.has(k)), LOT = 20, lotti = [];
  for (let i = 0; i < ean.length; i += LOT) lotti.push(ean.slice(i, i + LOT).flatMap(([g]) => g.length > 8 && g.length < 13 ? [g.padStart(13, "0"), g] : [g]));   // i codici americani (12 cifre) i negozi li scrivono con e senza lo zero
  const nl = lotti.length; let piene = 0;
  await insieme(lotti, async L => {
    for (let page = 1; page <= 5; page++) {
      const of = await chiedi({ filterBy: "codeEan:" + L.join(" "), pageSize: "99", page: String(page) });
      if (!of) return;
      for (const it of of) {
        const k = [it.code?.ean, it.code?.gtin].flat().filter(Boolean).map(g => GTIN.get(String(g).replace(/\D/g, "").replace(/^0+/, ""))).find(Boolean), p = k && BYK.get(k);
        if (p) usa(p, it, "ean"); else scarta("Kelkoo", "codice a barre non riconosciuto", it.title);
      }
      if (of.length < 99) return;
      piene++;
    }
  });
  log("Kelkoo codici a barre:", ean.length, "in", nl, "richieste - offerte", conta.ean, "- prodotti", trovati.ean.size, "- pagine piene", piene);
  // B) nome (la ricerca per codice modello, provata il 21/12, dava solo 12 prodotti in 5 minuti: tolta)
  // nome, per chi non è uscito prima
  const nomi = PROD.filter(p => !trovati.ean.has(p.k)), nn = nomi.length;
  await insieme(nomi, async p => {
    let q = String(p.q || p.n); if (q.length > 49) q = q.slice(0, 50).replace(/\s+\S*$/, "");
    for (const it of await chiedi({ query: q, pageSize: "30" }) || []) { const ric = /^refurbished$/i.test(it.condition || "") || /ricondizionat|rigenerat|refurbish/i.test(it.title || ""); if (match(it.title, +(it.price ?? it.priceWithoutRebate), ric) === p) usa(p, it, "nome"); }
  });
  // ricondizionati dei prodotti già trovati col codice a barre (la ricerca per nome sopra li salta): telefoni, tablet, orologi, console
  // 23/12 sera: tutti i telefoni/tablet/orologi/console (non solo quelli trovati col codice a barre), cercando "<nome> ricondizionato";
  // i negozi di ricondizionati spesso non scrivono la marca ("Galaxy Z Flip 4 …"): la aggiungiamo noi prima del confronto
  const conMarca = t => /^\W*galaxy\b/i.test(t) ? "Samsung " + t : /^\W*(redmi|poco)\b/i.test(t) ? "Xiaomi " + t : /^\W*(iphone|ipad)\b/i.test(t) ? "Apple " + t : t;
  const perRic = PROD.filter(p => /^(telefoni|tablet|smartwatch|console)$/.test(p.c)).slice(0, 1300);
  await insieme(perRic, async p => {
    let q = String(p.q || p.n).replace(/\b\d+\s?(gb|tb)\b.*$/i, "").trim(); if (q.length > 35) q = q.slice(0, 36).replace(/\s+\S*$/, "");
    for (const it of await chiedi({ query: q + " ricondizionato", pageSize: "50" }) || []) { if (!(/^refurbished$/i.test(it.condition || "") || /ricondizionat|rigenerat|refurbish/i.test(it.title || ""))) continue; if (match(conMarca(it.title || ""), +(it.price ?? it.priceWithoutRebate), true) === p) usa(p, { ...it, title: conMarca(it.title || "") }, "nome"); }
  });
  log("Kelkoo ricondizionati: offerte", conta.ric || 0, "- prodotti", Object.keys(RICO).length);
  log("Kelkoo nome: cercati", nn, "- offerte", conta.nome, "- prodotti", trovati.nome.size);
  log("Kelkoo: prodotti con offerta", new Set([...trovati.ean, ...trovati.nome]).size, "- errori", JSON.stringify(err));
}


// il titolo deve parlare proprio di quel modello: niente ricambi, niente "Smart"/"Pro" in più, niente sigle di altri modelli (G17 al posto di G67)
function coerente(p, ti) {
  // "+" vale "Plus" solo attaccato a una sigla di modello (S20+, A11+), non in "FHD+", "12GB+256GB", "+ Mario Kart"
  const piu = x => String(x || "").replace(/\b([a-z]{1,3}\d{1,3}[a-z]?)\+/gi, "$1 plus ").replace(/\+/g, " ");
  ti = piu(ti); p = { ...p, n: piu(p.n) };
    if (!p || !ti) return "";
    if (RICAMBIO.test(ti)) return "ricambio, non il prodotto";
    { const bb = norm(p.b || "").split(" ")[0], r = toks(p.n).filter(w => w !== bb); if (/^(motorola|oppo)$/.test(bb) && (!r.length || r.every(w => /^\d+$/.test(w) || w === "pro"))) return "nome della scheda troppo generico"; }
    const pl = lite(p), b0 = norm(p.b || "").split(" ")[0], tt = toks(String(ti)).slice(0, 9), ts = new Set(toks(String(ti)));
    const pt = new Set(pl.t.concat(toks(p.n)));
    if (tt.some(w => MOD.has(w) && !pt.has(w))) return "altra versione (" + tt.find(w => MOD.has(w) && !pt.has(w)) + ")";
    const sigla = w => /^[a-z]{1,2}\d{1,3}[a-z]?$/.test(w) && !/^(5g|4g|3g)$/.test(w);
    const ps = [...pt].filter(sigla), tsg = tt.filter(sigla);
    if (ps.length && !ps.some(w => ts.has(w))) return "sigla del modello assente";
    for (const sub of ["redmi", "poco", "nord", "moto"]) if (ts.has(sub) && !pt.has(sub) && !(sub === "moto" && b0 === "motorola")) return "altra serie (" + sub + ")";
    if (tsg.some(w => !pt.has(w) && !/^(sm|gb|tb)/.test(w) && /^[a-z]\d{2}[a-z]?$/.test(w) && ps.length)) return "altra sigla (" + tsg.find(w => !pt.has(w)) + ")";
    // rete: 4G/LTE contro 5G, Wi-Fi contro 5G (es. "Redmi Note 17 4G" sulla scheda 5G, "Tab K11 Wi-Fi" sulla scheda 5G)
    { const pn = new Set(toks(p.n)), g5 = ts.has("5g"), g4 = ts.has("4g") || ts.has("lte"), wf = /\bwi ?fi\b/.test(norm(ti));
      if (pn.has("5g") && !g5 && g4) return "versione 4G, non 5G";
      if (pn.has("5g") && !g5 && !g4 && wf && p.c === "tablet") return "versione Wi-Fi, non 5G";
      if ((pn.has("4g") || pn.has("lte")) && g5 && !g4) return "versione 5G, non 4G"; }
    // la scheda ha "Plus/Pro/Lite/FE/..." ma il titolo no (es. scheda "Galaxy S22+" con annuncio "Galaxy S22")
    { const manca = [...new Set(toks(p.n))].find(w => MOD.has(w) && !ts.has(w) && !(w === "plus" && /\+/.test(ti)));
      if (manca) return "manca la versione (" + manca + ")"; }
    // subito dopo il nome del modello c'è una sigla di versione (es. "EOS R50 V", "Ear (a)", "L10s Ultra Gen 2", "Buds 6 Play")
    { const all = toks(ti), m = toks(p.n).filter(w => w !== b0 && !/^(5g|4g|lte)$/.test(w) && !/^\d+(gb|tb)$/.test(w));
      for (let k = 0; m.length && k + m.length <= all.length; k++) if (m.every((w, j) => all[k + j] === w)) {
        const nx = all[k + m.length] || "";
        if ((/^[av]$/.test(nx) || /^(gen|play|go|ii|iii)$/.test(nx)) && !pt.has(nx)) return "altra versione (" + nx + ")";
        break; } }
    return "";
}

// ---------- controllo a tappeto di OGNI offerta eBay prima di pubblicarla ----------
// Per ogni annuncio rileggo la scheda vera (item): nuovo sigillato, venditore aziendale con >=50 recensioni e >=98% positive,
// spedizione presente (no ritiro in zona), disponibile, prezzo uguale a quello dell'annuncio. Il risultato resta 2 giorni in tools/prezzi/ebay-verifica.json.
const EBAY_VF = path.join(__dirname, "ebay-verifica.json");
async function verificaEbay() {
  if (!EBAY_H) return;
  let vf = {}; try { vf = JSON.parse(fs.readFileSync(EBAY_VF, "utf8")); } catch (e) {}
  const now = Date.now(); let ok = 0, ko = 0, nuovi = 0, errori = 0, stop = false;
  const motivi = {};
  const PK = new Map(PROD.map(p => [p.k, p]));
  for (const [k, by] of Object.entries(found)) {
    const o = by.eBay; if (!o) continue;
    { const why = coerente(PK.get(k) || PK.get(String(k).replace(/^scheda:/, "")), o.ti || ""); if (why) { scarta("eBay", "verifica: " + why, o.ti); motivi[why] = (motivi[why] || 0) + 1; delete by.eBay; ko++; if (!Object.keys(by).length) delete found[k]; continue; } }
    const id = (String(o.u).match(/\/itm\/(?:[^\/?]*\/)?(\d{9,14})/) || [])[1];
    if (!id) { scarta("eBay", "verifica: link senza numero annuncio", o.ti); delete by.eBay; ko++; continue; }
    let r = vf[id];
    // 24/12: l'offerta più economica della scheda è quella che si clicca: la ricontrollo ogni 8 ore (una Switch 2 già venduta restava "prezzo migliore").
    const costo = x => x.v + Math.max(0, x.sp || 0), prima = Object.values(by).every(x => costo(o) <= costo(x));
    const vecchia = !r || now - r.t > 2 * 864e5;
    if (vecchia || (prima && !stop && now - r.t > 8 * 36e5)) {
      if (stop) { delete by.eBay; ko++; if (!Object.keys(by).length) delete found[k]; continue; }
      nuovi++;
      let j = null, st = 0;
      for (let a = 0; a < 3; a++) {
        const x = await fetch("https://api.ebay.com/buy/browse/v1/item/get_item_by_legacy_id?legacy_item_id=" + id, { headers: EBAY_H });
        st = x.status;
        if (x.status === 429) { stop = true; break; }
        if (x.ok) { j = await x.json(); break; }
        if (x.status === 400) { j = { variazioni: true }; break; }          // annuncio con varianti (colori): resta il controllo fatto sull'elenco
        if (x.status >= 500) { await new Promise(z => setTimeout(z, 1500)); continue; }
        break;
      }
      if (stop && vecchia) { delete by.eBay; ko++; if (!Object.keys(by).length) delete found[k]; continue; }
      if (stop) { /* limite finito: vale il controllo di meno di 2 giorni fa */ }
      else if (!j) { errori++; r = { t: now, ok: st === 404 ? 0 : -1, why: "annuncio non trovato (" + st + ")" }; }
      else if (j.variazioni) r = { t: now, ok: 1, var: 1 };
      else {
        const sv = j.seller || {}, av = (j.estimatedAvailabilities || [])[0] || {};
        let why = "";
        if (String(j.conditionId || "") !== "1000") why = "non sigillato: " + (j.condition || j.conditionId);
        else if (sv.sellerAccountType && sv.sellerAccountType !== "BUSINESS") why = "venditore privato";
        else if (!(+sv.feedbackScore >= 50)) why = "venditore con poche recensioni";
        else if (+sv.feedbackPercentage < 98) why = "venditore con feedback sotto il 98%";
        else if (!(j.shippingOptions || []).length) why = "senza spedizione (ritiro in zona)";
        else if (/OUT_OF_STOCK/.test(av.estimatedAvailabilityStatus || "") || av.estimatedAvailableQuantity === 0) why = "esaurito";
        else if (j.itemEndDate && Date.parse(j.itemEndDate) < now) why = "annuncio chiuso";
        else if (j.itemLocation && j.itemLocation.country && j.itemLocation.country !== "IT" && !o.eu) why = "spedito dall'estero";
        const v = +(j.price && j.price.value), sp = +((j.shippingOptions || [])[0]?.shippingCost?.value || 0);
        r = { t: now, ok: why ? 0 : 1, why, v, sp };
      }
      vf[id] = r;
      await new Promise(z => setTimeout(z, 100));
    }
    if (r.ok === 1) {
      if (r.v > 0 && Math.abs(r.v - o.v) > 0.5) { o.v = r.v; if (r.sp >= 0) o.sp = r.sp; }   // prezzo aggiornato dalla scheda vera
      ok++;
    } else if (r.ok === -1) { /* errore di rete: tengo l'offerta, riprovo al prossimo giro */ ok++; }
    else { scarta("eBay", "verifica: " + r.why, o.ti); motivi[r.why] = (motivi[r.why] || 0) + 1; delete by.eBay; ko++; }
    if (!Object.keys(by).length) delete found[k];
  }
  for (const [id, r] of Object.entries(vf)) if (now - r.t > 6 * 864e5) delete vf[id];
  fs.writeFileSync(EBAY_VF, JSON.stringify(vf));
  log("eBay verifica a tappeto: controllati", ok + ko, "- buoni", ok, "- tolti", ko, "- chiamate nuove", nuovi, "- errori", errori, JSON.stringify(motivi));
}


// ---------- controllo automatico finale (ogni giro, senza nessuno che guardi) ----------
// 1) prezzo assurdo: un'offerta sotto il 55% delle altre offerte dello stesso prodotto, o sotto il 45% del listino, è quasi sempre un ricambio o un errore
// 2) controllo con intelligenza artificiale gratuita di GitHub (GitHub Models, con il GITHUB_TOKEN del lavoro automatico):
//    per ogni annuncio nuovo chiede "questo titolo è proprio QUEL prodotto, nuovo, intero?". Il giudizio resta 20 giorni in ai-verdetti.json.
//    Se il servizio non risponde, il giro va avanti con le sole regole.
const AI_F = path.join(__dirname, "ai-verdetti.json");
// 24/12: numero di serie diverso tra scheda e annuncio (es. "Reno16 FS" di un negozio sulla scheda "Reno15 FS", per un codice a barre sbagliato)
const SERIE = /\b(galaxy (?:s|a|m|z fold|z flip|tab s|tab a|watch)|iphone|reno|redmi note|find x|magic|honor|pixel|edge|razr)\s?(\d{1,3})(?=[a-z]{0,2}\b)/g;
const serie = s => { const m = {}; for (const x of norm(s).matchAll(SERIE)) (m[x[1]] ||= new Set()).add(x[2]); return m; };
function altraSerie(p, ti) { const a = serie(p.n), b = serie(ti); for (const k in a) if (b[k] && ![...a[k]].some(z => b[k].has(z))) return "altra serie (" + k + " " + [...b[k]][0] + ")"; return ""; }
// 26/12: numero dell'annuncio per bloccati.json. I link Kelkoo iniziano con un orario (.ts=...) che cambia a ogni giro: lì si usa offerId.
function idAnn(u) { u = String(u || ""); const k = u.match(/[?&]offerId=([0-9a-z]+)/i); if (k) return k[1]; return (u.match(/(\d{9,19})/) || [, u])[1]; }
async function controlloFinale() {
  const PK = new Map(PROD.map(p => [p.k, p]));
  const mot = {}; let tolti = 0;
  const togli = (k, by, s, why) => { scarta(s, "controllo finale: " + why, by[s].ti); mot[why] = (mot[why] || 0) + 1; delete by[s]; tolti++; if (!Object.keys(by).length) delete found[k]; };
  for (const [k, by] of Object.entries(found)) {
    const p = PK.get(k);
    for (const s of Object.keys(by)) {
      if (!by[s]) continue;
      if (p && by[s].ti && /^(telefoni|tablet|smartwatch)$/.test(p.c)) { const why = altraSerie(p, by[s].ti); if (why) { togli(k, by, s, why); continue; } }
      const tot = by[s].v + (by[s].sp || 0);
      const altri = Object.entries(by).filter(([x]) => x !== s).map(([, o]) => o.v + (o.sp || 0)).filter(v => v > 0).sort((a, b) => a - b);
      if (altri.length && tot < altri[Math.floor(altri.length / 2)] * 0.55) { togli(k, by, s, "prezzo troppo basso rispetto agli altri negozi"); continue; }
      if (p && p.pr && tot < p.pr * 0.45 && (s === "eBay" || s === "AliExpress")) { togli(k, by, s, "prezzo troppo basso rispetto al listino"); continue; }
    }
  }
  // tra le offerte del NUOVO niente negozi o annunci di usato/ricondizionato (i ricondizionati veri stanno a parte, in RICO: 23/12 Maurizio li vuole)
  for (const [k, by] of Object.entries(found)) for (const s of Object.keys(by)) if (/ricondizionat|rehappy|refurb|usato|second ?hand|trendevice|swappie|backmarket|back market/i.test(s + " " + (by[s] && by[s].ti || ""))) togli(k, by, s, "negozio o annuncio di usato/ricondizionato");
  // annunci bloccati a mano o dal controllo giornaliero di Claude: tools/prezzi/bloccati.json = { "eBay|123456789012": "motivo", ... }
  let BL = {}; try { BL = JSON.parse(fs.readFileSync(path.join(__dirname, "bloccati.json"), "utf8")); } catch (e) {}
  for (const [k, by] of Object.entries(found)) for (const s of Object.keys(by)) {
    const o = by[s]; if (!o) continue;
    const id = s + "|" + idAnn(o.u);
    if (BL[id]) { togli(k, by, s, "bloccato: " + String(BL[id]).slice(0, 60)); continue; }
    if (BL[id + "|" + k]) { togli(k, by, s, "bloccato su questa scheda: " + String(BL[id + "|" + k]).slice(0, 50)); continue; }
    if (s === "AliExpress") { const why = coerente(PK.get(k) || PK.get(String(k).replace(/^scheda:/, "")), o.ti || ""); if (why) togli(k, by, s, why); }
  }
  const tok = env.GITHUB_TOKEN;
  if (!tok) { fs.writeFileSync(path.join(__dirname, "ai-stato.json"), JSON.stringify({ quando: new Date().toISOString(), errore: "manca GITHUB_TOKEN" })); log("Controllo finale: tolti", tolti, JSON.stringify(mot), "- controllo AI saltato (manca GITHUB_TOKEN)"); return; }
  let V = {}; try { V = JSON.parse(fs.readFileSync(AI_F, "utf8")); } catch (e) {}
  const now = Date.now(), daFare = [];
  for (const [k, by] of Object.entries(found)) for (const s of ["eBay", "AliExpress"]) {
    const o = by[s], p = PK.get(k); if (!o || !p || !o.ti) continue;
    const id = s + "|" + idAnn(o.u);
    if (V[id] && now - V[id].t < 20 * 864e5) continue;
    daFare.push({ k, s, id, nome: (p.b && !norm(p.n).startsWith(norm(p.b).split(" ")[0]) ? p.b + " " : "") + p.n, cat: p.c, ti: String(o.ti).slice(0, 160), prezzo: Math.round(o.v) });
  }
  let chiesti = 0, errore = "";
  for (let i = 0; i < daFare.length && i < 600; i += 25) {
    const lotto = daFare.slice(i, i + 25);
    const testo = lotto.map((x, j) => `${j}. PRODOTTO: ${x.nome} (${x.cat}) | ANNUNCIO: ${x.ti} | ${x.prezzo} €`).join("\n");
    const body = { model: "openai/gpt-4.1-mini", temperature: 0, messages: [
      { role: "system", content: "Controlli annunci per un comparatore prezzi italiano. Per ogni riga rispondi se l'ANNUNCIO vende proprio il PRODOTTO indicato: stesso modello e stessa versione (es. 'Honor 400' NON è 'Honor 400 Smart'; 'Edge 50' NON è 'Edge 50 Fusion'; 'Xiaomi Buds' NON è 'Redmi Buds'), apparecchio intero e nuovo. Rispondi NO se è un ricambio (display, schermo, vetro, batteria, scocca, frame), un accessorio (cover, cavo, caricatore, pellicola, cinturino), un usato/ricondizionato, un modello diverso o un pacchetto di più prodotti diversi. Memoria o colore diversi vanno bene. Rispondi SOLO con JSON: {\"no\":[numeri delle righe da scartare],\"perche\":{\"numero\":\"motivo breve\"}}" },
      { role: "user", content: testo }] };
    let j = null;
    for (let a = 0; a < 3 && !j; a++) {
      try {
        // due indirizzi del servizio gratuito: se il primo non risponde con JSON si prova il secondo
        const PUNTI = [["https://models.github.ai/inference/chat/completions", "openai/gpt-4.1-mini"]];   // il vecchio indirizzo azure non esiste più (19/12)
        let t = "", stato = "";
        for (const [url, mod] of PUNTI) {
          const r = await fetch(url, { method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json", Accept: "application/json", "X-GitHub-Api-Version": "2022-11-28" }, body: JSON.stringify({ ...body, model: mod }) });
          const txt = await r.text().catch(() => "");
          if (r.status === 429) { stato = "limite richieste"; continue; }
          let out = null; try { out = JSON.parse(txt); } catch (e) {}
          if (r.ok && out && out.choices) { t = String(out.choices[0]?.message?.content || ""); break; }
          if (r.ok && /^\s*OK\s*$/.test(txt)) { stato = "servizio AI di GitHub chiuso da GitHub il 30/07/2026 (GitHub Models ritirato): risponde solo \"OK\". Il controllo lo fa il giro giornaliero di Claude (bloccati.json)"; break; }
          stato += " [" + url.split("/")[2] + " " + r.status + ": " + txt.slice(0, 160).replace(/\s+/g, " ") + "]";
        }
        if (!t) { errore = stato || "nessuna risposta"; if (/limite/.test(stato)) { await new Promise(z => setTimeout(z, 20000)); continue; } break; }
        j = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
      } catch (e) { errore = e.message; }
    }
    if (!j) break;
    chiesti += lotto.length;
    const no = new Set((j.no || []).map(Number));
    lotto.forEach((x, n) => { V[x.id] = { t: now, ok: no.has(n) ? 0 : 1, why: no.has(n) ? String((j.perche || {})[n] || "non è il prodotto") : "" }; });
    await new Promise(z => setTimeout(z, 4500));
  }
  for (const [k, by] of Object.entries(found)) for (const s of ["eBay", "AliExpress"]) {
    const o = by[s]; if (!o) continue;
    const id = s + "|" + idAnn(o.u);
    if (V[id] && V[id].ok === 0) togli(k, by, s, "AI: " + V[id].why.slice(0, 60));
  }
  for (const [id, r] of Object.entries(V)) if (now - r.t > 40 * 864e5) delete V[id];
  fs.writeFileSync(AI_F, JSON.stringify(V));
  fs.writeFileSync(path.join(__dirname, "ai-stato.json"), JSON.stringify({ quando: new Date().toISOString(), daControllare: daFare.length, controllati: chiesti, errore }, null, 1));
  log("Controllo finale: tolti", tolti, "- annunci controllati con l'AI ora", chiesti, "di", daFare.length, errore ? "- AI: " + errore : "", JSON.stringify(mot).slice(0, 900));
}

// ---------- salvataggio ----------
(async () => {
  for (const f of [ebay, aliexpress, awin, feedExtra, kelkoo].filter(f => !env.SOLO || env.SOLO === f.name)) {   // SOLO=kelkoo: prova di una sola fonte
    try { await f(); } catch (e) { log(f.name + ": errore", e.message); } }
  if (SIM.length) { SIM.sort((a, b) => a.v - b.v); fs.writeFileSync(path.join(ROOT, "public", "data", "sim.js"), "window.KP_SIM=" + JSON.stringify({ agg: new Date().toISOString(), o: SIM }) + ";\n"); log("SIM vere:", SIM.length); }
  // controllo finale uguale per tutte le fonti: titolo dell'annuncio con parole da accessorio o senza il modello intero → offerta tolta
  const ACC_ALL = new RegExp(NO.source + "|" + ALI_ACC_SRC, "i");
  for (const [k, by] of Object.entries(found)) { const p = PROD.find(x => x.k === k); if (!p) continue;
    for (const [sname, o] of Object.entries(by)) { if (!o.ti || o.via === "gtin" || o.via === "mpn" || o.via === "alias") continue;
      if (ACC_ALL.test(" " + norm(o.ti) + " ") || !modelloIntero(p.ice ? lite(p) : p, o.ti)) { scarta(sname, "controllo finale: non è il prodotto", o.ti); delete by[sname]; } }
    if (!Object.keys(by).length) delete found[k]; }
  try { await verificaEbay(); } catch (e) { log("verifica eBay: errore", e.message); }
  try { await controlloFinale(); } catch (e) { log("controllo finale: errore", e.message); }
  // stessa offerta anche sulla scheda del catalogo dello stesso prodotto (nome uguale, oppure tools/prezzi/alias.json)
  const ALIAS = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, "alias.json"), "utf8")); } catch (e) { return {}; } })();
  const ICEID = new Set(PROD.filter(p => p.ice).map(p => p.k));
  for (const k of Object.keys(found)) {
    if (k.startsWith("scheda:")) continue;
    const p = PROD.find(x => x.k === k); if (!p) continue;
    const sl = s => norm(s).replace(/ /g, "-");
    const cand = ALIAS[k] || [sl((p.b || "") + " " + p.n), sl(p.n)].map(x => "scheda:" + x).find(x => ICEID.has(x));
    if (!cand || !ICEID.has(cand)) continue;
    const dst = (found[cand] ||= {});
    for (const [s, o] of Object.entries(found[k])) { const c = dst[s]; if (!c || o.v + (o.sp || 0) < c.v + (c.sp || 0)) dst[s] = { ...o, via: "alias" }; }   // già controllata sul prodotto di origine
    log("Collegato alla scheda:", k, "→", cand);
  }
  // 26/12: dopo il collegamento alle schede rifaccio il confronto tra negozi (Switch 2 a 179,99 € da Mediaworld era rimasto perché sulla scheda, al controllo finale, non c'erano altri negozi)
  for (const [k, by] of Object.entries(found)) for (const s of Object.keys(by)) {
    const tot = by[s].v + (by[s].sp || 0);
    const altri = Object.entries(by).filter(([x]) => x !== s).map(([, o]) => o.v + (o.sp || 0)).filter(v => v > 0).sort((a, b) => a - b);
    if (altri.length && tot < altri[Math.floor(altri.length / 2)] * 0.55) { scarta(s, "dopo collegamento: prezzo troppo basso rispetto agli altri negozi", by[s].ti); delete by[s]; }
    if (!Object.keys(by).length) delete found[k];
  }
  salvaScarti();
  const keys = Object.keys(found);
  if (!keys.length) { log("Nessun prezzo trovato: non cambio niente."); return; }
  const sto = fs.existsSync(STO_F) ? JSON.parse(fs.readFileSync(STO_F, "utf8")) : {};
  const day = new Date().toISOString().slice(0, 10), out = {};
  for (const k of keys) {
    for (const x of Object.values(found[k])) if (x.sp < 0) { x.sp = 0; x.sn = 1; }   // 24/12: -1 = consegna non indicata dal negozio (sul sito usciva "+ -1 € di consegna")
    const o = Object.values(found[k]).sort((a, b) => (a.v + (a.sp || 0)) - (b.v + (b.sp || 0))).map(x => ({ s: x.s, v: Math.round(x.v * 100) / 100, sp: x.sp || 0, u: x.u, it: x.it, t: new Date(x.t || NOW).toISOString().slice(0, 16), ...(x.sn ? { sn: 1 } : {}), ...(x.z ? { z: x.z } : {}), ...(x.c ? { c: x.c } : {}), ...(x.hc ? { hc: x.hc, hv: x.hv, ...(x.hf ? { hf: x.hf } : {}) } : {}), ...(x.im ? { im: x.im } : {}), ...(x.ti ? { ti: String(x.ti).slice(0, 140) } : {}) }));
    const min = Math.min(...o.map(x => x.v + x.sp));
    const st = (sto[k] ||= {}); st[day] = Math.round(Math.min(st[day] ?? Infinity, min));
    const days = Object.keys(st).sort().slice(-183); for (const d of Object.keys(st)) if (!days.includes(d)) delete st[d];
    const vals = days.map(d => st[d]), step = Math.max(1, Math.ceil(vals.length / 26));
    const hist = vals.filter((_, i) => (vals.length - 1 - i) % step === 0);
    // calo vero: solo con almeno 14 giorni di dati; confronto con la mediana degli ultimi 30 giorni (escluso oggi). Lo sconto è calcolato da noi, non dichiarato dal negozio.
    let cv;
    if (days.length >= 14) {
      const prev = days.slice(-31, -1).map(d => st[d]).sort((a, b) => a - b), med = prev[Math.floor((prev.length - 1) / 2)];
      const now = st[days[days.length - 1]];
      if (med > 0 && now <= med * 0.95) cv = { m: Math.round(med), p: Math.round((1 - now / med) * 100) };
    }
    out[k] = { o, h: hist, n: days.length, d: days[0], ...(cv ? { cv } : {}) };
  }
  fs.writeFileSync(STO_F, JSON.stringify(sto));
  try {
    for (const k of keys) delete RIC[k];
    fs.writeFileSync(RIC_F, JSON.stringify(RIC));
    const fuori = Object.entries(RIC).filter(([k, r]) => k.startsWith("scheda:") && !RICO[k] && r.n >= 4 && (r.u - r.t) >= 7 * 864e5).map(([k]) => k.slice(7)).sort();
    fs.writeFileSync(path.join(ROOT, "public", "data", "fuori-vendita.json"), JSON.stringify(fuori));
    log("Schede cercate a vuoto:", Object.keys(RIC).length, "- fuori vendita (4+ ricerche a vuoto in 7+ giorni):", fuori.length);
  } catch (e) { log("registro ricerche: errore", e.message); }
  // ricondizionati presi dagli elenchi completi dei negozi (feed-kelkoo.js, ricond-feed.json, validi 30 ore)
  try { const RF = JSON.parse(fs.readFileSync(path.join(__dirname, "ricond-feed.json"), "utf8")); if (NOW - RF.t < 30 * 36e5) { let n = 0; for (const [k, L] of Object.entries(RF.r || {})) for (const o of L) { addR({ k }, { ...o, t: Date.parse(o.t) || NOW }); n++; } log("Ricondizionati dagli elenchi dei negozi:", n); } } catch (e) {}
  // ricondizionati: tolti se bloccati, se costano più del nuovo, o se costano meno del 20% del nuovo (quasi sempre errori)
  const R = {}; let rt = 0, rb = 0;
  let BLR = {}; try { BLR = JSON.parse(fs.readFileSync(path.join(__dirname, "bloccati.json"), "utf8")); } catch (e) {}
  for (const [k, by] of Object.entries(RICO)) {
    for (const x of Object.values(by)) if (x.sp < 0) x.sp = 0;
    const nuovo = out[k] && out[k].o.length ? Math.min(...out[k].o.map(x => x.v + x.sp)) : 0;
    const L = Object.values(by).filter(o => { const id = o.s + "|" + idAnn(o.u), tot = o.v + (o.sp || 0);
      if (BLR[id] || BLR[id + "|" + k] || (nuovo && (tot >= nuovo * 0.98 || tot < nuovo * 0.2))) { rb++; scarta(o.s, "ricondizionato: bloccato o prezzo fuori misura", o.ti); return false; } return true; })
      .sort((a, b) => (a.v + (a.sp || 0)) - (b.v + (b.sp || 0))).map(x => ({ s: x.s, v: Math.round(x.v * 100) / 100, sp: x.sp || 0, u: x.u, it: x.it, t: new Date(x.t || NOW).toISOString().slice(0, 16), ti: String(x.ti || "").slice(0, 120) }));
    if (L.length) { R[k] = L; rt += L.length; }
  }
  log("Ricondizionati: prodotti", Object.keys(R).length, "- offerte", rt, "- tolte", rb);
  fs.writeFileSync(OUT_F, "window.KP_PREZZI=" + JSON.stringify({ agg: new Date().toISOString(), p: out, r: R }) + ";\n");
  log("Prodotti con prezzi veri:", keys.length, "su", CAT.length);
})();
