// GENERATO da tools/slug/genera.js: non modificare a mano.
// Funzione pura: nome prodotto -> slug breve (brand + modello + variante chiave), max 60 caratteri.
// Nessun accesso a file o rete: stessi input, stesso risultato. La collisione si risolve in genera.js.
const MAX = 60;
const accent = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "");
// dal primo di questi termini in poi sono dati tecnici (processore, memoria, ecc.), non il modello
const TECH = new Set(["intel", "amd", "ryzen", "core", "celeron", "pentium", "athlon", "snapdragon", "mediatek", "exynos", "geforce", "nvidia", "radeon", "ddr4", "ddr5", "lpddr5", "ssd", "hdd", "nvme", "wuxga", "fhd", "uhd", "qhd", "wqhd", "oled", "amoled", "lcd", "led", "qled", "mini-led"]);
// parole generiche in coda al nome (tipo di prodotto), da togliere
const GENERIC = new Set(["computer", "portatile", "notebook", "laptop", "pc", "cuffie", "cuffia", "auricolari", "smartphone", "telefono", "cellulare", "tablet", "televisore", "tv", "monitor", "lavatrice", "asciugatrice", "frigorifero", "lavastoviglie", "aspirapolvere", "con", "senza", "filo", "fili", "wireless", "bluetooth", "rumore", "cancellazione", "certificate", "per", "microsoft", "teams", "connettore", "usb-c", "usb", "monoaurali", "stereo"]);
const COLORI = new Set(["nero", "bianco", "blu", "rosso", "verde", "grigio", "argento", "oro", "rosa", "viola", "giallo", "arancione", "black", "white", "blue", "red", "green", "gray", "grey", "silver", "gold", "pink", "purple", "titanio", "titanium", "midnight", "starlight", "graphite", "grafite", "beige", "marrone", "azzurro", "turchese"]);
const STORAGE = /^(\d{2,4})gb$|^(\d)tb$/;
const slugify = s => accent(s).toLowerCase().replace(/[®™©]/g, "").replace(/["'’()+,]/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
function tronca(s, max) {                       // taglia a confine di parola
  if (s.length <= max) return s;
  const c = s.slice(0, max + 1), i = c.lastIndexOf("-");
  return (i > 0 ? c.slice(0, i) : c.slice(0, max)).replace(/-+$/, "");
}
// Input: il vecchio slug (o il nome). Dipende SOLO dal testo, così il Worker può ricalcolare lo slug nuovo
// da quello vecchio senza una mappa di 6.500 righe. brand = prima parola dello slug.
function normalizza(input, max = MAX) {
  let t = slugify(input).split("-").filter(Boolean);
  const m = [];                                     // "128 gb" -> "128gb"
  for (let k = 0; k < t.length; k++) { if (/^\d{2,4}$/.test(t[k]) && /^(gb|tb)$/.test(t[k + 1] || "") && +t[k] >= 16) { m.push(t[k] + t[k + 1]); k++; } else m.push(t[k]); }
  t = m;
  const brand = t[0];
  const i = t.findIndex((w, k) => k >= 2 && (TECH.has(w) || /^i[3579]$/.test(w)));
  if (i > 0) t = t.slice(0, i);                     // dal primo termine tecnico in poi: via
  t = t.filter(w => !COLORI.has(w));
  while (t.length > 2 && (GENERIC.has(t[t.length - 1]))) t.pop();
  t = t.filter((w, k) => !(k >= 2 && /^(con|senza|per)$/.test(w)));
  if (brand && t[0] !== brand) t.unshift(brand);
  return tronca(t.join("-").replace(/(\d+)(gb|tb)\b/g, "$1-$2"), max) || "prodotto";
}
// aggiunge un suffisso (codice modello o numero) senza sforare il massimo
function conSuffisso(base, suf, max = MAX) { suf = slugify(suf); return tronca(base, max - suf.length - 1) + "-" + suf; }
// nome breve per i titoli: stessa regola dello slug, ma con le parole originali
function nomeBreve(n, max = 44) {
  const w = String(n).replace(/[®™©]/g, "").replace(/\s+/g, " ").trim().split(" ");
  const low = w.map(x => slugify(x));
  let i = low.findIndex((x, k) => k >= 2 && (TECH.has(x) || /^i[3579]$/.test(x) || /^\(?intel|amd/.test(x)));
  let out = i > 0 ? w.slice(0, i) : w;
  out = out.filter((x, k) => !COLORI.has(slugify(x)) || k < 2);
  const VUOTE = /^(con|per|da|di|a|e|in|ed|del|della|dei|al|alla|the|with|and|for|[-–(,/])$/i;
  const pulisci = a => { while (a.length > 2 && (GENERIC.has(slugify(a[a.length - 1])) || VUOTE.test(a[a.length - 1]))) a.pop(); return a; };
  out = pulisci(out);
  let t = out.join(" ").replace(/[\s,(–-]+$/, "");
  if (t.length > max) { t = t.slice(0, max + 1); t = pulisci(t.slice(0, t.lastIndexOf(" ")).split(" ")).join(" ").replace(/[\s,(–-]+$/, ""); }
  return t;
}
const SLUG_SPECIALI={"amazfit-balance-1-5-amoled-46mm-3-81cm-w2286gl1g":"amazfit-balance-1-5-w2286gl1g","amazfit-bip-6-black":"amazfit-bip-6-w2435eu1n","cuffie-da-gaming-hyperx-cloud-stinger-2-core":"cuffie-da-gaming-hyperx-cloud-stinger-2-683l9aa","hisense-smart-tv":"hisense-smart-20011405","hisense-smart-tv-qled":"hisense-smart-20015991","hotpoint-ariston-lavastoviglie-a-libera-installazione-hfc-3c26-cw-x":"hotpoint-ariston-lavastoviglie-a-libera-869991609560","hp-poly-voyager-focus-2-usb-c-c-headset-usb-c-a-adapter":"hp-poly-voyager-focus-2-usb-c-c-headset-usb-c-a-9t9j3aa","hyperx-cloud-alpha-cuffie-da-gaming-nero-rosso":"hyperx-cloud-alpha-cuffie-da-gaming-4p5l1am","hyperx-cloud-iii-cuffie-da-gaming-nero":"hyperx-cloud-iii-cuffie-da-gaming-727a8aa","hyperx-cloud-iii-cuffie-da-gaming-nero-rosso":"hyperx-cloud-iii-cuffie-da-gaming-727a9aa","hyperx-cloud-iii-s-wireless-gaming-headset-nero":"hyperx-cloud-iii-s-wireless-gaming-headset-a59yzaa","hyperx-cloud-iii-s-wireless-gaming-headset-nero-rosso":"hyperx-cloud-iii-s-wireless-gaming-headset-a59z0aa","jabra-evolve-20-auricolare-cablato-a-padiglione-ufficio-usb-type-c":"jabra-evolve-20-auricolare-cablato-a-padiglione-4999-823-169","lenovo-thinkpad-e14-gen-7-amd-amd-ryzen-5-220-computer-portatile":"lenovo-thinkpad-e14-gen-7-21t0005emz","lg-tv-77-oled-evo-ai-c5-4k-smart-tv-2025-oled77c5elb":"lg-tv-77-oled77c5elb-api","lg-tv-77-oled-evo-ai-g5-4k-smart-tv-2025-oled77g54lw":"lg-tv-77-oled77g54lw-api","lg-tv-83-oled-ai-b5-4k-smart-tv-2025-oled83b56la":"lg-tv-83-oled83b56la-api","lg-tv-83-oled-evo-ai-g5-4k-smart-tv-2025-oled83g54lw":"lg-tv-83-oled83g54lw-api","monitor-gaming-ultragear-oled-27-serie-gx704a-qhd-hdr-400-240hz-0-03ms-27gx704a-":"monitor-gaming-ultragear-27gx704a-b-aeu","monitor-gaming-ultragear-oled-32-serie-gx850a-4k-165hz-fhd-330hz-dual-mode-0-03m":"monitor-gaming-ultragear-32gx850a-b-aeu","monitor-gaming-ultragear-oled-34-serie-gx900a-wqhd-21-9-curvo-240hz-0-03ms-34gx9":"monitor-gaming-ultragear-34gx900a-b-aeu","philips-monitor-lcd-con-smoothtouch-242b9t-00":"philips-monitor-242b9t-00","philips-p-line":"philips-p-line-499p9h-00","philips-serie-4000-airfryer-con-doppio-cestello-verticale":"philips-serie-4000-airfryer-doppio-cestello-na462-70","philips-serie-4000-airfryer-doppio-cestello-verticale":"philips-serie-4000-airfryer-doppio-cestello-na462-80","samsung-tv-uhd-4k":"samsung-tv-ue43ru7090uxzt","trust-ayda-cuffie-con-microfono-per-pc-nero":"trust-ayda-cuffie-microfono-25087","trust-ayda-cuffie-con-microfono-usb-per-pc-nero":"trust-ayda-cuffie-microfono-25088","tv-42-lg-oled-evo-ai-c6-4k-smart-tv-2026-oled42c65la":"tv-42-lg-oled42c65la-api","tv-42-lg-oled-evo-ai-c6-pro-4k-smart-tv-2026-oled42c66lb":"tv-42-lg-oled42c66lb-api","tv-43-lg-nano-4k-uhd-ai-nu80-4k-smart-tv-2026-43nu800b6lc":"tv-43-lg-nano-4k-43nu800b6lc-apiq","tv-43-lg-nano-4k-uhd-ai-nu85-4k-smart-tv-2026-43nu850b6la":"tv-43-lg-nano-4k-43nu850b6la-api","tv-43-lg-nano-4k-uhd-ai-nu90-4k-smart-tv-2026-43nu900b6la":"tv-43-lg-nano-4k-43nu900b6la-api","tv-48-lg-oled-ai-b6-pro-4k-smart-tv-2026-oled48b65la":"tv-48-lg-oled48b65la-api","tv-48-lg-oled-evo-ai-c6-4k-smart-tv-2026-oled48c65la":"tv-48-lg-oled48c65la-api","tv-48-lg-oled-evo-ai-g6s-4k-smart-tv-2026-oled48g66ls":"tv-48-lg-oled48g66ls-api","tv-50-lg-nano-4k-uhd-ai-nu85-4k-smart-tv-2026-50nu850b6la":"tv-50-lg-nano-4k-50nu850b6la-api","tv-50-lg-nano-4k-uhd-ai-nu90-4k-smart-tv-2026-50nu900b6la":"tv-50-lg-nano-4k-50nu900b6la-api","tv-55-lg-nano-4k-uhd-ai-nu85-4k-smart-tv-2026-55nu850b6la":"tv-55-lg-nano-4k-55nu850b6la-api","tv-55-lg-nano-4k-uhd-ai-nu90-4k-smart-tv-2026-55nu900b6la":"tv-55-lg-nano-4k-55nu900b6la-api","tv-55-lg-oled-ai-b6-pro-4k-smart-tv-2026-oled55b65la":"tv-55-lg-oled55b65la-api","tv-55-lg-oled-evo-ai-c6-4k-smart-tv-2026-oled55c65la":"tv-55-lg-oled55c65la-api","tv-55-lg-oled-evo-ai-c6-pro-4k-smart-tv-2026-oled55c66lb":"tv-55-lg-oled55c66lb-api","tv-55-lg-oled-evo-ai-g6-4k-smart-tv-2026-oled55g64lw":"tv-55-lg-oled55g64lw-api","tv-55-lg-oled-evo-ai-g6s-4k-smart-tv-2026-oled55g66ls":"tv-55-lg-oled55g66ls-api","tv-65-lg-oled-ai-b6-pro-4k-smart-tv-2026-oled65b65la":"tv-65-lg-oled65b65la-api","tv-65-lg-oled-evo-ai-c6-pro-4k-smart-tv-2026-oled65c66lb":"tv-65-lg-oled65c66lb-api","tv-77-lg-oled-ai-b6-pro-4k-smart-tv-2026-oled77b65la":"tv-77-lg-oled77b65la-api","tv-77-lg-oled-evo-ai-g6-4k-smart-tv-2026-oled77g64lw":"tv-77-lg-oled77g64lw-api","whirlpool-chef-plus-microonde-a-libera-installazione-mcp-345-bl":"whirlpool-chef-plus-microonde-a-libera-858734599490","whirlpool-chef-plus-microonde-a-libera-installazione-mcp-345-sl":"whirlpool-chef-plus-microonde-a-libera-858734599890","whirlpool-chef-plus-microonde-a-libera-installazione-mcp-345-wh":"whirlpool-chef-plus-microonde-a-libera-858734599290","whirlpool-supreme-chef-microonde-a-libera-installazione-mwsc-9133-sx":"whirlpool-supreme-chef-microonde-a-libera-859991663180","whirlpool-supreme-chef-microonde-a-libera-installazione-mwsc-933-sb":"whirlpool-supreme-chef-microonde-a-libera-859991663160","whirlpool-supreme-chef-microonde-a-libera-installazione-mwsc-933-sw":"whirlpool-supreme-chef-microonde-a-libera-859991663150","xiaomi-mini-led-gaming-monitor-g-pro-27i-eu-27":"xiaomi-mini-2","xiaomi-mini-led-gaming-monitor-g-pro-27qi-2026":"xiaomi-mini-3","xiaomi-tv-fx-mini-led-55-2026":"xiaomi-tv-fx-mini-2","xiaomi-tv-fx-mini-led-65-2026":"xiaomi-tv-fx-mini-3","xiaomi-tv-fx-mini-led-75-2026":"xiaomi-tv-fx-mini-4","xiaomi-tv-s-mini-led-55-2026":"xiaomi-tv-s-mini-5","xiaomi-tv-s-mini-led-65-2026":"xiaomi-tv-s-mini-2","xiaomi-tv-s-mini-led-75-2026":"xiaomi-tv-s-mini-3","xiaomi-tv-s-mini-led-85-2026":"xiaomi-tv-s-mini-4","xiaomi-tv-s-pro-mini-led-55-2026":"xiaomi-tv-s-pro-mini-2","xiaomi-tv-s-pro-mini-led-65-2026":"xiaomi-tv-s-pro-mini-3","xiaomi-tv-s-pro-mini-led-75-2026":"xiaomi-tv-s-pro-mini-4"};
function slugProdotto(id){return SLUG_SPECIALI[id]||normalizza(id)}
export { slugProdotto, normalizza, SLUG_SPECIALI };
