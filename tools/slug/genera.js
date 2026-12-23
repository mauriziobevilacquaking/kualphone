"use strict";
// Genera la mappa vecchio slug -> nuovo slug per le schede. Uso: node tools/slug/genera.js [--scrivi]
// Legge public/data/cat/*.json (id, n, b) e public/data/p/*.json (codice modello). Eccezioni in tools/slug/eccezioni.json:
//   { "vecchio-slug": "nuovo-slug" }   forza il nuovo slug (casi lossivi)
//   { "vecchio-slug": { "fuso": "altro-nuovo-slug" } }   prodotto fuso in un altro
const fs = require("fs"), path = require("path");
const { normalizza, conSuffisso, MAX } = require("./normalizza");
const D = path.join(__dirname, "..", "..", "public", "data");
const ecc = fs.existsSync(path.join(__dirname, "eccezioni.json")) ? JSON.parse(fs.readFileSync(path.join(__dirname, "eccezioni.json"), "utf8")) : {};
const code = {};
for (const f of fs.readdirSync(path.join(D, "p"))) for (const [id, p] of Object.entries(JSON.parse(fs.readFileSync(path.join(D, "p", f), "utf8")))) code[id] = p.code || "";
const items = [];
for (const c of JSON.parse(fs.readFileSync(path.join(D, "catalogo.json"), "utf8")).cats)
  for (const t of JSON.parse(fs.readFileSync(path.join(D, "cat", c.k + ".json"), "utf8"))) items.push({ id: t.id, n: t.n, b: t.b, c: c.k, code: code[t.id] || "" });
// anche le schede fuori dalle categorie (hanno comunque una pagina): senza un indirizzo proprio si coprono tra loro
const inCat = new Set(items.map(x => x.id));
for (const f of fs.readdirSync(path.join(D, "p"))) for (const [id, p] of Object.entries(JSON.parse(fs.readFileSync(path.join(D, "p", f), "utf8")))) if (p.src !== "feed" && !inCat.has(id)) items.push({ extra: true, id, n: p.n || id, b: p.b || "", c: "", code: p.code || "" });
items.sort((a, b) => a.id < b.id ? -1 : 1);                      // ordine stabile: stesso risultato a ogni giro
const gruppi = new Map();
for (const it of items) { it.base = normalizza(it.id); (gruppi.get(it.base) || gruppi.set(it.base, []).get(it.base)).push(it); }
const usati = new Set(), stat = { singoli: 0, collisioni_gruppi: 0, collisioni_prodotti: 0, suffisso_codice: 0, suffisso_numero: 0, eccezioni: 0 };
const nuovo = {};
for (const [base, g] of gruppi) {
  if (g.length === 1) { stat.singoli++; continue; }
  stat.collisioni_gruppi++; stat.collisioni_prodotti += g.length;
}
// Indirizzi già assegnati (tools/slug/assegnati.json) non cambiano MAI: i prodotti nuovi si adattano a loro.
const AF = path.join(__dirname, "assegnati.json");
const ass = fs.existsSync(AF) ? JSON.parse(fs.readFileSync(AF, "utf8")) : null;
if (ass) for (const v of Object.values(ass)) usati.add(v);
for (const [base, g] of gruppi) for (const it of g) {
  let s;
  if (ass && ass[it.id]) s = ass[it.id];
  else {
    const nuoviNelGruppo = g.filter(x => !(ass && ass[x.id])).length;
    s = it.base;
    if (g.length > 1 || usati.has(s)) {
      const c = it.code && conSuffisso(it.base, it.code);
      if (c && !usati.has(c)) { s = c; stat.suffisso_codice++; } else { let n = 2; while (usati.has(s = conSuffisso(it.base, String(n)))) n++; stat.suffisso_numero++; }
    }
    if (ecc[it.id] !== undefined) { s = typeof ecc[it.id] === "string" ? ecc[it.id] : ecc[it.id].fuso; stat.eccezioni++; }
  }
  usati.add(s); nuovo[it.id] = s;
}
const fin = new Set(Object.values(nuovo)), fusi = Object.values(ecc).filter(v => typeof v === "object").length;
const dupl = Object.keys(nuovo).length - fin.size - fusi;
const lunghi = Object.values(nuovo).filter(s => s.length > MAX).length;
const mappa = Object.fromEntries(Object.entries(nuovo).filter(([a, b]) => a !== b));   // tutti i cambi (per il test)
// file per il Worker: solo i casi che la funzione da sola NON riproduce (collisioni, eccezioni)
const speciali = Object.fromEntries(Object.entries(Object.assign({}, ass, nuovo)).filter(([a, b]) => b !== normalizza(a)));
const json = JSON.stringify(mappa);
const gz = require("zlib").gzipSync(json).length;
console.log(JSON.stringify({ prodotti: items.length, ...stat, slug_duplicati_dopo_suffisso: dupl, slug_oltre_60: lunghi, invariati: items.length - Object.keys(mappa).length, redirect: Object.keys(mappa).length, mappa_completa_byte: json.length, file_speciali_voci: Object.keys(speciali).length, file_speciali_byte: JSON.stringify(speciali).length, file_speciali_gzip: require("zlib").gzipSync(JSON.stringify(speciali)).length }, null, 1));
if (dupl > 0 || lunghi > 0) { console.error("BLOCCO: collisioni o slug troppo lunghi"); process.exitCode = 1; }
if (process.argv.includes("--scrivi") && !process.exitCode) {
  fs.writeFileSync(AF, JSON.stringify(Object.assign(ass || {}, nuovo)));
  fs.writeFileSync(path.join(__dirname, "mappa-completa.json"), json);
  fs.writeFileSync(path.join(__dirname, "mappa-speciali.json"), JSON.stringify(speciali));
  // stessa funzione + casi speciali, per il browser (src/slug.js) e per la Function dei redirect (functions/_slug.js)
  const code = fs.readFileSync(path.join(__dirname, "normalizza.js"), "utf8").replace(/^"use strict";\n/, "").replace(/^if \(typeof module[^\n]*\n?/m, "");
  // titoli: nome breve; se due prodotti hanno lo stesso nome breve, si aggiunge il codice modello
  const { nomeBreve } = require("./normalizza");
  const nb = {}, cnt = {};
  for (const it of items.filter(x => !x.extra)) { nb[it.id] = nomeBreve(it.n); cnt[nb[it.id]] = (cnt[nb[it.id]] || 0) + 1; }
  const TIT = {};
  for (const it of items.filter(x => !x.extra)) if (cnt[nb[it.id]] > 1) TIT[it.id] = nomeBreve(it.n, 40) + (it.code ? " " + it.code : "");
  const tdup = {}; for (const it of items.filter(x => !x.extra)) { const t = TIT[it.id] || nb[it.id]; tdup[t] = (tdup[t] || 0) + 1; }
  const restano = Object.entries(tdup).filter(([, v]) => v > 1);
  for (const it of items.filter(x => !x.extra)) { const t = TIT[it.id] || nb[it.id]; if (tdup[t] > 1) TIT[it.id] = t + " (" + it.id.slice(-12) + ")"; }
  console.log("titoli con codice aggiunto:", Object.keys(TIT).length, "- ancora uguali dopo il codice (risolti con l'id):", restano.length);
  const SP = "const SLUG_SPECIALI=" + JSON.stringify(speciali) + ";\nfunction slugProdotto(id){return SLUG_SPECIALI[id]||normalizza(id)}\n";
  fs.writeFileSync(path.join(__dirname, "titoli.json"), JSON.stringify(TIT));   // solo per la costruzione delle pagine
  const head = "// GENERATO da tools/slug/genera.js: non modificare a mano.\n";
  fs.writeFileSync(path.join(__dirname, "..", "..", "src", "slug.js"), head + code + SP);
  fs.writeFileSync(path.join(__dirname, "..", "..", "functions", "_slug.js"), head + code + SP + "export { slugProdotto, normalizza, SLUG_SPECIALI };\n");
}
if (process.argv.includes("--esempi")) { const k = Object.keys(mappa); for (let i = 0; i < k.length; i += Math.floor(k.length / 25)) console.log(k[i], "\n   →", mappa[k[i]]); }
