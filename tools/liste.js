// Prepara gli elenchi delle pagine nuove: /migliori/<categoria>/, /offerte/<categoria>/, /marca/<marca>/, /confronti-popolari/.
// Scrive public/data/liste.json. Si lancia da solo all'inizio di prerender.js. Nessuna rete: legge solo i file del catalogo.
// Regole (scritte anche nelle pagine):
//  - "migliori" = i 12 modelli più recenti con foto e scheda completa (anno, poi numero di caratteristiche note). Il punteggio qualità-prezzo si aggiunge quando ci sono prezzi e storico veri.
//  - "offerte" = solo prodotti con un'offerta vera in questo momento (prezzi.js o prezzo dei negozi nell'elenco), al massimo 80 per categoria; la pagina li ordina per costo totale.
//  - "marca" = solo marche con almeno 8 modelli in catalogo.
"use strict";
const fs = require("fs"), path = require("path");
const D = path.join(__dirname, "..", "public", "data");
const cats = JSON.parse(fs.readFileSync(path.join(D, "catalogo.json"), "utf8")).cats;
let pz = { p: {} }; try { const s = fs.readFileSync(path.join(D, "prezzi.js"), "utf8"); pz = JSON.parse(s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1)); } catch (e) {}
const slim = t => ({ id: t.id, n: t.n, b: t.b, img: t.img, y: t.y || 0, hl: (t.hl || []).slice(0, 3), ...(t.pv ? { pv: t.pv } : {}) });
const cali = [];
const out = { migliori: {}, offerte: {}, marche: {}, confronti: [] };
const brand = {};
for (const c of cats) {
  const L = JSON.parse(fs.readFileSync(path.join(D, "cat", c.k + ".json"), "utf8"));
  const score = t => (t.y || 0) * 1000 + Object.keys(t.f || {}).length;
  out.migliori[c.k] = L.filter(t => t.img).sort((a, b) => score(b) - score(a)).slice(0, 12).map(slim);
  // 23/12: contano anche i prodotti dei negozi (prezzo nell'elenco, campo pv): prima /offerte/ ne mostrava una minima parte.
  // Al massimo 80 per categoria, prima quelli venduti da più negozi (il file resta leggero).
  const nneg = t => { const e = pz.p["scheda:" + t.id]; return e && e.o.length ? new Set(e.o.map(o => o.s)).size : t.pv ? t.pv[1] || 1 : 0; };
  const off = L.filter(t => nneg(t) > 0);
  const offTop = off.filter(t => t.img).sort((a, b) => nneg(b) - nneg(a) || (b.y || 0) - (a.y || 0)).slice(0, 80);
  if (offTop.length) out.offerte[c.k] = offTop.map(slim);
  for (const t of off.filter(t => pz.p["scheda:" + t.id])) { const cv = pz.p["scheda:" + t.id].cv; if (cv) cali.push({ ...slim(t), cv }); }
  for (const t of L) { const b = (t.b || "").trim(); if (!b) continue; (brand[b] ||= { n: 0, cats: {}, top: [] }); brand[b].n++; brand[b].cats[c.k] = (brand[b].cats[c.k] || 0) + 1; brand[b].top.push(t); }
}
for (const [b, v] of Object.entries(brand)) {
  if (v.n < 8) continue;
  const slug = b.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!slug) continue;
  out.marche[slug] = { b, n: v.n, cats: v.cats, top: v.top.filter(t => t.img).sort((x, y) => (y.y || 0) - (x.y || 0)).slice(0, 12).map(slim) };
}
const cd = path.join(__dirname, "..", "public", "confronto");
if (fs.existsSync(cd)) out.confronti = [...new Set(fs.readdirSync(cd).filter(x => x.includes("-vs-")).map(x => x.split("-vs-").sort().join("-vs-")))].sort();
// 26/12: coppie dei telefoni di oggi (tools/confronti.js)
try { out.confronti = [...new Set(out.confronti.concat(JSON.parse(fs.readFileSync(path.join(D, "confronti.json"), "utf8")).c))].sort(); } catch (e) {}
out.cali = cali.sort((a, b) => b.cv.p - a.cv.p);
fs.writeFileSync(path.join(D, "liste.json"), JSON.stringify(out));
console.log("liste:", Object.keys(out.migliori).length, "categorie,", Object.keys(out.offerte).length, "con offerte,", Object.keys(out.marche).length, "marche,", out.confronti.length, "confronti");
