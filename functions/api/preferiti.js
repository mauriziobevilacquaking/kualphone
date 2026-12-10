// Preferiti: POST {k, on} salva o toglie.
import { json, now, user, sameOrigin, validKey } from "./_lib.js";
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ err: "origine" }, 403);
  const u = await user(env, request); if (!u) return json({ err: "accesso" }, 401);
  let b; try { b = await request.json(); } catch { return json({ err: "dati" }, 400); }
  if (!validKey(b.k)) return json({ err: "dati" }, 400);
  if (b.on) {
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM preferiti WHERE email = ?").bind(u.email).first();
    if (n.n >= 300) return json({ err: "troppi" }, 429);
    await env.DB.prepare("INSERT OR IGNORE INTO preferiti (email, prodotto, creato) VALUES (?, ?, ?)").bind(u.email, b.k, now()).run();
  } else await env.DB.prepare("DELETE FROM preferiti WHERE email = ? AND prodotto = ?").bind(u.email, b.k).run();
  return json({ ok: true });
}
