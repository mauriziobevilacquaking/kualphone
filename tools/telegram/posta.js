// Pubblica in automatico sul canale Telegram @kualphoneofferte i veri cali di prezzo.
// Gira dopo tools/prezzi/aggiorna.js (GitHub Actions). Serve il secret TELEGRAM_BOT_TOKEN.
// Regole: solo prezzi veri; solo quando config.json ha demo:false (sito completo); niente doppioni; max 6 post per giro.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "config.json"), "utf8"));
const { PZ, fotoDi, esc, euro, nomeCorto, link, invia } = require("./comune");
const DRY = !!process.env.DRY;
const TOKEN = process.env.TELEGRAM_BOT_TOKEN, CHAT = process.env.TELEGRAM_CHAT || "@kualphoneofferte";
const SENT_F = path.join(__dirname, "inviati.json");
if (!TOKEN && !DRY) { console.log("Telegram: token mancante, salto"); process.exit(0); }
if (cfg.demo) { console.log("Telegram: sito ancora in Anteprima, non pubblico niente"); process.exit(0); }
const data = { p: PZ };
const cat = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "prezzi", "catalogo.json"), "utf8")).map(p => [p.k, p]));
const sent = fs.existsSync(SENT_F) ? JSON.parse(fs.readFileSync(SENT_F, "utf8")) : {};
const url = k => { const [c, id] = k.split(":"); return `${cfg.site}/${c === "telefono" ? "telefono/" + id : c === "tv" ? "tv/" + id : "categoria/" + c + "--" + id}/`; };
const deals = [];
for (const [k, r] of Object.entries(data.p || {})) {
  const h = r.h || [], o = (r.o || []).slice().sort((a, b) => (a.v + (a.sp || 0)) - (b.v + (b.sp || 0)))[0];
  if (!o || h.length < 3 || !cat[k]) continue;
  const now = Math.round(o.v + (o.sp || 0)), prima = Math.max(...h.slice(0, -1)), minPrima = Math.min(...h.slice(0, -1));
  const sconto = Math.round((1 - now / prima) * 100);
  if (sconto < 8 || now > minPrima) continue;                         // solo cali veri, al minimo storico
  if (sent[k] && sent[k] <= now) continue;                              // già pubblicato a questo prezzo o meno
  const foto = fotoDi(k); if (!foto.length) continue;                    // senza foto non si pubblica
  deals.push({ k, now, sconto, prima, o, foto, n: cat[k].n });
}
deals.sort((a, b) => b.sconto - a.sconto);
(async () => {
  let usciti = 0;
  for (const d of deals) {
    if (usciti >= 6) break;
    const prezzo = d.o.v + (d.o.sp || 0), risparmio = Math.round(d.prima - d.now);
    const text = `🔥 <b>PREZZO GIÙ −${d.sconto}%</b>\n<b>${esc(nomeCorto(d.n))}</b>\n\n💶 <b>${euro(prezzo)}</b> su ${esc(d.o.s)}${d.o.sp ? " (spedizione inclusa)" : ""}\n📉 Prima arrivava a ${euro(d.prima)}: <b>${risparmio} € in meno</b>\n✅ Il più basso che abbiamo registrato\n\n⏳ I prezzi cambiano: controlla prima di comprare.\n📣 @kualphoneofferte\n<i>Link di affiliazione: KualPhone può guadagnare, per te il prezzo non cambia.</i>`;
    const tasti = [{ text: "📊 Confronta i prezzi", url: url(d.k) }];
    if (link(d.o.u) && !/amazon/i.test(d.o.s)) tasti.unshift({ text: `🛒 Vai all'offerta · ${euro(prezzo)}`, url: d.o.u });
    if (DRY) { console.log(text, "\nFOTO", d.foto[0], "\nTASTI", tasti.map(t => t.text).join(" | "), "\n---"); usciti++; continue; }
    const j = await invia(TOKEN, CHAT, d.foto, text, tasti);
    if (j.ok) { usciti++; sent[d.k] = d.now; console.log("Telegram: pubblicato", d.n, d.now); } else console.log("Telegram: errore", d.n, j.description);
    await new Promise(z => setTimeout(z, 3000));
  }
  if (!DRY) fs.writeFileSync(SENT_F, JSON.stringify(sent));
  console.log("Telegram: offerte trovate", deals.length);
})();
