// Controllo: il server del sito risponde e vede il database.
export async function onRequestGet({ env }) {
  let db = false;
  try { await env.DB.prepare("SELECT 1").first(); db = true; } catch (e) {}
  return Response.json({ ok: true, db }, { headers: { "cache-control": "no-store" } });
}
