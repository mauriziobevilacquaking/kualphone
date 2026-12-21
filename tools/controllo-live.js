// Controllo dopo la pubblicazione, sul sito vero, come un browser normale.
// Prova: 1) N vecchie /scheda/ → 301 in un salto alla pagina giusta che risponde 200;
//        2) N pagine della sitemap → 200, senza noindex; 3) /api/storico risponde.
// Se kualphone.com risponde 403 (protezione anti-robot di Cloudflare verso i server di GitHub), ripete su kualphone.pages.dev
// (stessa pubblicazione, stessi file) e lo scrive nel risultato. Uso: node tools/controllo-live.js [N]
"use strict";
const fs = require("fs"), path = require("path");
const N = +process.argv[2] || 50;
const UA = { "user-agent": "Mozilla/5.0 (Linux; Android 14; CPH2629) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36", "accept": "text/html,application/xhtml+xml,*/*;q=0.8", "accept-language": "it-IT,it;q=0.9" };
const D = path.join(__dirname, "..", "public", "data");
const ids = [], negozi = []; for (const c of JSON.parse(fs.readFileSync(path.join(D, "catalogo.json"), "utf8")).cats) for (const t of JSON.parse(fs.readFileSync(path.join(D, "cat", c.k + ".json"), "utf8"))) if (t.fd) negozi.push(t.id); else ids.push(t.id);
const mappa = JSON.parse(fs.readFileSync(path.join(__dirname, "slug", "mappa-completa.json"), "utf8"));
const step = Math.max(1, Math.floor(ids.length / N)), campione = ids.filter((_, i) => i % step === 0).slice(0, N);
const sm = fs.readdirSync(path.join(__dirname, "..", "public")).filter(f => /^sitemap-.*\.xml$/.test(f)).flatMap(f => (fs.readFileSync(path.join(__dirname, "..", "public", f), "utf8").match(/<loc>[^<]+/g) || []).map(x => new URL(x.slice(5)).pathname));
const smc = sm.filter((_, i) => i % Math.max(1, Math.floor(sm.length / 20)) === 0).slice(0, 20);
async function prova(base) {
  const err = []; let f403 = 0;
  for (const id of campione) {
    const r = await fetch(`${base}/scheda/${id}/`, { redirect: "manual", headers: UA });
    if (r.status === 403) { f403++; continue; }
    const loc = new URL(r.headers.get("location") || "/", base).pathname, exp = "/prodotto/" + (mappa[id] || id) + "/";
    if (r.status !== 301 || loc !== exp) { err.push(`/scheda/${id}/ → ${r.status} ${loc}`); continue; }
    const r2 = await fetch(base + loc, { redirect: "manual", headers: UA });
    if (r2.status !== 200) err.push(`${loc} → ${r2.status}`);
  }
  for (const u of smc) {
    const r = await fetch(base + u, { redirect: "manual", headers: UA });
    if (r.status === 403) { f403++; continue; }
    const h = r.status === 200 ? await r.text() : "";
    if (r.status !== 200) err.push(`${u} → ${r.status}`); else if (/<meta name="robots" content="[^"]*noindex/.test(h)) err.push(`${u} in sitemap ma noindex`);
  }
  // schede nate dai negozi: la pagina la prepara functions/prodotto/[[path]].js, deve avere il suo codice, il titolo e almeno un prezzo
  const neg = negozi.filter((_, i) => i % Math.max(1, Math.floor(negozi.length / 30)) === 0).slice(0, 30);
  for (const id of neg) {
    const r = await fetch(`${base}/prodotto/${id}/`, { redirect: "manual", headers: UA });
    if (r.status === 403) { f403++; continue; }
    const h = r.status === 200 ? await r.text() : "";
    if (r.status !== 200 || !h.includes(`name="kp-id" content="${id}"`) || !/"@type":"AggregateOffer"/.test(h) || !/<h1>/.test(h)) err.push(`/prodotto/${id}/ → ${r.status} pagina incompleta`);
  }
  const a = await fetch(base + "/api/storico?k=scheda:samsung-galaxy-a57-5g", { headers: UA });
  if (a.status === 403) f403++; else if (a.status !== 200) err.push("/api/storico → " + a.status);
  return { base, provate: campione.length * 2 + smc.length + neg.length + 1, errori: err, bloccate_403: f403 };
}
(async () => {
  let r = await prova("https://kualphone.com"), out = [r];
  if (r.bloccate_403) out.push(await prova("https://kualphone.pages.dev"));
  for (const x of out) console.log(`${x.base}: provate ${x.provate}, errori ${x.errori.length}, risposte 403 ${x.bloccate_403}`), x.errori.slice(0, 15).forEach(e => console.log("  " + e));
  const fin = out[out.length - 1];
  if (fin.errori.length || fin.bloccate_403) process.exit(1);
  console.log("ESITO: OK" + (out.length > 1 ? " (kualphone.com blocca i server GitHub con 403: provato sulla stessa pubblicazione su kualphone.pages.dev)" : ""));
})();
