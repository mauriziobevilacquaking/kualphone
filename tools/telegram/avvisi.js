// Manda gli avvisi prezzo a chi li ha chiesti al bot. I dati delle persone restano nel database: qui (log pubblici) si stampano solo i totali.
"use strict";
const { SEGRETO, URL_BOT } = require("./webhook"), TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const sito = b => fetch(URL_BOT, { method: "POST", headers: { "Content-Type": "application/json", "x-telegram-bot-api-secret-token": SEGRETO }, body: JSON.stringify(b) });
(async () => {
  if (!TOKEN) return console.log("Avvisi: token mancante, salto");
  const r = await sito({ lavoro: "da-inviare" }); if (!r.ok) throw Error("il sito risponde " + r.status);
  const { avvisi } = await r.json(), ok = [], via = []; let ko = 0;
  for (const a of avvisi) {
    const j = await (await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: a.chat, text: a.testo, parse_mode: "HTML", link_preview_options: { is_disabled: true }, reply_markup: { inline_keyboard: [[{ text: "Vedi l'offerta", url: a.url }]] } }) })).json();
    if (j.ok) ok.push({ chat: a.chat, cod: a.cod, v: a.v }); else if (j.error_code === 403) via.push(a.chat); else ko++;
    await new Promise(z => setTimeout(z, 60));
  }
  if (ok.length || via.length) { const f = await sito({ lavoro: "fatto", ok, via: [...new Set(via)] }); if (!f.ok) throw Error("esito non salvato " + f.status) }
  console.log(`Avvisi: da mandare ${avvisi.length}, mandati ${ok.length}, bot bloccato ${via.length}, errori ${ko}`);
})().catch(e => { console.log("Avvisi: errore", e.message); process.exit(1) });
