// Elenco leggero dei prodotti con prezzo per il bot Telegram: public/data/tg.json = [[codice, pagina, nome, totale più basso, negozio, n. negozi], ...]
// Il codice (FNV-1a della chiave) sta nei link t.me/<bot>?start=a_<codice>_<soglia>. Stessa formula in src/prototipo.html (tgCod).
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..", "..");
const { normalizza } = require("../slug/normalizza"), SP = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/slug/mappa-speciali.json"), "utf8"));
const cod = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return (h >>> 0).toString(36) };
function crea() {
  const t = fs.readFileSync(path.join(ROOT, "public/data/prezzi.js"), "utf8"), P = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)).p || {};
  const nomi = {}, D = path.join(ROOT, "public/data/cat"), out = [], visti = {};
  for (const f of fs.readdirSync(D)) for (const x of JSON.parse(fs.readFileSync(path.join(D, f), "utf8"))) nomi[x.id] = x.n;
  for (const [k, v] of Object.entries(P)) {
    if (!k.startsWith("scheda:")) continue;
    const id = k.slice(7), n = nomi[id], o = (v.o || []).filter(x => x.v > 0 && !/amazon/i.test(x.s)).map(x => [Math.round((x.v + (x.sp || 0)) * 100) / 100, x.s]).sort((a, b) => a[0] - b[0]);
    if (!n || !o.length) continue;
    const c = cod(k); if (visti[c]) { console.log("Bot: codice doppio, salto", id); continue } visti[c] = 1;
    out.push([c, "/prodotto/" + (SP[id] || normalizza(id)) + "/", String(n).replace(/\s+/g, " ").trim().slice(0, 90), o[0][0], o[0][1], new Set(o.map(x => x[1])).size]);
  }
  fs.writeFileSync(path.join(ROOT, "public/data/tg.json"), JSON.stringify(out));
  console.log("Bot Telegram: prodotti nell'elenco", out.length);
}
module.exports = { crea, cod };
if (require.main === module) crea();
