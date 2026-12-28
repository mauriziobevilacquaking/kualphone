// Allarga il catalogo con i prodotti che i negozi italiani vendono DAVVERO oggi (elenchi per categoria di Kelkoo).
// Uso: node tools/prezzi/feed-kelkoo.js            scarica, crea/aggiorna le schede "feed" e gli elenchi (serve KELKOO_TOKEN)
//      node tools/prezzi/feed-kelkoo.js --elenchi  rimette solo negli elenchi le schede già create (dopo un'importazione Icecat)
// Regole (21/12/2026):
//  - solo prodotti nuovi e disponibili, con codice a barre, di negozi di elettronica conosciuti; mai ricondizionati, accessori, ricambi;
//  - il prodotto deve essere venduto da almeno un grande negozio italiano (NOTI), da un negozio fidato (FIDATI, dal 23/12) oppure da due negozi diversi;
//  - scheda tecnica completa da Icecat se il codice a barre c'è; altrimenti solo i dati scritti dai negozi (niente di inventato);
//  - telefoni, tablet e orologi: colori e memorie dello stesso modello diventano una scheda sola;
//  - se il modello è già in catalogo, il codice a barre si aggiunge alla scheda esistente (tools/prezzi/gtin-extra.json).
// I prezzi di queste schede stanno dentro la scheda (campo pz) e il minimo nell'elenco (campo pv): prezzi.js resta leggero.
// Gli indirizzi dei negozi sono i "permanentUrl" di Kelkoo: non scadono e non cambiano a ogni giro.
"use strict";
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const I = require("../icecat/importa.js"), { normalizza } = require("../slug/normalizza.js");
const ROOT = path.join(__dirname, "..", ".."), D = path.join(ROOT, "public", "data"), DP = path.join(D, "p"), DC = path.join(D, "cat");
const STATO = path.join(__dirname, "feed-stato.json"), CACHE = path.join(__dirname, "..", "icecat", "feed-cache.json"), EXTRA = path.join(__dirname, "gtin-extra.json"), ASS = path.join(__dirname, "..", "slug", "assegnati.json");
const rd = (f, d) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { return d; } };
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const NOW = Date.now(), OGGI = new Date().toISOString().slice(0, 10);
const TENUTA = 14 * 864e5;   // una scheda senza più offerte resta raggiungibile 14 giorni (fuori dagli elenchi), poi si toglie

const CATEG = { telefoni: [100020213], tv: [100311823], smartwatch: [100570713], cuffie: [120901, 100216423], portatili: [113501], monitor: [114401], lavatrici: [146601, 100283423], asciugatrici: [145401], frigoriferi: [145801, 146401], lavastoviglie: [145101], aspirapolvere: [146501], caffe: [147101], friggitrici: [147201], forni: [146201], rasoi: [147401], spazzolini: [147501], fotocamere: [124901], altoparlanti: [122301, 126701] };
const NOTI = new Set(["Unieuro.it", "Euronics.it", "Mediaworld.it", "Comet", "Eprice.it"]);
// 23/12: negozi italiani/europei grandi e affidabili per cui basta un negozio solo (prima servivano un grande negozio o 2 negozi: si perdevano ~9.000 prodotti, 7.600 solo di Price1)
const FIDATI = new Set(["Price1", "Notino.it", "Fotokoch.it", "Miticoshop.com", "Eudion.it", "Fratellimugnaini.com", "Smarterstore.it", "Agrieuro.com"]);
const NEGOZI = new Set([...NOTI, "Price1", "Miticoshop.com", "Fotokoch.it", "Eudion.it", "Fratellimugnaini.com", "Agrieuro.com", "Smarterstore.it", "Eurobrico.com", "Notino.it", "Interteria.it", "Dadoshop.it", "Sferaufficio.com", "Eufy.com", "Professionalservicecb.com", "Masterfer.it",
  // 23/12: altri negozi italiani di elettronica/elettrodomestici presenti nei feed (solo offerte nuove; un prodotto entra solo se lo vende anche un grande negozio o un secondo negozio)
  "Ecoportatil.it", "Tirolix.shop", "Articoitaly.com", "Gedshop.it", "Tecnomat.it", "Obi-italia.it", "Giordanoshop.it", "Megaclima.it"]);
const MINP = { telefoni: 20, tv: 80, tablet: 50, portatili: 150, monitor: 60, lavatrici: 150, asciugatrici: 150, frigoriferi: 90, lavastoviglie: 150, smartwatch: 18, cuffie: 8, aspirapolvere: 25, caffe: 30, friggitrici: 30, forni: 45, rasoi: 12, spazzolini: 12, fotocamere: 40, altoparlanti: 12 };
const NOMERC = /accessor|cinturin|cover|custod|ricamb|supporti|pellicol|\bcavi\b|cavetter|signage|segnaletic|lavagn|sorveglianza|strap|batterie|alimentator|cordless|telefoni fissi|garanzi|assicuraz|giocattol|giochi|cura della persona$|videoproiettor|\bebook|e-book reader|e-reader|kindle|kobo|cantinett|congelator|moka|macinacaff|macina caff|casalinghi|liste nozze|luce pulsata|idropuls|bilanc|epilator|depilator|occhial|autoradio|car audio|obiettiv|spazzolini elettrici$/i;
const NOTIT = /ricondizion|refurbish|rigenerat|\busat[oa]\b|\bgrado [abc]\b|open box|espositore|\bcover\b|custodia|cinturino|pellicola|vetro temperato|caricabatter|alimentatore|\bricamb|testin[ae]|sacchett|\bfiltr[oi] (per|di ricambio)|kit (di )?(pulizia|manutenzione|accessori)|telecomando|staffa|supporto (a|da|per|tv|monitor|parete)|garanzia estesa|estensione|\bpos portatile\b|signage|segnaletica|visualizzatore di messaggi|lavagna|touch ?screen da tavolo|cordless|\bdect\b|kindle|kobo|e-?reader|pocketbook|cantinetta|congelatore (verticale|orizzontale|a pozzetto)|\bmoka\b|macinacaff|idropulsor|luce pulsata|\bipl\b|epilator|depilator|bilancia|batteria (di ricambio|per)|cuscinetti|gommini|ear ?pads?|ear tips|braccio (per )?monitor|cavo |adattatore|montalatte$|capsule caff|cialde caff|dummy|null cm|refill|urban band|athleisure|bumper|proteggi|wband|braided|sport ?band |screen protect|temperedcurve|echo (show|dot|pop|spot)|lettore di card|occhiali|gigaset comfort|comfort \d|honeywell|datalogic|\bzebra\b|toughbook|pannello piatto|iphone ([4-9]|10|x[rs]?)\b/i;
const SEZ = o => {   // categoria del sito, corretta con quella scritta dal negozio
  const m = (o.merchantProvidedCategory || "") + " | " + o.title;
  if (o._c === "spazzolini" && /spazzolin/i.test(m) && !/testin/i.test(m)) return "spazzolini";
  if (o._c === "portatili" && /surface|galaxy book/i.test(o.title)) return "portatili";
  if (o._c === "portatili") return /tablet|\bipad\b|\b(galaxy )?tab\b|\b(redmi |xiaomi |honor |poco |oppo )?pad\b|matepad/i.test(m.replace(/touchpad|thinkpad|ideapad/gi, "")) && !/notebook|laptop|computer portatil|macbook|chromebook/i.test(o.title) ? "tablet" : "portatili";
  if (o._c === "monitor" && /\btv\b|televisor/i.test(o.title)) return "tv";
  return o._c;
};
const SHOP = s => ({ "Unieuro.it": "Unieuro", "Euronics.it": "Euronics", "Mediaworld.it": "Mediaworld", "Eprice.it": "Eprice" }[s] || String(s).replace(/\.(it|com)$/i, ""));

// ---------- testo ----------
const MARCHE = { jbl: "JBL", lg: "LG", tcl: "TCL", aoc: "AOC", msi: "MSI", hp: "HP", aeg: "AEG", asus: "ASUS", oppo: "OPPO", zte: "ZTE", akg: "AKG", sbs: "SBS", jvc: "JVC", dji: "DJI", asko: "ASKO", benq: "BenQ", iiyama: "iiyama", "de'longhi": "De’Longhi", delonghi: "De’Longhi", "de longhi": "De’Longhi", "de’longhi": "De’Longhi", "cellular line": "Cellularline", vivo: "vivo", "vivo mobile": "vivo", realme: "realme", "hotpoint ariston": "Hotpoint Ariston", ariston: "Hotpoint Ariston", hotpoint: "Hotpoint Ariston", dreame: "Dreame", haier: "Haier", xiaomi: "Xiaomi", poco: "Xiaomi", redmi: "Xiaomi", polti: "Polti", hyperx: "HyperX", viewsonic: "ViewSonic", oneplus: "OnePlus", smeg: "Smeg", ok: "OK", peaq: "PEAQ", koenic: "KOENIC" };
const GESTORI = /^(tim|vodafone|wind ?-? ?(tre|3)|wind|tre|fastweb|very|ho\.?)$/i;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
function marca(b, t) {
  b = String(b || "").replace(/Ã¶/g, "ö").trim();
  if (GESTORI.test(b)) { const m = String(t).match(/\b(apple|samsung|xiaomi|oppo|honor|motorola|google|realme|tcl|zte|nothing)\b/i); if (!m) return ""; b = m[1]; }
  const k = b.toLowerCase(); if (MARCHE[k]) return MARCHE[k];
  return /^[^a-z]+$/.test(b) && b.length > 4 || /^[^A-Z]+$/.test(b) ? b.split(" ").map(cap).join(" ") : b;
}
const COL = "nero|nera|bianco|bianca|grigio|grigia|argento|blu|rosso|rossa|verde|giallo|gialla|rosa|viola|lilla|oro|arancione|arancio|beige|marrone|azzurro|celeste|crema|black|white|silver|grey|gray|blue|red|green|yellow|pink|purple|violet|gold|orange|brown|graphite|grafite|titanio|titanium|midnight|mezzanotte|galassia|starlight|navy|lavender|lavanda|mint|menta|teal|coral|cream|bronze|bronzo|rame|copper|inox|acciaio|steel|stainless|antracite|anthracite|sabbia|sand|desert|ossidiana|obsidian|porcellana|porcelain|salvia|ultramarino|ultramarine|foglia|cosmico|cosmic|awesome|phantom|jetblack|icyblue|shadow|noir|ivory|charcoal|platinum|platino|multicolore|trasparente|turchese|petrolio|bordeaux|avorio|tortora|indaco|corallo|mango|natural|naturale";
const COLSET = new Set(COL.split("|"));
const senzaGestore = t => t.replace(/^\s*((tim|vodafone|wind ?-? ?(tre|3)?|windtre|tre|fastweb|very)\s+)+(?=[a-z])/i, "");
const pulito = t => String(t || "").replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u24C2\uFE0F]/gu, " ").replace(/&nbsp;?/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/[®™©]/g, "").replace(/-?\[[^\]]*\]/g, " ").replace(/''/g, '"').replace(/”|“|″/g, '"').replace(/\s+/g, " ").trim();
const ACR = /^(TV|LED|QLED|OLED|UHD|FHD|QHD|HDR|USB|SSD|RAM|GPS|ANC|TWS|PC|HD|4K|8K|5G|4G|LTE|NFC|AI|IPS|VA|RGB|SE|FE|XL|XS|XR|GT|II|III|IV|DAB|BT|ENC|SLIM|MINI|PRO|MAX|PLUS|ULTRA|LITE|NC)$/i;
function nome(o, b) {   // nome leggibile dal titolo del negozio: marca + modello, senza la coda di caratteristiche
  let t = senzaGestore(pulito(o.title)), bb = b.toLowerCase();
  t = t.replace(/\s*\([A-Z0-9][A-Z0-9.\/ -]{4,}\)\s*$/, "");                              // codice tra parentesi in fondo (Price1)
  t = t.split(/\s+\|\s+|\s{2,}|\s+[-–]\s+(?=[A-Za-z]{4,}.*\s)/).filter(Boolean).reduce((a, x) => a && a.split(" ").length >= 3 ? a : (a ? a + " " : "") + x, "");
  const v = t.split(/,\s/); t = v[0].split(" ").length >= 3 ? v[0] : v.slice(0, 2).join(" ");
  t = t.replace(new RegExp("-\\s?((?:dark|light|deep|sky|space|matte|hot|pale|ice) )?(" + COL + ")(\\s*(/|e|and)?\\s*[a-z]+)?$", "i"), "").replace(/\s+-\s+/g, " ");
  t = t.replace(/\s\d+([.,]\d+)?\s*cm\s*\((\d+([.,]\d+)?)\s*"\)/, ' $2"').replace(/\s*,\s*$/, "");
  let w = t.split(" ");
  const bw = o.brand && o.brand.name ? pulito(o.brand.name).toLowerCase() : bb;
  for (const x of [bw, bb, "delonghi", "de longhi", "de'longhi"]) { const n = x.split(" ").length; while (w.length > n && w.slice(0, n).join(" ").toLowerCase() === x) w = w.slice(n); }
  w = w.map((x, i) => /\d/.test(x) && /[a-z]/i.test(x) && x.replace(/[^a-z0-9]/gi, "").length >= 5 && !/^\d+(gb|tb|mah|hz|w|kg|lt?|mm|cm|rpm|giri)$|^(watch|magic|xcover|reno|fold|flip|series|galaxy|playstation)\d+$/i.test(x) ? x.toUpperCase() : ACR.test(x) && x === x.toUpperCase() ? x : /^[A-ZÀ-Ù]{4,}$/.test(x) ? cap(x) : i === 0 && /^[a-z]/.test(x) && !/^i[A-Z]/.test(x) ? x.charAt(0).toUpperCase() + x.slice(1) : x);
  t = w.join(" ").replace(/\s+/g, " ").trim();
  t = t.replace(/\b(\d+)\s?(gb|tb)\b/gi, (x, a, u) => a + " " + u.toUpperCase()).replace(/\b(AD|DA|DI|CON|PER|IN|DEL|SENZA|E|A)\b(?= [A-Za-z]{3})/g, (x, a, i) => i ? x.toLowerCase() : x).replace(/\b([A-Za-zà-ù]{3,}( [A-Za-zà-ù]+)?) \1\b/gi, "$1").replace(/\s\d{8,}\b/g, "");
  t = t.replace(/\b([45])g\b/g, "$1G");
  if (t.length > 68) t = t.slice(0, 68).replace(/\s\S*$/, "");
  return (b + " " + t).replace(/[\s,;:(\/–-]+$/, "").trim();
}
const voto = (o, n) => (NOTI.has(o.merchant.name) ? 2 : 0) + ({ Comet: 1, "Unieuro.it": 2, "Euronics.it": 0 }[o.merchant.name] || 0) + (/[a-z]*\d+[a-z]+\d*|\d{3,}/i.test(n) ? 3 : 0) + (n.length >= 18 && n.length <= 62 ? 2 : 0) - (/\b(con|per|da|di|a|e)$/i.test(n) ? 1 : 0);

// ---------- modello di telefoni, tablet e orologi: senza colore, memoria, gestore ----------
const MODW = /^(pro|plus|\+|max|ultra|lite|fe|neo|mini|se|fold\d*|flip\d*|edge|air|xl|power|play|fusion|smart|gt|classic|active|solar|music|nxtpaper|5g|4g|lte|t|s|c|e|fs|f|r|ii|iii|duo|prime|turbo|note|gen|square|round|cellular|kids|premium|go|x|\(\d+[a-z]?\)|20[12]\d|\d[a-z])$/i;
function modello(o, b, c) {
  let t = senzaGestore(pulito(o.title)).replace(/\bandroid(?: os)? ?\d+(\.\d+)?/gi, " ").replace(/\bseries (\d+)/i, "Series $1").replace(/(\d+)(st|nd|rd|th|a|ª) gen(erazione)?/i, "Gen $1");
  if (c === "smartwatch" && /anello|\bring\b/i.test(t)) { const a = /galaxy ring|samsung/i.test(t) ? "Galaxy Ring" : /ringconn/i.test(t) ? "RingConn" + (/air/i.test(t) ? " Gen 2 Air" : /gen ?2/i.test(t) ? " Gen 2" : /gen ?3/i.test(t) ? " Gen 3" : "") : /ultrahuman/i.test(b + t) ? "Ring AIR" : (t.match(/\b(fitring( air)?|saturn|r\d{2}[a-z]?)\b/i) || [])[0]; return a ? (/fitring|saturn/i.test(a) ? "Smart Ring " + a.split(" ").map(cap).join(" ") : a.replace(/^RingConn$/, "Smart Ring")) : null; }
  const cel = c === "smartwatch" ? "" : /\b5g\b/i.test(t) ? "5G" : /cellular|\blte\b|\b4g\b/i.test(t) ? "4G" : "";
  let m;
  if (b === "Apple" && c === "telefoni") { m = t.match(/iphone\s*(\d{1,2}e?|se|air|duo|x[rs]?)(?:\s*(pro max|pro|plus|mini|max))?/i); if (!m) return null; const g = /iphone se.*?(202\d|\b[23]\b)/i.exec(t); return "iPhone " + (/^\d/.test(m[1]) ? m[1].toLowerCase() : m[1].toLowerCase() === "se" ? "SE" + (g ? " " + g[1] : "") : cap(m[1])) + (m[2] ? " " + m[2].split(" ").map(cap).join(" ").replace("Mini", "mini") : ""); }
  if (b === "Apple" && c === "smartwatch") { m = t.match(/(series|se|ultra)\s*(\d{1,2})?/i); if (!m || (/^se|series/i.test(m[1]) && !m[2])) return null; return "Watch " + (/se/i.test(m[1]) && m[1].length === 2 ? "SE" : cap(m[1])) + (m[2] && +m[2] < 20 ? " " + m[2] : ""); }
  if (b === "Apple" && c === "tablet") { m = t.match(/ipad\s*(air|pro|mini)?/i); if (!m) return null; const chip = (t.match(/\b(M\d|A1\d)( ?pro)?\b/i) || [""])[0].toUpperCase(), sz = (t.match(/\b(13|12[.,]9|11|10[.,]\d|8[.,]3)\s*(?:"|pollici|'|-)/) || [])[1]; if (!chip) return null; return "iPad" + (m[1] ? " " + (/mini/i.test(m[1]) ? "mini" : cap(m[1])) : "") + (sz && !/mini/i.test(m[1] || "") ? " " + sz.replace(",", ".") + '"' : "") + " " + chip.replace(/ ?PRO/, " Pro"); }
  t = t.replace(/\([^)]*\)/g, x => /^\(\d?[a-z]?\d?\)$/i.test(x) ? x : " ").replace(/\b\d+\s*(gb|tb)?\s*[+\/]\s*\d+\s*(gb|tb)?\b/gi, " ").replace(/\b\d+\s*(gb|tb)( ?ram| ?rom)?\b/gi, " ").replace(/\b\d+([.,]\d+)?\s*(cm|mm|mah|mp|hz|"|'|pollici|inch)(?![a-z])/gi, " ").replace(/\b(sm|xt|cph|rmx)-?[a-z]?\d{3,}[a-z0-9\/]*/gi, " ").replace(/[,;|]/g, " ").replace(/([a-z\d])\+(?=\s|$|,)/gi, "$1 Plus ").replace(/\b(smart ?phone|telefono|cellulare|smartwatch|orologio|tablet|dual ?sim|doppia sim|ds|android|nuovo|new|mobile|gps|wi-?fi|bluetooth|enterprise edition)\b/gi, " ").replace(/\s-\s/g, " ").replace(/-(?=[a-z]+\b)/gi, " ").replace(/\s+/g, " ").trim();
  let w = t.split(" "); const bl = b.toLowerCase().split(" ")[0]; w = w.filter(x => x.toLowerCase() !== bl && !GESTORI.test(x));
  if (b === "Samsung") { const i = w.findIndex(x => /^galaxy$/i.test(x)); if (i > 0) w = w.slice(i); }
  const i0 = w.findIndex(x => /\d/.test(x)); if (i0 < 0 || i0 > 4 || w.slice(0, i0).some(x => COLSET.has(x.toLowerCase()))) return null;
  let j = i0 + 1; while (j < w.length && MODW.test(w[j]) && j < i0 + 5) j++;
  w = w.slice(0, j).filter(x => !/^(5g|4g|lte|cellular)$/i.test(x));
  let n = w.map(x => /^(pro|plus|max|ultra|lite|mini|classic|active|solar|music|power|play|fusion|smart|prime|turbo|note|gen|sport|square|round|premium|edge|neo|galaxy|redmi|poco|razr|moto|magic\d*|reno\d*|find|watch\d*|pad|tab|band|fold\d*|flip\d*|air|duo|kids|phone|pixel)$/i.test(x) ? cap(x) : /^(fe|se|xl|gt|fs|ii|iii)$/i.test(x) ? x.toUpperCase() : x.length <= 4 && /\d/.test(x) ? x.replace(/^[a-z]/, y => y.toUpperCase()) : x === x.toUpperCase() && x.length > 4 && !/\d/.test(x) ? cap(x) : x).join(" ").trim();
  if (n.replace(/[^a-z0-9]/gi, "").length < 2) return null;
  return n + (cel ? " " + cel : "");
}
const chiave = s => String(s).toLowerCase().replace(/\+/g, " plus ").replace(/[^a-z0-9]+/g, " ").replace(/\b(galaxy|smartphone|motorola|xiaomi|apple|samsung|tablet|smartwatch|con moto ai|ai)\b/g, " ").replace(/\s+/g, "");
const senzaRete = k => k.replace(/(5g|4g)$/, "");
// telefoni semplici, orologi senza numero di modello: stesso nome senza colore e codici = stesso prodotto
const generico = n => n.split(" ").filter((w, i) => !i || !(COLSET.has(w.toLowerCase().replace(/[^a-zà-ù]/g, "")) || /^(metal|metallic|dark|light|matte|dual|sim|lcd|\/|e|\d{5,}|cellulare|telefono|phone|smartwatch|anziani|per|senior|cellular|sportwatch)$/i.test(w) || (/\d/.test(w) && /^[A-Z0-9.\/-]{8,}$/.test(w)))).join(" ").replace(/[\s\/-]+$/, "");

// ---------- dati scritti dai negozi ----------
const n2 = x => parseFloat(String(x).replace(",", "."));
function campi(c, o, tutti) {   // filtri del sito letti da titolo e descrizione, solo quando il dato è scritto chiaramente
  const t = pulito(o.title), T = tutti.map(x => pulito(x.title) + " . " + pulito(x.description || "").slice(0, 700)).join(" . "), f = {}, h = [];
  const get = (re, s = T) => { const m = s.match(re); return m ? n2(m[1]) : 0; };
  const poll = () => { const v = get(/(\d{2,3}(?:[.,]\d{1,2})?)\s*(?:"|pollici|'(?!\d))/, tutti.map(x => pulito(x.title)).join(" . ")) || get(/\((\d{1,3}(?:[.,]\d{1,2})?)\s*"\)/); return v; };
  if (/^(tv|monitor|portatili|tablet)$/.test(c)) { let v = poll(); if (c === "tv" && !v) { const m = t.match(/\b(?:QE|UE|TQ|GQ|OLED|KD-?|XR-?|K-?|TX-?|TV-?)?(24|32|40|42|43|48|50|55|58|60|65|70|75|77|83|85|86|98|100|115)(?=[A-Z]{1,5}\d|["\s])/i); if (m) v = +m[1]; } const [a, z] = { tv: [19, 130], monitor: [13, 60], portatili: [10, 19], tablet: [7, 15.5] }[c]; if (v >= a && v <= z) { f.sc = v; h.push(["Schermo", String(v).replace(".", ",") + '"']); } }
  if (c === "tv" || c === "monitor") { const r = /\b8K\b/.test(T) ? "8K Ultra HD" : /\b4K\b|3840 ?x ?2160|\bUHD\b/i.test(T) ? "4K Ultra HD" : /2560 ?x ?1440|\bQHD\b|quad hd/i.test(T) ? "Quad HD" : /1920 ?x ?1080|full ?hd|\bFHD\b/i.test(T) ? "Full HD" : /hd ready|1366 ?x ?768/i.test(T) ? "HD" : ""; if (r && !(c === "tv" && r === "Quad HD")) { f.res = r; h.push(["Risoluzione", r]); } }
  if (c === "tv") { const k = /\bQNED\b/i.test(T) ? "QNED" : /\bOLED/i.test(t) || /\bOLED\b/i.test(T) && !/mini ?led|qled/i.test(T) ? "OLED" : /mini ?led|neo qled/i.test(T) ? "Mini LED" : /\bQLED\b/i.test(T) ? "QLED" : /nanocell/i.test(T) ? "NanoCell" : /\bLED\b/i.test(T) ? "LED" : ""; if (k) { f.tec = k; h.push(["Tecnologia", k]); } const s = /webos/i.test(T) ? "WebOS" : /tizen/i.test(T) ? "Tizen" : /google tv/i.test(T) ? "Google TV" : /android tv/i.test(T) ? "Android TV" : /titan os/i.test(T) ? "Titan OS" : /vidaa/i.test(T) ? "VIDAA" : /fire tv/i.test(T) ? "Fire TV" : ""; if (s) { f.os = s; f.smart = 1; h.push(["Sistema", s]); } else if (/smart/i.test(T)) f.smart = 1; }
  if (c === "monitor") { const z = get(/(\d{2,3})\s*Hz/i); if (z >= 50 && z <= 600) { f.hz = z; h.push(["Frequenza", z + " Hz"]); } const p = (T.match(/\b(OLED|IPS|VA)\b/) || [])[1]; if (p) { f.pan = p; h.push(["Pannello", p]); } if (/curvo|curved/i.test(T)) f.curvo = "Curvo"; }
  if (/^(telefoni|tablet|portatili)$/.test(c)) {
    let m = t.match(/\b(\d{1,2})\s*(?:gb)?\s*[+\/]\s*(\d{2,4}|1|2)\s*(gb|tb)?\b/i), ram = 0, mem = 0;
    if (m && +m[1] <= 24) { ram = +m[1]; mem = +m[2] * (/tb/i.test(m[3] || "") || +m[2] < 3 ? 1000 : 1); }
    if (!ram) ram = get(/\b(\d{1,3})\s*GB\s*(?:di\s*)?(?:RAM|DDR|LPDDR)/i) || get(/RAM\s*(?:da |di )?(\d{1,3})\s*GB/i);
    if (!mem) { const L = [...T.matchAll(/\b(\d{1,4})\s*(GB|TB)\b/gi)].map(x => +x[1] * (/tb/i.test(x[2]) ? 1000 : 1)).filter(x => [32, 64, 128, 256, 512, 1000, 2000].includes(x)); mem = L.find(x => x !== ram) || 0; }
    if (ram && ram <= 128) { f.ram = ram; h.push(["RAM", ram + " GB"]); } if (mem) { f.mem = mem; h.push(["Memoria", mem >= 1000 ? mem / 1000 + " TB" : mem + " GB"]); }
  }
  if (c === "telefoni") { const smart = /iphone|galaxy|smartphone|android|redmi|poco|\b5g\b|pixel|\b(64|128|256|512) ?gb/i.test(T) && !/tasti|clamshell|conchiglia|senior|anziani|gsm\b/i.test(t); f.tipo = smart ? "Smartphone" : "Telefono semplice"; if (/iphone/i.test(t)) f.os = "iOS"; else if (/android/i.test(T)) f.os = "Android"; if (/\b5g\b/i.test(T)) f.rete = "5G"; else if (/\b4g\b|\blte\b/i.test(T)) f.rete = "4G"; const mah = get(/(\d[.,]?\d{3})\s*mAh/i, T.replace(/(\d)[.,](\d{3})\s*mAh/gi, "$1$2 mAh")); if (mah >= 800 && mah <= 12000) { f.bat = mah; h.push(["Batteria", mah.toLocaleString("it-IT") + " mAh"]); } const mp = Math.max(0, ...[...T.matchAll(/\b(\d{1,3})\s*(?:MP|Mpx|megapixel)\b/gi)].map(x => +x[1])); if (mp >= 2 && mp <= 200) { f.mp = mp; if (h.length < 4) h.push(["Fotocamera", mp + " MP"]); } }
  if (c === "tablet") { f.os = /ipad/i.test(t) ? "iPadOS" : /windows/i.test(T) ? "Windows" : "Android"; h.push(["Sistema", f.os]); }
  if (c === "portatili") { const q = T.match(/(core\s*(?:ultra\s*)?(?:i)?\s?[3579]|ryzen(?:\s*ai)?\s*[3579]|snapdragon x|celeron|\bN\d{2,3}\b|\bM[1-9]\b(?: pro| max)?)/i); if (q) { f.cpu = /ryzen/i.test(q[1]) ? "AMD" : /snapdragon/i.test(q[1]) ? "Qualcomm" : /^M\d/i.test(q[1]) ? "Apple" : "Intel"; h.push(["Processore", (f.cpu === "Apple" ? "Apple " : f.cpu === "Intel" ? "Intel " : f.cpu === "AMD" ? "AMD " : "") + q[1].replace(/\s+/g, " ").replace(/\b[a-z]/g, x => x.toUpperCase()).replace(/\bI([3579])/, "i$1")]); } f.os = /macbook/i.test(t) ? "macOS" : /chromebook|chrome ?os/i.test(T) ? "ChromeOS" : /windows 11|win ?11|w11/i.test(T) ? "Windows 11" : undefined; }
  if (/^(lavatrici|asciugatrici)$/.test(c)) { const k = get(/(\d{1,2}(?:[.,]\d)?)\s*kg\b/i, t) || get(/(\d{1,2}(?:[.,]\d)?)\s*kg\b/i); if (k >= 2.5 && k <= 21) { f.kg = k; h.push(["Carico", String(k).replace(".", ",") + " kg"]); } if (c === "lavatrici") { const r = get(/\b(\d{3,4})\s*(?:giri|rpm)/i) || get(/giri\s*(\d{3,4})/i); if (r >= 600 && r <= 1800) { f.rpm = r; h.push(["Centrifuga", r + " giri"]); } if (/carica(mento)? frontale/i.test(T)) f.carica = "Caricamento frontale"; else if (/dall.?alto/i.test(T)) f.carica = "Caricamento dall'alto"; } else if (/pompa di calore/i.test(T)) f.sist = "Pompa di calore"; }
  if (c === "frigoriferi") { const l = get(/\b(\d{2,3})\s*(?:l|lt|litri)\b/i, t) || get(/(?:netta totale|capacità)[^.]{0,20}?(\d{2,3})\s*(?:l|lt|litri)\b/i); if (l >= 30 && l <= 900) { f.lt = l; h.push(["Capacità", l + " l"]); } if (/no ?frost/i.test(T)) f.nf = 1; }
  if (c === "lavastoviglie") { const p = get(/(\d{1,2})\s*coperti/i); if (p >= 4 && p <= 18) { f.cop = p; h.push(["Coperti", String(p)]); } if (/\b45 ?cm/i.test(T)) f.dim = "Compatta (45 cm)"; else if (/\b60 ?cm/i.test(T)) f.dim = "Dimensione massima (60 cm)"; }
  if (/^(lavatrici|asciugatrici|frigoriferi|lavastoviglie)$/.test(c)) { if (/scomparsa totale|incasso|integrat/i.test(T)) f.inst = c === "lavastoviglie" ? "A scomparsa totale" : "Da incasso"; else if (/libera installazione/i.test(T)) f.inst = "Libera installazione"; const db = get(/(\d{2})\s*db/i); if (db >= 25 && db <= 85) f.db = db; const e = tutti.map(x => String(x.efficiencyClass || "")).find(x => /^[A-G]$/.test(x)) || (T.match(/classe(?: energetica| efficienza)?\s*:?\s*([A-G])(?![a-z+\w])/i) || [])[1]; if (e) { f.cls = e.toUpperCase(); h.push(["Classe", f.cls]); } }
  if (/^(friggitrici|forni)$/.test(c)) { const l = get(/(\d{1,2}(?:[.,]\d)?)\s*(?:l|lt|litri)\b/i); if (l >= .5 && l <= 45) { f.lt = l; h.push(["Capacità", String(l).replace(".", ",") + " l"]); } const w = get(/\b(\d{3,4})\s*(?:w|watt)\b/i); if (w >= 500 && w <= 3500) { f.w = w; h.push(["Potenza", w + " W"]); } }
  if (c === "caffe") { const q = []; if (/chicch|in grani/i.test(T)) q.push("Chicchi"); if (/macinat|polvere/i.test(T)) q.push("Macinato"); if (/capsul/i.test(T)) q.push("Capsule"); if (/ciald/i.test(T)) q.push("Cialde"); if (q.length) { f.caffe = q; h.push(["Caffè", q.join(", ")]); } const b = get(/\b(\d{1,2})\s*bar\b/i); if (b >= 1 && b <= 20) { f.bar = b; h.push(["Pressione", b + " bar"]); } }
  if (c === "aspirapolvere") { if (/robot/i.test(T)) f.tipo = "Robot aspirapolvere"; else if (/lavapaviment/i.test(T)) f.tipo = "Lavapavimenti"; else if (/scopa/i.test(T)) f.tipo = "Scopa elettrica"; else if (/briciol/i.test(T)) f.tipo = "Aspirabriciole"; if (f.tipo) h.push(["Tipo", f.tipo]); if (/senza sacco/i.test(T)) f.sacco = "Senza sacchetto"; else if (/con sacco/i.test(T)) f.sacco = "Sacchetto per la polvere"; if (/senza fili|cordless|batteria|ricaricabil/i.test(T)) f.alim = "Batteria"; const m = get(/(\d{2,3})\s*min(?:uti)?\b/i); if (m >= 8 && m <= 300) { f.min = m; h.push(["Autonomia", m + " min"]); } }
  if (c === "cuffie") { f.conn = /true ?wireless|\btws\b/i.test(T) ? "True Wireless Stereo (TWS)" : /bluetooth|wireless|senza fili/i.test(T) ? "Wireless" : /cablat|con filo|a filo|jack|usb/i.test(T) ? "Cablato" : undefined; if (f.conn) h.push(["Collegamento", f.conn.replace(" Stereo (TWS)", "")]); if (/cancellazione (attiva )?del rumore|noise cancell|\banc\b/i.test(T)) { f.anc = 1; h.push(["Riduzione rumore", "Sì"]); } if (/bluetooth/i.test(T)) f.bt = 1; }
  if (c === "altoparlanti") { const w = get(/\b(\d{1,4})\s*(?:w|watt)\b/i); if (w >= 2 && w <= 2500) { f.w = w; h.push(["Potenza", w + " W"]); } if (/bluetooth/i.test(T)) h.push(["Bluetooth", "Sì"]); }
  if (c === "smartwatch") { if (/\bgps\b/i.test(T)) { f.gps = 1; h.push(["GPS", "Sì"]); } if (/amoled/i.test(T)) { f.disp = "AMOLED"; h.push(["Display", "AMOLED"]); } if (/\b5 ?atm/i.test(T)) f.acq = "5 ATM"; else if (/\b10 ?atm/i.test(T)) f.acq = "10 ATM"; }
  for (const k in f) if (f[k] === undefined) delete f[k];
  return { f, h: h.slice(0, 4) };
}
function righe(o, tutti, b, eans) {   // tabella caratteristiche: solo dati dei negozi, senza gli intervalli generici di Kelkoo
  const R = [["Marca", b]], vis = new Set(["marca"]);
  const add = (a, v) => { a = pulito(a); v = pulito(v); const k = a.toLowerCase(); if (!a || !v || v.length > 90 || vis.has(k)) return; vis.add(k); R.push([a, v]); };
  for (const x of tutti) for (const y of Object.values(x.features || {})) { const v = (y.values || []).map(z => z.label).filter(z => z && !/above|below|under|over|sotto|oltre|fino a|\d\s*-\s*\d|less|more|other|altr[oi]/i.test(z)); if (v.length && !/^(tipo|type|material|colou?r|colore|serie|connessione|comunicazione|caratteristiche.*)$/i.test(y.label) && !/[a-z]+(age|ing|ity|ion)$/i.test(y.label)) add(y.label, v.slice(0, 4).join(", ")); }
  const mpn = tutti.map(x => x.code && x.code.mpn).find(x => x && /[a-z]/i.test(x) && /\d/.test(x) && x.length <= 22); if (mpn) add("Codice produttore", String(mpn).toUpperCase());
  add("Codici a barre", eans.slice(0, 5).join(", "));
  return R;
}
const immagine = o => (o.images || []).map(x => x.url).filter(Boolean);
// indirizzi lunghi e ripetitivi: si accorciano qui e si riallungano nel sito (kUrl in src/prototipo.html, stessa regola in functions/prodotto)
const PREP = "https://it-go.kelkoogroup.net/permanentLinkGo?country=it&id=691e5474-900a-4b3e-926a-cfe26d9ed90a&merchantUrl=";
const cortoU = u => u && u.startsWith(PREP) ? "~k" + u.slice(PREP.length) : u;
const RI = /^https:\/\/r\.kelkoo\.com\/resize\.php\?country=it&merchantId=(\d+)&categoryId=(\d+)&trackingId=97066533&width=300&height=300&image=(.*)&sign=([^&]*)$/;
const cortoI = u => { const m = String(u || "").match(RI); return m ? "^" + m[1] + "|" + m[2] + "|" + m[4] + "|" + m[3] : u; };

// ---------- schede su disco ----------
function leggiP() { const P = {}; for (const f of fs.readdirSync(DP)) Object.assign(P, rd(path.join(DP, f), {})); return P; }
function elenchi(P) {   // (ri)mette le schede "feed" con un'offerta negli elenchi di categoria
  const cg = rd(path.join(D, "catalogo.json"), { cats: [] }); let n = 0;
  for (const c of cg.cats) {
    const fp = path.join(DC, c.k + ".json"), L = rd(fp, []).filter(t => !t.fd);
    const A = Object.values(P).filter(p => p.src === "feed" && p.c === c.k && p.pz && p.pz.o.length).sort((a, b) => b.pz.o.length - a.pz.o.length || (a.id < b.id ? -1 : 1))
      .map(p => ({ id: p.id, n: p.n, b: p.b, img: p.ic ? String(p.th || p.img).replace("https://images.icecat.biz/img/", "~") : p.th, hl: (p.hl || []).slice(0, 4), y: p.y || null, f: p.f || {}, fd: 1, pv: [Math.round(Math.min(...p.pz.o.map(o => o.v + (o.sp || 0)))), p.pz.o.length] }));
    fs.writeFileSync(fp, JSON.stringify(L.concat(A))); c.cnt = L.length + A.length; n += A.length;
  }
  cg.agg = new Date().toISOString(); fs.writeFileSync(path.join(D, "catalogo.json"), JSON.stringify(cg));
  return n;
}

// 23/12: ricondizionati (Maurizio li vuole): presi dagli stessi elenchi, senza richieste in più, solo telefoni/tablet/orologi
const RICNEG = new Set([...NEGOZI, "Rehappy.it", "Shopricondizionati.com"]);
const USATO = /\busat[oa]\b|seconda mano|second ?hand|\bgrado c\b|difettos|non funzionant|per (pezzi|ricambi)|bloccat|icloud/i;
const NOTIT_R = new RegExp(NOTIT.source.replace("ricondizion|refurbish|rigenerat|\\busat[oa]\\b|\\bgrado [abc]\\b|", ""), "i");
const RIC_F = path.join(__dirname, "ricond-feed.json");
const senzaRic = t => String(t || "").replace(/\b(refurbished|ricondizionat[oa]|rigenerat[oa]|renewed)\b/gi, " ").replace(/\bgra?do\s+a\+*(?=\s|$|\))/gi, " ").replace(/\s+/g, " ").trim();
async function scarica() {
  const T = process.env.KELKOO_TOKEN, out = [], rout = []; let ko = 0, tot = 0;
  for (const [c, ids] of Object.entries(CATEG)) for (const id of ids) {
    let L = null;
    for (let a = 0; a < 3 && !L; a++) { try { const r = await fetch("https://api.kelkoogroup.net/publisher/shopping/v2/feeds/offers?country=it&format=json&fieldsAlias=all&categoryId=" + id, { headers: { Authorization: "Bearer " + T, "Accept-Encoding": "gzip" }, signal: AbortSignal.timeout(180000) }); if (r.status === 401 || r.status === 403) throw new Error("token non valido " + r.status); if (r.ok) L = await r.json(); else { log("feed", c, id, r.status); await I.sleep(5000); } } catch (e) { log("feed", c, id, e.message); await I.sleep(5000); } }
    if (!L) { ko++; continue; }
    tot += L.length;
    for (const o of L) { o._c = c; if (o.condition === "refurbished" && /^(telefoni|portatili|smartwatch)$/.test(c) && RICNEG.has(o.merchant && o.merchant.name) && /^(in_stock|stock_on_order|available_on_order)$/.test(o.availabilityStatus || "") && o.currency === "EUR" && !USATO.test(o.title || "") && !NOTIT_R.test(pulito(o.title)) && (o.permanentUrl || o.goUrl)) { o._c = SEZ(o); if (/^(telefoni|tablet|smartwatch)$/.test(o._c) && o.price >= MINP[o._c]) rout.push(o); continue; }
      const s = o.merchant && o.merchant.name; if (!NEGOZI.has(s) || o.condition !== "new" || !/^(in_stock|stock_on_order|available_on_order)$/.test(o.availabilityStatus || "") || o.currency !== "EUR") continue;
      const e = String((o.code && (o.code.ean || o.code.gtin)) || "").replace(/\D/g, "").replace(/^0+/, ""); if (e.length < 8 || e.length > 13) continue;
      if (NOTIT.test(pulito(o.title)) || NOMERC.test((o.merchantProvidedCategory || "").split(">").slice(-1)[0].trim()) && !(c === "spazzolini" && !/testin/i.test(o.title))) continue;
      o._c = SEZ(o); if (!(o.price >= MINP[o._c]) || !immagine(o).length || !(o.permanentUrl || o.goUrl)) continue;
      o._e = e; out.push(o); }
  }
  log("elenchi Kelkoo:", tot, "offerte - buone:", out.length, "- categorie non lette:", ko);
  log("ricondizionati negli elenchi:", rout.length);
  return { out, ko, rout };
}

(async () => {
  if (require.main !== module) return;
  if (process.argv.includes("--elenchi")) { log("schede dei negozi rimesse negli elenchi:", elenchi(leggiP())); return; }
  if (!process.env.KELKOO_TOKEN) return log("Feed Kelkoo: token mancante, salto");
  const ST = rd(STATO, {});
  if (!process.argv.includes("--subito") && NOW - (ST.t || 0) < 4.5 * 36e5) { log("Feed Kelkoo: già letto da poco (al massimo 5 volte al giorno), rimetto gli elenchi:", elenchi(leggiP())); return; }
  const { out, ko, rout } = await scarica();
  if (ko > 3 || out.length < 3000) { log("Feed Kelkoo: troppo pochi dati, non cambio niente"); elenchi(leggiP()); return; }
  const P = leggiP(), GT = new Map(), extra = rd(EXTRA, {});
  for (const [id, p] of Object.entries(P)) if (p.src !== "feed") for (const g of p.gtin || []) GT.set(String(g).replace(/\D/g, "").replace(/^0+/, ""), id);
  for (const [e, id] of Object.entries(extra)) if (P[id] && P[id].src !== "feed") GT.set(e, id); else delete extra[e];
  // 1) offerte per codice a barre; si tengono solo i prodotti venduti da un grande negozio o da due negozi
  const E = new Map(); for (const o of out) { (E.get(o._e) || E.set(o._e, []).get(o._e)).push(o); }
  let gia = 0;
  for (const [e, L] of E) { const s = new Set(L.map(o => o.merchant.name)); if (GT.has(e)) { E.delete(e); gia++; } else if (![...s].some(x => NOTI.has(x) || FIDATI.has(x)) && s.size < 2) E.delete(e); }
  log("codici a barre nuovi:", E.size, "- già in catalogo:", gia);
  // 2) scheda tecnica da Icecat, per codice a barre (esiti in memoria: i "non trovato" si riprovano dopo 30 giorni)
  const C = rd(CACHE, {}), perIc = new Map(), feedE = new Map();
  for (const [id, p] of Object.entries(P)) { if (p.ic) perIc.set(String(p.ic), id); if (p.src === "feed") for (const g of p.gtin || []) feedE.set(String(g), id); }
  const daCercare = [...E.keys()].filter(e => !feedE.has(e) && !(C[e] && NOW - C[e].t < 30 * 864e5)), ICE = new Map(), FINE = NOW + 45 * 6e4;
  let trov = 0, err = 0; const altre = {};
  await I.pool(daCercare, 8, async e => {
    if (Date.now() > FINE) return; let d = null, no = false;
    for (let i = 0; i < 2 && !d && !no; i++) { try { const j = await I.get(`https://live.icecat.biz/api/?UserName=${encodeURIComponent(I.USER)}&Language=it&GTIN=${e.padStart(13, "0")}`, { json: true }); d = j && j.data; no = !d; } catch (x) { if (/HTTP 4/.test(x.message)) no = true; else { err++; await I.sleep(1500); } } }
    if (!d || !d.GeneralInfo) { if (no) C[e] = { t: NOW }; return; }
    const cn = (d.GeneralInfo.Category && d.GeneralInfo.Category.Name && d.GeneralInfo.Category.Name.Value) || "";
    C[e] = { t: NOW, ic: String(d.GeneralInfo.IcecatId), cn }; trov++;
    const c = E.get(e)[0]._c, s = I.scheda(d, c); if (s.n && s.img && s.sp.length >= 2) ICE.set(e, s);
  });
  // la categoria ufficiale smaschera accessori, pannelli pubblicitari e prodotti d'altro tipo
  const FUORIC = /accessor|ricamb|segnaletic|signage|visualizzatori di messaggi|espositori|amplificat|tritarifiuti|messa in piega|smartcard|set di elettrodom|lavagn|supporti|custodi|cinturin|testin|batterie|caricabat|cavi|adattat|filtri|sacchett|kit |protezion|pellicol|sorveglianza|touch ?screen|POS|microfon|obiettiv|cantinett|^congelator|bollitor|macinacaff|videoproiet/i, viaC = {};
  for (const [e, L] of E) { const cn = C[e] && C[e].cn; if (cn && FUORIC.test(cn) && !/lavasciuga/i.test(cn)) { viaC[cn] = (viaC[cn] || 0) + 1; E.delete(e); continue; } if (cn) { const m = I.MAP.find(x => x[2].test(cn)); if (m && MINP[m[0]] && m[0] !== L[0]._c) { for (const o of L) o._c = m[0]; const s = ICE.get(e); if (s) s.c = m[0]; } else if (!m) { const k = L[0]._c + ": " + cn; altre[k] = (altre[k] || 0) + 1; } } }
  log("tolti per categoria ufficiale:", JSON.stringify(viaC), "- altre categorie tenute:", JSON.stringify(altre));
  log("Icecat: cercati", daCercare.length, "- trovati", trov, "- schede complete", ICE.size, "- errori di rete", err);
  // 3) prodotti: per modello (telefoni, tablet, orologi), per scheda Icecat, per codice a barre
  const perNome = new Map();   // modelli già in catalogo (non feed)
  for (const [id, p] of Object.entries(P)) if (p.src !== "feed" && /^(telefoni|tablet|smartwatch)$/.test(p.c)) { for (const x of [p.n.replace(/\([^)]*\)|\b\d+ ?(gb|tb)\b|,.*$/gi, " "), p.b + " " + (modello({ title: p.n }, p.b, p.c) || "")]) { const k = p.c + "|" + chiave(x); if (k.length > p.c.length + 3 && !perNome.has(k)) perNome.set(k, id); } }
  // modelli che esistono sia 4G sia 5G: vanno tenuti separati; negli altri "5G" nel titolo non fa differenza
  const reti = {}; const segna = (k, r) => { (reti[senzaRete(k)] ||= new Set()).add(r); };
  for (const k of perNome.keys()) if (k.startsWith("telefoni|")) segna(k, /5g$/.test(k) ? "5" : /4g$/.test(k) ? "4" : "");
  for (const L of E.values()) if (L[0]._c === "telefoni") for (const o of L) { const b = marca(o.brand && o.brand.name, o.title), m = b && modello(o, b, "telefoni"); if (m) { const k = "telefoni|" + chiave(b + " " + m); segna(k, /5g$/.test(k) ? "5" : /4g$/.test(k) ? "4" : ""); } }
  const doppio = k => { const s = reti[senzaRete(k)]; return s && s.has("5") && (s.has("4") || (perNome.has(senzaRete(k)) && perNome.has(senzaRete(k) + "5g"))); }; let incerti = 0;
  const G = new Map(); let agganciati = 0, senza = 0;
  for (const [e, L] of E) {
    const c = L[0]._c, b = L.map(o => marca(o.brand && o.brand.name, o.title)).find(Boolean); if (!b || /^\d+$/.test(b)) { senza++; continue; }
    const ic = C[e] && C[e].ic; if (ic && perIc.has(ic) && P[perIc.get(ic)].src !== "feed") { extra[e] = perIc.get(ic); agganciati++; continue; }
    let k, mod = null;
    if (/^(telefoni|tablet|smartwatch)$/.test(c)) {
      const M = {}; for (const o of L) { const m = modello(o, b, c); if (m) (M[chiave(m)] ||= []).push(m); }
      if (!Object.keys(M).length && b === "Apple") { incerti++; continue; }   // iPad, iPhone o Watch senza generazione scritta: non si indovina
      const best = Object.values(M).sort((x, y) => y.length - x.length)[0];
      if (best) { mod = best.sort((x, y) => y.length - x.length)[0]; let kk = c + "|" + chiave(b + " " + mod);
        if (c === "telefoni") { if (doppio(kk)) { if (!/[45]g$/.test(kk)) { incerti++; continue; } if (/4g$/.test(kk) && perNome.has(senzaRete(kk))) kk = senzaRete(kk); } else { const b0 = senzaRete(kk); kk = perNome.has(b0 + "5g") ? b0 + "5g" : b0; } }
        if (perNome.has(kk)) { extra[e] = perNome.get(kk); agganciati++; continue; } k = kk + "|" + b.toLowerCase(); }
      else if (c !== "tablet") { mod = generico(L.map(o => nome(o, b)).sort((x, y) => x.length - y.length)[0]).slice(b.length).trim(); if (mod.replace(/[^a-z0-9]/gi, "").length >= 3) k = c + "|g|" + (b + mod).toLowerCase().replace(/[^a-z0-9]/g, ""); else mod = null; }
    }
    k = k || (ic ? "ic|" + ic : "e|" + e);
    const g = G.get(k) || G.set(k, { c, b, mod: {}, L: [], e: [], s: null }).get(k);
    if (mod) g.mod[mod] = (g.mod[mod] || 0) + 1; g.L.push(...L); g.e.push(e); if (ICE.has(e) && !g.s) g.s = ICE.get(e);
  }
  // ricondizionati -> scheda dello stesso modello (in catalogo o dei negozi); il resto non si indovina
  try {
    const perMod = new Map();
    for (const [id, p] of Object.entries(P)) if (/^(telefoni|tablet|smartwatch)$/.test(p.c)) { const m = modello({ title: p.n }, p.b, p.c); if (!m) continue; const k = p.c + "|" + chiave(p.b + " " + m), pt = (p.src === "feed" ? 1000 : 0) + p.n.length + (/enterprise|edition|bundle|\+/i.test(p.n) ? 500 : 0); if (!perMod.has(k) || pt < perMod.get(k)[1]) perMod.set(k, [id, pt]); }
    for (const [k, v] of perMod) perMod.set(k, v[0]);
    for (const [k, id] of perNome) if (!perMod.has(k)) perMod.set(k, id);
    const R = {}; let ok = 0, no = 0;
    for (const o0 of rout || []) {
      const o = { ...o0, title: senzaRic(o0.title) };   // "IPHONE REFURBISHED 12 PRO … GRADO A" → "IPHONE 12 PRO …"
      const b = marca(o.brand && o.brand.name, o.title), m = b && modello(o, b, o._c); if (!m) { no++; continue; }
      const k = o._c + "|" + chiave(b + " " + m), id = perMod.get(k) || perMod.get(senzaRete(k)) || perMod.get(senzaRete(k) + "5g") || perMod.get(senzaRete(k) + "4g");
      if (!id) { no++; continue; }
      const L = (R["scheda:" + id] ||= []), s = SHOP(o.merchant.name), v = +o.price, sp = +(o.deliveryCost || 0), cur = L.find(x => x.s === s);
      const x = { s, v, sp, u: o.permanentUrl || o.goUrl, it: true, ti: pulito(o.title).slice(0, 120), t: new Date().toISOString().slice(0, 16) };
      if (!cur) { L.push(x); ok++; } else if (v + sp < cur.v + cur.sp) Object.assign(cur, x);
    }
    fs.writeFileSync(RIC_F, JSON.stringify({ t: NOW, r: R }));
    log("ricondizionati abbinati:", ok, "offerte su", Object.keys(R).length, "schede - senza modello o scheda:", no);
  } catch (e) { log("ricondizionati: errore", e.message); }
  log("codici a barre aggiunti a schede esistenti:", agganciati, "- senza marca:", senza, "- incerti (rete o generazione non scritta):", incerti, "- prodotti:", G.size);
  // 4) scrivo le schede: indirizzo stabile (chi c'era già lo tiene)
  const ass = rd(ASS, {}), usati = new Set([...Object.keys(P), ...Object.values(ass)]), vive = new Set(), nomi = new Map(); let nuove = 0;
  for (const p of Object.values(P)) if (p.src !== "feed") nomi.set(p.n.toLowerCase(), 1);
  for (const g of [...G.values()].sort((x, y) => x.e[0] < y.e[0] ? -1 : 1)) {
    const vecchia = g.e.map(e => feedE.get(e)).find(id => id && P[id] && !vive.has(id)), v = vecchia && P[vecchia], prima = !v && g.e.map(e => C[e] && C[e].id).find(id => id && !P[id] && !vive.has(id));
    const tot = o => o.price + (o.deliveryCost || 0), per = {}; for (const o of g.L) { const s = SHOP(o.merchant.name); if (!per[s] || tot(o) < tot(per[s])) per[s] = o; }
    let of = Object.values(per).sort((x, y) => tot(x) - tot(y));
    if (of.length >= 2) { const a = of.map(tot), med = a[Math.floor(a.length / 2)]; of = of.filter(o => tot(o) >= med * (g.e.length > 1 ? .4 : .55)); }   // prezzo assurdo rispetto agli altri negozi: fuori
    const pz = { o: of.slice(0, 8).map(o => ({ s: SHOP(o.merchant.name), v: o.price, ...(o.deliveryCost ? { sp: o.deliveryCost } : {}), u: cortoU(o.permanentUrl || o.goUrl), it: true })) };
    let s = g.s || (v && v.ic ? v : null), rap = g.L.map(o => [o, nome(o, g.b)]).sort((x, y) => voto(...y) - voto(...x))[0], n;
    const mod = Object.entries(g.mod).sort((x, y) => y[1] - x[1])[0];
    const sigla = x => /(?=[A-Z0-9.\/-]*[A-Z])(?=[A-Z0-9.\/-]*\d)\b[A-Z0-9][A-Z0-9.\/-]{4,}/.test(x);
    if (v) n = v.n; else if (mod) n = g.b + " " + mod[0]; else if (s) { n = s.n.replace(/\s+(Monitor PC|Monitor LCD|LED display)$/i, ""); if (!sigla(n) && !/^(cuffie|altoparlanti|rasoi|spazzolini)$/.test(g.c)) { const c1 = String(s.code || ""); if (sigla(c1) && c1.length <= 18 && !/\s/.test(c1)) n = n.slice(0, 55).replace(/\s\S*$/, x => n.length > 55 ? "" : x) + " " + c1; else if (sigla(rap[1])) n = rap[1]; } } else n = rap[1];
    n = n.replace(/\s+/g, " ").trim(); if (n.length < 6) continue;
    if (!v) { let k = n.toLowerCase(); if (nomi.has(k)) { const cod = [s && s.code, ...g.L.map(o => o.code && o.code.mpn), ...g.L.flatMap(o => pulito(o.title).split(" "))].find(x => x && /\d/.test(x) && /[a-z]/i.test(x) && x.length >= 5 && x.length <= 18 && !/\s|"|^\d+(gb|tb|mm|cm|hz|w|mah)$/i.test(x) && !k.includes(x.toLowerCase())) || g.e[0].slice(-5); if (!k.includes(String(cod).toLowerCase())) n = n.slice(0, 60) + " " + String(cod).toUpperCase(); k = n.toLowerCase(); if (nomi.has(k)) n += " (" + g.e[0].slice(-4) + ")"; } }
    nomi.set(n.toLowerCase(), 1);
    let id = v ? v.id : prima; if (!id) { let base = normalizza(I.slug(n)); if (!/\d/.test(base)) { const c1 = n.split(" ").find(w => /[a-z]/i.test(w) && /\d/.test(w) && w.length >= 5); if (c1) base = normalizza(I.slug(g.b + " " + c1)); } id = base; for (let i = 2; usati.has(id) || normalizza(id) !== id; i++) { id = (base.slice(0, 52) + "-" + (i === 2 ? g.e[0].slice(-5) : g.e[0].slice(-5) + i)).replace(/--+/g, "-"); if (i > 9) break; } if (normalizza(id) !== id || usati.has(id)) continue; nuove++; }
    usati.add(id); vive.add(id); for (const e of g.e) (C[e] ||= { t: NOW }).id = id;   // un prodotto che torna in vendita riprende il suo indirizzo
    const K = campi(g.c, rap[0], g.L), imgs = [...new Set([rap[0], ...g.L].flatMap(immagine))].slice(0, 5).map(cortoI);
    const base = s ? { ic: s.ic, code: s.code, y: s.y, th: s.th, img: s.img, imgs: s.imgs, bp: s.bp, hl: K.h.concat((s.hl || []).filter(h => K.h.length < 3 && String(h[1]).length <= 28 && !/^(sì|no|\d)$/i.test(h[1]) && !K.h.some(k => k[1] === h[1]))).slice(0, 4), sp: s.sp, f: { ...K.f, ...s.f } }
      : { code: "", y: null, th: imgs[0], img: imgs[0], imgs, bp: [], hl: K.h, sp: [["Caratteristiche indicate dai negozi", [...K.h.map(h => h), ...righe(rap[0], g.L, g.b, g.e).filter(r => !K.h.some(h => h[0].toLowerCase() === r[0].toLowerCase()))]]], f: K.f };
    P[id] = { n, b: g.b, c: g.c, src: "feed", id, gtin: g.e.slice(0, 40), ...base, pz, vis: OGGI, ...(pz.o.length > 1 ? { u2: OGGI } : v && v.u2 ? { u2: v.u2 } : {}) };   // u2: vedi functions/_indice.js
  }
  // 5) schede senza più offerte: fuori dagli elenchi, cancellate dopo 14 giorni
  let spente = 0, tolte = 0; for (const [id, p] of Object.entries(P)) if (p.src === "feed" && !vive.has(id)) { if (NOW - Date.parse(p.vis || 0) > TENUTA) { delete P[id]; tolte++; } else { p.pz = { o: [] }; spente++; } }
  const B = {}; for (const [id, p] of Object.entries(P)) (B[I.bucket(id)] ||= {})[id] = p;
  for (let b = 0; b < 512; b++) { const fp = path.join(DP, b + ".json"), t = JSON.stringify(B[b] || {}); if (!fs.existsSync(fp) || fs.readFileSync(fp, "utf8") !== t) fs.writeFileSync(fp, t); }
  const n = elenchi(P);
  fs.writeFileSync(CACHE, JSON.stringify(C)); fs.writeFileSync(EXTRA, JSON.stringify(extra)); fs.writeFileSync(STATO, JSON.stringify({ t: NOW, quando: new Date(NOW).toISOString(), schede: vive.size, conSchedaTecnica: [...vive].filter(id => P[id].ic).length, nuove, spente, tolte }));
  const per = {}; for (const id of vive) per[P[id].c] = (per[P[id].c] || 0) + 1;
  log("schede dei negozi:", vive.size, "- nuove", nuove, "- spente", spente, "- tolte", tolte, "- negli elenchi", n, JSON.stringify(per));
})().catch(e => { console.error("Feed Kelkoo: errore", e.stack); process.exitCode = 1; });
module.exports = { elenchi, leggiP, modello, nome, marca, campi, CATEG, scarica, NOTI, FIDATI, RICNEG, USATO, NOTIT_R, SEZ, MINP, pulito, chiave, senzaRete, senzaRic };
