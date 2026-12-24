// Manda un video di public/social/video sul canale Telegram, una volta sola (elenco in video.json). Prova: DRY=1 node tools/telegram/video.js
"use strict";
const fs = require("fs"), path = require("path"), F = path.join(__dirname, "video.json"), V = path.join(__dirname, "..", "..", "public", "social", "video");
const { esc } = require("./comune"), DRY = !!process.env.DRY, TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const L = JSON.parse(fs.readFileSync(F, "utf8")), m = L.find(x => !x.uscito);
(async () => {
  if (!m) return console.log("Video: niente da mandare");
  const f = fs.readFileSync(path.join(V, m.file)), testo = esc(m.testo), tasti = { inline_keyboard: [[{ text: m.tasto, url: m.url }]] };
  if (DRY) return console.log(testo, "\nFILE", m.file, f.length, "\nTASTO", m.tasto, m.url);
  if (!TOKEN) { console.log("Video: token mancante"); process.exit(1) }
  const d = new FormData(); d.append("chat_id", process.env.TELEGRAM_CHAT || "@kualphoneofferte"); d.append("caption", testo); d.append("parse_mode", "HTML");
  d.append("reply_markup", JSON.stringify(tasti)); d.append("width", String(m.w)); d.append("height", String(m.h)); d.append("duration", String(m.s)); d.append("supports_streaming", "true");
  d.append("video", new Blob([f], { type: "video/mp4" }), m.file);
  const j = await (await fetch(`https://api.telegram.org/bot${TOKEN}/sendVideo`, { method: "POST", body: d })).json();
  if (!j.ok) { console.log("Video: errore", j.description); process.exit(1) }
  m.uscito = new Date().toISOString(); m.id = j.result.message_id; fs.writeFileSync(F, JSON.stringify(L, null, 1)); console.log("Video: uscito", m.file, "messaggio", m.id);
})();
