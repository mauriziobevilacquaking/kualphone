// Schede scritte a mano (controllate sulle pagine del produttore) che l'importazione Icecat non cancella.
// Legge tools/icecat/manuali/*.json e le aggiunge ai file già scritti da importa.js:
//   public/data/p/<n>.json, public/data/cat/<categoria>.json, public/data/catalogo.json
// Si può lanciare anche da solo: `node tools/icecat/manuali.js` (non duplica nulla).
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", ".."), PUB = path.join(ROOT, "public", "data"), DIR = path.join(__dirname, "manuali");
const bucket = id => { let h = 5381; for (let i = 0; i < id.length; i++) h = ((h * 33) ^ id.charCodeAt(i)) >>> 0; return h % 512 };
const rd = f => JSON.parse(fs.readFileSync(f, "utf8"));
function applica() {
  if (!fs.existsSync(DIR)) return 0;
  const schede = fs.readdirSync(DIR).filter(f => f.endsWith(".json")).sort().flatMap(f => rd(path.join(DIR, f)));
  if (!schede.length) return 0;
  // foto vere degli iPhone (da foto-iphone.js, via eBay): al posto dei disegni
  let FI = {}; try { FI = rd(path.join(__dirname, "foto-iphone.json")); } catch (e) {}
  for (const s of schede) if (FI[s.id] && FI[s.id][0]) { s.img = FI[s.id][0]; s.th = FI[s.id][0]; s.imgs = FI[s.id].slice(); }
  const ids = new Set(schede.map(s => s.id));
  // 1) schede complete
  const per = {}; for (const s of schede) (per[bucket(s.id)] = per[bucket(s.id)] || []).push(s);
  // togliere dal file sbagliato eventuali doppioni con lo stesso id
  for (const f of fs.readdirSync(path.join(PUB, "p"))) { const fp = path.join(PUB, "p", f), o = rd(fp); let m = false; const b = +f.replace(".json", ""); for (const id of Object.keys(o)) if (ids.has(id) && !(per[b] || []).some(s => s.id === id)) { delete o[id]; m = true } if (m) fs.writeFileSync(fp, JSON.stringify(o)) }
  for (const [b, L] of Object.entries(per)) { const fp = path.join(PUB, "p", b + ".json"), o = fs.existsSync(fp) ? rd(fp) : {}; for (const s of L) o[s.id] = s; fs.writeFileSync(fp, JSON.stringify(o)) }
  // 2) elenchi per categoria (le schede a mano vanno in testa, le più recenti prima)
  const cats = [...new Set(schede.map(s => s.c))], cnt = {};
  for (const c of cats) {
    const fp = path.join(PUB, "cat", c + ".json"); let L = fs.existsSync(fp) ? rd(fp) : [];
    L = L.filter(x => !ids.has(x.id));
    const mie = schede.filter(s => s.c === c).sort((a, b) => (b.y || 0) - (a.y || 0)).map(s => ({ id: s.id, n: s.n, b: s.b, img: s.th || s.img, hl: s.hl, y: s.y, f: s.f }));
    L = mie.concat(L); fs.writeFileSync(fp, JSON.stringify(L)); cnt[c] = L.length;
  }
  // 3) numero di modelli nella pagina Categorie
  const cp = path.join(PUB, "catalogo.json"), cg = rd(cp);
  for (const c of cg.cats) if (cnt[c.k] != null) c.cnt = cnt[c.k];
  fs.writeFileSync(cp, JSON.stringify(cg));
  return schede.length;
}
if (require.main === module) console.log("schede a mano:", applica());
module.exports = { applica };
