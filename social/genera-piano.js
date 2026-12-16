// Genera il piano post social (27/12/2026 -> 25/01/2027) SOLO con prodotti che hanno un prezzo vero in public/data/prezzi.js.
// Uso: node social/genera-piano.js  -> scrive social/piano-post.json (poi i post vanno programmati con Metricool, brand 8102838)
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const { normalizza } = require("../tools/slug/normalizza"), SP = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/slug/mappa-speciali.json"), "utf8"));
const slug = id => SP[id] || normalizza(id);
const t = fs.readFileSync(path.join(ROOT, "public/data/prezzi.js"), "utf8"), P = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)).p;
const CAT = { telefoni: ["📱", "Smartphone"], smartwatch: ["⌚", "Smartwatch"], cuffie: ["🎧", "Cuffie"], tablet: ["🧩", "Tablet"], monitor: ["🖥️", "Monitor"], aspirapolvere: ["🧹", "Aspirapolvere"], altoparlanti: ["🔊", "Altoparlanti"], console: ["🎮", "Console"], fotocamere: ["📷", "Fotocamere"] };
const PRI = [/diagonale schermo|diagonale del display/i, /capacità della ram|^ram|memoria interna/i, /capacità (della )?batteria|autonomia/i, /processore|chipset/i, /fotocamera|megapixel/i, /risoluzione/i, /potenza|capacità/i];
const scegli = hl => { const o = [], u = new Set(); for (const re of PRI) { const i = hl.findIndex((x, j) => !u.has(j) && re.test(x[0])); if (i >= 0) { u.add(i); o.push(hl[i]) } if (o.length >= 3) break } return o };
const eur = v => v.toFixed(2).replace(".", ",").replace(",00", "") + " €";
const foto = img => !img ? null : img[0] === "~" ? "https://images.icecat.biz/img/" + img.slice(1) : /^https?:/.test(img) ? img : null;
const pulisci = n => String(n).replace(/ Smartphone AI| Enterprise Edition|, Android \d+,?/gi, "").replace(/[,;:\s]+$/, "").replace(/\s*[-–]\s*$/, "").replace(/\s+/g, " ").trim();
const tutti = {};
for (const k of Object.keys(CAT)) {
  const f = path.join(ROOT, "public/data/cat", k + ".json"); if (!fs.existsSync(f)) continue;
  tutti[k] = JSON.parse(fs.readFileSync(f, "utf8")).map(p => { const e = P["scheda:" + p.id]; if (!e || !e.o || !e.o.length || !foto(p.img) || !p.hl || p.hl.length < 3) return null;
    const o = e.o.filter(x => x.v > 0 && !/amazon/i.test(x.s)).sort((a, b) => (a.v + (a.sp || 0)) - (b.v + (b.sp || 0)))[0]; if (!o) return null;
    return { k, id: p.id, n: pulisci(p.n), b: p.b, foto: foto(p.img), hl: scegli(p.hl), o, url: `https://kualphone.com/prodotto/${slug(p.id)}/`, y: p.y || 0 } }).filter(Boolean).filter(x => x.n.length >= 8 && (x.n.match(/\(/g) || []).length === (x.n.match(/\)/g) || []).length && !/^\S+ \d+$/.test(x.n))
    .sort((a, b) => b.y - a.y || b.o.v - a.o.v);
}
const dt = o => { const d = o.t ? new Date(o.t) : new Date("2026-12-16"); return d.getDate() + "/" + (d.getMonth() + 1) };
const card = id => `https://kualphone.com/social/cards/${id}.jpg`;
const riga = x => `${CAT[x.k][0]} ${x.n}\n💶 da ${eur(x.o.v + (x.o.sp || 0))} su ${x.o.s}${x.o.sp ? " (spedizione inclusa)" : ""} · visto il ${dt(x.o)}\n${x.hl.map(([a, b]) => "• " + (l => l[0].toUpperCase() + l.slice(1))(a.replace(/^Dimensioni diagonale schermo/i, "Schermo").replace(/^Capacità (della )?/i, "")) + ": " + b).join("\n")}`;
const tag = x => "#" + (x.b || "").toLowerCase().replace(/[^a-z0-9]/g, "") + " #" + CAT[x.k][1].toLowerCase() + " #offerte #kualphone";
const ORDINE = ["telefoni", "telefoni", "smartwatch", "telefoni", "cuffie", "tablet", "telefoni", "monitor", "altoparlanti", "telefoni", "aspirapolvere", "console", "fotocamere", "cuffie"];
const usati = new Set(), prendi = (k, brand) => { const L = tutti[k] || []; const x = L.find(p => !usati.has(p.id) && (!brand || p.b !== brand)) || L.find(p => !usati.has(p.id)); if (x) usati.add(x.id); return x };
const piano = []; let ultimoBrand = "";
for (let d = 0; d < 30; d++) {
  const data = new Date(Date.UTC(2026, 11, 27 + d)), iso = data.toISOString().slice(0, 10), wd = data.getUTCDay();
  const x = prendi(ORDINE[d % ORDINE.length], ultimoBrand) || prendi("telefoni"); if (!x) continue; ultimoBrand = x.b;
  piano.push({ rete: "instagram", tipo: "POST", quando: iso + "T19:00:00", prodotti: [x.id], url: x.url, media: [card(x.id)],
    testo: `${riga(x)}\n\n👉 Tutti i negozi e i prezzi: link in bio (kualphone.com)\n📲 Offerte ogni giorno su Telegram: t.me/kualphoneofferte\nIl prezzo può cambiare: controlla sempre la scheda aggiornata.\n\n${tag(x)}` });
  if (d % 2 === 0) piano.push({ rete: "facebook", tipo: "POST", quando: iso + "T20:00:00", prodotti: [x.id], url: x.url, media: [card(x.id)],
    testo: `${riga(x)}\n\n👉 Scheda completa e confronto prezzi: ${x.url}\n📲 Offerte ogni giorno su Telegram: https://t.me/kualphoneofferte\nIl prezzo può cambiare: controlla sempre la scheda aggiornata.` });
  if (wd === 3 || wd === 0) { // mercoledì e domenica: carosello "5 con prezzo vero" (a rotazione di categoria)
    const kc = ["telefoni", "cuffie", "smartwatch", "monitor", "aspirapolvere", "altoparlanti"][(Math.floor(d / 3)) % 6];
    const L = (tutti[kc] || []).filter(p => !usati.has(p.id)).slice(0, 5).sort((a, b) => a.o.v - b.o.v);
    if (L.length >= 3) { L.forEach(p => usati.add(p.id));
      piano.push({ rete: "instagram", tipo: "CAROSELLO", quando: iso + "T12:30:00", prodotti: L.map(p => p.id), url: "https://kualphone.com", media: L.map(p => card(p.id)),
        testo: `${CAT[kc][0]} ${L.length} ${CAT[kc][1].toLowerCase()} con prezzo vero, dal più basso 👇\n\n${L.map((p, i) => `${i + 1}. ${p.n}: da ${eur(p.o.v + (p.o.sp || 0))} su ${p.o.s}`).join("\n")}\n\nPrezzi visti il ${dt(L[0].o)}: possono cambiare. Schede e confronto: link in bio (kualphone.com)\n📲 Telegram: t.me/kualphoneofferte\n\n#${CAT[kc][1].toLowerCase()} #offerte #risparmiare #kualphone` }) }
  }
}
fs.writeFileSync(path.join(__dirname, "piano-post.json"), JSON.stringify(piano, null, 1));
console.log(piano.length, "post:", piano.filter(x => x.rete === "instagram" && x.tipo === "POST").length, "IG,", piano.filter(x => x.tipo === "CAROSELLO").length, "caroselli,", piano.filter(x => x.rete === "facebook").length, "FB");
