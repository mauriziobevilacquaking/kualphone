// Opinioni degli utenti: GET ?k= (elenco), POST {k, s, t} (una per persona e prodotto).
import { json, now, user, sameOrigin, validKey } from "./_lib.js";
export async function onRequestGet({ request, env }) {
  const k = new URL(request.url).searchParams.get("k");
  if (!validKey(k)) return json({ err: "dati" }, 400);
  const r = await env.DB.prepare("SELECT nome AS u, stelle AS s, testo AS t, creato AS d FROM opinioni WHERE prodotto = ? ORDER BY creato DESC LIMIT 50").bind(k).all();
  return json({ l: r.results }, 200, { "cache-control": "public, max-age=60" });
}
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ err: "origine" }, 403);
  const u = await user(env, request); if (!u) return json({ err: "accesso" }, 401);
  let b; try { b = await request.json(); } catch { return json({ err: "dati" }, 400); }
  const s = Math.round(+b.s), t = String(b.t || "").trim().replace(/\s+/g, " ");
  if (!validKey(b.k) || !(s >= 1 && s <= 5) || t.length < 10 || t.length > 1500) return json({ err: "dati" }, 400);
  await env.DB.prepare("INSERT INTO opinioni (prodotto, email, nome, stelle, testo, creato) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(email, prodotto) DO UPDATE SET stelle = excluded.stelle, testo = excluded.testo, creato = excluded.creato")
    .bind(b.k, u.email, (u.nome || "Utente").split(" ")[0], s, t, now()).run();
  return json({ ok: true });
}
