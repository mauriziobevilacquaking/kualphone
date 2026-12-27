// Schede "dal negozio ufficiale": prodotti venduti da un negozio approvato, con codice a barre, ma senza scheda Icecat gratuita
// (es. i Xiaomi nuovi). Nome, foto e prezzo vengono dal negozio; nessun dato inventato, nessuna specifica tecnica finta.
// 1) unisce tools/prezzi/non-abbinati.json (ultimo giro) in tools/prezzi/catalogo-negozi.json (memoria, 14 giorni)
// 2) scrive le schede in public/data/cat e public/data/p (prima toglie quelle vecchie "dal negozio")
// Si lancia prima e dopo tools/prezzi/aggiorna.js (prima: così il prezzo si aggancia col codice a barre).
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", ".."), D = path.join(ROOT, "public", "data"), MEM = path.join(__dirname, "catalogo-negozi.json");
const NEGOZI_UFFICIALI = /^(xiaomi|samsung|oppo|honor|sony|lg|motorola|nothing|oneplus|google|apple|huawei|realme|vivo)\b/i;
const COLORI = new Set("black white blue red green purple gold silver gray grey pink orange yellow brown beige velvet cosmic sky teal midnight lavender moon sand titanium mint ocean aurora cloud glacier nebula titan juniper ripple ceramic sunset celestial deep vivid moonlight graphite starlight cream lilac jade frost ice navy olive coral charcoal obsidian pearl rose champagne nero bianco blu rosso verde viola oro argento grigio rosa arancione giallo azzurro".split(" "));
// 27/12 (HONOR): il loro elenco ha titoli lunghi e due versioni; quella attuale ha il codice modello (mpn), la vecchia no.
const HON = s => /^honor\b/i.test(s || "");
const pulisciHonor = t => t.replace(/\s+—.*$/, "").replace(/,\s.*$/, "").replace(/\b(Dual Card|Pacchetto|Entertainment|Keyboard inbox|WIFI Only|Standard BT|\d+MB\+\d+GB|\d+(\.\d+)? inch|Twilight|Reddish|(Fluoroelastomer|Leather|Stainless Steel) Strap)\b/gi, " ").replace(/\b(\w+) \1\b/gi, "$1").replace(/\s+/g, " ").trim();
const grande = u => { const m = String(u).match(/[?&]url=ssl(?:%3A|:)([^&]+)/i), o = m ? decodeURIComponent(m[1]) : ""; return /^[a-z0-9]+\.honorfile\.com\//i.test(o) ? "https://" + o : u; };
const CAT = [
  ["telefoni", (t, c) => (c === "267" || /cellulari e smartphone/i.test(c)) && !/cover|case|custodia/i.test(t)],
  ["tv", (t, c) => c === "404" || /\btv\b/i.test(t) && /\b\d{2}\b/.test(t)],
  ["tablet", t => /\bpad\b|\bmagicpad|tablet/i.test(t) && !/writing|lcd/i.test(t)],
  ["smartwatch", t => /smart ?band|\bwatch\b/i.test(t) && !/strap|cinturino/i.test(t)],
  ["portatili", t => /\bmagicbook\b/i.test(t)],
  ["cuffie", t => /\bbuds\b|earphones|headphones|cuffie|auricolari/i.test(t)],
  ["aspirapolvere", t => /vacuum|aspirapolvere/i.test(t) && !/filter|filtro|brush|spazzol|mop|panno|sacchett|kit/i.test(t)],
  ["altoparlanti", t => /speaker|soundbar/i.test(t)],
  ["monitor", t => /\bmonitor\b/i.test(t) && !/arm|stand|supporto/i.test(t)],
];
const slug = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/["'’()+]/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
const bucket = id => { let h = 5381; for (let i = 0; i < id.length; i++) h = ((h * 33) ^ id.charCodeAt(i)) >>> 0; return h % 512; };
const titolo = t => t.split(/\s+\|\s+/)[0].replace(/(\d{2,3})["”″]?\s+\1\s*inch\b/gi, '$1"').replace(/([a-z])(\d+\s*(GB|TB))/gi, "$1 $2").replace(/\s+/g, " ").trim();
function base(t) {   // toglie memoria e colore: le varianti diventano un solo prodotto
  let s = titolo(t).replace(/\b\d+\s*GB\s*\+\s*\d+\s*(GB|TB)\b/gi, "").replace(/\b\d+\s*(GB|TB)\b/gi, "").replace(/\s+/g, " ").trim();
  const w = s.split(" "); while (w.length > 2 && COLORI.has(w[w.length - 1].toLowerCase())) w.pop();
  return w.join(" ");
}
const mem = t => (titolo(t).match(/\b\d+\s*GB\s*\+\s*\d+\s*(GB|TB)\b|\b\d{3}\s*GB\b|\b\d\s*TB\b/i) || [""])[0].replace(/\s+/g, " ");
const colore = (t, b) => titolo(t).replace(/\b\d+\s*GB\s*\+\s*\d+\s*(GB|TB)\b/gi, "").replace(/\b\d+\s*(GB|TB)\b/gi, "").replace(/\s+/g, " ").trim().slice(b.length).trim();

// 1) memoria
let M = {}; try { M = JSON.parse(fs.readFileSync(MEM, "utf8")); } catch (e) {}
let NA = []; try { NA = JSON.parse(fs.readFileSync(path.join(__dirname, "non-abbinati.json"), "utf8")); } catch (e) {}
const now = Date.now();
for (const x of NA) {
  if (HON(x.s)) { if (!x.mpn || /molly/i.test(x.t)) continue; x.t = pulisciHonor(x.t); }
  const ean = String(x.ean || "").replace(/\D/g, "");
  if (ean.length < 8 || !NEGOZI_UFFICIALI.test(x.s || "") || !x.img || !(x.v > 0)) continue;
  if (/keyboard|tastiera|\bcover\b|\bcase\b|\bpen\b|stylus|strap|cinturino|charger|caricatore|\bcable\b|cavo|adapter|adattatore|filter|filtro|replacement|ricambio|\bmop\b|pendant|ciondolo|holder|mount|bag\b|borsa|sleeve|protector|pellicola/i.test(x.t)) continue;
  const c = (CAT.find(([, f]) => f(x.t, String(x.cat || ""))) || [])[0]; if (!c) continue;
  M[ean] = { t: titolo(x.t), c, img: x.img, s: x.s, mpn: x.mpn || "", visto: now, ...(M[ean] && M[ean].ric ? { ric: M[ean].ric } : {}) };
}
// un prodotto già agganciato non è più "non abbinato": resta vivo finché ha un prezzo
let PZ = {}; try { const t = fs.readFileSync(path.join(D, "prezzi.js"), "utf8"); PZ = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)).p || {}; } catch (e) {}
for (const x of Object.values(M)) if (x.id && PZ["scheda:" + x.id]) x.visto = now;
for (const [e, x] of Object.entries(M)) if (now - x.visto > 14 * 864e5) delete M[e];

// 2) schede
const cats = JSON.parse(fs.readFileSync(path.join(D, "catalogo.json"), "utf8"));
const feedH = {};   // schede HONOR nate dagli annunci (feed-kelkoo.js)
const P = {}, gtinNoti = new Set(), idNoti = new Set();
for (const f of fs.readdirSync(path.join(D, "p"))) {
  const o = JSON.parse(fs.readFileSync(path.join(D, "p", f), "utf8"));
  let cambiato = false;
  for (const [id, p] of Object.entries(o)) { if (p.src === "negozio") { delete o[id]; cambiato = true; continue; } idNoti.add(id); if (p.src === "feed" && p.b === "Honor") feedH[id] = p; if (p.src !== "feed") for (const g of p.gtin || []) gtinNoti.add(String(g).replace(/^0+/, "")); }
  P[f] = { o, cambiato };
}
// HONOR: codici a barre già agganciati a mano a una scheda esistente (gtin-extra.json), niente doppione
let EXH = {}; try { EXH = JSON.parse(fs.readFileSync(path.join(__dirname, "gtin-extra.json"), "utf8")); } catch (e) {}
// scritto qui e non solo nel file: un giro dei prezzi già partito può rimettere la copia vecchia del file (successo il 27/12)
for (const [e, id] of Object.entries({ "6942785110984": "honor-pad-20-snapdragon-256-gb" })) if (idNoti.has(id) && EXH[e] !== id) { EXH[e] = id; fs.writeFileSync(path.join(__dirname, "gtin-extra.json"), JSON.stringify(EXH)); }
const gruppi = {};
for (const [ean, x] of Object.entries(M)) {
  if (gtinNoti.has(ean.replace(/^0+/, ""))) continue;     // c'è già la scheda Icecat
  if (HON(x.s) && idNoti.has(EXH[ean.replace(/^0+/, "")])) continue;
  const b = base(x.t), k = x.c + "|" + b.toLowerCase();
  (gruppi[k] ||= { c: x.c, n: b, v: [] }).v.push({ ean, ...x });
}
// "Redmi Note 17 Celestial" (colore con nome strano) va dentro "Redmi Note 17": nome più corto + al massimo 2 parole senza numeri
{ const ks = Object.keys(gruppi).sort((a, b) => a.length - b.length);
  for (const k of ks) { const g = gruppi[k]; if (!g) continue;
    for (const k2 of ks) { if (k2 === k || !gruppi[k2] || !k2.startsWith(k + " ")) continue;
      const resto = k2.slice(k.length + 1).split(" "); if (resto.length <= 2 && !resto.some(w => /\d/.test(w) || /^(pro|max|plus|ultra|lite|mini|se|fe|neo|active|prime|turbo|s|x|t)$/.test(w))) { g.v.push(...gruppi[k2].v); delete gruppi[k2]; } } } }
const nuovi = {}; let n = 0;
for (const g of Object.values(gruppi)) {
  let id = slug(g.n); if (!id) continue;
  // la scheda c'era già ma nata dagli annunci: resta allo stesso indirizzo, con le sue foto e caratteristiche, e prende il prezzo dello Store HONOR
  const ric = HON(g.v[0].s) && (feedH[id] ? (({ img, th, imgs, sp, hl, bp }) => ({ img, th, imgs, sp, hl, bp }))(feedH[id]) : (g.v.find(v => v.ric) || {}).ric);
  if (idNoti.has(id) && !feedH[id] || HON(g.v[0].s) && idNoti.has(id + "-5g")) continue;
  if (idNoti.has(id) && !ric) continue;
  const br0 = g.n.split(" ")[0], brand = /^(REDMI|POCO|MIJIA)$/i.test(br0) ? "Xiaomi" : br0.charAt(0).toUpperCase() + br0.slice(1).toLowerCase();
  const mems = [...new Set(g.v.map(v => mem(v.t)).filter(Boolean))], cols = [...new Set(g.v.map(v => colore(v.t, g.n)).filter(Boolean))];
  const hl = [], righe = [["Venduto da", HON(g.v[0].s) ? "Store ufficiale HONOR" : g.v[0].s]];
  if (mems.length) { hl.push(["Memoria", mems.join(", ")]); righe.push(["Versioni di memoria", mems.join(", ")]); }
  if (cols.length) { hl.push(["Colori", cols.slice(0, 4).join(", ")]); righe.push(["Colori", cols.join(", ")]); }
  righe.push(["Codici a barre", g.v.map(v => v.ean).join(", ")]);
  const p = { n: g.n, b: brand, c: g.c, src: "negozio", th: g.v[0].img, img: g.v[0].img, imgs: [...new Set(g.v.map(v => v.img))].slice(0, 6), code: g.v[0].mpn, gtin: g.v.map(v => v.ean), y: new Date().getFullYear(), bp: [], hl, sp: [["Dal negozio ufficiale (scheda tecnica completa non ancora disponibile)", righe]], f: g.c === "telefoni" ? { tipo: "Smartphone" } : {}, id };
  // il listino Awin manda foto da 200x200 (sfocate nella scheda): per HONOR si usa la foto originale 800x800. Nelle liste resta quella piccola (th).
  if (HON(g.v[0].s)) { p.imgs = p.imgs.map(grande); p.img = grande(p.img); }
  if (ric) { for (const k in ric) if (ric[k] && ric[k].length) p[k] = ric[k]; M[g.v[0].ean].ric = ric; }
  if (id.startsWith("honor-pad-20-12-1-inch")) p.n = "HONOR Pad 20 128 GB";   // il titolo dello Store era lunghissimo; l'indirizzo non cambia
  idNoti.add(id); nuovi[id] = p; n++;
  for (const v of g.v) M[v.ean].id = id;
}
for (const [id, p] of Object.entries(nuovi)) { const f = bucket(id) + ".json"; (P[f] ||= { o: {}, cambiato: false }).o[id] = p; P[f].cambiato = true; }
fs.writeFileSync(MEM, JSON.stringify(M));
for (const [f, x] of Object.entries(P)) if (x.cambiato) fs.writeFileSync(path.join(D, "p", f), JSON.stringify(x.o));
for (const c of cats.cats) {
  const fp = path.join(D, "cat", c.k + ".json");
  const L = JSON.parse(fs.readFileSync(fp, "utf8")).filter(t => !t.neg);
  const add = Object.values(nuovi).filter(p => p.c === c.k).map(p => ({ id: p.id, n: p.n, b: p.b, img: p.b === "Honor" ? p.th : p.img, hl: p.hl, y: p.y, f: p.f, neg: 1 }));
  fs.writeFileSync(fp, JSON.stringify(add.concat(L)));
  c.cnt = add.length + L.length;
}
fs.writeFileSync(path.join(D, "catalogo.json"), JSON.stringify(cats));
console.log("Schede dal negozio:", n, "da", Object.keys(M).length, "codici a barre in memoria");
// filtri in più (es. TV: HDMI 2.1, eARC, larghezza...): riapplicati a ogni giro, così non si perdono mai
try { const r = require("../icecat/filtri-extra.js").applica(); console.log("Filtri extra riapplicati:", JSON.stringify(r)); } catch (e) { console.log("filtri extra: errore", e.message); }
