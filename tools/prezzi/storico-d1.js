// Dopo ogni giro prezzi manda a D1 il prezzo minimo di oggi di ogni prodotto (se i segreti ci sono; altrimenti salta).
// Segreti GitHub: STORICO_KEY (uguale a quello messo su Cloudflare Pages), STORICO_URL (es. https://kualphone.com/api/storico).
"use strict";
const fs = require("fs"), path = require("path");
const { STORICO_KEY: key, STORICO_URL: url } = process.env;
if (!key || !url) { console.log("Storico D1: segreti mancanti, salto"); process.exit(0); }
const s = fs.readFileSync(path.join(__dirname, "..", "..", "public", "data", "prezzi.js"), "utf8");
const j = JSON.parse(s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1));
const r = Object.entries(j.p).map(([k, v]) => [k, Math.min(...v.o.map(o => o.v + (o.sp || 0))), v.o.length]).filter(x => x[1] > 0);
(async () => {
  const g = new Date().toISOString().slice(0, 10);
  for (let i = 0; i < r.length; i += 1000) {
    const x = await fetch(url, { method: "POST", headers: { "x-storico-key": key, "content-type": "application/json" }, body: JSON.stringify({ g, r: r.slice(i, i + 1000) }) });
    console.log("Storico D1:", x.status, await x.text());
    if (!x.ok) process.exit(0);   // mai bloccare il giro prezzi per lo storico
  }
})();
