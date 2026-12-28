// 26/12: la gente cerca il codice del modello (es. "whirlpool amw 9607"). Se accorciando il nome il codice è sparito dal titolo, qui lo si rimette.
// Usato da tools/prerender.js; per le schede dei negozi c'è la copia functions/_codice.js (se si cambia qui: node tools/slug/codice.js --copia).
const MIS = /^\d+([-.,x]\d+)*(g|gb|tb|mb|cm|mm|m|l|lt|w|kw|hz|ghz|mhz|kg|k|mah|mp|mpx|ml|v|db|bar|kwh|rpm|giri|nits|pollici|programmi|litri|coperti|p|in|h|min|fps|ms|bit|btu)$/i;
const n0 = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
function codiciNome(nome) {
  const W = String(nome).split(/\s+/).map(w => w.replace(/^[(\["'«:,;-]+|[)\]"'»:,;.-]+$/g, "")), out = [];
  const pre = i => i > 0 && /^[A-Z][A-Z0-9]{1,3}$/.test(W[i - 1]) && !/^(LED|QLED|OLED|LCD|USB|HDR|DDR|SSD|RAM|DVD|PC|TV|IPS|VA|DEL|ANC|RTX|GTX|RX|UHD|FHD|QHD|HD|4K|8K|PRO|MAX|AI|DAB|SLR|HP|LG|AEG|TCL|AOC|JBL|SMEG|BOSE|NEFF|AMD)$/.test(W[i - 1]);
  for (let i = 0; i < W.length; i++) { const w = W[i];
    const cod = /[A-Za-z]/.test(w) && /\d{2}/.test(w) && w.length >= 5 && !MIS.test(w) && !/GB$|TB$|^802\.11/i.test(w) && !/^(wi-?fi|full|usb|hdr|ddr|lpddr|ip|cortex|qhd|uhd|wuxga|core|w10|w11|i[3579]-)/i.test(w);
    if (cod || /^\d{4,5}$/.test(w) && pre(i)) out.push(pre(i) && w.length <= 9 ? [i - 1, W[i - 1] + " " + w] : [i, w]); }
  return out;
}
// telefoni, portatili, tablet e orologi si cercano per nome, non per codice (lì il "codice" sarebbe il processore)
const PER_NOME = new Set(["telefoni", "portatili", "tablet", "smartwatch"]);
function conCodice(nome, titolo, cat, max = 65, solo = null) {
  if (PER_NOME.has(cat)) return titolo;
  const C = codiciNome(nome), t = n0(titolo); if (!C.length || C.some(([, c]) => t.includes(n0(c)))) return titolo;
  const [i, c] = C[0], P = String(nome).split(/\s+/).slice(0, i);
  const SUF = solo || [" — Prezzo e scheda tecnica | KualPhone", " — Prezzo e scheda | KualPhone", " — Prezzo | KualPhone"];
  for (const S of [SUF, [" | KualPhone"]]) for (let k = P.length; k >= Math.min(2, P.length); k--) {
    const b = P.slice(0, k).join(" ").replace(/(\s+([-–:,+&/(]+|da|di|a|con|per|e|in|al|alla|la|the|and|with|libera))+$/i, "").replace(/[\s,:;(–-]+$/, "");
    for (const suf of S) { const s = (b ? b + " " : "") + c + suf; if (s.length <= max) return s; } }
  return titolo;
}
module.exports = { conCodice, codiciNome };
if (process.argv[2] === "--copia") { const fs = require("fs"), p = require("path"), t = fs.readFileSync(__filename, "utf8"); fs.writeFileSync(p.join(__dirname, "../../functions/_codice.js"), "// generato da tools/slug/codice.js --copia\n" + t.slice(0, t.indexOf("module.exports")) + "export { conCodice };\n"); }
