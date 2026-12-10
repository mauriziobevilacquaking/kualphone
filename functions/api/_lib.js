// Funzioni comuni del server di KualPhone (Cloudflare Pages Functions + database D1).
export const CLIENT_ID = "909858069582-6ug0d1m2dnu0kbu946qt82di5lk4e8t9.apps.googleusercontent.com";
const DAY = 86400;
export const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...extra } });
export const now = () => new Date().toISOString();
export function cookie(req, name) {
  const m = (req.headers.get("cookie") || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
  return m ? m[1] : "";
}
export function sessionCookie(token, maxAge = 180 * DAY) {
  return `kp_s=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}
export async function newSession(env, email) {
  const b = new Uint8Array(32); crypto.getRandomValues(b);
  const token = [...b].map(x => x.toString(16).padStart(2, "0")).join("");
  await env.DB.prepare("INSERT INTO sessioni (token, email, scade) VALUES (?, ?, ?)")
    .bind(token, email, Math.floor(Date.now() / 1000) + 180 * DAY).run();
  return token;
}
export async function user(env, req) {
  const t = cookie(req, "kp_s");
  if (!/^[0-9a-f]{64}$/.test(t)) return null;
  return await env.DB.prepare("SELECT u.email, u.nome, u.foto FROM sessioni s JOIN utenti u ON u.email = s.email WHERE s.token = ? AND s.scade > ?")
    .bind(t, Math.floor(Date.now() / 1000)).first();
}
// Accetta solo richieste dal sito stesso (niente moduli da altri siti).
export function sameOrigin(req) {
  const o = req.headers.get("origin");
  return !o || o === new URL(req.url).origin;
}
export const validKey = k => typeof k === "string" && /^[a-z]+:[a-z0-9-]{1,80}$/.test(k);
