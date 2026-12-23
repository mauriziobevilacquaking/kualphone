// Collega il bot al sito (functions/api/tg.js). Parola segreta ricavata dal token: nel repo finisce solo la sua impronta.
// node tools/telegram/webhook.js impronta  → scrive functions/_tgkey.js    |    node tools/telegram/webhook.js collega  → avvisa Telegram
"use strict";
const fs = require("fs"), path = require("path"), { createHash } = require("crypto");
const h = s => createHash("sha256").update(s).digest("hex"), TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const SEGRETO = TOKEN ? h("kp-webhook:" + TOKEN) : "", URL_BOT = "https://kualphone.pages.dev/api/tg";   // pages.dev: kualphone.com blocca i server con 403
module.exports = { SEGRETO, URL_BOT };
if (require.main === module) (async () => {
  if (!TOKEN) throw Error("token mancante");
  if (process.argv[2] === "impronta") {
    const f = path.join(__dirname, "..", "..", "functions", "_tgkey.js"); fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace(/IMPRONTA = "[^"]*"/, `IMPRONTA = "${h(SEGRETO)}"`)); return console.log("Impronta scritta");
  }
  // prova vera sul sito, con una chat finta: se non risponde bene non collego niente
  for (const text of ["galaxy a57", "/start a_zzz_1", "/lista", "/stop"]) {
    const r = await fetch(URL_BOT, { method: "POST", headers: { "Content-Type": "application/json", "x-telegram-bot-api-secret-token": SEGRETO }, body: JSON.stringify({ message: { chat: { id: 1, type: "private" }, text } }) }), t = await r.text();
    console.log("Prova", text, r.status, t.slice(0, 220)); if (!r.ok || !/sendMessage/.test(t) || /problema/.test(t)) throw Error("il sito non risponde come deve");
  }
  const api = async (m, b) => { const j = await (await fetch(`https://api.telegram.org/bot${TOKEN}/${m}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b || {}) })).json(); console.log(m, j.ok, j.description || ""); if (!j.ok) process.exitCode = 1; return j.result };
  await api("setWebhook", { url: URL_BOT, secret_token: SEGRETO, allowed_updates: ["message"], max_connections: 20 });
  await api("setMyCommands", { commands: [{ command: "lista", description: "I tuoi avvisi prezzo" }, { command: "stop", description: "Cancella tutti gli avvisi" }, { command: "aiuto", description: "Come funziona" }] });
  await api("setMyDescription", { description: "Scrivi il nome di un prodotto e ti dico dove costa meno. Se vuoi, ti avviso quando il prezzo scende. Gratis." });
  await api("setMyShortDescription", { short_description: "Trova il negozio più economico e ti avvisa quando il prezzo scende. kualphone.com" });
  const i = await api("getWebhookInfo"); console.log("In attesa:", i.pending_update_count, "Ultimo errore:", i.last_error_message || "nessuno");
  const me = await api("getMe"); console.log("Bot:", me.username);
})().catch(e => { console.log("Errore:", e.message); process.exit(1) });
