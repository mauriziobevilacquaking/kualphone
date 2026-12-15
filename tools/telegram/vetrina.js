// Vetrina automatica sul canale Telegram: un prodotto alla volta, con scheda KualPhone e link Amazon.
// NIENTE prezzi scritti (Amazon ha regole severe sui prezzi non presi dalle sue API). Nessun prezzo inventato.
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
const CATS = [["telefoni", "📱", "Smartphone"], ["tv", "📺", "TV"], ["tablet", "🧩", "Tablet"], ["cuffie", "🎧", "Cuffie"], ["smartwatch", "⌚", "Smartwatch"]];
const rd = f => JSON.parse(fs.readFileSync(f, "utf8"));
const sent = fs.existsSync(SENT_F) ? rd(SENT_F) : { visti: [], giro: 0 };
const esc = s => String(s).replace(/[<&>]/g, c => ({ "<": "&lt;", "&": "&amp;", ">": "&gt;" }[c]));
const az = q => `https://www.amazon.it/s?k=${encodeURIComponent(q)}&tag=${TAG}`;
// per ogni categoria: prima i modelli più recenti (anno noto), poi gli altri, già visti esclusi
const pool = CATS.map(([k, em, nome]) => {
  const f = path.join(ROOT, "public", "data", "cat", k + ".json"); if (!fs.existsSync(f)) return null;
  const L = rd(f).filter(p => p.img && p.hl && p.hl.length >= 3 && !sent.visti.includes(p.id));
  L.sort((a, b) => (b.y || 0) - (a.y || 0)); return { k, em, nome, L: L.slice(0, 40) };
}).filter(c => c && c.L.length);
if (!pool.length) { console.log("Vetrina: niente di nuovo da pubblicare"); process.exit(0); }
const scelti = [];
for (let i = 0; i < N; i++) { const c = pool[(sent.giro + i) % pool.length], p = c.L.shift(); if (p) scelti.push({ c, p }) }
(async () => {
  for (const { c, p } of scelti) {
    const righe = p.hl.slice(0, 4).map(([a, b]) => `• ${esc(a)}: ${esc(b)}`).join("\n");
    const text = `${c.em} <b>${esc(p.n)}</b>\n${righe}\n\n👉 <a href="${cfg.site}/prodotto/${slugProdotto(p.id)}/">Scheda completa su KualPhone</a>\n🛒 <a href="${az(p.n)}">Vedi su Amazon</a> (il prezzo di oggi lo trovi lì)\n\n<i>Link di affiliazione: come Partner Amazon, KualPhone guadagna dagli acquisti idonei, senza costi per te.</i>`;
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
