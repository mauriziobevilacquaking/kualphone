// Post "Regali di Natale" sul canale Telegram: idee regalo per fascia di prezzo con ricerche Amazon (tag kualphone-21).
// Nessun prezzo scritto: il filtro "fino a X €" lo applica Amazon nella ricerca. Si ferma da solo dopo il 24/12.
// Prova senza inviare: DRY=1 node tools/telegram/natale.js
"use strict";
const fs = require("fs"), path = require("path");
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "config.json"), "utf8"));
const TOKEN = process.env.TELEGRAM_BOT_TOKEN, CHAT = process.env.TELEGRAM_CHAT || "@kualphoneofferte", DRY = !!process.env.DRY;
const oggi = new Date(), m = oggi.getUTCMonth() + 1, g = oggi.getUTCDate();
if (!(m === 12 && g <= 24) && !DRY) { console.log("Natale: fuori periodo, salto"); process.exit(0); }
if (!TOKEN && !DRY) { console.log("Natale: token mancante, salto"); process.exit(0); }
const az = (q, max) => `https://www.amazon.it/s?k=${encodeURIComponent(q)}${max ? "&rh=" + encodeURIComponent("p_36:-" + max * 100) : ""}&tag=kualphone-21`;
const TEMI = [
  ["🎧 Auricolari e cuffie", [["Auricolari bluetooth", "auricolari bluetooth", 30], ["Auricolari con cancellazione del rumore", "auricolari cancellazione rumore", 80], ["Cuffie over-ear", "cuffie bluetooth over ear", 100]]],
  ["⌚ Smartwatch e fitness", [["Smart band", "smart band", 50], ["Smartwatch", "smartwatch", 100], ["Smartwatch con GPS", "smartwatch gps", 200]]],
  ["🔋 Utili per il telefono", [["Power bank", "power bank", 30], ["Caricatore rapido USB-C", "caricatore rapido usb c", 25], ["Supporto da auto per telefono", "supporto auto smartphone", 20]]],
  ["🔊 Casse e musica", [["Cassa bluetooth piccola", "cassa bluetooth portatile", 40], ["Cassa bluetooth potente", "cassa bluetooth", 120], ["Smart speaker", "smart speaker", 60]]],
  ["🏠 Casa smart", [["Lampadine smart", "lampadina smart wifi", 25], ["Presa smart", "presa smart wifi", 20], ["Telecamera wifi", "telecamera wifi interno", 50]]],
  ["🎮 Gaming", [["Controller per telefono", "controller smartphone", 50], ["Cuffie gaming", "cuffie gaming", 60], ["Giochi Nintendo Switch", "giochi nintendo switch", 50]]],
];
const t = TEMI[(Math.floor(oggi.getTime() / 864e5)) % TEMI.length];
const giorni = 25 - g;
const righe = t[1].map(([n, q, max]) => `• <a href="${az(q, max)}">${n} fino a ${max} €</a>`).join("\n");
const text = `🎄 <b>Idee regalo tech – ${t[0]}</b>\n${giorni > 1 ? `Mancano ${giorni} giorni a Natale.` : "Ultimo giorno: guarda le consegne veloci."}\n\n${righe}\n\n🎁 Altre idee: <a href="${cfg.site}/regali-50/">sotto 50 €</a> · <a href="${cfg.site}/regali-100/">sotto 100 €</a> · <a href="${cfg.site}/regalo-telefono/">telefono da regalare</a>\n\n<i>I prezzi sono quelli aggiornati su Amazon al momento del clic. Link di affiliazione: come Partner Amazon, KualPhone guadagna dagli acquisti idonei, senza costi in più per te.</i>`;
(async () => {
  if (DRY) return console.log(text);
  const r = await (await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: CHAT, text, parse_mode: "HTML", link_preview_options: { is_disabled: true } }) })).json();
  console.log("Natale:", r.ok ? "inviato" : JSON.stringify(r));
})();
