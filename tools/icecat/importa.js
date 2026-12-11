// Importa il catalogo dalle schede ufficiali dei produttori (Open Icecat).
// Gira su GitHub Actions (workflow "Catalogo Icecat"). Servono:
//   ICECAT_USER (default "kualphone") e ICECAT_PASSWORD (secret di GitHub, lo inserisce Maurizio).
// Scrive:
//   public/data/catalogo.json          elenco categorie
//   public/data/cat/<categoria>.json   elenco prodotti di ogni categoria (per le pagine elenco)
//   public/data/p/<id>.json            scheda completa di ogni prodotto
//   tools/icecat/categorie.json        cache: codice categoria Icecat -> nome italiano
// Nessun prezzo: i prezzi arrivano solo dai negozi (tools/prezzi/aggiorna.js).
const https = require("https"), zlib = require("zlib"), fs = require("fs"), path = require("path"), readline = require("readline");
const ROOT = path.join(__dirname, "..", ".."), PUB = path.join(ROOT, "public");
const USER = process.env.ICECAT_USER || "kualphone", PASS = process.env.ICECAT_PASSWORD || "";
const LANG = "IT", MAXTOT = +(process.env.ICECAT_MAX || 9000);
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

// Categorie del sito: nome italiano della categoria Icecat (regex) -> categoria KualPhone, con quanti prodotti tenere.
const MAP = [
  ["telefoni", "Smartphone", /^smartphone|^cellulari$|^telefoni cellulari/i, 2400],
  ["tv", "Televisori", /^tv$|^televisor/i, 1120],
  ["tablet", "Tablet", /^tablet$|^tablet pc/i, 480],
  ["smartwatch", "Smartwatch e fitness", /^smartwatch|^orologi (intelligenti|sportivi)|^tracker di attività|^activity tracker|^fitness tracker/i, 480],
  ["cuffie", "Cuffie e auricolari", /^cuffie|^auricolari/i, 640],
  ["portatili", "PC portatili", /^notebook|^computer portatil|^pc portatil|^laptop/i, 800],
  ["monitor", "Monitor", /^monitor pc|^monitor$|^monitor da gioco/i, 480],
  ["console", "Console", /^console$|^console di gioco|^console per videogiochi/i, 128],
  ["lavatrici", "Lavatrici", /^lavatric/i, 400],
  ["asciugatrici", "Asciugatrici", /^asciugatric/i, 192],
  ["frigoriferi", "Frigoriferi", /^frigorifer/i, 480],
  ["lavastoviglie", "Lavastoviglie", /^lavastoviglie/i, 320],
  ["aspirapolvere", "Aspirapolvere e scope", /^aspirapolvere|^scope elettriche|^robot aspirapolvere/i, 400],
  ["caffe", "Macchine da caffè", /^macchin.*caff|^caffettier/i, 320],
  ["friggitrici", "Friggitrici", /^friggitric/i, 192],
  ["forni", "Forni a microonde", /^forni a microonde|^microonde/i, 192],
  ["stampanti-3d", "Stampanti 3D", /^stampanti 3d/i, 128],
  ["rasoi", "Rasoi e regolabarba", /^rasoi|^rasoio|^regolabarb|^tagliacapelli/i, 240],
  ["spazzolini", "Spazzolini elettrici", /^spazzolini elettrici/i, 160],
  ["capelli", "Asciugacapelli e piastre", /^asciugacapell|^piastr|^arricciacapell|^styler|^spazzole per capelli/i, 240],
  ["fotocamere", "Fotocamere", /^fotocamere digitali|^fotocamere mirrorless|^fotocamere reflex|^action camera/i, 240],
  ["altoparlanti", "Casse e soundbar", /soundbar|^altoparlanti portatili|^docking station con altoparlanti|^smart speaker/i, 320],
];
// mai accessori, ricambi o prodotti professionali
const NO = /accessor|ricamb|parti |testin|montaggio|rack|POS|batterie|supporti|custodi|cover|cavi|caricabatt|filtri|sacchetti|cartucce|pellicol|adattator|borse|tastier|berretti|protezione dell/i;
// Caratteristiche da mostrare nelle schede elenco, per categoria (nomi Icecat in italiano)
const HL = {
  telefoni: [/diagonale schermo/i, /Capacità della RAM/i, /memoria interna/i, /Capacità della batteria/i],
  tv: [/diagonale/i, /^Risoluzione del display/i, /Tipo di display|Tecnologia display/i, /Sistema operativo/i],
  tablet: [/diagonale/i, /Capacità della RAM/i, /memoria interna/i, /Sistema operativo/i],
  portatili: [/diagonale/i, /Modello del processore/i, /Capacità della RAM/i, /Capacità totale di archiviazione|SSD/i],
  monitor: [/diagonale/i, /Risoluzione del display/i, /Tempo massimo di refresh|Frequenza/i, /Tipo di pannello/i],
  lavatrici: [/Capacità di carico/i, /Classe di efficienza energetica/i, /Velocità di centrifuga/i, /rumore/i],
  frigoriferi: [/Capacità netta totale|Capacità totale/i, /Classe di efficienza energetica/i, /No Frost|Sistema di sbrinamento/i, /rumore/i],
};
const UNITS = { "cd/m²": 1 };

function get(url, { auth, json, raw } = {}) {
  return new Promise((ok, ko) => {
    const o = { headers: { "user-agent": "KualPhone/1.0 (+https://kualphone.com)", "accept-encoding": "gzip" } };
    if (auth) o.headers.authorization = "Basic " + Buffer.from(USER + ":" + PASS).toString("base64");
    https.get(url, o, r => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) { r.resume(); return get(new URL(r.headers.location, url).href, { auth, json, raw }).then(ok, ko) }
      if (r.statusCode !== 200) { r.resume(); return ko(new Error("HTTP " + r.statusCode + " " + url.split("?")[0])) }
      let s = r; if (r.headers["content-encoding"] === "gzip") s = r.pipe(zlib.createGunzip());
      if (raw) return ok(s);
      const ch = []; s.on("data", c => ch.push(c)); s.on("end", () => { const t = Buffer.concat(ch).toString("utf8"); try { ok(json ? JSON.parse(t) : t) } catch (e) { ko(e) } }); s.on("error", ko);
    }).on("error", ko).setTimeout(60000, function () { this.destroy(new Error("timeout")) });
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function live(id) {
  for (let i = 0; i < 3; i++) {
    try { const j = await get(`https://live.icecat.biz/api/?UserName=${encodeURIComponent(USER)}&Language=it&icecat_id=${id}`, { json: true }); return j && j.data } catch (e) { if (/HTTP 4/.test(e.message)) return null; await sleep(1500 * (i + 1)) }
  }
  return null;
}
const slug = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/["'’()+]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

// 1) indice dei prodotti in commercio (file grande: lo leggo riga per riga)
async function leggiIndice() {
  if (!PASS) throw new Error("ICECAT_PASSWORD mancante: va inserita nei Secrets di GitHub");
  const url = `https://data.icecat.biz/export/freexml/${LANG}/on_market.index.csv.gz`;
  log("scarico indice", url);
  let s = await get(url, { auth: true, raw: true });
  // il file è .gz anche quando il server non lo dichiara
  const peek = await new Promise(r => s.once("readable", () => { const b = s.read(2); s.unshift(b); r(b) }));
  if (peek && peek[0] === 0x1f && peek[1] === 0x8b) s = s.pipe(zlib.createGunzip());
  const rl = readline.createInterface({ input: s, crlfDelay: Infinity });
  let H = null, sep = "\t", n = 0;
  const per = new Map(); // catid -> {v: viste totali, rows: []}
  for await (const line of rl) {
    if (!H) { sep = line.includes("\t") ? "\t" : line.includes(";") ? ";" : ","; H = Object.fromEntries(line.split(sep).map((h, i) => [h.trim().toLowerCase(), i])); log("colonne:", Object.keys(H).join(",")); continue }
    const c = line.split(sep); n++;
    const g = k => (H[k] === undefined ? "" : (c[H[k]] || "").trim());
    if (g("on_market") === "0") continue;
    const cm = g("country_market"); if (cm && !cm.split(/[;,]/).map(x => x.trim().toUpperCase()).includes("IT")) continue;
    const cat = g("catid"), v = +g("product_view") || 0, id = g("product_id");
    if (!cat || !id) continue;
    let e = per.get(cat); if (!e) per.set(cat, e = { v: 0, rows: [] });
    e.v += v; e.rows.push([v, id, g("m_supplier_name") || g("supplier_id"), g("model_name"), g("date_added")]);
    if (e.rows.length > 6000) { e.rows.sort((a, b) => b[0] - a[0]); e.rows.length = 2500 }
  }
  log("righe lette", n, "categorie", per.size);
  return per;
}

// 2) nome italiano delle categorie più viste (cache in tools/icecat/categorie.json)
async function nomiCategorie(per) {
  const f = path.join(__dirname, "categorie.json");
  const cache = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {};
  const top = [...per.entries()].sort((a, b) => b[1].v - a[1].v).slice(0, 1400);
  Object.assign(cache, { "1893": cache["1893"] || "Smartphones", "1637": cache["1637"] || "Cuffie e auricolari" });
  let nuove = 0;
  for (const [cat, e] of top) {
    if (cache[cat]) continue;
    e.rows.sort((a, b) => b[0] - a[0]);
    for (const r of e.rows.slice(0, 20)) { const d = await live(r[1]); const nm = d && d.GeneralInfo && d.GeneralInfo.Category && d.GeneralInfo.Category.Name && d.GeneralInfo.Category.Name.Value; if (nm) { cache[cat] = nm; nuove++; break } }
  }
  fs.writeFileSync(f, JSON.stringify(cache, null, 1));
  log("nomi categorie: nuove", nuove, "totali", Object.keys(cache).length);
  return cache;
}

// Campi per i filtri delle pagine elenco: [chiave, regex sul nome Icecat, tipo]
const FIL = {
  telefoni: [["ram", /^Capacità della RAM$/i, "num"], ["mem", /^Capacità memoria interna$/i, "num"], ["bat", /^Capacità della batteria$/i, "num"], ["sc", /diagonale schermo/i, "inch"], ["g5", /5G/i, "has"], ["nfc", /NFC/i, "bool"], ["os", /^Sistema operativo incluso$/i, "os"], ["hz", /Tempo massimo di refresh/i, "num"], ["mp", /^Risoluzione fotocamera posteriore \(numerico\)$/i, "num"]],
  tablet: [["ram", /^Capacità della RAM$/i, "num"], ["mem", /^Capacità memoria interna$|Capacità di archiviazione/i, "num"], ["sc", /diagonale/i, "inch"], ["os", /^Sistema operativo incluso$/i, "os"]],
  tv: [["sc", /diagonale/i, "inch"], ["res", /^Risoluzione del display$/i, "res"], ["hz", /refresh|Frequenza di aggiornamento/i, "num"], ["os", /^Sistema operativo|Piattaforma Smart TV/i, "txt"]],
  portatili: [["ram", /^RAM interna$|^Capacità della RAM$/i, "num"], ["mem", /Capacità totale di archiviazione|^Capacità totale SSD/i, "num"], ["sc", /diagonale/i, "inch"], ["os", /^Sistema operativo incluso$/i, "os"]],
  monitor: [["sc", /diagonale/i, "inch"], ["res", /^Risoluzione del display$/i, "res"], ["hz", /refresh|Frequenza/i, "num"]],
};
function campi(d, k) {
  const F = FIL[k]; if (!F) return {};
  const all = (d.FeaturesGroups || []).flatMap(g => (g.Features || []).map(f => [f.Feature && f.Feature.Name && f.Feature.Name.Value || "", String(f.Value || ""), String(f.PresentationValue || "")]));
  const o = {};
  for (const [key, re, t] of F) {
    const x = all.find(a => re.test(a[0]) && a[1]); if (!x) continue;
    const [, v, pv] = x;
    if (t === "num") { const n = parseFloat(v.replace(",", ".")); if (n > 0) o[key] = n }
    else if (t === "inch") { const m = pv.match(/\(([\d.,]+)"\)/) || pv.match(/([\d.,]+)"/); if (m) o[key] = +m[1].replace(",", ".") }
    else if (t === "has") o[key] = 1;
    else if (t === "bool") { if (/^(Y|Sì|Si|Yes)$/i.test(v)) o[key] = 1 }
    else if (t === "os") o[key] = /ios|ipados/i.test(v) ? "iOS" : /android|color ?os|funtouch|origin ?os|miui|hyperos|one ?ui|oxygen|magic ?os|realme ui|hios|xos|my ?ux/i.test(v) ? "Android" : /windows/i.test(v) ? "Windows" : /chrome/i.test(v) ? "ChromeOS" : /mac/i.test(v) ? "macOS" : "Altro";
    else if (t === "res") { const m = v.match(/(\d{3,4})\s*x\s*(\d{3,4})/); if (m) { const w = +m[1]; o[key] = w >= 7000 ? "8K" : w >= 3800 ? "4K" : w >= 2500 ? "QHD" : w >= 1900 ? "Full HD" : "HD" } }
    else if (t === "txt") o[key] = v.slice(0, 30);
  }
  return o;
}
// nome leggibile: "Samsung Galaxy S22", non "Samsung SM-S901B" o il titolo lungo da negozio
function nome(gi) {
  const B = String(gi.Brand || ""), clean = t => String(t || "").replace(/\s+/g, " ").trim();
  const code = t => { const r = clean(t).replace(new RegExp("^" + B.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*", "i"), ""); return !r || /^[A-Z0-9][A-Z0-9\-\/.]{3,}$/.test(r) && /\d/.test(r) };
  const cut = t => { t = clean(t).split(/\s\d+[,.]?\d*\s*cm\s*\(/)[0]; if (t.length > 45) t = t.split(",")[0]; t = t.replace(/\s+(Smartphone|Tablet|Smartwatch)$/i, "").replace(/\s[A-Z]{1,4}-[A-Z0-9][A-Z0-9\/-]{2,}$/, ""); return t.length > 70 ? t.slice(0, 70).replace(/\s\S*$/, "") : t };
  const withB = t => (t && !t.toLowerCase().startsWith(B.toLowerCase()) ? B + " " + t : t);
  const blt = gi.TitleInfo && gi.TitleInfo.BrandLocalTitle && gi.TitleInfo.BrandLocalTitle.Value;
  const loc = gi.ProductNameInfo && gi.ProductNameInfo.ProductLocalName && gi.ProductNameInfo.ProductLocalName.Value;
  for (const c of [blt, withB(loc), gi.Title && withB(cut(gi.Title)), withB(gi.ProductName)]) { if (c && !code(c) && clean(c).length <= 70) return cut(c) }
  return cut(gi.Title || withB(gi.ProductName) || "");
}
// 3) scheda compatta di un prodotto
function scheda(d, k) {
  const gi = d.GeneralInfo || {};
  const title = nome(gi);
  const groups = (d.FeaturesGroups || []).map(g => [g.FeatureGroup && g.FeatureGroup.Name && g.FeatureGroup.Name.Value || "", (g.Features || []).map(f => [f.Feature && f.Feature.Name && f.Feature.Name.Value || "", String(f.PresentationValue || "").replace(/^Y$/, "Sì").replace(/^N$/, "No")]).filter(x => x[0] && x[1])]).filter(g => g[0] && g[1].length);
  const all = groups.flatMap(g => g[1]);
  const pick = (HL[k] || []).map(re => all.find(x => re.test(x[0]))).filter(Boolean);
  for (const x of all) { if (pick.length >= 4) break; if (!pick.includes(x) && x[1].length < 28) pick.push(x) }
  const img = d.Image && (d.Image.Pic500x500 || d.Image.HighPic || d.Image.LowPic) || "";
  const imgs = (d.Gallery || []).map(x => x.Pic500x500 || x.Pic || "").filter(Boolean).filter((u, i, a) => a.indexOf(u) === i).slice(0, 6);
  const bp = ((gi.BulletPoints && gi.BulletPoints.Values) || (gi.GeneratedBulletPoints && gi.GeneratedBulletPoints.Values) || []).map(String).filter(x => x.length < 200).slice(0, 8);
  const yr = (gi.ReleaseDate || "").match(/(\d{4})/);
  return {
    n: String(title).replace(/\s+/g, " ").trim(), b: gi.Brand || "", c: k, ic: gi.IcecatId,
    code: gi.BrandPartCode || "", gtin: (gi.GTIN || []).slice(0, 8), y: yr ? +yr[1] : null,
    img, imgs: imgs.length ? imgs : img ? [img] : [], bp, hl: pick.slice(0, 4), sp: groups, f: campi(d, k),
  };
}

async function pool(items, n, fn) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; await fn(items[k], k) } })) }

(async () => {
  const per = await leggiIndice();
  const nomi = await nomiCategorie(per);
  // categorie Icecat -> categorie sito
  const sel = new Map(MAP.map(m => [m[0], { k: m[0], n: m[1], max: m[3], rows: [] }]));
  for (const [cat, e] of per) {
    const nm = nomi[cat]; if (!nm) continue;
    if (NO.test(nm)) continue;
    const m = MAP.find(x => x[2].test(nm)); if (!m) continue;
    log("categoria", cat, nm, "->", m[0], e.rows.length);
    sel.get(m[0]).rows.push(...e.rows);
  }
  // un solo modello per nome (le varianti di colore/memoria hanno lo stesso modello), i più visti prima
  const jobs = [];
  for (const s of sel.values()) {
    s.rows.sort((a, b) => b[0] - a[0]);
    const seen = new Set();
    for (const r of s.rows) { const key = slug(r[2] + " " + (r[3] || r[1])).replace(/-(\d+gb|\d+tb|nero|bianco|blu|black|white|blue|grey|gray|silver|grigio|argento|verde|green|rosa|pink|viola|purple|gold|oro)$/g, ""); if (seen.has(key)) continue; seen.add(key); jobs.push([s.k, r[1]]); if (seen.size >= s.max) break }
  }
  jobs.length = Math.min(jobs.length, MAXTOT);
  log("schede da scaricare", jobs.length);
  // scarico le schede
  const out = [], ids = new Set();
  let fatti = 0;
  await pool(jobs, 6, async ([k, id]) => {
    const d = await live(id); fatti++; if (fatti % 250 === 0) log("schede", fatti, "/", jobs.length);
    if (!d || !d.GeneralInfo) return;
    const p = scheda(d, k); if (!p.n || !p.img || p.sp.length < 2) return;
    out.push(p);
  });
  // doppioni (stesso nome nella stessa categoria): tengo il più cercato
  { const ord = new Map(jobs.map(([k, id], i) => [String(id), i])); out.sort((a, b) => (ord.get(String(a.ic)) ?? 1e9) - (ord.get(String(b.ic)) ?? 1e9)); const vis = new Set();
    const keep = []; for (const p of out) { const key = p.c + "|" + p.n.toLowerCase(); if (vis.has(key)) continue; vis.add(key); keep.push(p) } out.length = 0; out.push(...keep) }
  // id leggibili e unici (nome, poi codice se serve)
  out.sort((a, b) => (a.c + a.n).localeCompare(b.c + b.n));
  for (const p of out) { let id = slug(p.n) || "prodotto-" + p.ic; if (ids.has(id)) id = slug(p.n + " " + p.code); if (ids.has(id)) id += "-" + p.ic; ids.add(id); p.id = id }
  if (out.length < 50) throw new Error("troppo poche schede (" + out.length + "): non cambio niente");
  // scrivo i file (riscrivo le cartelle da zero)
  for (const dir of ["cat", "p"]) { fs.rmSync(path.join(PUB, "data", dir), { recursive: true, force: true }); fs.mkdirSync(path.join(PUB, "data", dir), { recursive: true }) }
  const order = new Map(jobs.map(([k, id], i) => [String(id), i]));
  const cats = [];
  for (const s of sel.values()) {
    const L = out.filter(p => p.c === s.k).sort((a, b) => (order.get(String(a.ic)) ?? 1e9) - (order.get(String(b.ic)) ?? 1e9));
    if (!L.length) continue;
    fs.writeFileSync(path.join(PUB, "data/cat", s.k + ".json"), JSON.stringify(L.map(p => ({ id: p.id, n: p.n, b: p.b, img: p.img, hl: p.hl, y: p.y, f: p.f }))));
    cats.push({ k: s.k, n: s.n, cnt: L.length, img: L[0].img });
  }
  for (const p of out) fs.writeFileSync(path.join(PUB, "data/p", p.id + ".json"), JSON.stringify(p));
  fs.writeFileSync(path.join(PUB, "data/catalogo.json"), JSON.stringify({ agg: new Date().toISOString(), cats }));
  log("FATTO:", out.length, "schede in", cats.length, "categorie:", cats.map(c => c.k + " " + c.cnt).join(", "));
})().catch(e => { console.error("ERRORE:", e.message); process.exit(1) });
