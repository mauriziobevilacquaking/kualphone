// Foto vere per gli iPhone delle schede scritte a mano (manuali/iphone.json): prima c'erano disegni.
// Si cerca su eBay un annuncio NUOVO con lo stesso modello esatto nel titolo e si prende la sua foto.
// Scrive tools/icecat/foto-iphone.json {id: [url]}; manuali.js lo applica alle schede. Mai foto di un altro modello.
const fs = require("fs"), path = require("path"), env = process.env;
const OUT = path.join(__dirname, "foto-iphone.json");
const schede = JSON.parse(fs.readFileSync(path.join(__dirname, "manuali", "iphone.json"), "utf8"));
let out = {}; try { out = JSON.parse(fs.readFileSync(OUT, "utf8")); } catch (e) {}
const norm = s => String(s).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const NO = /cover|custodia|case\b|pellicola|vetro|protezione|ricambio|ricambi|batteria|cinturino|strap|caricatore|cavo|adattatore|guarnizione|usato|difettos|scatola|compatibile|dummy|finto|display|schermo|lcd|bumper|magsafe/i;
const VAR = new Set(["pro", "max", "plus", "mini", "air", "se", "duo", "ultra"]);
// il titolo deve avere "iphone" seguito esattamente dal modello (e nessuna variante in più)
function ok(titolo, n) {
  if (NO.test(titolo)) return false;
  const t = norm(titolo).split(" "), i = t.indexOf("iphone"); if (i < 0) return false;
  const m = norm(n).split(" "), j = m.indexOf("iphone"), mod = m.slice(j + 1);
  if (mod[0] === "se") {
    const g = /3/.test(mod.join(" ")) ? /2022|3a|3 generazione|terza|3rd/ : /2020|2a|2 generazione|seconda|2nd/;
    return t[i + 1] === "se" && g.test(norm(titolo)) && !(/3/.test(mod.join(" ")) ? /2020|2a|2nd/ : /2022|3a|3rd/).test(norm(titolo));
  }
  const k = mod.filter(x => !/^generazione|^\d+a$/.test(x));
  for (let q = 0; q < k.length; q++) if (t[i + 1 + q] !== k[q]) return false;
  const next = t[i + 1 + k.length];
  return !(next && VAR.has(next));
}
(async () => {
  if (!env.EBAY_CLIENT_ID || !env.EBAY_CLIENT_SECRET) return console.log("eBay: chiavi mancanti, salto");
  const tr = await fetch("https://api.ebay.com/identity/v1/oauth2/token", { method: "POST",
    headers: { Authorization: "Basic " + Buffer.from(env.EBAY_CLIENT_ID.trim() + ":" + env.EBAY_CLIENT_SECRET.trim()).toString("base64"), "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials&scope=" + encodeURIComponent("https://api.ebay.com/oauth/api_scope") });
  if (!tr.ok) return console.log("eBay: accesso rifiutato", tr.status);
  const H = { Authorization: "Bearer " + (await tr.json()).access_token, "X-EBAY-C-MARKETPLACE-ID": "EBAY_IT" };
  let n = 0;
  for (const s of schede) {
    if (out[s.id]) continue;
    const cond = ["1000|1500", "2000|2010|2020|2030"];
    let fatto = false;
    for (const c of cond) {
      const q = new URLSearchParams({ q: s.n.replace(/[()ªª]/g, ""), limit: "50", category_ids: "9355",
        filter: `buyingOptions:{FIXED_PRICE},conditionIds:{${c}},priceCurrency:EUR,deliveryCountry:IT` });
      const r = await fetch("https://api.ebay.com/buy/browse/v1/item_summary/search?" + q, { headers: H });
      if (r.status === 429) { console.log("limite eBay, mi fermo"); fatto = true; break; }
      if (!r.ok) { console.log("errore", r.status, s.id); break; }
      const j = await r.json();
      for (const it of j.itemSummaries || []) {
        const u = it.image && it.image.imageUrl;
        if (!u || !ok(it.title || "", s.n)) continue;
        out[s.id] = [u.replace(/s-l\d+\./, "s-l800.")]; n++; fatto = true; console.log("foto:", s.n, "←", (it.title || "").slice(0, 70)); break;
      }
      if (fatto) break;
    }
    if (fatto && !out[s.id]) break;
    await new Promise(z => setTimeout(z, 150));
  }
  fs.writeFileSync(OUT, JSON.stringify(out));
  console.log("iPhone con foto vera:", Object.keys(out).length, "/", schede.length, "- nuove:", n);
})();
