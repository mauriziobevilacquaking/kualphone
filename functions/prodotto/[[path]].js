// Pagina delle schede nate dai negozi (tools/prezzi/feed-kelkoo.js): sono migliaia e cambiano ogni giorno, quindi non hanno un file .html.
// Se il file esiste (schede del catalogo) si usa quello. Altrimenti si legge /data/p/<n>.json e si prepara la pagina completa
// (titolo, descrizione, prezzi, caratteristiche, dati strutturati): Google la legge subito, poi l'app la ridisegna uguale a tutte le altre.
import { conCodice } from "../_codice.js";
import { daGoogle, daMotori } from "../_indice.js";
const bucket = id => { let h = 5381; for (let i = 0; i < id.length; i++) h = ((h * 33) ^ id.charCodeAt(i)) >>> 0; return h % 512; };
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const img = u => !u ? "" : u[0] === "~" ? "https://images.icecat.biz/img/" + u.slice(1) : u[0] === "^" ? (p => "https://r.kelkoo.com/resize.php?country=it&merchantId=" + p[0] + "&categoryId=" + p[1] + "&trackingId=97066533&width=300&height=300&image=" + p.slice(3).join("|") + "&sign=" + p[2])(u.slice(1).split("|")) : u;
const link = u => u && u.startsWith("~k") ? "https://it-go.kelkoogroup.net/permanentLinkGo?country=it&id=691e5474-900a-4b3e-926a-cfe26d9ed90a&merchantUrl=" + u.slice(2) : u;
// Kelkoo senza href nella pagina stampata, così i robot non lo cliccano (vedi noKk in tools/prerender.js)
const kk = u => String(u || "").startsWith("https://it-go.kelkoogroup.net/") ? `data-k="${esc(u.slice(30))}"` : `href="${esc(u)}"`;
const eur = v => v.toFixed(2).replace(".", ",") + " €";
const taglia = (s, n) => s.length <= n ? s : s.slice(0, n - 1).replace(/\s\S*$/, "") + "…";
export async function onRequest({ request, params, env }) {
  const r = await env.ASSETS.fetch(request);
  const parti = [].concat(params.path || []).filter(Boolean);
  if (request.method !== "GET" || r.status !== 200 || parti.length !== 1 || !/text\/html/.test(r.headers.get("content-type") || "")) return r;
  const html = await r.text(), H = new Headers(r.headers); H.delete("content-length");
  if (html.includes('name="kp-id"')) return new Response(html, { status: 200, headers: H });   // scheda del catalogo: file già pronto
  const id = decodeURIComponent(parti[0]).toLowerCase(), base = new URL(request.url).origin;
  let t = null;
  try { const d = await env.ASSETS.fetch(new URL("/data/p/" + bucket(id) + ".json", base)); if (d.ok) t = (await d.json())[id]; } catch (e) {}
  // Indirizzo che non corrisponde a nessun prodotto: 404, non una copia della home con risposta "ok".
  if (!t) { H.delete("etag"); return new Response(html.replace('<link rel="canonical"', '<meta name="robots" content="noindex">\n<link rel="canonical"'), { status: 404, headers: H }); }
  if (t.src !== "feed") return new Response(html, { status: 200, headers: H });
  const canon = (html.match(/<link rel="canonical" href="(https:\/\/[^/"]+)/) || [, "https://kualphone.com"])[1] + "/prodotto/" + id + "/";
  const L = ((t.pz && t.pz.o) || []).map(o => ({ ...o, tot: +(o.v + (o.sp || 0)).toFixed(2) })).sort((a, b) => a.tot - b.tot), min = L.length ? L[0].tot : 0;
  const SUF = [" — Prezzo e scheda tecnica | KualPhone", " — Prezzo | KualPhone", " | KualPhone"], title = conCodice(t.n, (SUF.map(s => t.n + s).find(s => s.length <= 65)) || taglia(t.n, 53) + " | KualPhone", t.c);
  const hl = (t.hl || []).filter(h => Array.isArray(h) && h[0] && h[1]);
  const desc = taglia(`${t.n}: ${L.length ? `prezzi da ${eur(min)} in ${L.length} ${L.length > 1 ? "negozi" : "negozio"} italiani. ` : ""}${hl.slice(0, 3).map(h => h[0] + ": " + h[1]).join(", ")}${hl.length ? ". " : ""}Confronta e scegli su KualPhone.`, 158);
  const foto = (t.imgs && t.imgs.length ? t.imgs : [t.img]).filter(Boolean).map(img);
  const robots = daGoogle(id, t) ? "" : `\n<meta name="${daMotori(id, t) ? "googlebot" : "robots"}" content="noindex,follow">`;
  const ld = o => `\n<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
  const head = `\n<meta name="kp-id" content="${esc(id)}">` + (L.length ? ld({ "@context": "https://schema.org", "@type": "Product", name: t.n, url: canon, brand: { "@type": "Brand", name: t.b }, ...(foto.length ? { image: foto.slice(0, 3) } : {}), ...(t.gtin && t.gtin[0] ? { gtin13: String(t.gtin[0]).padStart(13, "0") } : {}),
    offers: { "@type": "AggregateOffer", priceCurrency: "EUR", lowPrice: min, highPrice: L[L.length - 1].tot, offerCount: L.length, offers: L.map(o => ({ "@type": "Offer", priceCurrency: "EUR", price: o.tot, seller: { "@type": "Organization", name: o.s } })) } }) : "");
  const app = `<main class="g"><div class="wrap"><div class="crumb"><a href="/categorie/">Categorie</a> › <a href="/catalogo/${esc(t.c)}/">Catalogo</a></div><h1>${esc(t.n)}</h1>${foto[0] ? `<img src="${esc(foto[0])}" alt="${esc(t.n)}" width="300" height="300" referrerpolicy="no-referrer">` : ""}` +
    (L.length ? `<h2>Prezzi</h2><ul>${L.map(o => `<li>${esc(o.s)}: <a ${kk(link(o.u))} target="_blank" rel="noopener sponsored nofollow">${eur(o.tot)}</a></li>`).join("")}</ul>` : `<p>Al momento nessun negozio ci comunica un prezzo per questo prodotto.</p>`) +
    `<h2>Caratteristiche</h2>${(t.sp || []).map(([g, F]) => `<h3>${esc(g)}</h3><table>${(F || []).map(([a, b]) => `<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join("")}</table>`).join("")}</div></main>`;
  let out = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/g, "").replace(/\n<meta name="robots"[^>]*>/, "")
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + esc(desc))
    .replace(/<link rel="canonical" href="[^"]*">/, () => `<link rel="canonical" href="${canon}">${robots}${head}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + esc(title)).replace(/(<meta property="og:description" content=")[^"]*/, (_, a) => a + esc(desc))
    .replace(/(<meta property="og:url" content=")[^"]*/, (_, a) => a + canon).replace(/(<meta property="og:type" content=")[^"]*/, (_, a) => a + "product");
  if (foto[0]) out = out.replace(/(<meta property="og:image" content=")[^"]*/, (_, a) => a + esc(foto[0]));
  // contenuto della home sostituito con quello del prodotto (il blocco #app finisce dove comincia il pulsante #fab)
  const a = out.indexOf('<div id="app">'), b = out.indexOf('<div class="fab" id="fab">');
  if (a > 0 && b > a) { const mezzo = out.slice(a, b), fine = mezzo.lastIndexOf("</main>"), coda = fine > 0 ? mezzo.slice(fine + 7) : "</div>"; out = out.slice(0, a) + '<div id="app">' + app + coda + out.slice(b); }
  H.set("cache-control", "public, max-age=0, must-revalidate"); H.delete("etag");
  return new Response(out, { status: 200, headers: H });
}
