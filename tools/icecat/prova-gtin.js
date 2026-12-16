// Diagnosi: prova la ricerca Icecat per codice a barre su alcuni prodotti dei negozi e stampa la risposta.
const https = require("https");
const USER = process.env.ICECAT_USER || "kualphone";
const NA = require("../prezzi/non-abbinati.json");
const eans = [...new Set(NA.map(x => String(x.ean).replace(/\D/g, "")))].slice(0, 4);
const get = u => new Promise(r => https.get(u, res => { let b = ""; res.on("data", d => b += d); res.on("end", () => r([res.statusCode, b.slice(0, 300)])); }).on("error", e => r([0, e.message])));
(async () => {
  for (const e of eans) for (const p of ["GTIN", "EAN_UPC", "ean_upc"]) { const [s, b] = await get(`https://live.icecat.biz/api/?UserName=${USER}&Language=it&${p}=${e}`); console.log(e, p, s, b.replace(/\s+/g, " ")); }
  const [s, b] = await get(`https://live.icecat.biz/api/?UserName=${USER}&Language=it&Brand=Xiaomi&ProductCode=${encodeURIComponent(NA[0].mpn || "")}`); console.log("brand+code", NA[0].mpn, s, b.replace(/\s+/g, " "));
})();
