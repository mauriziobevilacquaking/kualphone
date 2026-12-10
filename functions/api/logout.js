import { json, cookie, sessionCookie, sameOrigin } from "./_lib.js";
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ err: "origine" }, 403);
  const t = cookie(request, "kp_s");
  if (t) await env.DB.prepare("DELETE FROM sessioni WHERE token = ?").bind(t).run();
  return json({ ok: true }, 200, { "set-cookie": sessionCookie("", 0) });
}
