// Vetrina automatica sul canale Telegram: un prodotto alla volta, con scheda KualPhone e link Amazon.
// Prezzi: solo quelli VERI già controllati dal sito (prezzi.js, mai Amazon), con negozio e data. Nessun prezzo inventato.
// I prodotti con prezzo vero vanno per primi.
// Serve il secret TELEGRAM_BOT_TOKEN. Prova senza inviare: DRY=1 node tools/telegram/vetrina.js
"use strict";
const fs = require("fs"), path = require("path");
const { normalizza } = require("../slug/normalizza"), SLUG_SP = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "slug", "mappa-speciali.json"), "utf8"));
const slugProdotto = id => SLUG_SP[id] || normalizza(id);
const { PZ, fotoDi, esc, euro, nomeCorto, link, invia } = require("./comune");
const ROOT = path.join(__dirname, "..", "..");
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "config.json"), "utf8"));
const TOKEN = process.env.TELEGRAM_BOT_TOKEN, CHAT = process.env.TELEGRAM_CHAT || "@kualphoneofferte", DRY = !!process.env.DRY;
const N = +(process.env.VETRINA_N || 1), TAG = "kualphone-21";
const SENT_F = path.join(__dirname, "vetrina-inviati.json");
if (!TOKEN && !DRY) { console.log("Vetrina: token mancante, salto"); process.exit(0); }
if (cfg.demo && !DRY) { console.log("Vetrina: sito in Anteprima, non pubblico"); process.exit(0); }
const CATS = [["telefoni", "📱", "Smartphone"], ["tv", "📺", "TV"], ["tablet", "🧩", "Tablet"], ["cuffie", "🎧", "Cuffie"], ["smartwatch", "⌚", "Smartwatch"], ["monitor", "🖥️", "Monitor"], ["aspirapolvere", "🧹", "Aspirapolvere"], ["altoparlanti", "🔊", "Altoparlanti"]];
// solo prezzi controllati nelle ultime 48 ore, mai Amazon
const fresco = o => o.t && Date.now() - new Date(o.t).getTime() < 48 * 3600e3;
const offerte = id => ((PZ["scheda:" + id] || {}).o || []).filter(x => x.v > 0 && fresco(x) && !/amazon/i.test(x.s)).sort((a, b) => (a.v + (a.sp || 0)) - (b.v + (b.sp || 0)));
const migliore = id => offerte(id)[0];
const rd = f => JSON.parse(fs.readFileSync(f, "utf8"));
const sent = fs.existsSync(SENT_F) ? rd(SENT_F) : { visti: [], giro: 0 };
// caratteristiche più utili per chi compra: prima schermo, memoria, batteria, processore, fotocamera
const PRI = [/diagonale schermo|diagonale del display/i, /capacità della ram|^ram|memoria interna/i, /capacità (della )?batteria|autonomia/i, /processore|chipset/i, /fotocamera|megapixel/i, /risoluzione/i, /potenza|capacità/i, /sistema operativo/i];
const scegliHl = hl => { hl = hl.filter(x => !/^tipo|nome commerciale|colore del prodotto|numero di|tweeter|radiator/i.test(x[0])); const out = [], usate = new Set(); for (const re of PRI) { const i = hl.findIndex((x, j) => !usate.has(j) && re.test(x[0])); if (i >= 0) { usate.add(i); out.push(hl[i]) } if (out.length >= 4) break }
  for (let j = 0; j < hl.length && out.length < 3; j++) if (!usate.has(j) && !/numero di|tweeter|radiator/i.test(hl[j][0])) out.push(hl[j]); for (let j = 0; j < hl.length && out.length < 3; j++) if (!usate.has(j) && !out.includes(hl[j])) out.push(hl[j]); return out };
const az = q => `https://www.amazon.it/s?k=${encodeURIComponent(q)}&tag=${TAG}`;
const ICONE = [[/diagonale/i, "📺"], [/ram|memoria/i, "💾"], [/batteria|autonomia/i, "🔋"], [/processore|chipset/i, "⚡"], [/fotocamera|megapixel/i, "📸"], [/risoluzione/i, "✨"]];
const icona = a => (ICONE.find(([re]) => re.test(a)) || [0, "✔️"])[1];
const fotoScheda = (k, p) => fotoDi(k + ":" + p.id, p.img).concat(fotoDi("scheda:" + p.id)).slice(0, 4);
// per ogni categoria: prima i modelli più recenti (anno noto), poi gli altri, già visti esclusi
const pool = CATS.map(([k, em, nome]) => {
  const f = path.join(ROOT, "public", "data", "cat", k + ".json"); if (!fs.existsSync(f)) return null;
  const L = rd(f).filter(p => fotoScheda(k, p).length && p.hl && p.hl.length >= 3 && !sent.visti.includes(p.id));
  L.sort((a, b) => (migliore(b.id) ? 1 : 0) - (migliore(a.id) ? 1 : 0) || (b.y || 0) - (a.y || 0)); return { k, em, nome, L: L.slice(0, 40) };
}).filter(c => c && c.L.length);
if (!pool.length) { console.log("Vetrina: niente di nuovo da pubblicare"); process.exit(0); }
// prima le categorie che hanno prodotti con prezzo vero
pool.sort((a, b) => (migliore(b.L[0].id) ? 1 : 0) - (migliore(a.L[0].id) ? 1 : 0));
// candidati a rotazione tra le categorie: prima quelli con prezzo vero; le riserve servono se una foto viene rifiutata
const coda = [], giaN = new Set();
for (const conPrezzo of [true, false]) {
  const liste = pool.map(c => ({ c, L: c.L.filter(p => !!migliore(p.id) === conPrezzo) })).filter(x => x.L.length);
  for (let i = sent.giro; liste.length; i++) { const x = liste[i % liste.length], p = x.L.shift(), n = p.n.toLowerCase(); if (!giaN.has(n)) { giaN.add(n); coda.push({ c: x.c, p }) } if (!x.L.length) liste.splice(liste.indexOf(x), 1) }
}
(async () => {
  if (!DRY && !sent.benvenuto) { const w = `👋 <b>Benvenuto su KualPhone Offerte</b>\n\nOgni giorno prodotti scelti con foto, caratteristiche e il prezzo più basso trovato tra i negozi che controlliamo.\n\n🔎 Confronto completo: ${cfg.site}\n📲 Inoltra il canale a chi sta per comprare: https://t.me/kualphoneofferte`;
    const r = await (await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: CHAT, text: w, parse_mode: "HTML", link_preview_options: { is_disabled: true } }) })).json();
    if (r.ok) { sent.benvenuto = r.result.message_id; await fetch(`https://api.telegram.org/bot${TOKEN}/pinChatMessage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: CHAT, message_id: r.result.message_id, disable_notification: true }) }) } }
  let usciti = 0, tentativi = 0;
  for (const { c, p } of coda) {
    if (usciti >= N || tentativi >= N + 8) break; tentativi++;
    const righe = scegliHl(p.hl).slice(0, 3).map(([a, b]) => `${icona(a)} ${esc(a)}: <b>${esc(b)}</b>`).join("\n");
    const l = offerte(p.id), m = l[0], tot = o => o.v + (o.sp || 0);
    const prezzo = m ? `💶 <b>Da ${euro(tot(m))}</b> su ${esc(m.s)}${m.sp ? " (spedizione inclusa)" : ""}${l[1] ? `\n<i>Altrove: ${l.slice(1, 3).map(o => esc(o.s) + " " + euro(tot(o))).join(" · ")}</i>` : ""}` : "💶 Guarda il prezzo di oggi qui sotto";
    const text = `${c.em} <b>${esc(nomeCorto(p.n))}</b>\n\n${righe}\n\n${prezzo}\n\n🤔 Conviene davvero? Pro e contro nella scheda.\n📣 @kualphoneofferte\n<i>Link di affiliazione. Come Partner Amazon, KualPhone guadagna dagli acquisti idonei, senza costi per te.</i>`;
    const tasti = [{ text: "📊 Scheda, pro e contro", url: `${cfg.site}/prodotto/${slugProdotto(p.id)}/` }, { text: "🔎 Vedi su Amazon", url: az(nomeCorto(p.n)) }];
    if (m && link(m.u)) tasti.unshift({ text: `🛒 Vai all'offerta · ${euro(tot(m))}`, url: m.u });
    const foto = fotoScheda(c.k, p);
    if (DRY) { console.log(text, "\nFOTO", foto[0], "\nTASTI", tasti.map(t => t.text).join(" | "), "\n---"); usciti++; continue }
    const j = await invia(TOKEN, CHAT, foto, text, tasti);
    if (j.ok) { usciti++; sent.visti.push(p.id); console.log("Vetrina: pubblicato", p.n) } else console.log("Vetrina: errore", p.n, j.description);
    await new Promise(z => setTimeout(z, 3000));
  }
  if (!DRY) { sent.giro += usciti; fs.writeFileSync(SENT_F, JSON.stringify(sent)) }
})();
