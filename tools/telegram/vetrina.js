// Vetrina automatica sul canale Telegram: un prodotto alla volta, con scheda KualPhone e link Amazon.
// Prezzi: solo quelli VERI già controllati dal sito (prezzi.js, mai Amazon), con negozio e data. Nessun prezzo inventato.
// I prodotti con prezzo vero vanno per primi.
// Serve il secret TELEGRAM_BOT_TOKEN. Prova senza inviare: DRY=1 node tools/telegram/vetrina.js
"use strict";
const fs = require("fs"), path = require("path");
const { normalizza } = require("../slug/normalizza"), SLUG_SP = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "slug", "mappa-speciali.json"), "utf8"));
const slugProdotto = id => SLUG_SP[id] || normalizza(id);
const ROOT = path.join(__dirname, "..", "..");
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "config.json"), "utf8"));
const TOKEN = process.env.TELEGRAM_BOT_TOKEN, CHAT = process.env.TELEGRAM_CHAT || "@kualphoneofferte", DRY = !!process.env.DRY;
const N = +(process.env.VETRINA_N || 1), TAG = "kualphone-21";
const SENT_F = path.join(__dirname, "vetrina-inviati.json");
if (!TOKEN && !DRY) { console.log("Vetrina: token mancante, salto"); process.exit(0); }
if (cfg.demo && !DRY) { console.log("Vetrina: sito in Anteprima, non pubblico"); process.exit(0); }
const CATS = [["telefoni", "📱", "Smartphone"], ["tv", "📺", "TV"], ["tablet", "🧩", "Tablet"], ["cuffie", "🎧", "Cuffie"], ["smartwatch", "⌚", "Smartwatch"], ["monitor", "🖥️", "Monitor"], ["aspirapolvere", "🧹", "Aspirapolvere"], ["altoparlanti", "🔊", "Altoparlanti"]];
let PZ = {}; try { const t = fs.readFileSync(path.join(ROOT, "public", "data", "prezzi.js"), "utf8"); PZ = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)).p || {}; } catch (e) {}
const offerte = id => ((PZ["scheda:" + id] || {}).o || []).filter(x => x.v > 0 && !/amazon/i.test(x.s)).sort((a, b) => (a.v + (a.sp || 0)) - (b.v + (b.sp || 0)));
const migliore = id => { const o = ((PZ["scheda:" + id] || {}).o || []).filter(x => x.v > 0 && !/amazon/i.test(x.s)); return o.sort((a, b) => (a.v + (a.sp || 0)) - (b.v + (b.sp || 0)))[0] };
const rd = f => JSON.parse(fs.readFileSync(f, "utf8"));
const sent = fs.existsSync(SENT_F) ? rd(SENT_F) : { visti: [], giro: 0 };
// caratteristiche più utili per chi compra: prima schermo, memoria, batteria, processore, fotocamera
const PRI = [/diagonale schermo|diagonale del display/i, /capacità della ram|^ram|memoria interna/i, /capacità (della )?batteria|autonomia/i, /processore|chipset/i, /fotocamera|megapixel/i, /risoluzione/i, /potenza|capacità/i, /sistema operativo/i];
const scegliHl = hl => { const out = [], usate = new Set(); for (const re of PRI) { const i = hl.findIndex((x, j) => !usate.has(j) && re.test(x[0])); if (i >= 0) { usate.add(i); out.push(hl[i]) } if (out.length >= 4) break }
  for (let j = 0; j < hl.length && out.length < 3; j++) if (!usate.has(j) && !/numero di|tweeter|radiator/i.test(hl[j][0])) out.push(hl[j]); for (let j = 0; j < hl.length && out.length < 3; j++) if (!usate.has(j) && !out.includes(hl[j])) out.push(hl[j]); return out };
const pulisci = n => String(n).replace(/\s*[-–]\s*$/, "").replace(/\s+/g, " ").trim();
const esc = s => String(s).replace(/[<&>]/g, c => ({ "<": "&lt;", "&": "&amp;", ">": "&gt;" }[c]));
const az = q => `https://www.amazon.it/s?k=${encodeURIComponent(q)}&tag=${TAG}`;
// per ogni categoria: prima i modelli più recenti (anno noto), poi gli altri, già visti esclusi
const pool = CATS.map(([k, em, nome]) => {
  const f = path.join(ROOT, "public", "data", "cat", k + ".json"); if (!fs.existsSync(f)) return null;
  const L = rd(f).filter(p => p.img && p.hl && p.hl.length >= 3 && !sent.visti.includes(p.id));
  L.sort((a, b) => (migliore(b.id) ? 1 : 0) - (migliore(a.id) ? 1 : 0) || (b.y || 0) - (a.y || 0)); return { k, em, nome, L: L.slice(0, 40) };
}).filter(c => c && c.L.length);
if (!pool.length) { console.log("Vetrina: niente di nuovo da pubblicare"); process.exit(0); }
// prima le categorie che hanno prodotti con prezzo vero
pool.sort((a, b) => (migliore(b.L[0].id) ? 1 : 0) - (migliore(a.L[0].id) ? 1 : 0));
const scelti = [], giaN = new Set(), nuovo = p => { const k = p.n.toLowerCase(); if (giaN.has(k)) return false; giaN.add(k); return true };
// 1) prima i prodotti con prezzo vero (a rotazione tra le categorie), 2) poi gli altri
const conPrezzo = pool.map(c => ({ c, L: c.L.filter(p => migliore(p.id)) })).filter(x => x.L.length);
for (let i = 0; i < N && conPrezzo.length; i++) { const x = conPrezzo[(sent.giro + i) % conPrezzo.length]; let p = x.L.shift(); while (p && !nuovo(p)) p = x.L.shift(); if (p) scelti.push({ c: x.c, p }); if (!x.L.length) conPrezzo.splice(conPrezzo.indexOf(x), 1) }
for (let i = scelti.length; i < N; i++) { const c = pool[(sent.giro + i) % pool.length]; let p = c.L.shift(); while (p && !nuovo(p)) p = c.L.shift(); if (p) scelti.push({ c, p }) }
(async () => {
  if (!DRY && !sent.benvenuto) { const w = `👋 <b>Benvenuto su KualPhone Offerte</b>\n\nOgni giorno 4 prodotti scelti con il <b>prezzo vero più basso</b> trovato nei negozi italiani (con negozio e data), foto, caratteristiche e link diretto all'offerta.\n\n🔎 Confronto completo: ${cfg.site}\n📲 Inoltra il canale a chi sta per comprare un telefono: https://t.me/kualphoneofferte\n\n<i>Niente prezzi inventati: se il prezzo cambia, lo aggiorniamo.</i>`;
    const r = await (await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: CHAT, text: w, parse_mode: "HTML", link_preview_options: { is_disabled: true } }) })).json();
    if (r.ok) { sent.benvenuto = r.result.message_id; await fetch(`https://api.telegram.org/bot${TOKEN}/pinChatMessage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: CHAT, message_id: r.result.message_id, disable_notification: true }) }) } }
  for (const { c, p } of scelti) {
    const righe = scegliHl(p.hl).map(([a, b]) => `• ${esc(a)}: ${esc(b)}`).join("\n");
    const m = migliore(p.id), dt = m && m.t ? new Date(m.t).toLocaleDateString("it-IT", { day: "numeric", month: "numeric" }) : "";
    const fm = v => v.toFixed(2).replace(".", ",").replace(",00", "") + " €";
    const lista = offerte(p.id).slice(0, 3).map((o, i) => `${["🥇", "🥈", "🥉"][i]} ${/^https:\/\//.test(o.u || "") ? `<a href="${esc(o.u)}">${esc(o.s)}</a>` : esc(o.s)}: <b>${fm(o.v + (o.sp || 0))}</b>${o.sp ? " (spedizione inclusa)" : ""}`).join("\n");
    const prezzo = m ? `\n💶 <b>da ${fm(m.v + (m.sp || 0))}</b> · prezzi veri controllati il ${dt || "oggi"}\n${lista}\n` : "";
    const text = `${c.em} <b>${esc(pulisci(p.n))}</b>${m ? " — da " + fm(m.v + (m.sp || 0)) : ""}\n${righe}\n${prezzo}\n👉 <a href="${cfg.site}/prodotto/${slugProdotto(p.id)}/">Scheda completa su KualPhone</a>
🛒 <a href="${az(pulisci(p.n))}">Vedi su Amazon</a> (prezzo aggiornato lì)${m ? "" : ""}\n\n📣 Inoltra a chi sta per comprare: @kualphoneofferte\n<i>I link dei negozi sono di affiliazione: come Partner Amazon, KualPhone guadagna dagli acquisti idonei, senza costi per te.</i>`;
    if (DRY) { console.log(text, "\n---"); continue }
    // foto del prodotto: Icecat (jpg) oppure il disegno locale (svg -> png con sharp); se manca, solo testo
    let foto = null;
    try {
      const scarica = async u => { const x = await fetch(u, { headers: { "User-Agent": "Mozilla/5.0" } }); if (!x.ok) throw new Error("foto HTTP " + x.status); return Buffer.from(await x.arrayBuffer()) };
      if (p.img && p.img[0] === "~") foto = { buf: await scarica("https://images.icecat.biz/img/" + p.img.slice(1)), tipo: "image/jpeg", nome: "prodotto.jpg" };
      else if (p.img && /^https?:/.test(p.img)) foto = { buf: await scarica(p.img), tipo: "image/jpeg", nome: "prodotto.jpg" };
      else if (p.img && p.img.endsWith(".svg")) {
        const sharp = require("sharp");
        const png = await sharp(path.join(ROOT, "public", p.img), { density: 300 }).resize(800, 800, { fit: "contain", background: "#ffffff" }).flatten({ background: "#ffffff" }).png().toBuffer();
        foto = { buf: png };
      }
    } catch (e) { console.log("Vetrina: foto non pronta,", e.message) }
    let r;
    if (foto) {
      if (foto.url) r = await fetch(`https://api.telegram.org/bot${TOKEN}/sendPhoto`, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: CHAT, photo: foto.url, caption: text, parse_mode: "HTML" }) });
      else { const fd = new FormData(); fd.append("chat_id", CHAT); fd.append("caption", text); fd.append("parse_mode", "HTML"); fd.append("photo", new Blob([foto.buf], { type: foto.tipo || "image/png" }), foto.nome || "telefono.png");
        r = await fetch(`https://api.telegram.org/bot${TOKEN}/sendPhoto`, { method: "POST", body: fd }) }
      const t = await r.clone().json();
      if (!t.ok) { console.log("Vetrina: foto rifiutata (" + t.description + "), mando solo testo"); foto = null }
    }
    if (!foto) r = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: CHAT, text, parse_mode: "HTML", link_preview_options: { is_disabled: true } }) });
    const j = await r.json();
    if (j.ok) { sent.visti.push(p.id); console.log("Vetrina: pubblicato", p.n) } else console.log("Vetrina: errore", j.description);
    await new Promise(z => setTimeout(z, 3000));
  }
  if (!DRY) { sent.giro += scelti.length; fs.writeFileSync(SENT_F, JSON.stringify(sent)) }
})();
