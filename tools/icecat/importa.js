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
const LANG = "IT", MAXTOT = +(process.env.ICECAT_MAX || 13000);
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

// Categorie del sito: nome italiano della categoria Icecat (regex) -> categoria KualPhone, con quanti prodotti tenere.
const MAP = [
  ["telefoni", "Smartphone", /^smartphone|^cellulari$|^telefoni cellulari/i, 6000],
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
  ["rasoi", "Rasoi e regolabarba", /^rasoi|^rasoio|^regolabarb|^tagliacapelli/i, 240],
  ["spazzolini", "Spazzolini elettrici", /^spazzolini elettrici/i, 160],
  ["capelli", "Asciugacapelli e piastre", /^asciugacapell|^piastr[ae] (per capelli|lisciant)|^arricciacapell|^styler|^spazzole (per capelli|lisciant)|^modellatori/i, 240],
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
// stesso calcolo nel sito (iceBucket): in quale dei 512 file sta una scheda
const bucket = id => { let h = 5381; for (let i = 0; i < id.length; i++) h = ((h * 33) ^ id.charCodeAt(i)) >>> 0; return h % 512 };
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

// Filtri per categoria (come Kimovil): solo caratteristiche presenti nella maggior parte dei prodotti.
// k chiave · l etichetta · re nome Icecat · t come leggerlo · u tipo filtro (e=scelta, m=almeno, M=al massimo, r=fasce, x=sì, g=parole) · o opzioni · un unità · s ordinabile
const R = (l, a, b) => [l, a, b];
const FIL = {
  telefoni: [
    { k: "tipo", l: "Tipo", re: /^$/, t: "none", u: "e" },
    { k: "sos", l: "Tasto SOS", re: /SOS|chiamata (di )?emergenza/i, t: "bool", u: "x" },
    { k: "os", l: "Sistema", re: /^Piattaforma$|^Sistema operativo incluso$/, t: "os", u: "e" },
    { k: "ram", l: "RAM", re: /^Capacità della RAM$/, t: "num", u: "m", o: [4, 6, 8, 12, 16], un: " GB", s: 1 },
    { k: "mem", l: "Memoria", re: /^Capacità memoria interna$/, t: "num", u: "m", o: [64, 128, 256, 512, 1024], un: " GB", s: 1 },
    { k: "bat", l: "Batteria", re: /^Capacità della batteria$/, t: "num", u: "m", o: [4000, 4500, 5000, 5500, 6000], un: " mAh", s: 1 },
    { k: "sc", l: "Schermo", re: /^Dimensioni diagonale schermo$/, t: "inch", u: "r", o: [R('fino a 6,1"', 0, 6.15), R('6,2" – 6,6"', 6.15, 6.65), R('6,7" e oltre', 6.65, 99)], s: 1 },
    { k: "hz", l: "Schermo fluido", re: /Tempo massimo di refresh|Frequenza di aggiornamento/, t: "num", u: "m", o: [90, 120, 144], un: " Hz" },
    { k: "pan", l: "Tipo di schermo", re: /^Tipo di pannello$/, t: "txt", u: "e" },
    { k: "mp", l: "Fotocamera", re: /^Risoluzione fotocamera posteriore \(numerico\)$/, t: "num", u: "m", o: [12, 48, 50, 108, 200], un: " MP", s: 1 },
    { k: "cpu", l: "Processore", re: /^Famiglia processore$/, t: "cpu", u: "e" },
    { k: "rete", l: "Rete", re: /^Generazione di reti mobili$/, t: "gen", u: "e" },
    { k: "nfc", l: "NFC", re: /NFC/, t: "bool", u: "x" },
    { k: "sim", l: "SIM", re: /^Capacità della scheda SIM$/, t: "txt", u: "e" },
    { k: "esim", l: "eSIM", re: /^Tipologia SIM card$/, t: "esim", u: "x" },
    { k: "jack", l: "Jack cuffie 3,5 mm", re: /^Connessione cuffia$/, t: "jack", u: "x" },
    { k: "sd", l: "Slot microSD", re: /^Tipi schede di memoria$/, t: "sd", u: "x" },
    { k: "ip", l: "Impermeabile", re: /^Codice di protezione internazionale \(IP\)$/, t: "ip", u: "e" },
    { k: "wch", l: "Ricarica wireless", re: /^Ricarica (wireless|senza fili)$/, t: "bool", u: "x" },
    { k: "fch", l: "Ricarica rapida", re: /^Potenza di ricarica/, t: "num", u: "m", o: [25, 45, 65, 100], un: " W", s: 1 },
    { k: "peso", l: "Peso", re: /^Peso$/, t: "gram", u: "M", o: [150, 180, 200], un: " g" },
    { k: "form", l: "Formato", re: /^Fattore di forma$/, t: "txt", u: "e" },
  ],
  tablet: [
    { k: "os", l: "Sistema", re: /^Piattaforma$|^Sistema operativo incluso$/, t: "os", u: "e" },
    { k: "ram", l: "RAM", re: /^Memoria Interna$|^Capacità della RAM$/, t: "num", u: "m", o: [4, 6, 8, 12], un: " GB", s: 1 },
    { k: "mem", l: "Memoria", re: /^Capacità memoria interna$/, t: "num", u: "m", o: [64, 128, 256, 512], un: " GB", s: 1 },
    { k: "sc", l: "Schermo", re: /^Dimensioni diagonale schermo$/, t: "inch", u: "r", o: [R('fino a 9"', 0, 9.05), R('9" – 11,5"', 9.05, 11.55), R('oltre 11,5"', 11.55, 99)], s: 1 },
    { k: "bat", l: "Batteria", re: /^Capacità della batteria$/, t: "num", u: "m", o: [5000, 7000, 8000, 10000], un: " mAh", s: 1 },
    { k: "rete", l: "Rete cellulare", re: /^Generazione di reti mobili$/, t: "gen", u: "e" },
    { k: "sd", l: "Slot microSD", re: /^Tipi schede di memoria$/, t: "sd", u: "x" },
    { k: "cpu", l: "Processore", re: /^Famiglia processore$/, t: "cpu", u: "e" },
  ],
  tv: [
    { k: "sc", l: "Pollici", re: /^Dimensioni diagonale schermo$/, t: "inch", u: "r", o: [R('fino a 32"', 0, 33), R('40" – 43"', 33, 46), R('50" – 55"', 46, 58), R('65"', 58, 68), R('70" e oltre', 68, 200)], s: 1 },
    { k: "res", l: "Risoluzione", re: /^Tipologia HD$/, t: "txt", u: "e" },
    { k: "tec", l: "Tecnologia", re: /^Tecnologia display$/, t: "txt", u: "e" },
    { k: "hz", l: "Hz", re: /Frequenza di aggiornamento|refresh/i, t: "num", u: "m", o: [100, 120, 144], un: " Hz" },
    { k: "smart", l: "Smart TV", re: /^Smart TV$/, t: "bool", u: "x" },
    { k: "os", l: "Sistema", re: /^Sistema operativo incluso$|^Piattaforma$/, t: "txt", u: "e" },
    { k: "hdmi", l: "Porte HDMI", re: /^Quantità porte HDMI$/, t: "num", u: "m", o: [2, 3, 4] },
    { k: "audio", l: "Audio", re: /^Potenza in uscita \(RMS\)$/, t: "num", u: "m", o: [20, 30, 40, 60], un: " W" },
    { k: "t2", l: "DVB-T2 (nuovo digitale)", re: /^Formato del segnale digitale$/, t: "t2", u: "x" },
    { k: "wifi", l: "Wi-Fi", re: /^Wi-Fi$/, t: "bool", u: "x" },
  ],
  smartwatch: [
    { k: "tipo", l: "Tipo", re: /^Posizionamento di mercato$/, t: "txt", u: "e" },
    { k: "forma", l: "Forma", re: /^Forma$/, t: "txt", u: "e" },
    { k: "disp", l: "Schermo", re: /^Tecnologia display$|^Tipo di display$/, t: "txt", u: "e" },
    { k: "gps", l: "GPS", re: /^GPS \(satellitare\)$/, t: "bool", u: "x" },
    { k: "nfc", l: "NFC (pagamenti)", re: /NFC/, t: "bool", u: "x" },
    { k: "lte", l: "SIM / LTE", re: /^Connessione di rete mobile$/, t: "bool", u: "x" },
    { k: "spo2", l: "Ossigeno nel sangue", re: /^Sensore di ossigeno nel sangue$/, t: "bool", u: "x" },
    { k: "acq", l: "Resistenza all'acqua", re: /^Resistente all'acqua$/, t: "txt", u: "e" },
    { k: "os", l: "Sistema", re: /^Sistema operativo incluso$/, t: "txt", u: "e" },
    { k: "bat", l: "Batteria", re: /^Capacità della batteria$/, t: "num", u: "m", o: [250, 300, 400, 500], un: " mAh", s: 1 },
  ],
  cuffie: [
    { k: "stile", l: "Tipo", re: /^Stile d'uso$/, t: "txt", u: "e" },
    { k: "conn", l: "Collegamento", re: /^Tecnologia di connessione$/, t: "txt", u: "e" },
    { k: "uso", l: "Uso", re: /^Utilizzo raccomandato$/, t: "txt", u: "e" },
    { k: "dis", l: "Forma", re: /^Disegno auricolare$/, t: "txt", u: "e" },
    { k: "anc", l: "Cancellazione rumore", re: /cancellazione (attiva )?del rumore|^ANC/i, t: "bool", u: "x" },
    { k: "bt", l: "Bluetooth", re: /^Bluetooth$/, t: "bool", u: "x" },
    { k: "peso", l: "Peso", re: /^Peso$/, t: "gram", u: "M", o: [10, 50, 250], un: " g" },
  ],
  portatili: [
    { k: "cpu", l: "Processore", re: /^Produttore processore$/, t: "txt", u: "e" },
    { k: "fam", l: "Famiglia processore", re: /^Famiglia processore$/, t: "lfam", u: "e" },
    { k: "ram", l: "RAM", re: /^Memoria Interna$|^RAM interna$/, t: "num", u: "m", o: [8, 16, 32, 64], un: " GB", s: 1 },
    { k: "mem", l: "Archiviazione", re: /^Capacità totale di archiviazione$/, t: "gb", u: "m", o: [256, 512, 1000, 2000], un: " GB", s: 1 },
    { k: "sc", l: "Schermo", re: /^Dimensioni diagonale schermo$/, t: "inch", u: "r", o: [R('fino a 13,3"', 0, 13.5), R('14"', 13.5, 14.5), R('15" – 16"', 14.5, 16.5), R('17" e oltre', 16.5, 99)], s: 1 },
    { k: "os", l: "Sistema", re: /^Sistema operativo incluso$/, t: "os", u: "e" },
    { k: "gpu", l: "Scheda video dedicata", re: /^Adattatore di scheda grafica separato$/, t: "bool", u: "x" },
    { k: "form", l: "Formato", re: /^Fattore di forma$/, t: "txt", u: "e" },
    { k: "touch", l: "Touch screen", re: /^Touch screen$/, t: "bool", u: "x" },
    { k: "peso", l: "Peso", re: /^Peso$/, t: "gram", u: "M", o: [1200, 1500, 2000], un: " g" },
  ],
  monitor: [
    { k: "sc", l: "Pollici", re: /^Dimensioni diagonale schermo$/, t: "inch", u: "r", o: [R('fino a 24"', 0, 24.6), R('27"', 24.6, 28.5), R('32"', 28.5, 33), R('34" e oltre', 33, 99)], s: 1 },
    { k: "res", l: "Risoluzione", re: /^Tipologia HD$/, t: "txt", u: "e" },
    { k: "hz", l: "Hz", re: /Frequenza di aggiornamento|refresh/i, t: "num", u: "m", o: [100, 144, 165, 240], un: " Hz", s: 1 },
    { k: "pan", l: "Pannello", re: /^Tipo di pannello$/, t: "txt", u: "e" },
    { k: "ms", l: "Tempo di risposta", re: /^Tempo di risposta$/, t: "num", u: "M", o: [1, 4, 5], un: " ms" },
    { k: "curvo", l: "Forma", re: /^Forma dello schermo$/, t: "txt", u: "e" },
    { k: "fmt", l: "Formato", re: /^Formato schermo \(aspect ratio\)$/, t: "txt", u: "e" },
    { k: "spk", l: "Altoparlanti", re: /^Altoparlanti incorporati$/, t: "bool", u: "x" },
    { k: "hub", l: "Hub USB", re: /^Hub USB integrato$/, t: "bool", u: "x" },
  ],
  lavatrici: [
    { k: "kg", l: "Carico", re: /^Capacità cestello$/, t: "num", u: "m", o: [7, 8, 9, 10, 11], un: " kg", s: 1 },
    { k: "rpm", l: "Centrifuga", re: /^Velocità di centrifuga massima$/, t: "num", u: "m", o: [1000, 1200, 1400], un: " giri" },
    { k: "cls", l: "Classe energetica", re: /^Classe di efficienza energetica/, t: "cls", u: "e" },
    { k: "carica", l: "Carica", re: /^Tipo di carica$/, t: "txt", u: "e" },
    { k: "inst", l: "Installazione", re: /^Posizionamento dell'apparecchio$/, t: "txt", u: "e" },
    { k: "db", l: "Rumore centrifuga", re: /^Silenziosità \(centrifuga\)$/, t: "num", u: "M", o: [72, 75, 78], un: " dB" },
    { k: "diff", l: "Partenza differita", re: /^Partenza differita$/, t: "bool", u: "x" },
  ],
  asciugatrici: [
    { k: "kg", l: "Carico", re: /^Capacità cestello$/, t: "num", u: "m", o: [7, 8, 9, 10], un: " kg", s: 1 },
    { k: "sist", l: "Tecnologia", re: /^Sistema di asciugatura$/, t: "txt", u: "e" },
    { k: "cls", l: "Classe energetica", re: /^Classe di efficienza energetica/, t: "cls", u: "e" },
    { k: "inst", l: "Installazione", re: /^Posizionamento dell'apparecchio$/, t: "txt", u: "e" },
    { k: "db", l: "Rumore", re: /^Emissione acustica$/, t: "num", u: "M", o: [62, 65, 68], un: " dB" },
    { k: "piega", l: "Antipiega", re: /^Funzione antipiega$/, t: "bool", u: "x" },
  ],
  frigoriferi: [
    { k: "lt", l: "Capacità totale", re: /^Capacità netta totale$/, t: "num", u: "m", o: [200, 300, 400, 500], un: " L", s: 1 },
    { k: "inst", l: "Installazione", re: /^Posizionamento dell'apparecchio$/, t: "txt", u: "e" },
    { k: "cong", l: "Congelatore", re: /^Posizione del congelatore$/, t: "txt", u: "e" },
    { k: "nf", l: "No Frost", re: /^No Frost \(frigorifero\)$/, t: "bool", u: "x" },
    { k: "cls", l: "Classe energetica", re: /^Classe di efficienza energetica/, t: "cls", u: "e" },
    { k: "db", l: "Rumore", re: /^Emissione acustica$/, t: "num", u: "M", o: [35, 38, 40], un: " dB" },
  ],
  lavastoviglie: [
    { k: "cop", l: "Coperti", re: /^Numero di coperti$/, t: "num", u: "m", o: [9, 12, 13, 14, 15], s: 1 },
    { k: "dim", l: "Larghezza", re: /^Dimensione$/, t: "txt", u: "e" },
    { k: "inst", l: "Installazione", re: /^Posizionamento dell'apparecchio$/, t: "txt", u: "e" },
    { k: "cls", l: "Classe energetica", re: /^Classe di efficienza energetica/, t: "cls", u: "e" },
    { k: "db", l: "Rumore", re: /^Emissione acustica$/, t: "num", u: "M", o: [42, 44, 46, 48], un: " dB" },
    { k: "diff", l: "Partenza differita", re: /^Partenza differita$/, t: "bool", u: "x" },
  ],
  aspirapolvere: [
    { k: "tipo", l: "Tipo", re: /^Tipo di prodotto$/, t: "txt", u: "e" },
    { k: "alim", l: "Alimentazione", re: /^Alimentazione$/, t: "txt", u: "e" },
    { k: "sacco", l: "Raccolta polvere", re: /^Tipo di contenitore della polvere$/, t: "txt", u: "e" },
    { k: "pul", l: "Pulizia", re: /^Tipo di pulizia$/, t: "txt", u: "e" },
    { k: "min", l: "Autonomia", re: /^Durata di funzionamento$/, t: "num", u: "m", o: [30, 45, 60], un: " min", s: 1 },
    { k: "peso", l: "Peso", re: /^Peso$/, t: "gram", u: "M", o: [1500, 2500, 3500], un: " g" },
  ],
  caffe: [
    { k: "tipo", l: "Tipo", re: /^Tipo di prodotto$/, t: "txt", u: "e" },
    { k: "caffe", l: "Caffè usato", re: /^Tipologia di caffè utilizzato$/, t: "tags", u: "g", o: ["Chicchi", "Macinato", "Capsule", "Cialde"] },
    { k: "auto", l: "Funzionamento", re: /^Tipologia macchina del caff/, t: "txt", u: "e" },
    { k: "mac", l: "Macinacaffè integrato", re: /^Macinatore integrato$/, t: "bool", u: "x" },
    { k: "capp", l: "Cappuccino", re: /^Preparazione di cappuccino$/, t: "bool", u: "x" },
    { k: "bar", l: "Pressione", re: /^Massima pressione operativa$/, t: "num", u: "m", o: [15, 19], un: " bar" },
  ],
  friggitrici: [
    { k: "lt", l: "Capacità", re: /^Capacità$/, t: "num", u: "m", o: [2, 4, 5, 6, 8], un: " L", s: 1 },
    { k: "w", l: "Potenza", re: /^Potenza$/, t: "num", u: "m", o: [1500, 1800, 2000], un: " W" },
    { k: "doppia", l: "Cestelli", re: /^Tipo di costruzione$/, t: "txt", u: "e" },
    { k: "disp", l: "Display", re: /^Display incorporato$/, t: "bool", u: "x" },
    { k: "lav", l: "Lavabile in lavastoviglie", re: /^Componenti lavabili in lavastoviglie$/, t: "bool", u: "x" },
  ],
  forni: [
    { k: "lt", l: "Capacità", re: /^Capacità interna$/, t: "num", u: "m", o: [20, 23, 25, 30], un: " L", s: 1 },
    { k: "w", l: "Potenza", re: /^Potenza Microonde$/, t: "num", u: "m", o: [700, 800, 900, 1000], un: " W" },
    { k: "tipo", l: "Tipo", re: /^Tipo di prodotto$/, t: "txt", u: "e" },
    { k: "inst", l: "Installazione", re: /^Posizionamento dell'apparecchio$/, t: "txt", u: "e" },
    { k: "grill", l: "Grill", re: /^Grill$/, t: "bool", u: "x" },
  ],
  spazzolini: [
    { k: "tipo", l: "Tecnologia", re: /^Tipo di spazzolino da denti$/, t: "txt", u: "e" },
    { k: "uso", l: "Per chi", re: /^Utilizzo$/, t: "txt", u: "e" },
    { k: "timer", l: "Timer", re: /^Timer integrato$/, t: "bool", u: "x" },
    { k: "vel", l: "Velocità regolabile", re: /^Velocità regolabile$/, t: "bool", u: "x" },
  ],
  rasoi: [
    { k: "sist", l: "Sistema", re: /^Sistema di rasatura$/, t: "txt", u: "e" },
    { k: "alim", l: "Alimentazione", re: /^Alimentazione$/, t: "txt", u: "e" },
    { k: "ric", l: "Ricaricabile", re: /^Ricaricabile$/, t: "bool", u: "x" },
    { k: "wd", l: "Uso sotto la doccia", re: /^Bagnato e secco$/, t: "bool", u: "x" },
    { k: "min", l: "Autonomia", re: /^Tempo di funzionamento$/, t: "num", u: "m", o: [40, 60, 90], un: " min", s: 1 },
  ],
  capelli: [
    { k: "w", l: "Potenza", re: /^Potenza$/, t: "num", u: "m", o: [1800, 2000, 2200], un: " W", s: 1 },
    { k: "ioni", l: "Ioni", re: /ioni/i, t: "bool", u: "x" },
  ],
  console: [
    { k: "piatt", l: "Piattaforma", re: /^Piattaforma$/, t: "txt", u: "e" },
    { k: "ott", l: "Lettore dischi", re: /^Unità ottica integrata$/, t: "bool", u: "x" },
  ],
  fotocamere: [
    { k: "tipo", l: "Tipo", re: /^Tipologia fotocamera$/, t: "txt", u: "e" },
    { k: "mp", l: "Megapixel", re: /^Megapixel$/, t: "num", u: "m", o: [20, 24, 30, 45], un: " MP", s: 1 },
    { k: "video", l: "Video", re: /^Tipologia HD$/, t: "txt", u: "e" },
    { k: "sens", l: "Sensore", re: /^Tipo sensore$/, t: "txt", u: "e" },
    { k: "stab", l: "Stabilizzatore", re: /^Stabilizzatore immagine$/, t: "bool", u: "x" },
  ],
  altoparlanti: [
    { k: "conn", l: "Collegamento", re: /^Tecnologia di connessione$/, t: "txt", u: "e" },
    { k: "w", l: "Potenza", re: /^Potenza in uscita \(RMS\)$|^Potenza nominale \(RMS\)$/, t: "num", u: "m", o: [10, 20, 50, 100], un: " W", s: 1 },
    { k: "acq", l: "Impermeabile", re: /^Codice di protezione internazionale \(IP\)$/, t: "ip", u: "e" },
  ],
};
// anno minimo per categoria (Icecat ha anche modelli di 15 anni fa)
const MINY = { telefoni: 2020, tablet: 2020, smartwatch: 2020, portatili: 2020, tv: 2019, monitor: 2019, cuffie: 2019, console: 2017, fotocamere: 2017 };
const isY = v => /^(Y|Sì|Si|Yes)$/i.test(v);
function campi(d, k) {
  const F = FIL[k]; if (!F) return {};
  const all = (d.FeaturesGroups || []).flatMap(g => (g.Features || []).map(f => [f.Feature && f.Feature.Name && f.Feature.Name.Value || "", String(f.Value || ""), String(f.PresentationValue || "")]));
  const o = {};
  for (const F1 of F) {
    const x = all.find(a => F1.re.test(a[0]) && (a[1] || a[2])); if (!x) continue;
    const [, v, pv] = x, t = F1.t; let r;
    if (t === "num") { const n = parseFloat(v.replace(",", ".")); if (n > 0) r = n }
    else if (t === "gb") { const m = pv.match(/([\d.,]+)\s*(TB|GB)/i); if (m) r = parseFloat(m[1].replace(".", "").replace(",", ".")) * (/tb/i.test(m[2]) ? 1000 : 1) }
    else if (t === "inch") { const m = pv.match(/\(([\d.,]+)"\)/) || pv.match(/([\d.,]+)"/); if (m) r = +m[1].replace(",", ".") }
    else if (t === "gram") { const m = pv.match(/([\d.,]+)\s*(kg|g)\b/i); if (m) r = Math.round(parseFloat(m[1].replace(",", ".")) * (/kg/i.test(m[2]) ? 1000 : 1)) }
    else if (t === "bool") { if (isY(v) || isY(pv)) r = 1 }
    else if (t === "os") r = /ios|ipados/i.test(v + pv) ? "iOS" : /android|color ?os|funtouch|origin ?os|miui|hyperos|one ?ui|oxygen|magic ?os|realme ui|hios|xos|my ?ux/i.test(v + pv) ? "Android" : /windows 11/i.test(v + pv) ? "Windows 11" : /windows/i.test(v + pv) ? "Windows" : /chrome/i.test(v + pv) ? "ChromeOS" : /mac ?os/i.test(v + pv) ? "macOS" : /harmony/i.test(v + pv) ? "HarmonyOS" : /dos|senza/i.test(v + pv) ? "Senza sistema" : "";
    else if (t === "cpu") r = /snapdragon|qualcomm/i.test(pv) ? "Snapdragon" : /mediatek|dimensity|helio/i.test(pv) ? "MediaTek" : /exynos/i.test(pv) ? "Exynos" : /apple|bionic|a\d+ /i.test(pv) ? "Apple" : /tensor/i.test(pv) ? "Google Tensor" : /unisoc|spreadtrum/i.test(pv) ? "Unisoc" : /kirin/i.test(pv) ? "Kirin" : "";
    else if (t === "lfam") r = pv.replace(/[®™]/g, "").replace(/\s+/g, " ").replace(/^Intel Core Ultra (\d).*/, "Intel Core Ultra $1").replace(/^AMD Ryzen™? ?(AI )?(\d).*/, "AMD Ryzen $1$2").slice(0, 28).trim();
    else if (t === "gen") r = /5G/.test(pv) ? "5G" : /4G/.test(pv) ? "4G" : /3G/.test(pv) ? "3G" : "";
    else if (t === "esim") { if (/esim/i.test(pv)) r = 1 }
    else if (t === "jack") { if (/3,5|3\.5/.test(pv)) r = 1 }
    else if (t === "sd") { if (pv && !/non supportat|not supported/i.test(pv)) r = 1 }
    else if (t === "t2") { if (/DVB-T2/i.test(pv)) r = 1 }
    else if (t === "ip") { const m = pv.match(/IP[X\d]{2}/i); if (m) r = m[0].toUpperCase() }
    else if (t === "cls") { const m = pv.match(/^[A-G](\+{1,3})?/); if (m) r = m[0] }
    else if (t === "tags") { const L = []; if (/chicch/i.test(pv)) L.push("Chicchi"); if (/macinat/i.test(pv)) L.push("Macinato"); if (/capsul/i.test(pv)) L.push("Capsule"); if (/ciald/i.test(pv)) L.push("Cialde"); if (L.length) r = L }
    else if (t === "txt") { const s = pv.split(/[,;]/)[0].trim(); if (s && s.length <= 32 && !/^(No|Sì|Non disponibile|Non supportato)$/i.test(s)) r = s }
    if (r !== undefined && r !== "") o[F1.k] = r;
  }
  return o;
}
// definizioni dei filtri per il sito (senza le regex)
const filUI = k => (FIL[k] || []).map(F => ({ k: F.k, l: F.l, u: F.u, o: F.o, un: F.un, s: F.s }));
// nome leggibile: "Samsung Galaxy S22", non "Samsung SM-S901B" o il titolo lungo da negozio
function nome(gi) {
  const B = String(gi.Brand || ""), clean = t => String(t || "").replace(/\s+/g, " ").trim();
  const code = t => { const r = clean(t).replace(new RegExp("^" + B.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*", "i"), ""); return !r || /^[A-Z0-9][A-Z0-9\-\/.]{3,}$/.test(r) && /\d/.test(r) };
  const cut = t => { t = clean(t).split(/\s\d+[,.]?\d*\s*cm\s*\(/)[0].split(/\s+(?:Display|Schermo|Smartphone,|Dual SIM|\d+[,.]?\d*\s*(?:''|"|pollici))/i)[0]; if (t.length > 45) t = t.split(",")[0]; t = t.replace(/\s+(Smartphone|Tablet|Smartwatch)$/i, "").replace(/\s[A-Z]{1,4}-[A-Z0-9][A-Z0-9\/-]{2,}$/, ""); return t.length > 70 ? t.slice(0, 70).replace(/\s\S*$/, "") : t };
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
  const thumb = d.Image && (d.Image.LowPic || d.Image.ThumbPic || d.Image.Pic500x500) || img;
  const imgs = (d.Gallery || []).map(x => x.Pic500x500 || x.Pic || "").filter(Boolean).filter((u, i, a) => a.indexOf(u) === i).slice(0, 12);
  const bp = ((gi.BulletPoints && gi.BulletPoints.Values) || (gi.GeneratedBulletPoints && gi.GeneratedBulletPoints.Values) || []).map(String).filter(x => x.length < 200).slice(0, 8);
  const yr = (gi.ReleaseDate || "").match(/(\d{4})/);
  return {
    n: String(title).replace(/\s+/g, " ").trim(), b: gi.Brand || "", c: k, ic: gi.IcecatId, th: thumb,
    code: gi.BrandPartCode || "", gtin: (gi.GTIN || []).slice(0, 8), y: yr ? +yr[1] : null,
    img, imgs: imgs.length ? imgs : img ? [img] : [], bp, hl: pick.slice(0, 4), sp: groups, f: campi(d, k),
  };
}

async function pool(items, n, fn) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; await fn(items[k], k) } })) }

module.exports = { get, scheda, MAP, NO, bucket, slug, pool, sleep, USER, filUI };
if (require.main === module) (async () => {
  const per = await leggiIndice();
  const nomi = await nomiCategorie(per);
  // categorie Icecat -> categorie sito
  const sel = new Map(MAP.map(m => [m[0], { k: m[0], n: m[1], max: m[3], rows: [] }]));
  for (const [cat, e] of per) {
    const nm = nomi[cat]; if (!nm) continue;
    if (NO.test(nm)) continue;
    const m = MAP.find(x => x[2].test(nm)); if (!m) continue;
    log("categoria", cat, nm, "->", m[0], e.rows.length);
    sel.get(m[0]).rows.push(...e.rows.map(r => r.concat([nm]))); 
  }
  // un solo modello per nome (le varianti di colore/memoria hanno lo stesso modello), i più visti prima
  const jobs = [];
  for (const s of sel.values()) {
    s.rows.sort((a, b) => b[0] - a[0]);
    const seen = new Set();
    for (const r of s.rows) { const yy = (String(r[4] || "").match(/(19|20)\d{2}/) || [])[0]; const semplice = /cellulari|telefonini/i.test(r[5] || ""); if (MINY[s.k] && !semplice && yy && +yy < MINY[s.k]) continue; const key = slug(r[2] + " " + (r[3] || r[1])).replace(/-(\d+gb|\d+tb|nero|bianco|blu|black|white|blue|grey|gray|silver|grigio|argento|verde|green|rosa|pink|viola|purple|gold|oro)$/g, ""); if (seen.has(key)) continue; seen.add(key); jobs.push([s.k, r[1], r[5] || ""]); if (seen.size >= s.max) break }
  }
  jobs.length = Math.min(jobs.length, MAXTOT);
  log("schede da scaricare", jobs.length);
  // scarico le schede
  const out = [], ids = new Set();
  let fatti = 0;
  await pool(jobs, 6, async ([k, id, cn]) => {
    const d = await live(id); fatti++; if (fatti % 250 === 0) log("schede", fatti, "/", jobs.length);
    if (!d || !d.GeneralInfo) return;
    const p = scheda(d, k); if (!p.n || !p.img || p.sp.length < 2) return; const semplice = /cellulari|telefonini/i.test(cn); if (MINY[k] && !semplice && p.y && p.y < MINY[k]) return; if (k === "telefoni") p.f.tipo = semplice ? "Telefono semplice" : "Smartphone";
    out.push(p);
  });
  // prodotti dei negozi approvati senza scheda (tools/prezzi/non-abbinati.json): cerco su Icecat per codice a barre.
  // Così entrano nel catalogo i modelli che un negozio vende davvero, e il prezzo si aggancia da solo col codice a barre.
  try {
    const NA = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/prezzi/non-abbinati.json"), "utf8"));
    const eans = [...new Set(NA.map(x => String(x.ean || "").replace(/\D/g, "")).filter(x => x.length >= 8))].slice(0, 1500);
    const gia = new Set(out.map(p => String(p.ic))); let n = 0, nc = 0;
    log("codici a barre dai negozi da cercare:", eans.length);
    await pool(eans, 6, async ean => {
      let d = null;
      for (let i = 0; i < 2 && !d; i++) { try { const j = await get(`https://live.icecat.biz/api/?UserName=${encodeURIComponent(USER)}&Language=it&GTIN=${ean}`, { json: true }); d = j && j.data; } catch (e) { if (/HTTP 4/.test(e.message)) break; await sleep(1500); } }
      if (!d || !d.GeneralInfo || gia.has(String(d.GeneralInfo.IcecatId))) return;
      const cn = (d.GeneralInfo.Category && d.GeneralInfo.Category.Name && d.GeneralInfo.Category.Name.Value) || "";
      if (!cn || NO.test(cn)) { nc++; return; }
      const m = MAP.find(x => x[2].test(cn)); if (!m) { nc++; return; }
      const p = scheda(d, m[0]); if (!p.n || !p.img || p.sp.length < 2) return;
      if (m[0] === "telefoni") p.f.tipo = /cellulari|telefonini/i.test(cn) ? "Telefono semplice" : "Smartphone";
      gia.add(String(p.ic)); out.push(p); n++;
    });
    log("aggiunti dai codici a barre dei negozi:", n, "- categoria non nostra:", nc);
  } catch (e) { log("codici a barre negozi: salto", e.message); }
  // doppioni (stesso nome nella stessa categoria): tengo il più cercato
  { const ord = new Map(jobs.map(([k, id], i) => [String(id), i])); out.sort((a, b) => (ord.get(String(a.ic)) ?? 1e9) - (ord.get(String(b.ic)) ?? 1e9)); const vis = new Set();
    const keep = []; for (const p of out) { const key = p.c + "|" + p.n.toLowerCase(); if (vis.has(key)) continue; vis.add(key); keep.push(p) } out.length = 0; out.push(...keep) }
  // 21/12: le schede già pubblicate restano. Stesso prodotto Icecat = stesso indirizzo di prima (anche se il nome cambia);
  // se Icecat questa volta non lo ha dato, tengo la scheda vecchia. Prima restava negli elenchi senza pagina ("Scheda non trovata").
  const FEED = {};   // schede nate dai negozi (tools/prezzi/feed-kelkoo.js): le rimetto com'erano
  { const dp = path.join(PUB, "data/p"), vecchie = [];
    if (fs.existsSync(dp)) for (const f of fs.readdirSync(dp)) for (const [id, p] of Object.entries(JSON.parse(fs.readFileSync(path.join(dp, f), "utf8")))) { if (p.src === "feed") { FEED[id] = p; continue; } if (p.ic && p.src !== "negozio") vecchie.push({ ...p, id }); }
    const perIc = new Map(vecchie.map(p => [String(p.ic), p])), nuovi = new Set(out.map(p => String(p.ic))), nomi = new Map(out.map(p => [p.c + "|" + p.n.toLowerCase(), p]));
    for (const p of out) { const v = perIc.get(String(p.ic)); if (v && !ids.has(v.id)) { p.id = v.id; ids.add(v.id); } }
    let tenute = 0;
    for (const v of vecchie) { if (nuovi.has(String(v.ic)) || ids.has(v.id)) continue;
      const g = nomi.get(v.c + "|" + v.n.toLowerCase()); if (g) { if (!g.id) { g.id = v.id; ids.add(v.id); } continue; }   // stesso nome, altro codice Icecat: è la scheda nuova
      ids.add(v.id); out.push(v); tenute++; }
    log("schede già pubblicate tenute (Icecat non le ha ridate):", tenute); }
  // id leggibili e unici (nome, poi codice se serve)
  out.sort((a, b) => (a.c + a.n).localeCompare(b.c + b.n));
  for (const p of out) { if (p.id) continue; let id = slug(p.n) || "prodotto-" + p.ic; if (ids.has(id)) id = slug(p.n + " " + p.code); if (ids.has(id)) id += "-" + p.ic; ids.add(id); p.id = id }
  if (out.length < 50) throw new Error("troppo poche schede (" + out.length + "): non cambio niente");
  // scrivo i file (riscrivo le cartelle da zero)
  for (const dir of ["cat", "p"]) { fs.rmSync(path.join(PUB, "data", dir), { recursive: true, force: true }); fs.mkdirSync(path.join(PUB, "data", dir), { recursive: true }) }
  const order = new Map(jobs.map(([k, id], i) => [String(id), i]));
  const cats = [];
  for (const s of sel.values()) {
    const L = out.filter(p => p.c === s.k).sort((a, b) => (order.get(String(a.ic)) ?? 1e9) - (order.get(String(b.ic)) ?? 1e9));
    if (!L.length) continue;
    fs.writeFileSync(path.join(PUB, "data/cat", s.k + ".json"), JSON.stringify(L.map(p => ({ id: p.id, n: p.n, b: p.b, img: String(p.th || p.img).replace("https://images.icecat.biz/img/", "~"), hl: p.hl, y: p.y, f: p.f }))));
    const fil = filUI(s.k).filter(F => L.filter(p => p.f && p.f[F.k] !== undefined).length >= Math.max(3, L.length * 0.15));
    // foto della categoria: la prima che esiste davvero (23/12: quella di "Casse e soundbar" era un 404)
    let foto = L[0].img;
    cerca: for (const p of L.slice(0, 15)) for (const u of [p.img, p.th]) { if (!u) continue; try { if ((await fetch(u, { method: "HEAD", signal: AbortSignal.timeout(8000) })).ok) { foto = u; break cerca } } catch (e) {} }
    cats.push({ k: s.k, n: s.n, cnt: L.length, img: foto, fil });
  }
  const B = {}; for (const p of out) { const b = bucket(p.id); (B[b] = B[b] || {})[p.id] = p }
  for (const [id, p] of Object.entries(FEED)) { if (ids.has(id)) continue; const b = bucket(id); (B[b] = B[b] || {})[id] = p }
  for (const [b, o] of Object.entries(B)) fs.writeFileSync(path.join(PUB, "data/p", b + ".json"), JSON.stringify(o));
  fs.writeFileSync(path.join(PUB, "data/catalogo.json"), JSON.stringify({ agg: new Date().toISOString(), cats }));
  try { const n = require("./manuali").applica(); log("schede a mano aggiunte:", n) } catch (e) { console.error("manuali:", e.message) }
  try { log("filtri in più:", JSON.stringify(require("./filtri-extra").applica())) } catch (e) { console.error("filtri-extra:", e.message) }
  log("FATTO:", out.length, "schede in", cats.length, "categorie:", cats.map(c => c.k + " " + c.cnt).join(", "));
})().catch(e => { console.error("ERRORE:", e.message); process.exit(1) });
