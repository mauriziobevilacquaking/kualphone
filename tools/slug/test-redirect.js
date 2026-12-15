// Prova TUTTE le vecchie URL /scheda/ contro un sito (anteprima o locale): 301, un solo salto, destinazione 200.
// Uso: node tools/slug/test-redirect.js https://migrazione.kualphone.pages.dev   (esce con errore se qualcosa non va)
"use strict";
const fs = require("fs"), path = require("path");
const BASE = (process.argv[2] || "").replace(/\/$/, "");
if (!BASE) { console.error("manca l'indirizzo del sito"); process.exit(2); }
const D = path.join(__dirname, "..", "..", "public", "data");
let ids = [];
for (const c of JSON.parse(fs.readFileSync(path.join(D, "catalogo.json"), "utf8")).cats)
  for (const t of JSON.parse(fs.readFileSync(path.join(D, "cat", c.k + ".json"), "utf8"))) ids.push(t.id);
if (process.env.CAMPIONE) { const n = +process.env.CAMPIONE, st = Math.max(1, Math.floor(ids.length / n)); ids = ids.filter((_, k) => k % st === 0).slice(0, n); }
const atteso = JSON.parse(fs.readFileSync(path.join(__dirname, "mappa-completa.json"), "utf8"));
const errori = [], C = +process.env.CONC || 24;
let i = 0, fatti = 0;
async function uno(id) {
  const r = await fetch(`${BASE}/scheda/${id}/`, { redirect: "manual" });
  const loc = r.headers.get("location") || "";
  if (r.status !== 301) return errori.push([id, "stato " + r.status]);
  const dest = new URL(loc, BASE);
  const exp = "/prodotto/" + (atteso[id] || id) + "/";
  if (dest.pathname !== exp) return errori.push([id, "va a " + dest.pathname + " invece di " + exp]);
  const r2 = await fetch(dest, { redirect: "manual" });
  if (r2.status !== 200) errori.push([id, "destinazione " + r2.status + (r2.status >= 300 && r2.status < 400 ? " (catena)" : "")]);
}
(async () => {
  await Promise.all(Array.from({ length: C }, async () => { while (i < ids.length) { const id = ids[i++]; try { await uno(id); } catch (e) { errori.push([id, e.message]); } if (++fatti % 500 === 0) console.log(fatti, "/", ids.length); } }));
  // pagine guida
  for (const [a, b] of [["/guida/", "/guide/"], ["/aiuto/tv/", "/guide/tv/"]]) { const r = await fetch(BASE + a, { redirect: "manual" }); const l = new URL(r.headers.get("location") || "/", BASE).pathname; if (r.status !== 301 || l !== b) errori.push([a, r.status + " " + l]); }
  console.log("provate:", ids.length, "errori:", errori.length); if (errori.length) { console.log(errori.slice(0, 30)); process.exit(1); }
})();
