// Crea le immagini dei post social: foto prodotto + PREZZO GRANDE + altri negozi + kualphone.com.
// Prezzi solo veri (public/data/prezzi.js). Uscita: public/social/cards/<id>.jpg  (servite da https://kualphone.com/social/cards/<id>.jpg)
// Gira su GitHub Actions (qui la shell non raggiunge le foto):  node social/cards.js   (serve: npm i sharp)
"use strict";
const fs = require("fs"), path = require("path"), sharp = require("sharp");
const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "public", "social", "cards"); fs.mkdirSync(OUT, { recursive: true });
const t = fs.readFileSync(path.join(ROOT, "public/data/prezzi.js"), "utf8"), P = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)).p;
const piano = JSON.parse(fs.readFileSync(path.join(__dirname, "piano-post.json"), "utf8"));
const ids = [...new Set(piano.flatMap(x => x.prodotti))];
const idx = {}; for (const f of fs.readdirSync(path.join(ROOT, "public/data/cat"))) for (const p of JSON.parse(fs.readFileSync(path.join(ROOT, "public/data/cat", f), "utf8"))) idx[p.id] = p;
const esc = s => String(s).replace(/[<&>"]/g, c => ({ "<": "&lt;", "&": "&amp;", ">": "&gt;", '"': "&quot;" }[c]));
const eur = v => v.toFixed(2).replace(".", ",").replace(",00", "") + " €";
const get = async u => { const r = await fetch(u, { headers: { "User-Agent": "Mozilla/5.0" } }); if (!r.ok) throw new Error(r.status); return Buffer.from(await r.arrayBuffer()) };
const fotoBuf = async img => { // dalla più grande alla più piccola
  const base = img[0] === "~" ? "https://images.icecat.biz/img/" + img.slice(1) : img;
  const prove = [base.replace("gallery_lows", "gallery"), base.replace("gallery_lows", "gallery_mids"), base];
  for (const u of prove) { try { const b = await get(u); if (b.length > 3000) return b } catch (e) {} } return null };
(async () => {
  let ok = 0;
  for (const id of ids) {
    const p = idx[id], e = P["scheda:" + id]; if (!p || !e) continue;
    const off = e.o.filter(x => x.v > 0 && !/amazon/i.test(x.s)).sort((a, b) => (a.v + (a.sp || 0)) - (b.v + (b.sp || 0)));
    if (!off.length) continue;
    const buf = await fotoBuf(p.img); if (!buf) { console.log("niente foto", id); continue }
    const foto = await sharp(buf).resize(860, 640, { fit: "contain", background: "#ffffff" }).flatten({ background: "#ffffff" }).png().toBuffer();
    const nome = String(p.n).replace(/\s*[-–]\s*$/, "").replace(/ Smartphone AI| Enterprise Edition/gi, "").slice(0, 34);
    const b = off[0], altri = off.slice(1, 4);
    const righe = [b, ...altri].slice(0, 3).map((o, i) => `<text x="110" y="${1010 + i * 62}" font-size="38" fill="#fff" font-family="DejaVu Sans, Arial, sans-serif">${i === 0 ? "★ " : ""}${esc(o.s)}</text><text x="970" y="${1010 + i * 62}" font-size="38" font-weight="700" text-anchor="end" fill="${i === 0 ? "#ffd84d" : "#fff"}" font-family="DejaVu Sans, Arial, sans-serif">${esc(eur(o.v + (o.sp || 0)))}</text>`).join("");
    const d = b.t ? new Date(b.t) : new Date(), data = d.getDate() + "/" + (d.getMonth() + 1);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4b2bbf"/><stop offset="1" stop-color="#8a3fd1"/></linearGradient></defs>
<rect width="1080" height="1350" fill="url(#g)"/>
<text x="60" y="95" font-size="46" font-weight="700" fill="#fff" font-family="DejaVu Sans, Arial, sans-serif">KualPhone</text>
<text x="1020" y="95" font-size="30" text-anchor="end" fill="#ffd84d" font-family="DejaVu Sans, Arial, sans-serif">PREZZO VERO · ${esc(data)}</text>
<rect x="110" y="130" width="860" height="640" rx="36" fill="#fff"/>
<text x="540" y="835" font-size="44" font-weight="700" text-anchor="middle" fill="#fff" font-family="DejaVu Sans, Arial, sans-serif">${esc(nome)}</text>
<text x="540" y="945" font-size="120" font-weight="800" text-anchor="middle" fill="#ffd84d" font-family="DejaVu Sans, Arial, sans-serif">da ${esc(eur(b.v + (b.sp || 0)))}</text>
${righe}
<rect x="60" y="1235" width="960" height="76" rx="38" fill="#fff"/>
<text x="540" y="1286" font-size="38" font-weight="700" text-anchor="middle" fill="#4b2bbf" font-family="DejaVu Sans, Arial, sans-serif">Confronta su kualphone.com</text>
</svg>`;
    const out = await sharp(Buffer.from(svg)).composite([{ input: foto, left: 110, top: 130 }]).jpeg({ quality: 88 }).toBuffer();
    fs.writeFileSync(path.join(OUT, id + ".jpg"), out); ok++;
  }
  console.log("cards:", ok, "/", ids.length);
})();
