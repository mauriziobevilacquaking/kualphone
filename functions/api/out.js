// Registro dei clic verso i negozi (per controllare le commissioni).
// Il link porta SEMPRE direttamente al negozio: qui arriva solo una notifica in parallelo (navigator.sendBeacon),
// così non "mascheriamo" mai i link di affiliazione (regole Amazon, Awin, eBay, Kelkoo).
// Il codice del clic (id) è lo stesso che il sito aggiunge al link Awin (clickref) o eBay (customid):
// così ogni vendita nei report delle reti si abbina al clic che l'ha generata.
export async function onRequestPost({ request, env }) {
  let b; try { b = JSON.parse(await request.text()); } catch { return new Response(null, { status: 204 }); }
  const id = String(b.id || "").replace(/[^a-z0-9]/gi, "").slice(0, 20);
  let host = ""; try { host = new URL(String(b.u || "")).hostname.replace(/^www\./, ""); } catch {}
  if (id && host) {
    try {
      await env.DB.prepare("INSERT OR IGNORE INTO clic (id, quando, negozio, pagina, destinazione) VALUES (?, ?, ?, ?, ?)")
        .bind(id, new Date().toISOString(), host.slice(0, 60), String(b.p || "").slice(0, 150), String(b.u || "").slice(0, 500)).run();
    } catch (e) {}
  }
  return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
}
// Compatibilità con le pagine pubblicate prima del passaggio ai link diretti: porta al negozio (solo domini dei partner).
const OK = /(^|\.)(amazon\.it|amazon\.com|amzn\.to|awin1\.com|ebay\.it|ebay\.com|aliexpress\.com|lycamobile\.it|lebara\.it|vodafone\.it)$/i;
export async function onRequestGet({ request }) {
  let u; try { u = new URL(new URL(request.url).searchParams.get("u") || ""); } catch { return Response.redirect(new URL("/", request.url).toString(), 302); }
  if (u.protocol !== "https:" || !OK.test(u.hostname)) return Response.redirect(new URL("/", request.url).toString(), 302);
  return new Response(null, { status: 302, headers: { location: u.toString(), "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" } });
}
