// Messaggi scritti a mano, approvati da Maurizio il 23/12/2026: uno al giorno alla data in programmati.json ("g").
// Se un giro salta, recupera il giorno dopo; poi è scaduto e non esce ("solo": vale soltanto quel giorno). Prova: DRY=1 OGGI=2026-12-28
"use strict";
const fs = require("fs"), path = require("path"), F = path.join(__dirname, "programmati.json");
const { fotoDi, esc, invia } = require("./comune"), DRY = !!process.env.DRY, TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const L = JSON.parse(fs.readFileSync(F, "utf8")), oggi = process.env.OGGI || new Date().toLocaleDateString("sv", { timeZone: "Europe/Rome" });
const scade = g => new Date(Date.parse(g) + 864e5).toISOString().slice(0, 10);
const scritto = L.find(x => !x.uscito && x.g <= oggi && oggi <= (x.solo ? x.g : scade(x.g)));
const auto = scritto || !process.env.AUTO ? null : require("./automatico"), m = scritto || auto && auto.scegli();   // automatico SPENTO il 30/12: Maurizio vuole un sì prima di ogni messaggio nuovo. Per riaccenderlo dopo il suo sì: AUTO=1 in avvisi.yml
(async () => {
  if (!m) return console.log("Programmati: niente per oggi, nessun calo vero", oggi);
  const testo = `<b>${esc(m.titolo)}</b>\n\n${esc(m.testo)}\n\n<i>Link di affiliazione: se compri possiamo ricevere una commissione, senza costi per te.</i>`;
  const tasti = [{ text: m.tasto, url: m.url }, { text: "Cerca un prezzo con il bot", url: "https://t.me/kualphone_offerte_bot" }], foto = scritto ? fotoDi("scheda:" + m.foto) : m.foto;
  if (DRY) return console.log(testo, "\nFOTO", foto[0], "\nTASTI", tasti.map(t => t.text).join(" | "));
  if (!TOKEN) return console.log("Programmati: token mancante, salto");
  const j = await invia(TOKEN, process.env.TELEGRAM_CHAT || "@kualphoneofferte", foto, testo, tasti);
  if (!j.ok) { console.log("Programmati: errore", j.description); process.exit(1) }
  if (auto) { m.segna(); auto.salva(); return console.log("Programmati: automatico", m.titolo) }
  m.uscito = new Date().toISOString(); fs.writeFileSync(F, JSON.stringify(L, null, 1)); console.log("Programmati: uscito", m.titolo);
})();
