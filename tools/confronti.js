// Prepara i dati delle pagine /confronto/a-vs-b/ per i telefoni di oggi: public/data/confronti.json.
// Legge tools/confronti/telefoni.json (elenco e coppie scelte a mano) e le schede del catalogo. Nessuna rete, nessun dato inventato:
// quello che la scheda non dice resta vuoto e la pagina scrive "non indicato". Si lancia da solo da prerender.js.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), D = path.join(ROOT, "public/data"), OUT = path.join(D, "confronti.json");
const CF = JSON.parse(fs.readFileSync(path.join(__dirname, "confronti/telefoni.json"), "utf8"));
const src = fs.readFileSync(path.join(ROOT, "src/prototipo.html"), "utf8");
let old = { t: {} }; try { old = JSON.parse(fs.readFileSync(OUT, "utf8")); } catch (e) {}
const S = {}; for (const f of fs.readdirSync(path.join(D, "p"))) Object.assign(S, JSON.parse(fs.readFileSync(path.join(D, "p", f), "utf8")));
const num = s => { const m = String(s || "").replace(",", ".").match(/\d+(\.\d+)?/); return m ? +m[0] : undefined; };
function leggi(p) {
  const m = {}; for (const [, F] of p.sp || []) for (const [a, b] of F || []) if (!(a in m)) m[a] = String(b).trim();
  const g = (...k) => { for (const x of k) if (m[x]) return m[x]; }, f = p.f || {}, o = {};
  const inch = (g("Dimensioni diagonale schermo", "Dimensioni schermo") || "").match(/(\d+(?:[.,]\d+)?)"/);
  o.sc = inch ? num(inch[1]) : f.sc;
  const pan = g("Tipo di pannello", "Tipo di display", "Nome commerciale della tecnologia del display", "Tipo di schermo") || f.pan || ""; o.pan = /oled/i.test(pan) ? (/amoled/i.test(pan) ? "AMOLED" : "OLED") : /lcd|ips|tft/i.test(pan) ? "LCD" : undefined;
  o.hz = num((g("Tempo massimo di refresh", "Frequenza di aggiornamento") || "").replace(/^fino a /, "")) || f.hz || (p.b === "Apple" ? 60 : undefined);
  const fam = g("Famiglia processore") || "", mod = g("Modello del processore") || "", fr = num(g("Frequenza del processore turbo massima", "Frequenza del processore")), core = num(g("Numero di core del processore"));
  o.chip = g("Chip") || (mod && !/^\d{3}$/.test(mod) || /685/.test(mod) ? (mod.toLowerCase().includes(fam.split(" ").pop().toLowerCase()) ? fam.split(" ").slice(0, -1).join(" ") + " " + mod : fam + " " + mod).trim() : core && fr ? `${core} core fino a ${String(fr).replace(".", ",")} GHz` : undefined);
  o.ram = g("Capacità della RAM"); o.mem = g("Capacità memoria interna", "Capacità");
  if (p.manuale) {
    const c = Object.entries(m).filter(([k]) => /^Fotocamera posteriore/.test(k)).map(([, v]) => (v.match(/(\d+) MP/) || [])[1]).filter(Boolean);
    if (c.length) o.cam = c.join(" + ") + " MP"; o.front = (String(m["Fotocamera anteriore"] || "").match(/\d+ MP/) || [])[0]; o.vid = num(m["Riproduzione video"]);
    if (m["Resistenza ad acqua e polvere"]) o.ip = m["Resistenza ad acqua e polvere"];
    o.g = 5; o.wch = m["Ricarica wireless"] ? 1 : undefined; o.sd = 0;
  } else {
    const c = ["Risoluzione fotocamera posteriore (numerico)", "Risoluzione della seconda fotocamera posteriore (numerica)", "Risoluzione della terza fotocamera posteriore (numerica)", "Risoluzione della quarta fotocamera posteriore (numerica)"].map(k => num(m[k])).filter(Boolean);
    if (c.length) o.cam = c.map(x => String(x).replace(".", ",")).join(" + ") + " MP";
    const c2 = num(m["Risoluzione fotocamera frontale (numerico)"]); if (c2) o.front = String(c2).replace(".", ",") + " MP";
    o.bat = num(m["Capacità della batteria"]); o.ch = num(m["Potenza di ricarica richiesta (max)"]);
    o.ip = m["Codice di protezione internazionale (IP)"] || f.ip;
    const w = m["Carica wireless"]; o.wch = w === "Sì" ? 1 : w === "No" ? 0 : undefined;
    const sd = m["Tipi schede di memoria"]; o.sd = f.sd || /microsd/i.test(sd || "") ? 1 : /non support/i.test(sd || "") ? 0 : undefined;
    o.g = num(m["Generazione di reti mobili"]) || num(f.rete);
    if (f.jack) o.jack = 1;
  }
  o.esim = f.esim || /esim/i.test(m["Tipologia SIM card"] || "") ? 1 : undefined;
  o.w = num(g("Peso")) || f.peso;
  return o;
}
const T = {}, manca = [];
for (const [slug, c] of Object.entries(CF.telefoni)) {
  const p = S[c.id]; if (!p) { if (old.t[slug]) { T[slug] = old.t[slug]; } else manca.push(slug); continue; }
  const o = { ...leggi(p), ...(c.x || {}) }, fonte = o.fonte; delete o.fonte;
  T[slug] = { n: c.n, id: c.id, b: p.b, img: p.img || p.th || "", ...Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "")), ...(fonte ? { fo: fonte } : {}) };
  const vuoti = ["sc", "chip", "cam", "w"].filter(k => T[slug][k] === undefined); if (vuoti.length) { console.log("confronti: dati mancanti", slug, vuoti.join(",")); }
}
if (manca.length) console.log("confronti: schede non trovate, telefoni saltati:", manca.join(", "));
// coppie già trattate per esteso in una guida "Quale comprare": niente seconda pagina sullo stesso tema
const guide = [...src.slice(src.indexOf("const SFIDE={"), src.indexOf("const SFBY=")).matchAll(/^\s*p:(\[\[.*?\]\]),?$/gm)].map(x => [...x[1].matchAll(/\["([a-z0-9-]+)","/g)].map(y => y[1]));
const vecchi = new Set([...src.slice(src.indexOf("const D=["), src.indexOf("const COL=")).matchAll(/^\["([^"]+)"/gm)].map(x => x[1].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")));
const C = new Set(); let salt = 0;
for (const [a, L] of Object.entries(CF.coppie)) for (const b of L) {
  if (!T[a] || !T[b]) continue;
  if (guide.some(g => g.includes(T[a].id) && g.includes(T[b].id))) { salt++; continue; }
  C.add([a, b].sort().join("-vs-"));
}
// "solo it": pagine nuove, per ora fuori dalla sitemap delle lingue (tools/lang/i18n-build.py)
const nuove = [...C].filter(c => !c.split("-vs-").every(x => vecchi.has(x))).sort();
fs.writeFileSync(OUT, JSON.stringify({ t: T, c: [...C].sort(), nuove, no: CF.note || {} }));
console.log("confronti:", Object.keys(T).length, "telefoni,", C.size, "coppie (" + nuove.length + " nuove),", salt, "già coperte dalle guide,", guide.length, "guide lette");
