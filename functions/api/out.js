// Uscita verso i negozi: registra il clic (per controllare le commissioni) e porta al negozio.
// Ogni clic riceve un codice (clickref) che le reti di affiliazione riportano nei report delle vendite:
// così ogni vendita si può abbinare al clic che l'ha generata.
const OK = /(^|\.)(amazon\.it|amazon\.com|amzn\.to|awin1\.com|ebay\.it|ebay\.com|aliexpress\.com|lycamobile\.it|lebara\.it|vodafone\.it|kelkoogroup\.net)$/i;
export async function onRequestGet({ request, env }) {
  const q = new URL(request.url).searchParams;
  let u; try { u = new URL(q.get("u") || ""); } catch { return new Response("Link non valido", { status: 400 }); }
  if (u.protocol !== "https:" || !OK.test(u.hostname)) return new Response("Link non valido", { status: 400 });
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 14);
  if (/awin1\.com$/i.test(u.hostname)) u.searchParams.set("clickref", id);
  else if (/ebay\./i.test(u.hostname) && u.searchParams.has("campid")) u.searchParams.set("customid", id);
  try {
    await env.DB.prepare("INSERT INTO clic (id, quando, negozio, pagina, destinazione) VALUES (?, ?, ?, ?, ?)")
      .bind(id, new Date().toISOString(), u.hostname.replace(/^www\./, ""), (q.get("p") || "").slice(0, 150), u.toString().slice(0, 500)).run();
  } catch (e) { /* il registro non deve mai bloccare l'acquisto */ }
  return new Response(null, { status: 302, headers: { location: u.toString(), "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", "referrer-policy": "no-referrer-when-downgrade" } });
}
