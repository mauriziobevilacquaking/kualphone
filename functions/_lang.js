// Versioni in altre lingue (/en/ /es/ /fr/ /de/): stessa pagina italiana, con gli stessi prezzi, tradotta al momento.
import { kpMake, KPVER } from "./_i18ncore.js";
import { onRequest as scheda } from "./prodotto/[[path]].js";
const LANGS = ["en", "es", "fr", "de"], SITE = "https://kualphone.com", cache = {};
const esc = s => s.replace(/&(?!(?:[a-z]+|#\d+);)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const dec = s => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const FUORI = /^\/(vai|api|img|data|i18n|social|giramondo|vendor|en|es|fr|de)(\/|$)|\.[a-z0-9]{2,5}($|\?)/i;
async function traduttore(env, origin, l) {
  if (!cache[l]) {
    const s = await (await env.ASSETS.fetch(new URL(`/i18n/${l}.js`, origin))).text();
    const [D, P] = JSON.parse(s.slice(s.indexOf("=") + 1, s.indexOf(";\n")));
    cache[l] = kpMake(D, P, l === "en");
  }
  return cache[l];
}
export const lingua = l => async ctx => {
  const { request, env } = ctx, u = new URL(request.url);
  let path = u.pathname.slice(l.length + 1) || "/";
  if (u.pathname === "/" + l) return Response.redirect(u.origin + "/" + l + "/" + u.search, 301);
  if (/\.(?!html)[a-z0-9]{2,5}$/i.test(path)) return Response.redirect(u.origin + path + u.search, 302);
  const h = new Headers(request.headers); h.delete("if-none-match"); h.delete("if-modified-since");
  const req = new Request(u.origin + path + u.search, { method: request.method, headers: h });
  const prod = path.match(/^\/prodotto\/([^/]+)\/?$/);
  const res = prod ? await scheda({ ...ctx, request: req, params: { path: [prod[1]] } }) : await env.ASSETS.fetch(req);
  if (res.status >= 300 && res.status < 400) {
    const to = res.headers.get("location") || "/";
    return new Response(null, { status: res.status, headers: { Location: to.startsWith("/") ? "/" + l + to : to } });
  }
  if (!/text\/html/.test(res.headers.get("content-type") || "")) return res;
  const T = await traduttore(env, u.origin, l);
  const H = new Headers(res.headers); H.delete("content-length"); H.delete("etag"); H.set("content-language", l);
  const qui = SITE + "/" + l + path;
  const alt = ["it", ...LANGS].map(x => `<link rel="alternate" hreflang="${x}" href="${SITE}${x === "it" ? "" : "/" + x}${esc(path)}">`).join("") + `<link rel="alternate" hreflang="x-default" href="${SITE}${esc(path)}">`;
  const attr = names => ({ element(e) { for (const a of names) { const v = e.getAttribute(a); if (v) { const x = T(dec(v)); if (x !== dec(v)) e.setAttribute(a, x); } } } });
  let buf = "", ld = false;
  const walk = v => Array.isArray(v) ? v.map(walk) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === "inLanguage" ? l : (k === "name" || k === "text" || k === "description") && typeof x === "string" ? T(x) : walk(x)])) : v;
  const LOC = { en: "en_GB", es: "es_ES", fr: "fr_FR", de: "de_DE" };
  // 29/12/2026 (via libera di Maurizio): traduzioni fuori da Google (googlebot noindex), mai comparse in Search Console. Restano sul sito e per Bing.
  // Per rimetterle: togliere il ramo "googlebot" qui sotto e aggiungere "lingue" alle sitemap in tools/prerender.js.
  const rw = new HTMLRewriter()
    .on("html", { element(e) { e.setAttribute("lang", l); } })
    .on("head", { element(e) { e.append((prod ? "" : alt) + (prod ? '<meta name="robots" content="noindex,follow">' : '<meta name="googlebot" content="noindex,follow">'), { html: true }); } })
    .on('script[type="application/ld+json"]', { element(e) { ld = true; e.onEndTag(() => { ld = false; }); } })
    .on('meta[property="og:locale"]', { element(e) { e.setAttribute("content", LOC[l]); } })
    .on("link[rel=canonical]", { element(e) { e.setAttribute("href", qui); } })
    .on('meta[property="og:url"]', { element(e) { e.setAttribute("content", qui); } })
    .on('meta[name="description"], meta[property="og:title"], meta[property="og:description"]', attr(["content"]))
    .on("[placeholder], [title], [aria-label], [alt]", attr(["placeholder", "title", "aria-label", "alt"]))
    .on('a[href^="/"]', { element(e) { const v = e.getAttribute("href"); if (e.getAttribute("data-lang") === null && !v.startsWith("//") && !FUORI.test(v)) e.setAttribute("href", "/" + l + v); } })
    .on('script[src^="/data/prezzi.js"], script[src^="/data/prezzi-m.js"]', { element(e) { e.before(`<script src="/i18n/${l}.js?v=${KPVER}"></script>`, { html: true }); } })
    .onDocument({ text(t) {
      buf += t.text;
      if (!t.lastInTextNode) { t.remove(); return; }
      const raw = buf; buf = "";
      if (ld) { let j = raw; try { j = JSON.stringify(walk(JSON.parse(raw))).replace(/</g, "\\u003c"); } catch {} t.replace(j, { html: true }); return; }
      const d = dec(raw), x = raw.trim() ? T(d) : d;
      if (x !== d) t.replace(esc(x), { html: true }); else if (raw !== t.text) t.replace(raw, { html: true });
    } });
  return rw.transform(new Response(res.body, { status: res.status, headers: H }));
};
