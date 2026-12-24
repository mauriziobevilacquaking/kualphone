// Legge i numeri veri delle affiliazioni (solo lettura) e stampa SOLO totali: i log del repo sono pubblici.
// Uso: AWIN_API_TOKEN=... node tools/numeri/leggi.js   (workflow "Numeri affiliazioni", a mano o dal compito giornaliero)
"use strict";
const PUB = "3180851", g = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const T = (process.env.AWIN_API_TOKEN || "").replace(/\s+/g, "").replace(/^Bearer/i, "");
const n = x => +x || 0;
async function awin(da, a, nome) {
  const r = await fetch(`https://api.awin.com/publishers/${PUB}/reports/advertiser?` + new URLSearchParams({ startDate: da, endDate: a, region: "IT", timezone: "Europe/Berlin" }), { headers: { Authorization: "Bearer " + T, Accept: "application/json" }, signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw Error("Awin risponde " + r.status + (r.status === 401 || r.status === 403 ? " (chiave non valida o senza permessi)" : ""));
  const L = await r.json(), S = k => L.reduce((s, x) => s + n(x[k]), 0);
  console.log(`AWIN ${nome} (${da} - ${a}): clic ${S("clicks")}, vendite ${S("totalNo")} (in attesa ${S("pendingNo")}, confermate ${S("confirmedNo")}, rifiutate ${S("declinedNo")}), valore ${S("totalValue").toFixed(2)}, commissioni ${S("totalComm").toFixed(2)} EUR`);
  for (const x of L.filter(x => n(x.clicks) || n(x.totalNo)).sort((p, q) => n(q.clicks) - n(p.clicks)).slice(0, 15)) console.log(`   ${x.advertiserName}: clic ${n(x.clicks)}, vendite ${n(x.totalNo)}, commissioni ${n(x.totalComm).toFixed(2)}`);
}
(async () => {
  if (!T) { console.log("AWIN: chiave AWIN_API_TOKEN mancante"); process.exit(1); }
  await awin(g(1), g(1), "ieri");
  await awin(g(0).slice(0, 8) + "01", g(0), "questo mese");
})().catch(e => { console.log("Errore:", e.message); process.exit(1); });
