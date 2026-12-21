// Parti comuni dei post Telegram: foto vere, prezzo, tasti. Un post senza foto NON esce.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const leggiJs = f => { try { const t = fs.readFileSync(path.join(ROOT, "public", "data", f), "utf8"); return JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)); } catch (e) { console.log("Telegram: non leggo", f, e.message); return {}; } };
const FOTO = leggiJs("foto.js"), PZ = leggiJs("prezzi.js").p || {};
const SCHEDE = {}; try { const D = path.join(ROOT, "public", "data", "cat"); for (const f of fs.readdirSync(D)) for (const x of JSON.parse(fs.readFileSync(path.join(D, f), "utf8"))) if (x.img) SCHEDE[x.id] = x.img; } catch (e) {}
const indirizzo = u => !u ? null : u[0] === "~" ? "https://images.icecat.biz/img/" + u.slice(1) : /^https:/.test(u) && !/\.svg(\?|$)/i.test(u) ? u : null;
// prima la foto ufficiale della scheda, poi l'archivio foto del sito, poi quella dell'offerta
const fotoDi = (chiave, extra) => { const id = chiave.slice(chiave.indexOf(":") + 1);
  return [...new Set([extra, SCHEDE[id], ...(FOTO[chiave] || []), ...((PZ[chiave] || {}).o || []).map(o => o.im)].map(indirizzo).filter(Boolean))].slice(0, 4); };
const esc = s => String(s).replace(/[<&>]/g, c => ({ "<": "&lt;", "&": "&amp;", ">": "&gt;" }[c]));
const euro = v => v.toFixed(2).replace(".", ",").replace(",00", "") + " €";
const nomeCorto = n => String(n).replace(/\s*[-–]\s*$/, "").replace(/\s+/g, " ").trim().slice(0, 90);
const link = u => /^https:\/\//.test(u || "");
async function invia(token, chat, foto, caption, tasti) {
  const api = `https://api.telegram.org/bot${token}/sendPhoto`, reply_markup = { inline_keyboard: tasti.map(t => [t]) };
  let errore = "nessuna foto";
  for (const u of foto) {
    try {
      let j = await (await fetch(api, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: chat, photo: u, caption, parse_mode: "HTML", reply_markup }) })).json();
      if (j.ok) return j;
      // Telegram non riesce a prenderla dall'indirizzo: la scarico e la carico io
      const x = await fetch(u, { headers: { "User-Agent": "Mozilla/5.0" } }); if (!x.ok) { errore = "foto HTTP " + x.status; continue; }
      const fd = new FormData(); fd.append("chat_id", chat); fd.append("caption", caption); fd.append("parse_mode", "HTML"); fd.append("reply_markup", JSON.stringify(reply_markup));
      fd.append("photo", new Blob([await x.arrayBuffer()], { type: x.headers.get("content-type") || "image/jpeg" }), "prodotto.jpg");
      j = await (await fetch(api, { method: "POST", body: fd })).json(); if (j.ok) return j; errore = j.description;
    } catch (e) { errore = e.message; }
  }
  return { ok: false, description: errore };
}
module.exports = { PZ, fotoDi, esc, euro, nomeCorto, link, invia };
