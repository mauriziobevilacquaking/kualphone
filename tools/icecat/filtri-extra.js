// Filtri in più per ogni categoria, ricavati dalle caratteristiche già scaricate (public/data/p/*.json).
// Non chiama Icecat: legge le schede (campo `sp`) e aggiunge i valori al campo `f` di public/data/cat/<categoria>.json,
// poi aggiunge le definizioni a public/data/catalogo.json. Si può lanciare da solo: `node tools/icecat/filtri-extra.js`
// (non duplica nulla). importa.js lo chiama alla fine, dopo manuali.js.
// Tipi: b = sì/no · n = numero (u "m" almeno, "M" al massimo) · t = primo valore scritto · e = classe energetica A-G · g = parole chiave (più scelte) · r = il testo contiene
const fs = require("fs"), path = require("path");
const PUB = path.join(__dirname, "..", "..", "public", "data");
const rd = f => JSON.parse(fs.readFileSync(f, "utf8"));
const CLS = { k: "cls2", l: "Classe energetica", re: /^Classe di efficienza energetica \(SDR\)$/, t: "e", u: "e" };
const SINO = (k, l, re) => ({ k, l, re, t: "b", u: "x" });
const POS = (k, l, re) => ({ k, l, re, t: "p", u: "x" });
const TXT = (k, l, re, o = {}) => ({ k, l, re, t: "t", u: "e", ...o });
const NUM = (k, l, re, un, o = {}) => ({ k, l, re, t: "n", u: o.u || "m", un, ...o });
const GRP = (k, l, re, o) => ({ k, l, re, t: "g", u: "g", o });
const WIFI = (k, l, re) => ({ k, l, re, t: "w", u: "e" });

const DEFS = {
  tv: [
    GRP("hdr", "Formati HDR", /^Tecnologia High Dynamic Range/, ["Dolby Vision", "HDR10+", "HDR10", "HLG"]),
    GRP("snd", "Suono", /^Formato audio integrato$/, ["Dolby Atmos", "DTS", "Dolby Digital"]),
    { ...CLS },
    NUM("cons", "Consumo (kWh ogni 1000 ore)", /^Consumo di energia \(SDR\) per 1000 ore$/, " kWh", { u: "M" }),
    SINO("gioco", "Modalità gioco", /^Modalità gioco$/),
    SINO("bt", "Bluetooth", /^Bluetooth$/),
    SINO("alexa", "Amazon Alexa", /^Funziona con Amazon Alexa$/),
    SINO("gass", "Google Assistant", /^Funziona con Google Assistant$/),
    SINO("airp", "Apple AirPlay", /^Supporto Apple AirPlay/),
    { k: "sat", l: "Parabola (DVB-S2)", re: /^Formato del segnale digitale$/, t: "r", rx: /DVB-S2/i, u: "x" },
    SINO("ci", "Slot CI+ (per tessere)", /^Common interface Plus \(CI\+\)$/),
    SINO("arc", "HDMI ARC (soundbar)", /^Audio Return Channel/),
    SINO("vesa", "Attacco a parete (VESA)", /^Montaggio standard VESA$/),
    NUM("usb", "Porte USB", /^Quantità porte USB 2\.0$/, ""),
    NUM("spk", "Altoparlanti", /^Numero di altoparlanti$/, ""),
    NUM("peso", "Peso senza supporto", /^Peso \(senza supporto\)$/, " kg", { u: "M", kg: 1 }),
    NUM("larg", "Larghezza con piedi (per il mobile)", /^Larghezza \(con supporto\)$/, " cm", { u: "M", mul: 0.1 }),
    TXT("pan", "Retroilluminazione", /^Tipo di retroilluminazione LED$/, { map: v => /mini/i.test(v) ? "Mini LED" : /direct|full|dual/i.test(v) ? "Direct LED (Full Array)" : /edge/i.test(v) ? "Edge LED" : "" }),
    TXT("hdmiv", "Versione HDMI", /^Versione HDMI$/, { map: v => /2\.1/.test(v) ? "HDMI 2.1" : /2\.0/.test(v) ? "HDMI 2.0" : /1\.4/.test(v) ? "HDMI 1.4" : "" }),
    SINO("earc", "eARC (audio pieno alla soundbar)", /^Canale di ritorno audio avanzato \(eARC\)$/),
    { k: "vrr", l: "VRR (giochi fluidi PS5/Xbox)", re: /^Caratteristiche del gioco$/, t: "r", rx: /VRR|variabile/i, u: "x" },
    { k: "allm", l: "ALLM (gioco senza ritardo)", re: /^Caratteristiche del gioco$/, t: "r", rx: /ALLM|bassa latenza/i, u: "x" },
    SINO("fsync", "AMD FreeSync", /^AMD FreeSync$/),
    SINO("rec", "Registra su chiavetta USB", /^Registrazione USB$/),
    SINO("hbb", "HbbTV (servizi interattivi RAI e Mediaset)", /^Hybrid Broadcast Broadband TV \(HbbTV\)$/),
    POS("ott", "Uscita audio ottica", /^Uscita audio digitale ottico$/),
    SINO("lan", "Presa di rete (cavo LAN)", /^Collegamento ethernet LAN$/),
  ],
  monitor: [
    NUM("lum", "Luminosità", /^Luminosità del display \(tipica\)$/, " cd/m²"),
    SINO("sync", "AMD FreeSync", /^AMD FreeSync$/),
    TXT("hdmiv", "Versione HDMI", /^Versione HDMI$/),
    TXT("uso", "Pensato per", /^Posizionamento di mercato$/),
    { ...CLS },
    SINO("touch", "Touch screen", /^Touch screen$/),
    SINO("cam", "Webcam integrata", /^Fotocamera integrata$/),
    SINO("alt", "Regolabile in altezza", /^Regolazione altezza$/),
    SINO("vesa", "Attacco a parete (VESA)", /^Montaggio standard VESA$/),
    POS("dp", "DisplayPort", /^Quantità DisplayPorts$/),
    NUM("cons", "Consumo (kWh ogni 1000 ore)", /^Consumo di energia \(SDR\) per 1000 ore$/, " kWh", { u: "M" }),
  ],
  telefoni: [
    SINO("fp", "Lettore impronte", /^Lettore di impronte digitali$/),
    { k: "usbc", l: "Porta USB-C", re: /^Connettore USB$/, t: "r", rx: /tipo-C/i, u: "x" },
    NUM("mpf", "Fotocamera frontale", /^Risoluzione fotocamera frontale \(numerico\)$/, " MP"),
    { k: "cam", l: "Fotocamere dietro", re: /^Tipo di fotocamera posteriore$/, t: "t", u: "e", map: v => /quad|4/i.test(v) ? "4 o più" : /tripla/i.test(v) ? "3" : /doppia/i.test(v) ? "2" : /singola/i.test(v) ? "1" : "" },
  ],
  tablet: [
    NUM("cam", "Fotocamera", /^Risoluzione fotocamera posteriore \(numerico\)$/, " MP"),
    SINO("lte", "SIM / 4G", /^Connessione di rete mobile$/),
    WIFI("wifi", "Wi-Fi", /^Wi-Fi standard$/),
    NUM("peso", "Peso", /^Peso$/, " g", { u: "M", g: 1 }),
  ],
  portatili: [
    TXT("tip", "Tipo", /^Tipo di prodotto$/),
    GRP("gpuf", "Scheda video", /^Scheda grafica dedicata$/, ["NVIDIA GeForce RTX", "NVIDIA GeForce GTX", "AMD Radeon", "Intel Arc"]),
    TXT("disco", "Archiviazione", /^Supporto di memoria$/),
    WIFI("wifi", "Wi-Fi", /^Wi-Fi standard$/),
    SINO("numpad", "Tastierino numerico", /^Tastiera numerica$/),
    NUM("core", "Core del processore", /^Numero di core del processore$/, ""),
    TXT("res", "Risoluzione", /^Tipologia HD$/),
  ],
  smartwatch: [
    SINO("cardio", "Cardiofrequenzimetro", /^Cardiofrequenzimetro$/),
    SINO("sonno", "Controllo del sonno", /^Qualità del sonno$/),
    NUM("cassa", "Dimensione cassa", /^Dimensioni cassa$/, " mm"),
    TXT("mat", "Materiale cassa", /^Materiale cassa$/),
    SINO("wifi", "Wi-Fi", /^Wi-Fi$/),
    SINO("mic", "Microfono", /^Microfono incorporato$/),
  ],
  cuffie: [
    TXT("mic", "Microfono", /^Tipo di microfono$/),
    SINO("usb", "Collegamento USB", /^Collegamento del dispositivo USB$/),
    SINO("jack", "Jack 3,5 mm", /^Connettore 3\.5 mm$/),
    TXT("ctrl", "Comandi", /^Tipo di controllo$/),
    NUM("drv", "Driver", /^Unità driver$/, " mm", { mul: 10 }),
  ],
  altoparlanti: [
    SINO("bt", "Bluetooth", /^Bluetooth$/),
    SINO("wifi", "Wi-Fi", /^Wi-Fi$/),
    SINO("sub", "Subwoofer", /^Subwoofer incluso$/),
    TXT("sist", "Canali", /^Sistema audio$/),
    GRP("snd", "Suono", /^Formato audio integrato$/, ["Dolby Atmos", "DTS", "Dolby Digital"]),
    SINO("wall", "Montabile a parete", /^Montabile a parete$/),
    POS("opt", "Ingresso ottico", /^Ingresso audio digitale ottico$/),
  ],
  lavatrici: [
    NUM("prog", "Programmi", /^Quantità programmi di lavaggio$/, ""),
    NUM("cons", "Consumo annuo", /^Consumo energetico annuale$/, " kWh", { u: "M" }),
    NUM("acqua", "Acqua all'anno", /^Consumo annuale di acqua$/, " L", { u: "M" }),
    NUM("dbl", "Rumore in lavaggio", /^Silenziosità \(lavaggio\)$/, " dB", { u: "M" }),
    TXT("clc", "Classe centrifuga", /^Classe di efficienza della centrifuga$/),
    SINO("kid", "Blocco bambini", /^Protezione per i bambini$/),
    SINO("disp", "Display", /^Display incorporato$/),
  ],
  asciugatrici: [
    NUM("cons", "Consumo annuo", /^Consumo energetico annuo$/, " kWh", { u: "M" }),
    SINO("kid", "Blocco bambini", /^Protezione per i bambini$/),
    SINO("disp", "Display", /^Display incorporato$/),
    SINO("luce", "Luce nel cestello", /^Luce interna cestello$/),
  ],
  frigoriferi: [
    NUM("cong2", "Capacità congelatore", /^Capacità netta congelatore$/, " L"),
    NUM("cons", "Consumo annuo", /^Consumo energetico annuo$/, " kWh", { u: "M" }),
    NUM("aut", "Autonomia senza corrente", /^Autonomia senza energia elettrica$/, " h"),
    TXT("clim", "Classe climatica", /^Classe climatica$/),
    NUM("capc", "Congelamento", /^Capacità di congelamento$/, " kg/24h"),
    SINO("disp", "Display", /^Display incorporato$/),
  ],
  lavastoviglie: [
    NUM("acqua", "Acqua per ciclo", /^Consumo di acqua per ciclo$/, " L", { u: "M" }),
    NUM("prog", "Programmi", /^Quantità programmi di lavaggio$/, ""),
    NUM("dur", "Durata del ciclo", /^Ciclo$/, " min", { u: "M" }),
    TXT("asc", "Asciugatura", /^Classe efficacia di asciugatura$/),
    SINO("half", "Mezzo carico", /^Mezzo carico$/),
    TXT("ctrl", "Comandi", /^Tipo di controllo$/),
    SINO("disp", "Display", /^Display incorporato$/),
  ],
  forni: [
    SINO("vap", "Cottura a vapore", /^Cottura a vapore$/),
    SINO("conv", "Convezione", /^Cottura a convezione$/),
    SINO("scong", "Scongelamento", /^Funzione scongelamento$/),
    SINO("giro", "Piatto girevole", /^Piatto girevole$/),
    SINO("kid", "Blocco bambini", /^Protezione per i bambini$/),
    TXT("ctrl", "Comandi", /^Tipo di controllo$/),
  ],
  caffe: [
    NUM("serb", "Serbatoio acqua", /^Capacità tanica acqua$/, " L"),
    NUM("pot", "Potenza", /^Potenza$/, " W"),
    SINO("esp", "Espresso", /^Preparazione di caffè espresso$/),
    SINO("multi", "Più bevande", /^Bevanda multipla$/),
    SINO("caldo", "Acqua calda", /^Sistema di acqua calda$/),
    SINO("disp", "Display", /^Display incorporato$/),
    SINO("spegn", "Spegnimento automatico", /^Spegnimento automatico$/),
  ],
  aspirapolvere: [
    NUM("vol", "Contenitore", /^Capacità del contenitore$/, " L"),
    NUM("pot", "Potenza", /^Massima potenza in entrata$/, " W"),
    NUM("db", "Rumore", /^Emissione acustica$/, " dB", { u: "M" }),
    NUM("ric", "Tempo di ricarica", /^Tempo di ricarica$/, " h", { u: "M" }),
    { k: "hepa", l: "Filtro HEPA", re: /^Sistema di filtraggio/, t: "r", rx: /HEPA/i, u: "x" },
    SINO("lav", "Filtro lavabile", /^Filtro lavabile$/),
    { k: "bat", l: "Batteria", re: /^Tecnologia batteria$/, t: "t", u: "e", map: v => /litio|li-?ion/i.test(v) ? "Litio" : /nichel/i.test(v) ? "Nichel" : "" },
  ],
  friggitrici: [
    NUM("temp", "Temperatura massima", /^Temperatura \(max\)$/, " °C"),
    SINO("timer", "Timer", /^Timer digitale$/),
    SINO("fin", "Finestra per vedere il cibo", /^Finestra visuale$/),
    SINO("spegn", "Spegnimento automatico", /^Spegnimento automatico$/),
    SINO("freddo", "Pareti fredde", /^Pareti fredde$/),
    TXT("ctrl", "Comandi", /^Tipo di controllo$/),
    TXT("tip", "Tipo", /^Tipo di prodotto$/),
  ],
  rasoi: [
    { k: "bat", l: "Batteria", re: /^Tecnologia batteria$/, t: "t", u: "e", map: v => /litio|li-?ion/i.test(v) ? "Litio" : /nichel/i.test(v) ? "Nichel" : "" },
    SINO("rapida", "Ricarica rapida", /^Ricarica rapida$/),
    SINO("wet", "Bagnato e asciutto", /^Bagnato e secco$/),
    SINO("trim", "Trimmer", /^Trimmer$/),
    NUM("lun", "Lunghezze di taglio", /^Numero di lunghezze preimpostate$/, ""),
    SINO("lav", "Lavabile", /^Lavabile$/),
  ],
  spazzolini: [
    NUM("mod", "Modalità", /^Numero di modalità per spazzolare/, ""),
    NUM("test", "Testine incluse", /^Numero di testine incluse$/, ""),
    SINO("ind", "Indicatore batteria", /^Indicatore livello batteria$/),
    SINO("viag", "Custodia da viaggio", /^Valigia da viaggio$/),
  ],
  fotocamere: [
    NUM("iso", "ISO massimo", /^Sensibilità ISO \(max\)$/, ""),
    SINO("wifi", "Wi-Fi", /^Wi-Fi$/),
    SINO("hdmi", "Uscita HDMI", /^HDMI$/),
    TXT("mem", "Schede di memoria", /^Tipi schede di memoria$/),
  ],
  console: [
    { k: "sto", l: "Memoria", re: /^Capacità memoria interna$/, t: "gb", u: "m", un: " GB" },
    TXT("hdd", "Archiviazione", /^Supporto di memoria$/),
    SINO("game", "Gioco incluso", /^Videogioco incluso$/),
    SINO("eth", "Cavo di rete", /^Collegamento ethernet LAN$/),
  ],
};

const KW = {
  "Dolby Vision": x => /Dolby Vision/i.test(x), "HDR10+": x => /10\+|10 ?plus/i.test(x), "HDR10": x => /High Dynamic Range 10|HDR ?10/i.test(x.replace(/10 ?\+/g, "")), "HLG": x => /HLG|Hybrid Log/i.test(x),
  "Dolby Atmos": x => /Atmos/i.test(x), "DTS": x => /DTS/i.test(x), "Dolby Digital": x => /Dolby Digital/i.test(x),
  "NVIDIA GeForce RTX": x => /RTX/i.test(x), "NVIDIA GeForce GTX": x => /GTX/i.test(x), "AMD Radeon": x => /Radeon/i.test(x), "Intel Arc": x => /\bArc\b/i.test(x),
};
const num = s => { const m = String(s).match(/-?\d+(?:[.,]\d+)?/); return m ? parseFloat(m[0].replace(",", ".")) : NaN };
function leggi(sp, D) {
  let x; for (const [, F] of sp) { for (const [a, b] of F) if (D.re.test(a) && String(b).trim()) { x = String(b).trim(); break } if (x !== undefined) break }
  if (x === undefined) return undefined;
  switch (D.t) {
    case "b": return /^(S[iì]|Yes)$/i.test(x) ? 1 : undefined;
    case "p": { const n = num(x); return n > 0 ? 1 : undefined }
    case "r": return D.rx.test(x) ? 1 : undefined;
    case "n": { let n = num(x); if (!(n > 0)) return undefined; if (D.mul) n *= D.mul; if (D.kg && /\bg\b/i.test(x) && !/kg/i.test(x)) n /= 1000; if (D.g && /\bkg\b/i.test(x)) n *= 1000; return Math.round(n * 100) / 100 }
    case "gb": { const n = num(x); if (!(n > 0)) return undefined; return /tb/i.test(x) ? n * 1000 : /mb/i.test(x) ? Math.round(n / 1000) : n }
    case "e": { const m = x.match(/^[A-G]\+{0,3}/); return m ? m[0] : undefined }
    case "g": { const L = D.o.filter(o => KW[o](x)); return L.length ? L : undefined }
    case "w": { const m = x.match(/Wi-Fi (6E|7|6|5|4)/i); return m ? "Wi-Fi " + m[1].toUpperCase() : undefined }
    case "t": { let s = x.split(/[,;]/)[0].trim(); if (D.map) s = D.map(x); if (!s || s.length > 30 || /^(No|S[iì]|Non disponibile|Non supportato)$/i.test(s)) return undefined; return s }
  }
}
// schede che nessun negozio vende più (lista scritta da tools/prezzi/aggiorna.js dopo 4 ricerche a vuoto in 7+ giorni)
let FUORI = new Set();
// 19/12: tolto il taglio per anno (ANNO_MIN): i telefoni ancora venduti e cercati restano; escono solo se in fuori-vendita.json
let PZ = {}, PZR = {}, VETRINA = false;
// 23/12: in vetrina anche i prodotti che hanno solo offerte ricondizionate (prezzi.js, campo "r")
const PREZZATO = id => { const e = PZ["scheda:" + id]; return !!(e && e.o && e.o.some(o => o.v > 0)) || !!(PZR["scheda:" + id] && PZR["scheda:" + id].length); };
function applica() {
  try { const s = fs.readFileSync(path.join(PUB, "prezzi.js"), "utf8"); const j = JSON.parse(s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1)); PZ = j.p || {}; PZR = j.r || {}; } catch (e) { PZ = {}; PZR = {}; }
  VETRINA = Object.keys(PZ).filter(k => k.startsWith("scheda:")).length >= 100;   // se i prezzi non sono arrivati (errore, blocco) non nascondo niente
  try { FUORI = new Set(rd(path.join(PUB, "fuori-vendita.json"))); } catch (e) { FUORI = new Set(); }
  const P = {};
  for (const f of fs.readdirSync(path.join(PUB, "p"))) Object.assign(P, rd(path.join(PUB, "p", f)));
  const cp = path.join(PUB, "catalogo.json"), cg = rd(cp), tot = {};
  for (const c of cg.cats) {
    const D = DEFS[c.k]; if (!D) continue;
    const fp = path.join(PUB, "cat", c.k + ".json"), got = {};
    let L = rd(fp);
    const FD = L.filter(t => t.fd); L = L.filter(t => !t.fd);   // schede nate dai negozi (feed-kelkoo.js): hanno già prezzo e filtri, non vanno nell'archivio
    // Vetrina: sul sito restano solo prodotti con un prezzo vero e non di vecchia produzione. L'elenco completo resta in tools/icecat/cat-completo
    // (così un prodotto torna da solo appena ha di nuovo un prezzo, e ricompare dopo ogni importazione Icecat).
    const MPf = path.join(__dirname, "cat-completo", c.k + ".json"); let M = []; try { M = rd(MPf); } catch (e) {}
    const mi = new Map(M.map(t => [t.id, t])); for (const t of L) mi.set(t.id, { ...(mi.get(t.id) || {}), ...t }); M = [...mi.values()].filter(t => !t.fd);
    fs.mkdirSync(path.dirname(MPf), { recursive: true }); fs.writeFileSync(MPf, JSON.stringify(M));
    // 25/12: una scheda "dal negozio" scaduta (dati tolti da catalogo-negozi.js) resta solo nell'archivio: sul sito aprirebbe una pagina vuota
    const n0 = M.length; L = M.filter(t => !FUORI.has(t.id) && !(t.neg && !P[t.id]) && (!VETRINA || t.neg || PREZZATO(t.id))); c.cnt = L.length; if (n0 > L.length) console.log("Fuori vetrina (senza prezzo o vecchi) tolti da", c.k + ":", n0 - L.length, "- restano", L.length);
    for (const t of L) {
      const s = P[t.id]; if (!s || !s.sp) continue; t.f = t.f || {};
      for (const d of D) { const v = leggi(s.sp, d); if (v === undefined) delete t.f[d.k]; else { t.f[d.k] = v; got[d.k] = (got[d.k] || 0) + 1 } }
    }
    L = L.concat(FD); c.cnt = L.length; fs.writeFileSync(fp, JSON.stringify(L));
    const mio = new Set(D.map(d => d.k));
    c.fil = c.fil.filter(F => !mio.has(F.k));
    for (const d of D) {
      if ((got[d.k] || 0) < Math.max(3, (L.length - FD.length) * 0.15)) continue;
      c.fil.push({ k: d.k, l: d.l, u: d.u, o: d.o, un: d.un });
    }
    tot[c.k] = D.filter(d => (got[d.k] || 0) >= Math.max(3, (L.length - FD.length) * 0.15)).length;
  }
  fs.writeFileSync(cp, JSON.stringify(cg));
  return tot;
}
module.exports = { applica };
if (require.main === module) console.log("filtri aggiunti:", JSON.stringify(applica()));
