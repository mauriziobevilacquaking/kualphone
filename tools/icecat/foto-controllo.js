// Prova 25/12: cerca i nomi delle foto ufficiali Apple per gli iPhone ancora disegnati e le scarica in ctl/ per guardarle.
const fs = require("fs");
const UA = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36", "Accept-Language": "it-IT,it;q=0.9" };
const BASE = "https://store.storeimages.cdn-apple.com/4668/as-images.apple.com/is/";
const pagine = {};
const ipotesi = ["iphone-duo-finish-select-night-sky-202609_GEO_EMEA","iphone-duo-finish-select-night-sky-202609","iphone-duo-finish-select-star-white-202609_GEO_EMEA","iphone-12-pro-blue-hero","iphone-12-pro-max-blue-hero","iphone-12-pro-graphite-hero","iphone-12-pro-max-graphite-hero","iphone-17e-finish-select-softpink-202603","iphone-17-finish-select-mistblue-202509_GEO_EMEA","iphone-18-pro-finish-select-black-202609","iphone-18-pro-max-finish-select-black-202609","iphone-17e-finish-select-black-202603"];
for (const c of ["black","white","purple","green","yellow","red","product-red"]) ipotesi.push(`iphone11-${c}-select-2019`, `iphone-11-${c}-hero`, `iphone11-${c}-hero`, `iphone-11-${c}-select`);
ipotesi.push("iphone11-select-2019-family","iphone-11-select-2019-family","iphone11-family-select-2019");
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
