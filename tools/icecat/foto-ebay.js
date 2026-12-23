// Foto vere per i prodotti del catalogo base che non hanno una scheda Icecat: si prende la foto di un annuncio eBay (nuovo, venditore italiano)
// con lo stesso modello nel titolo. Dal 23/12 NON pubblica più da solo (metteva foto di ricambi): scrive solo tools/icecat/foto-proposte.json.
// Per usarne una: guardarla e metterla in "scelte" dentro tools/icecat/foto-scelte.json; quelle sbagliate in "rifiutate".
const fs = require("fs"), path = require("path"), env = process.env;
const R = path.join(__dirname, "..", ".."), EX = path.join(__dirname, "foto-proposte.json");
const norm = s => String(s).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const old = JSON.parse(fs.readFileSync(path.join(R, "tools/prezzi/catalogo.json"), "utf8"));
const foto = (() => { try { const s = fs.readFileSync(path.join(R, "public/data/foto.js"), "utf8"); return JSON.parse(s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1)); } catch (e) { return {}; } })();
let extra = {}; try { extra = JSON.parse(fs.readFileSync(EX, "utf8")); } catch (e) {}
const NO=/\b(cover|custodia|case|pellicola|vetro|protezione|ricambi?o?|batteria per|cinturino|strap|filtr[oi]|spazzol[ae]|sacchett[oi]|telecomando|staffa|supporto|caricatore|cavo|adattatore|guarnizione|usato|ricondizionat\w*|difettos\w*|compatibile|display|lcd|schermo per|motore|scheda (madre|elettronica)|cestello|paletta|cerniera|kit|ugello|hotend|piatto|dummy|refurbished|solo scatola|scatola vuota)\b/i;
// foto controllate a vista (foto-scelte.json): quelle rifiutate non tornano più
let SC = { scelte: {}, rifiutate: {} }; try { SC = JSON.parse(fs.readFileSync(path.join(__dirname, "foto-scelte.json"), "utf8")); } catch (e) {}
const VAR = /^(pro|max|mini|plus|ultra|lite|fe|neo|se|air|digital|active|fs|edge|ii|iii)$/;   // cambiano modello
const CAT = { telefono: "9355", tv: "11071", tablet: "171485", laptop: "177", watch: "178893", buds: "112529", console: "139971", monitor: "80053" };
const ok = (w, tt, ts) => ts.has(w) || (w.length >= 5 && /\d/.test(w) && tt.some(x => x.startsWith(w)));
(async () => {
  if (!env.EBAY_CLIENT_ID || !env.EBAY_CLIENT_SECRET) return console.log("eBay: chiavi mancanti, salto");
  const tr = await fetch("https://api.ebay.com/identity/v1/oauth2/token", { method: "POST",
    headers: { Authorization: "Basic " + Buffer.from(env.EBAY_CLIENT_ID.trim() + ":" + env.EBAY_CLIENT_SECRET.trim()).toString("base64"), "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials&scope=" + encodeURIComponent("https://api.ebay.com/oauth/api_scope") });
  if (!tr.ok) return console.log("eBay: accesso rifiutato", tr.status);
  const H = { Authorization: "Bearer " + (await tr.json()).access_token, "X-EBAY-C-MARKETPLACE-ID": "EBAY_IT" };
  let n = 0, tot = 0;
  for (const o of old) {
    if (foto[o.k] || SC.scelte[o.k] || (extra[o.k] && !SC.rifiutate[extra[o.k][0]])) continue;
    tot++;
    const b = norm(o.b).split(" ")[0], ot = norm(o.n).split(" ").filter(w => w !== b && w !== "5g" && w !== "4g");
    const q = new URLSearchParams({ q: o.b + " " + o.n.replace(/["”]/g, ""), limit: "30", ...(CAT[o.c] ? { category_ids: CAT[o.c] } : {}),
      filter: "buyingOptions:{FIXED_PRICE},conditionIds:{1000},priceCurrency:EUR,deliveryCountry:IT" + (o.pr ? `,price:[${Math.round(o.pr * .5)}..${Math.round(o.pr * 2.5)}]` : "") });
    const r = await fetch("https://api.ebay.com/buy/browse/v1/item_summary/search?" + q, { headers: H });
    if (r.status === 429) { console.log("limite eBay, mi fermo"); break; }
    if (!r.ok) { console.log("errore", r.status, o.k); continue; }
    const j = await r.json();
    for (const it of j.itemSummaries || []) {
      const ti = it.title || "", tt = norm(ti).split(" "), ts = new Set(tt);
      if (NO.test(ti) || !ts.has(b) || !ot.every(w => ok(w, tt, ts)) || tt.some(w => VAR.test(w) && !ot.includes(w))) continue;
      const u = it.image?.imageUrl; if (!u || SC.rifiutate[u.replace(/s-l\d+\./, "s-l500.")]) continue;
      extra[o.k] = [u.replace(/s-l\d+\./, "s-l500.")]; n++; console.log("foto:", o.k, "←", ti.slice(0, 70)); break;
    }
    await new Promise(z => setTimeout(z, 150));
  }
  fs.writeFileSync(EX, JSON.stringify(extra, null, 0));
  console.log("senza foto cercati:", tot, "- trovate ora:", n);
})();
