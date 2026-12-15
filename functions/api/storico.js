// Storico prezzi su D1 (gratis). Solo aggiunte: una riga per prodotto e per giorno (prezzo minimo del giorno).
// POST /api/storico  → legge /data/prezzi.js DAL SITO STESSO e salva i minimi di oggi. Nessuna chiave: chi lo chiama
//                      non può inviare dati, può solo far rileggere il nostro file (al massimo una volta ogni 30 minuti).
// GET  /api/storico?k=scheda:xyz → {"k":..., "s":[["2026-12-15",199.9],...]} (ultimi 180 giorni, cache 1 ora)
const T = "CREATE TABLE IF NOT EXISTS prezzi_storico (k TEXT NOT NULL, g TEXT NOT NULL, minimo REAL NOT NULL, negozi INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (k, g))";
const M = "CREATE TABLE IF NOT EXISTS prezzi_storico_meta (id INTEGER PRIMARY KEY, ultimo INTEGER)";
export async function onRequestPost({ request, env }) {
  await env.DB.batch([env.DB.prepare(T), env.DB.prepare(M)]);
  const now = Date.now(), m = await env.DB.prepare("SELECT ultimo FROM prezzi_storico_meta WHERE id = 1").first();
  if (m && now - m.ultimo < 30 * 60e3) return new Response(JSON.stringify({ salto: "già fatto da poco" }), { headers: { "content-type": "application/json" } });
  const r = await env.ASSETS.fetch(new URL("/data/prezzi.js", request.url));
  if (!r.ok) return new Response("prezzi non letti", { status: 502 });
  const s = await r.text(), j = JSON.parse(s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1));
  const g = new Date().toISOString().slice(0, 10);
  const st = env.DB.prepare("INSERT INTO prezzi_storico (k, g, minimo, negozi) VALUES (?, ?, ?, ?) ON CONFLICT(k, g) DO UPDATE SET minimo = MIN(minimo, excluded.minimo), negozi = MAX(negozi, excluded.negozi)");
  const righe = Object.entries(j.p || {}).map(([k, v]) => [k, Math.min(...v.o.map(o => o.v + (o.sp || 0))), v.o.length]).filter(x => x[1] > 0);
  for (let i = 0; i < righe.length; i += 90) await env.DB.batch(righe.slice(i, i + 90).map(x => st.bind(x[0].slice(0, 200), g, x[1], x[2])));
  await env.DB.prepare("INSERT INTO prezzi_storico_meta (id, ultimo) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET ultimo = excluded.ultimo").bind(now).run();
  return new Response(JSON.stringify({ ok: righe.length, g }), { headers: { "content-type": "application/json" } });
}
export async function onRequestGet({ request, env }) {
  const k = new URL(request.url).searchParams.get("k") || "";
  if (!k || k.length > 200) return new Response("[]", { status: 400 });
  let s = [];
  try { s = (await env.DB.prepare("SELECT g, minimo FROM prezzi_storico WHERE k = ? ORDER BY g DESC LIMIT 180").bind(k).all()).results.reverse().map(r => [r.g, r.minimo]); } catch (e) {}
  return new Response(JSON.stringify({ k, s }), { headers: { "content-type": "application/json", "cache-control": "public, max-age=3600" } });
}
