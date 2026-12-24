// Conteggio dei clic verso i negozi: solo totali per giorno, negozio e pagina (nessun dato di persone).
// Serve al controllo di ogni giorno: https://kualphone.com/api/conta?g=30
export async function onRequestGet({ request, env }) {
  const g = Math.min(90, Math.max(1, parseInt(new URL(request.url).searchParams.get("g") || "30", 10) || 30));
  const da = new Date(Date.now() - g * 864e5).toISOString();
  const q = async s => (await env.DB.prepare(s).bind(da).all()).results || [];
  const H = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" };
  try {
    const giorni = await q("SELECT substr(quando,1,10) g, COUNT(*) n FROM clic WHERE quando >= ? GROUP BY g ORDER BY g DESC");
    const negozi = await q("SELECT negozio, COUNT(*) n FROM clic WHERE quando >= ? GROUP BY negozio ORDER BY n DESC LIMIT 30");
    const pagine = await q("SELECT pagina, COUNT(*) n FROM clic WHERE quando >= ? GROUP BY pagina ORDER BY n DESC LIMIT 30");
    return new Response(JSON.stringify({ da, totale: giorni.reduce((a, x) => a + x.n, 0), giorni, negozi, pagine }), { headers: H });
  } catch (e) { return new Response(JSON.stringify({ errore: "conteggio non disponibile" }), { status: 500, headers: H }); }
}
