// Pubblica in automatico sul canale Telegram @kualphoneofferte i veri cali di prezzo.
// Gira dopo tools/prezzi/aggiorna.js (GitHub Actions). Serve il secret TELEGRAM_BOT_TOKEN.
// Regole: solo prezzi veri; solo quando config.json ha demo:false (sito completo); niente doppioni; max 6 post per giro.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "config.json"), "utf8"));
const TOKEN = process.env.TELEGRAM_BOT_TOKEN, CHAT = process.env.TELEGRAM_CHAT || "@kualphoneofferte";
const SENT_F = path.join(__dirname, "inviati.json");
if (!TOKEN) { console.log("Telegram: token mancante, salto"); process.exit(0); }
if (cfg.demo) { console.log("Telegram: sito ancora in Anteprima, non pubblico niente"); process.exit(0); }
const src = fs.readFileSync(path.join(ROOT, "public", "data", "prezzi.js"), "utf8");
const data = JSON.parse(src.slice(src.indexOf("{"), src.lastIndexOf("}") + 1));
const cat = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "prezzi", "catalogo.json"), "utf8")).map(p => [p.k, p]));
const sent = fs.existsSync(SENT_F) ? JSON.parse(fs.readFileSync(SENT_F, "utf8")) : {};
const url = k => { const [c, id] = k.split(":"); return `${cfg.site}/${c === "telefono" ? "telefono/" + id : c === "tv" ? "tv/" + id : "categoria/" + c + "--" + id}/`; };
const esc = s => String(s).replace(/[<&>]/g, c => ({ "<": "&lt;", "&": "&amp;", ">": "&gt;" }[c]));
const IMG = {}; try { const D = path.join(ROOT, "public", "data", "cat"); for (const f of fs.readdirSync(D)) for (const x of JSON.parse(fs.readFileSync(path.join(D, f), "utf8"))) if (x.img) IMG[x.id] = x.img.startsWith("~") ? "https://images.icecat.biz/img/" + x.img.slice(1) : /^https?:/.test(x.img) ? x.img : null } catch (e) {}
const deals = [];
for (const [k, r] of Object.entries(data.p || {})) {
  const h = r.h || [], o = (r.o || []).slice().sort((a, b) => (a.v + (a.sp || 0)) - (b.v + (b.sp || 0)))[0];
  if (!o || h.length < 3 || !cat[k]) continue;
  const now = Math.round(o.v + (o.sp || 0)), prima = Math.max(...h.slice(0, -1)), minPrima = Math.min(...h.slice(0, -1));
  const sconto = Math.round((1 - now / prima) * 100);
  if (sconto < 8 || now > minPrima) continue;                         // solo cali veri, al minimo storico
  if (sent[k] && sent[k] <= now) continue;                              // già pubblicato a questo prezzo o meno
  deals.push({ k, now, sconto, shop: o.s, n: cat[k].n });
}
deals.sort((a, b) => b.sconto - a.sconto);
(async () => {
  for (const d of deals.slice(0, 6)) {
    const text = `📉 <b>${esc(d.n)}</b>\n<b>${d.now} €</b> su ${esc(d.shop)} (−${d.sconto}% rispetto al prezzo più alto recente)\nÈ il prezzo più basso che abbiamo registrato.\n\n👉 <a href="${url(d.k)}">Confronta i prezzi su KualPhone</a>\n📣 Inoltra a chi sta per comprare: @kualphoneofferte`;
    const foto = IMG[d.k.split(":")[1]]; let j = { ok: false };
    if (foto) j = await (await fetch(`https://api.telegram.org/bot${TOKEN}/sendPhoto`, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: CHAT, photo: foto, caption: text, parse_mode: "HTML" }) })).json();
    if (!j.ok) j = await (await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: CHAT, text, parse_mode: "HTML", link_preview_options: { is_disabled: false } }) })).json();
    if (j.ok) { sent[d.k] = d.now; console.log("Telegram: pubblicato", d.n, d.now); } else console.log("Telegram: errore", j.description);
    await new Promise(z => setTimeout(z, 3000));
  }
  fs.writeFileSync(SENT_F, JSON.stringify(sent));
  console.log("Telegram: offerte trovate", deals.length);
})();
