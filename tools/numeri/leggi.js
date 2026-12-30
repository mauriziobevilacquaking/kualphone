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
async function kelkoo(da, a, nome) {
  const K = (process.env.KELKOO_TOKEN || "").trim(); if (!K) throw Error("KELKOO: chiave mancante");
  const r = await fetch("https://api.kelkoogroup.net/publisher/reports/v1/aggregated?" + new URLSearchParams({ start: da, end: a, groupBy: "day" }), { headers: { Authorization: "Bearer " + K, Accept: "application/json" }, signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw Error("Kelkoo risponde " + r.status + (r.status === 401 || r.status === 403 ? " (la chiave non ha il permesso per i rapporti)" : ""));
  const t = await r.text(); let L = t.trim() ? JSON.parse(t) : []; if (!Array.isArray(L)) L = Object.values(L).find(Array.isArray) || [];
  const S = k => L.reduce((s, x) => s + n(x[k]), 0);
  console.log(`KELKOO ${nome} (${da} - ${a}): clic ${S("clickCount")}, clic pagati ${S("leadCount")}, vendite ${S("saleCount")}, guadagno stimato ${S("leadEstimatedRevenueInEur").toFixed(2)} EUR`);
}
// Da dove vengono i clic Kelkoo (rapporto /raw, un clic per riga). Si stampano SOLO conteggi: mai IP, identificativi o indirizzi interi.
async function kelkooOrigine(da, a) {
  const r = await fetch("https://api.kelkoogroup.net/publisher/reports/v1/raw?" + new URLSearchParams({ start: da, end: a }), { headers: { Authorization: "Bearer " + (process.env.KELKOO_TOKEN || "").trim(), Accept: "application/json" }, signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw Error("Kelkoo raw risponde " + r.status);
  const t = await r.text(); let L; try { L = JSON.parse(t) } catch { L = t.trim().split("\n").map(x => { try { return JSON.parse(x) } catch { return null } }).filter(Boolean) }
  if (!Array.isArray(L)) L = Object.values(L).find(Array.isArray) || [];
  console.log(`KELKOO dettaglio ${da} - ${a}: ${L.length} clic. Campi: ${Object.keys(L[0] || {}).join(", ")}`);
  const corto = (k, v) => { v = String(v); if (/timestamp|clickdate|clicktime|^date/i.test(k)) return (v.match(/T(\d\d)/) || [, v.slice(0, 13)])[1]; if (/url|refer/i.test(k)) { try { const u = new URL(v); return u.hostname + "/" + u.pathname.split("/")[1] } catch { return v ? "altro" : "vuoto" } } return v.slice(0, 60) };
  for (const k of Object.keys(L[0] || {})) { if (/(^|[a-z])(ip|id|ids)$|Ip|token|cookie|email|query|title/i.test(k) && !/^(service|merchant)/i.test(k)) continue;
    const m = new Map(); for (const x of L) { const v = corto(k, x[k] ?? "vuoto"); m.set(v, (m.get(v) || 0) + 1) } if (m.size > 60 && !/agent|merchant|browser/i.test(k)) continue;
    console.log(`   ${k}: ` + [...m].sort((p, q) => q[1] - p[1]).slice(0, 14).map(([v, c]) => `${v} ${c}`).join(" | ")) }
}
// Clic ai negozi contati dal nostro sito (functions/api/conta.js): solo totali. Stessa pubblicazione su pages.dev, come tools/controllo-live.js.
async function sito() {
  const r = await fetch("https://kualphone.pages.dev/api/conta?g=30", { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw Error("SITO risponde " + r.status);
  const d = await r.json(), riga = (L, k) => (L || []).map(x => `${x[k]}: ${n(x.n)}`).join(" | ");
  console.log(`SITO clic ai negozi, 30 giorni: ${n(d.totale)}`);
  console.log("SITO per giorno: " + riga(d.giorni, "g")); console.log("SITO per negozio: " + riga(d.negozi, "negozio"));
  console.log("SITO per pagina: " + riga((d.pagine || []).slice(0, 20), "pagina"));
}
(async () => {
  const mese = g(0).slice(0, 8) + "01"; let ko = 0;
  const prova = async f => { try { await f(); } catch (e) { ko++; console.log("Errore:", e.message); } };
  if (!T) { ko++; console.log("Errore: AWIN chiave AWIN_API_TOKEN mancante"); }
  else { await prova(() => awin(g(1), g(1), "ieri")); await prova(() => awin(mese, g(0), "questo mese")); }
  await prova(() => kelkoo(g(1), g(1), "ieri")); await prova(() => kelkoo(g(1).slice(0, 8) + "01", g(1), "questo mese"));   // Kelkoo non dà la giornata in corso (risponde 501)
  await prova(() => kelkooOrigine(g(1), g(1)));
  await prova(sito);
  process.exit(ko ? 1 : 0);
})();
