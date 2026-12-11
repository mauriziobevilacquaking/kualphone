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
