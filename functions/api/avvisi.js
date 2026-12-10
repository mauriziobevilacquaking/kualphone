// Avvisi prezzo: crea (POST {k, v}) o togli (DELETE ?k=).
import { json, now, user, sameOrigin, validKey } from "./_lib.js";
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ err: "origine" }, 403);
  const u = await user(env, request); if (!u) return json({ err: "accesso" }, 401);
  let b; try { b = await request.json(); } catch { return json({ err: "dati" }, 400); }
  const v = Math.round(+b.v);
  if (!validKey(b.k) || !(v > 0 && v < 100000)) return json({ err: "dati" }, 400);
  const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM avvisi WHERE email = ?").bind(u.email).first();
  if (n.n >= 50) return json({ err: "troppi" }, 429);
  await env.DB.prepare("INSERT INTO avvisi (email, prodotto, soglia, creato) VALUES (?, ?, ?, ?) ON CONFLICT(email, prodotto) DO UPDATE SET soglia = excluded.soglia")
    .bind(u.email, b.k, v, now()).run();
  return json({ ok: true });
}
export async function onRequestDelete({ request, env }) {
  if (!sameOrigin(request)) return json({ err: "origine" }, 403);
  const u = await user(env, request); if (!u) return json({ err: "accesso" }, 401);
  const k = new URL(request.url).searchParams.get("k");
  if (!validKey(k)) return json({ err: "dati" }, 400);
  await env.DB.prepare("DELETE FROM avvisi WHERE email = ? AND prodotto = ?").bind(u.email, k).run();
  return json({ ok: true });
}
