// Storico prezzi su D1 (database gratuito di Cloudflare). Solo aggiunte: una riga per prodotto e per giorno (il prezzo minimo del giorno).
// POST /api/storico   header "x-storico-key" = segreto STORICO_KEY   corpo {"g":"2026-12-15","r":[["scheda:xyz",199.9,3],...]}
// GET  /api/storico?k=scheda:xyz   → {"k":..., "s":[["2026-12-15",199.9],...]}  (ultimi 180 giorni, in cache 1 ora)
// La tabella si crea da sola alla prima scrittura: nessun passaggio manuale sul database.
const SQL = "CREATE TABLE IF NOT EXISTS prezzi_storico (k TEXT NOT NULL, g TEXT NOT NULL, minimo REAL NOT NULL, negozi INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (k, g))";
export async function onRequestPost({ request, env }) {
  if (!env.STORICO_KEY || request.headers.get("x-storico-key") !== env.STORICO_KEY) return new Response("no", { status: 401 });
  let b; try { b = JSON.parse(await request.text()); } catch { return new Response("json", { status: 400 }); }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.g || "") || !Array.isArray(b.r)) return new Response("dati", { status: 400 });
  await env.DB.prepare(SQL).run();
  const st = env.DB.prepare("INSERT INTO prezzi_storico (k, g, minimo, negozi) VALUES (?, ?, ?, ?) ON CONFLICT(k, g) DO UPDATE SET minimo = MIN(minimo, excluded.minimo), negozi = MAX(negozi, excluded.negozi)");
  const righe = b.r.filter(x => Array.isArray(x) && typeof x[0] === "string" && x[1] > 0).slice(0, 5000);
  for (let i = 0; i < righe.length; i += 90) await env.DB.batch(righe.slice(i, i + 90).map(x => st.bind(x[0].slice(0, 200), b.g, +x[1], +x[2] || 1)));
  return new Response(JSON.stringify({ ok: righe.length }), { headers: { "content-type": "application/json" } });
}
export async function onRequestGet({ request, env }) {
  const k = new URL(request.url).searchParams.get("k") || "";
  if (!k || k.length > 200) return new Response("[]", { status: 400 });
  let s = [];
  try { s = (await env.DB.prepare("SELECT g, minimo FROM prezzi_storico WHERE k = ? ORDER BY g DESC LIMIT 180").bind(k).all()).results.reverse().map(r => [r.g, r.minimo]); } catch (e) {}
  return new Response(JSON.stringify({ k, s }), { headers: { "content-type": "application/json", "cache-control": "public, max-age=3600" } });
}
