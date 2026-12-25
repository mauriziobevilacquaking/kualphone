// Prova 25/12: cerca i nomi delle foto ufficiali Apple per gli iPhone ancora disegnati e le scarica in ctl/ per guardarle.
const fs = require("fs");
const UA = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36", "Accept-Language": "it-IT,it;q=0.9" };
const BASE = "https://store.storeimages.cdn-apple.com/4668/as-images.apple.com/is/";
const pagine = {
  "17": ["https://www.apple.com/it/shop/buy-iphone/iphone-17", "https://www.apple.com/it/iphone-17/"],
  "17e": ["https://www.apple.com/it/shop/buy-iphone/iphone-17e", "https://www.apple.com/it/iphone-17e/"],
  "18pro": ["https://www.apple.com/it/shop/buy-iphone/iphone-18-pro", "https://www.apple.com/it/iphone-18-pro/"],
  "duo": ["https://www.apple.com/it/shop/buy-iphone/iphone-duo", "https://www.apple.com/it/iphone-duo/"],
};
const ipotesi = [];
for (const c of ["black", "white", "mistblue", "lavender", "sage"]) for (const d of ["6-3inch", "6-1inch"]) ipotesi.push(`iphone-17-finish-select-202509-${d}-${c}`);
for (const c of ["black", "white", "softpink", "pink"]) for (const m of ["202602", "202603", "202502"]) ipotesi.push(`iphone-17e-finish-select-${m}-6-1inch-${c}`, `iphone-17e-finish-unselect-gallery-1-${m}_GEO_EMEA`);
ipotesi.push("iphone-17-finish-unselect-gallery-1-202509_GEO_EMEA", "iphone-17-finish-unselect-gallery-1-202509");
for (const c of ["black", "white", "purple", "green", "yellow", "red"]) ipotesi.push(`iphone-11-${c}-select-2019`);
for (const m of ["iphone-12-pro", "iphone-12-pro-max"]) for (const c of ["blue", "pacificblue", "graphite", "gold", "silver"]) ipotesi.push(`${m}-${c}-hero`, `${m}-${c}-select-2020`, `${m}-${c}-hero-2020`);
(async () => {
  fs.rmSync("ctl", { recursive: true, force: true }); fs.mkdirSync("ctl");
  const log = []; const trovati = new Set();
  for (const [k, us] of Object.entries(pagine)) for (const u of us) {
    try { const r = await fetch(u, { headers: UA }); const t = await r.text(); log.push(`PAGINA ${u} ${r.status} ${t.length}`);
      for (const m of t.matchAll(/as-images\.apple\.com\/is\/([A-Za-z0-9_\-]+)/g)) trovati.add(m[1]);
      for (const m of t.matchAll(/(\/v\/iphone[^"' )]+?\.(?:jpg|png))/g)) log.push(`  img ${m[1]}`);
    } catch (e) { log.push(`PAGINA ${u} errore ${e.message}`); }
  }
  log.push("NOMI TROVATI NELLE PAGINE:"); for (const n of trovati) if (/iphone/i.test(n)) log.push("  " + n);
  let i = 0;
  const prova = [...[...trovati].filter(n => /iphone-(17|17e|18|duo)[^p]*select|finish|gallery/i.test(n)), ...ipotesi];
  for (const n of [...new Set(prova)]) {
    try { const r = await fetch(BASE + n + "?wid=600&hei=600&fmt=jpeg&qlt=80", { headers: UA }); const b = Buffer.from(await r.arrayBuffer());
      log.push(`IMG ${r.status} ${b.length} ${n}`);
      if (r.ok && b.length > 8000 && i < 60) fs.writeFileSync(`ctl/${String(i++).padStart(2, "0")}_${n.slice(0, 80)}.jpg`, b);
    } catch (e) { log.push(`IMG errore ${n}`); }
  }
  fs.writeFileSync("ctl/lista.txt", log.join("\n") + "\n"); console.log(log.join("\n"));
})();
