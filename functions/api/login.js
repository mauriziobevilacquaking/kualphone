// Accesso con Google: verifica il token di Google e apre una sessione.
import { CLIENT_ID, json, now, sessionCookie, newSession, sameOrigin } from "./_lib.js";
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ err: "origine" }, 403);
  let body; try { body = await request.json(); } catch { return json({ err: "dati" }, 400); }
  const cred = String(body.credential || "");
  if (!cred || cred.length > 5000) return json({ err: "dati" }, 400);
  const r = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(cred));
  if (!r.ok) return json({ err: "token" }, 401);
  const t = await r.json();
  const okIss = t.iss === "accounts.google.com" || t.iss === "https://accounts.google.com";
  if (t.aud !== CLIENT_ID || !okIss || String(t.email_verified) !== "true" || !t.email || +t.exp * 1000 < Date.now())
    return json({ err: "token" }, 401);
  const email = String(t.email).toLowerCase(), nome = String(t.given_name || t.name || "").slice(0, 60), foto = String(t.picture || "").slice(0, 400);
  await env.DB.prepare("INSERT INTO utenti (email, nome, foto, creato, ultimo) VALUES (?, ?, ?, ?, ?) ON CONFLICT(email) DO UPDATE SET nome = excluded.nome, foto = excluded.foto, ultimo = excluded.ultimo")
    .bind(email, nome, foto, now(), now()).run();
  const token = await newSession(env, email);
  return json({ email, nome, foto }, 200, { "set-cookie": sessionCookie(token) });
}
