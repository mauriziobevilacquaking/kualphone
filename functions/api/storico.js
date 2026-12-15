// Storico prezzi su D1 (gratis). Solo aggiunte: una riga per prodotto e per giorno (prezzo minimo del giorno).
// POST /api/storico  → il sito rilegge il PROPRIO /data/prezzi.js e salva i minimi di oggi. Nessun dato arriva da chi chiama.
//   Limiti: al massimo una scrittura ogni 30 minuti per tutto il sito; massimo 10 chiamate al minuto per indirizzo IP.
//   Controlli: chiave "tipo:slug" (solo minuscole, numeri, trattini; max 120), prezzo tra 1 e 20.000 €, max 20 negozi,
//   massimo 20.000 righe; un prezzo che cambia di oltre 5 volte rispetto al giorno prima viene scartato.
// GET  /api/storico?k=scheda:xyz → {"k":..., "s":[["2026-12-15",199.9],...]} (ultimi 180 giorni, in cache 1 ora)
const T = "CREATE TABLE IF NOT EXISTS prezzi_storico (k TEXT NOT NULL, g TEXT NOT NULL, minimo REAL NOT NULL, negozi INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (k, g))";
const M = "CREATE TABLE IF NOT EXISTS prezzi_storico_meta (id TEXT PRIMARY KEY, ultimo INTEGER, n INTEGER DEFAULT 0)";
const KEY = /^[a-z]{2,12}:[a-z0-9][a-z0-9-]{0,110}$/;
const J = (d, st = 200, h = {}) => new Response(JSON.stringify(d), { status: st, headers: { "content-type": "application/json", "cache-control": "no-store", ...h } });
async function limiteIp(env, req, max) {   // finestra di 1 minuto per IP
  const ip = req.headers.get("cf-connecting-ip") || "0", min = Math.floor(Date.now() / 60e3), id = "ip:" + ip + ":" + min;
  const r = await env.DB.prepare("INSERT INTO prezzi_storico_meta (id, ultimo, n) VALUES (?, ?, 1) ON CONFLICT(id) DO UPDATE SET n = n + 1 RETURNING n").bind(id, Date.now()).first();
  if (Math.random() < 0.02) await env.DB.prepare("DELETE FROM prezzi_storico_meta WHERE id LIKE 'ip:%' AND ultimo < ?").bind(Date.now() - 3600e3).run();
  return (r && r.n) > max;
}
export async function onRequestPost({ request, env }) {
  await env.DB.batch([env.DB.prepare(T), env.DB.prepare(M)]);
  if (await limiteIp(env, request, 10)) return J({ errore: "troppe richieste" }, 429, { "retry-after": "60" });
  const now = Date.now(), m = await env.DB.prepare("SELECT ultimo FROM prezzi_storico_meta WHERE id = 'scrittura'").first();
  if (m && now - m.ultimo < 30 * 60e3) return J({ salto: "già fatto da poco" });
  const r = await env.ASSETS.fetch(new URL("/data/prezzi.js", request.url));
  if (!r.ok) return J({ errore: "prezzi non letti" }, 502);
  let j; try { const s = await r.text(); j = JSON.parse(s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1)); } catch { return J({ errore: "prezzi non validi" }, 502); }
  if (!j || typeof j.p !== "object") return J({ errore: "forma non valida" }, 502);
  const g = new Date().toISOString().slice(0, 10), ieri = new Date(now - 864e5).toISOString().slice(0, 10);
  const scarti = {}, sc = x => scarti[x] = (scarti[x] || 0) + 1, righe = [];
  for (const [k, v] of Object.entries(j.p).slice(0, 20000)) {
    if (!KEY.test(k)) { sc("chiave"); continue; }
    const o = Array.isArray(v && v.o) ? v.o.slice(0, 20) : [];
    const tot = o.map(x => +x.v + (+x.sp || 0)).filter(x => Number.isFinite(x) && x >= 1 && x <= 20000);
    if (!tot.length) { sc("prezzo fuori scala"); continue; }
    righe.push([k, Math.round(Math.min(...tot) * 100) / 100, tot.length]);
  }
  // salto troppo grande rispetto a ieri (es. un accessorio scambiato per il prodotto): non entra nello storico
  const prev = {};
  for (let i = 0; i < righe.length; i += 90) {
    const ks = righe.slice(i, i + 90).map(x => x[0]);
    const q = await env.DB.prepare(`SELECT k, minimo FROM prezzi_storico WHERE g = ? AND k IN (${ks.map(() => "?").join(",")})`).bind(ieri, ...ks).all();
    for (const x of q.results) prev[x.k] = x.minimo;
  }
  const ok = righe.filter(x => { const p = prev[x[0]]; if (p && (x[1] > p * 5 || x[1] < p / 5)) { sc("salto oltre 5 volte"); return false; } return true; });
  const st = env.DB.prepare("INSERT INTO prezzi_storico (k, g, minimo, negozi) VALUES (?, ?, ?, ?) ON CONFLICT(k, g) DO UPDATE SET minimo = MIN(minimo, excluded.minimo), negozi = MAX(negozi, excluded.negozi)");
  for (let i = 0; i < ok.length; i += 90) await env.DB.batch(ok.slice(i, i + 90).map(x => st.bind(x[0], g, x[1], x[2])));
  await env.DB.prepare("INSERT INTO prezzi_storico_meta (id, ultimo) VALUES ('scrittura', ?) ON CONFLICT(id) DO UPDATE SET ultimo = excluded.ultimo").bind(now).run();
  return J({ ok: ok.length, g, scarti });
}
export async function onRequestGet({ request, env }) {
  const k = new URL(request.url).searchParams.get("k") || "";
  if (!KEY.test(k)) return J({ errore: "chiave non valida" }, 400);
  let s = [];
  try { s = (await env.DB.prepare("SELECT g, minimo FROM prezzi_storico WHERE k = ? ORDER BY g DESC LIMIT 180").bind(k).all()).results.reverse().map(r => [r.g, r.minimo]); } catch (e) {}
  return J({ k, s }, 200, { "cache-control": "public, max-age=3600" });
}
export async function onRequest() { return J({ errore: "metodo non ammesso" }, 405, { allow: "GET, POST" }); }
