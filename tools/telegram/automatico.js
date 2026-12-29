// 29/12/2026: messaggio automatico delle 18:30, quando in programmati.json non c'è niente per oggi ("tutto automatizzato", Maurizio).
// 1) codici HONOR nuovi  2) il calo di prezzo più forte e VERO di oggi  3) niente: meglio zitti che un'offerta finta.
"use strict";
const fs = require("fs"), path = require("path"), F = path.join(__dirname, "auto-inviati.json");
const { normalizza } = require("../slug/normalizza"), { PZ, fotoDi, esc, euro, nomeCorto } = require("./comune");
const ROOT = path.join(__dirname, "..", ".."), SP = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/slug/mappa-speciali.json"), "utf8"));
const S = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, "utf8")) : { offerte: {}, honor: "" };
const tot = o => o.v + (o.sp || 0), med = a => { a = [...a].sort((x, y) => x - y); const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2 };
const NOMI = {}; for (const f of fs.readdirSync(path.join(ROOT, "public/data/cat"))) for (const x of JSON.parse(fs.readFileSync(path.join(ROOT, "public/data/cat", f), "utf8"))) NOMI[x.id] = x.n;
const ORA = Date.now(), fresca = o => o.t && ORA - Date.parse(o.t + "Z") < 12 * 36e5;
const piatto = s => String(s).toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, " ").trim(), unito = s => piatto(s).replace(/ /g, "");
// ogni parola con un numero nel nome (S25, A36, 600...) deve stare nel titolo dell'annuncio, e le parole che cambiano modello devono combaciare
const VAR = ["pro", "plus", "ultra", "max", "lite", "fe", "mini", "smart", "fusion", "neo", "power", "edge", "air"];
const giusto = (n, ti) => { if (!ti || /ricondizionat|usato|cover|custodia|ricambio|vetro|pellicola|rigenerat/i.test(ti)) return false; const a = piatto(n).split(" "), b = piatto(ti).split(" "), u = unito(ti);
  return a.filter(w => /\d/.test(w)).every(w => u.includes(w)) && VAR.every(w => a.includes(w) === b.includes(w)) };

function honor() {
  const C = {}; for (const [k, x] of Object.entries(PZ)) for (const o of x.o || []) if (k.startsWith("scheda:") && o.hc && fresca(o) && (!o.hf || Date.parse(o.hf) > ORA + 864e5)) C[k.slice(7)] = o;
  const L = Object.entries(C).sort((a, b) => (b[1].v - b[1].hv) - (a[1].v - a[1].hv)); if (L.length < 3) return null;
  const F1 = [...new Set(L.map(([, o]) => o.hc + "|" + (o.hf || "")))].sort(), noti = S.honor.split(","), firma = F1.join(","); if (!F1.some(c => !noti.includes(c))) return null;   // solo se c'è un codice (o una scadenza) mai annunciato
  const visti = new Set(), top = L.filter(([id]) => { const n = piatto(NOMI[id] || ""); return n && !visti.has(n) && visti.add(n) }).slice(0, 3), sc = L.map(([, o]) => o.hf).filter(Boolean).sort()[0];
  return { titolo: "Nuovi codici sconto HONOR", foto: fotoDi("scheda:" + top[0][0]), url: "https://kualphone.com/come-scegliere/codice-sconto-honor/", tasto: "Tutti i codici HONOR",
    testo: top.map(([id, o]) => `${nomeCorto(NOMI[id])}: ${euro(o.hv)} con ${o.hc}, invece di ${euro(o.v)}`).join("\n") + `\n\nNella pagina trovi tutti i codici e il prezzo degli altri negozi: a volte costano meno anche senza codice.` + (sc ? ` I primi scadono il ${new Date(sc).toLocaleDateString("it-IT", { day: "numeric", month: "long" })}.` : ""),
    segna: () => { S.honor = firma } };
}
function calo() {
  const L = [];
  for (const [k, x] of Object.entries(PZ)) {
    const id = k.slice(7), n = NOMI[id], h = x.h || [];
    if (!k.startsWith("scheda:") || !n || h.length < 8 || ORA - Date.parse(S.offerte[id] || 0) < 30 * 864e5) continue;
    const O = (x.o || []).filter(o => o.it !== false && o.s !== "AliExpress" && fresca(o)).sort((a, b) => tot(a) - tot(b)), o = O[0];
    if (new Set(O.map(y => y.s)).size < 3 || !giusto(n, o.ti)) continue;
    const p = tot(o), solito = med(h.slice(-8, -1)), giu = 1 - p / solito;
    // calo tra 7% e 35% sul prezzo solito, nessun negozio troppo lontano (di norma è un modello sbagliato), non sceso solo rispetto a un picco
    if (p < 60 || giu < .07 || giu > .35 || p < tot(O[1]) * .8 || p > med(h.slice(0, -1)) * .95) continue;
    L.push({ id, n, o, p, solito, giu, altro: O.find(y => y.s !== o.s), gg: Math.min(7, h.length - 1) });
  }
  L.sort((a, b) => b.giu - a.giu);
  for (const x of L) { const foto = fotoDi("scheda:" + x.id); if (!foto.length) continue;
    return { titolo: `${nomeCorto(x.n)} è sceso a ${euro(x.p)}`, foto, url: `https://kualphone.com/prodotto/${SP[x.id] || normalizza(x.id)}/`, tasto: "Confronta tutti i prezzi",
      testo: `Oggi è il prezzo più basso tra i negozi che controlliamo: ${x.o.s}${x.o.sp ? ", consegna inclusa" : ""}.\nNegli ultimi ${x.gg} giorni di solito partiva da circa ${euro(Math.round(x.solito))}.\nSubito dopo: ${x.altro.s}, ${euro(tot(x.altro))}.\n\nPrezzo controllato oggi, può cambiare: guarda sempre il totale prima di pagare.`,
      segna: () => { S.offerte[x.id] = new Date().toISOString().slice(0, 10) } }; }
  return null;
}
module.exports = { scegli: () => honor() || calo(), salva: () => fs.writeFileSync(F, JSON.stringify(S, null, 1)), honor, calo, S };
if (require.main === module) {   // prova: node tools/telegram/automatico.js [quanti]
  for (let i = 0, n = +(process.argv[2] || 3); i < n; i++) { const m = i ? calo() : honor() || calo(); if (!m) { console.log("niente"); break } console.log(`${m.titolo}\n${m.testo}\n${m.url}\n${m.foto[0]}\n---`); m.segna(); }
}
