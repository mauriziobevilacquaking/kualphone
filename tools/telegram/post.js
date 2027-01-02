// Post lungo approvato da Maurizio (foto + testo esatto, in due messaggi: la didascalia di una foto si ferma a 1024 caratteri).
// Elenco in post.json, file in post/<nome>.jpg e .txt. Parte SOLO a mano (avvisi.yml, cosa=post), una volta. Prova: DRY=1
"use strict";
const fs = require("fs"), path = require("path"), F = path.join(__dirname, "post.json"), D = path.join(__dirname, "post");
const DRY = !!process.env.DRY, TOKEN = process.env.TELEGRAM_BOT_TOKEN, CHAT = process.env.TELEGRAM_CHAT || "@kualphoneofferte";
const L = JSON.parse(fs.readFileSync(F, "utf8")), oggi = new Date().toLocaleDateString("sv", { timeZone: "Europe/Rome" });
const m = L.find(x => !x.uscito && oggi <= x.scade), salva = () => fs.writeFileSync(F, JSON.stringify(L, null, 1));
const api = async (metodo, body) => { const j = await (await fetch(`https://api.telegram.org/bot${TOKEN}/${metodo}`, { method: "POST", body })).json(); if (!j.ok) throw new Error(metodo + ": " + j.description); return j.result.message_id; };
const campi = o => { const d = new FormData(); for (const [k, v] of Object.entries(o)) d.append(k, v); return d; };
(async () => {
  if (!m) return console.log("Post: niente da mandare");
  const testo = fs.readFileSync(path.join(D, m.nome + ".txt"), "utf8").trim(), foto = fs.readFileSync(path.join(D, m.nome + ".jpg"));
  if (testo.length > 4096) throw new Error("testo troppo lungo");
  if (DRY) return console.log(testo, "\nFOTO", foto.length, "CARATTERI", testo.length);
  if (!TOKEN) throw new Error("token mancante");
  if (!m.foto) { m.foto = await api("sendPhoto", campi({ chat_id: CHAT, disable_notification: "true", photo: new Blob([foto], { type: "image/jpeg" }) })); salva(); }
  m.id = await api("sendMessage", campi({ chat_id: CHAT, text: testo, link_preview_options: JSON.stringify({ is_disabled: true }) }));
  m.uscito = new Date().toISOString(); salva(); console.log("Post: uscito", m.nome, "messaggi", m.foto, m.id);
})().catch(e => { console.log("Post: errore", e.message); process.exit(1) });
