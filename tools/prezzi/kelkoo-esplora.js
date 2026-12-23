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
  if (process.env.RIC) {   // ricondizionati: quanti ce ne sono, quali filtri li tolgono, quali modelli non si abbinano
    const F = require("./feed-kelkoo.js"), P = F.leggiP(), perMod = new Map();
    for (const [id, p] of Object.entries(P)) if (/^(telefoni|tablet|smartwatch)$/.test(p.c)) { const m = F.modello({ title: p.n }, p.b, p.c); if (m) perMod.set(p.c + "|" + F.chiave(p.b + " " + m), id); }
    for (const [c, id] of [["telefoni", 100020213], ["portatili", 113501], ["smartwatch", 100570713]]) {
      const r = await fetch("https://api.kelkoogroup.net/publisher/shopping/v2/feeds/offers?country=it&format=json&fieldsAlias=all&categoryId=" + id, { ...H, signal: AbortSignal.timeout(180000) }); const L = await r.json();
      const why = new Map(), neg = new Map(), nomod = new Map(), esempi = []; let ok = 0;
      for (const o of L) { if (o.condition !== "refurbished") continue; inc(neg, o.merchant && o.merchant.name);
        if (!F.RICNEG.has(o.merchant && o.merchant.name)) { inc(why, "negozio non in lista"); continue; }
        if (!/^(in_stock|stock_on_order|available_on_order)$/.test(o.availabilityStatus || "")) { inc(why, "disponibilità " + o.availabilityStatus); continue; }
        if (F.USATO.test(o.title || "")) { inc(why, "usato"); continue; }
        if (F.NOTIT_R.test(F.pulito(o.title))) { inc(why, "titolo escluso: " + (F.pulito(o.title).match(F.NOTIT_R) || [""])[0]); continue; }
        o._c = c; const sc = F.SEZ(o); if (!/^(telefoni|tablet|smartwatch)$/.test(sc)) { inc(why, "sezione " + sc); continue; }
        if (!(o.price >= F.MINP[sc])) { inc(why, "prezzo basso"); continue; }
        o.title = F.senzaRic(o.title); const b = F.marca(o.brand && o.brand.name, o.title), m = b && F.modello(o, b, sc); if (!m) { inc(why, "modello non letto"); if (esempi.length < 15) esempi.push("NOMOD " + o.title); continue; }
        const k = sc + "|" + F.chiave(b + " " + m), id = perMod.get(k) || perMod.get(F.senzaRete(k)) || perMod.get(F.senzaRete(k) + "5g") || perMod.get(F.senzaRete(k) + "4g");
        if (!id) { inc(nomod, b + " " + m); inc(why, "scheda mancante"); continue; } ok++; }
      console.log(`--- ${c}: ricondizionati per negozio: ${top(neg)}\n   abbinati ${ok} | scartati: ${top(why, 20)}\n   modelli senza scheda: ${top(nomod, 40)}\n   ${esempi.join("\n   ")}`);
    }
    return;
  }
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
