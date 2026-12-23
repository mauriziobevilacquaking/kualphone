// Esplora Kelkoo (solo lettura, non cambia nessun file): serve a capire perché alcune liste del sito hanno pochi prodotti.
// 1) trova l'ID di categoria Kelkoo di tablet, console e altri prodotti cercandoli per nome;
// 2) per ogni categoria già usata da feed-kelkoo.js conta offerte, negozi, condizione e quante passano i filtri.
// Uso: KELKOO_TOKEN=... node tools/prezzi/kelkoo-esplora.js   (gira nel workflow "Prova Kelkoo")
"use strict";
const T = process.env.KELKOO_TOKEN;
if (!T) { console.log("manca KELKOO_TOKEN"); process.exit(0); }
const H = { headers: { Authorization: "Bearer " + T, "Accept-Encoding": "gzip" } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const top = (m, n = 15) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => k + ":" + v).join(", ");
const inc = (m, k) => m.set(k, (m.get(k) || 0) + 1);

const DOMANDE = {
  tablet: ["ipad", "galaxy tab", "redmi pad", "lenovo tab", "tablet android", "xiaomi pad"],
  console: ["playstation 5", "ps5 console", "xbox series x", "xbox series s", "nintendo switch 2", "nintendo switch oled", "steam deck", "rog ally"],
  telefoni: ["iphone 17", "galaxy s25", "redmi note 15", "pixel 10"],
  ebook: ["kindle"], climatizzatori: ["climatizzatore inverter"], stampanti: ["stampante multifunzione"],
};

(async () => {
  const { CATEG, scarica, NOTI } = require("./feed-kelkoo.js");
  if (process.env.SIM) {   // quanti prodotti perdiamo con la regola "grande negozio o 2 negozi", per categoria e per negozio
    const { out } = await scarica(), C = {};
    for (const o of out) { const c = (C[o._c] ||= new Map()); (c.get(o._e) || c.set(o._e, new Set()).get(o._e)).add(o.merchant.name); }
    for (const [c, m] of Object.entries(C)) { let ok = 0; const solo = new Map(); for (const s of m.values()) { if ([...s].some(x => NOTI.has(x)) || s.size >= 2) ok++; else inc(solo, [...s][0]); }
      console.log(`${c}: codici ${m.size}, tenuti ${ok}, persi (un solo negozio piccolo) ${m.size - ok}: ${top(solo, 12)}`); }
    return;
  }
  const noti = new Set(Object.values(CATEG).flat().map(String));
  console.log("=== 1) categorie Kelkoo trovate cercando per nome");
  for (const [sez, qq] of Object.entries(DOMANDE)) {
    const cat = new Map(), nomi = new Map();
    for (const q of qq) {
      try {
        const r = await fetch("https://api.kelkoogroup.net/publisher/shopping/v2/search/offers?" + new URLSearchParams({ country: "it", fieldsAlias: "all", query: q, pageSize: "50" }), H);
        if (!r.ok) { console.log(sez, q, "errore", r.status, (await r.text()).slice(0, 200)); continue; }
        const j = await r.json();
        for (const o of j.offers || []) { const id = String(o.category && o.category.id || "?"); inc(cat, id); if (!nomi.has(id)) nomi.set(id, (o.category && o.category.name) || ""); }
      } catch (e) { console.log(sez, q, e.message); }
      await sleep(400);
    }
    console.log(sez + ":", [...cat.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id, n]) => `${id} "${nomi.get(id)}" x${n}${noti.has(id) ? " (già usata)" : ""}`).join(" | "));
  }
  console.log("=== 2) cosa c'è nelle categorie usate dal catalogo");
  const PROVA = (process.env.CAT || "").split(",").filter(Boolean);
  const elenco = Object.entries(CATEG).flatMap(([c, ids]) => ids.map(id => [c, String(id)])).concat(PROVA.map(id => ["prova", id]));
  for (const [c, id] of elenco) {
    let L = null;
    try { const r = await fetch("https://api.kelkoogroup.net/publisher/shopping/v2/feeds/offers?country=it&format=json&fieldsAlias=all&categoryId=" + id, { ...H, signal: AbortSignal.timeout(180000) }); if (r.ok) L = await r.json(); else console.log(c, id, "errore", r.status); } catch (e) { console.log(c, id, e.message); }
    if (!L) continue;
    const neg = new Map(), cond = new Map(), disp = new Map(), sub = new Map(); let ean = 0;
    for (const o of L) { inc(neg, o.merchant && o.merchant.name || "?"); inc(cond, o.condition || "?"); inc(disp, o.availabilityStatus || "?"); inc(sub, ((o.merchantProvidedCategory || "").split(">").slice(-1)[0] || "").trim().slice(0, 40)); if ((o.code && (o.code.ean || o.code.gtin))) ean++; }
    console.log(`--- ${c} ${id} "${L[0] && L[0].category && L[0].category.name || ""}": offerte ${L.length}, con codice a barre ${ean}`);
    console.log("   negozi:", top(neg, 25));
    console.log("   condizione:", top(cond), "| disponibilità:", top(disp));
    console.log("   sottocategorie dei negozi:", top(sub, 12));
    if (c === "prova" || c === "telefoni" || c === "tablet") console.log("   esempi:", L.slice(0, 8).map(o => o.merchant.name + " · " + String(o.title).slice(0, 60)).join(" || "));
  }
})();
