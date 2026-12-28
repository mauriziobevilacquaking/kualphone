// Vecchi indirizzi /scheda/<id>/ → 301 in un solo salto al nuovo /prodotto/<slug>/.
// Lo slug si ricalcola con la stessa funzione del sito (functions/_slug.js, generato da tools/slug/genera.js).
// Se la pagina nuova non esiste (prodotto tolto), 301 alla pagina delle categorie: mai 404, mai catene.
// (Il controllo legge la pagina: costa una lettura dalla cache di Cloudflare, e la risposta 301 resta in cache 1 giorno.)
import { slugProdotto } from "../_slug.js";
export async function onRequest({ request, params, env }) {
  const u = new URL(request.url);
  const parti = [].concat(params.path || []).filter(Boolean);
  let dest = "/categorie/";
  if (parti.length === 1) {
    const id = decodeURIComponent(parti[0]).toLowerCase();
    const nuovo = "/prodotto/" + slugProdotto(id) + "/";
    // il sito risponde 200 anche alle pagine che non esistono (mostra la home): controllo che sia proprio la scheda giusta
    const r = await env.ASSETS.fetch(new URL(nuovo, u.origin));
    if (r.status === 200 && (await r.text()).includes(`<meta name="kp-id" content="${id.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}">`)) dest = nuovo;
    // 28/12: portatili tolti dal catalogo ma ancora mostrati da Google: elenco dei portatili, più utile della pagina delle categorie
    else if (/-computer(-portatile)?$|chromebook|notebook|laptop/.test(id)) dest = "/catalogo/portatili/";
  }
  return new Response(null, { status: 301, headers: { Location: dest + u.search, "Cache-Control": "public, max-age=86400" } });
}
