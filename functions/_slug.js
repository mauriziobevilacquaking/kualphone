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
const SLUG_SPECIALI={"amazfit-balance-1-5-amoled-46mm-3-81cm-w2286gl1g":"amazfit-balance-1-5-w2286gl1g","amazfit-bip-6-black":"amazfit-bip-6-w2435eu1n","cuffie-da-gaming-hyperx-cloud-stinger-2-core":"cuffie-da-gaming-hyperx-cloud-stinger-2-683l9aa","hisense-smart-tv":"hisense-smart-20011405","hisense-smart-tv-qled":"hisense-smart-20015991","hotpoint-ariston-lavastoviglie-a-libera-installazione-hfc-3c26-cw-x":"hotpoint-ariston-lavastoviglie-a-libera-869991609560","hp-poly-cuffie-poly-voyager-surround-80-uc-con-connettore-usb-c-8g7t9aa":"hp-poly-cuffie-poly-voyager-surround-80-uc-8g7t9aa","hp-poly-voyager-focus-2-usb-c-c-headset-usb-c-a-adapter":"hp-poly-voyager-focus-2-usb-c-c-headset-usb-c-a-9t9j3aa","hyperx-cloud-alpha-cuffie-da-gaming-nero-rosso":"hyperx-cloud-alpha-cuffie-da-gaming-4p5l1am","hyperx-cloud-iii-cuffie-da-gaming-nero":"hyperx-cloud-iii-cuffie-da-gaming-727a8aa","hyperx-cloud-iii-cuffie-da-gaming-nero-rosso":"hyperx-cloud-iii-cuffie-da-gaming-727a9aa","hyperx-cloud-iii-s-wireless-gaming-headset-nero":"hyperx-cloud-iii-s-wireless-gaming-headset-a59yzaa","hyperx-cloud-iii-s-wireless-gaming-headset-nero-rosso":"hyperx-cloud-iii-s-wireless-gaming-headset-a59z0aa","jabra-evolve-20-auricolare-cablato-a-padiglione-ufficio-usb-type-c":"jabra-evolve-20-auricolare-cablato-a-padiglione-4999-823-169","lenovo-thinkpad-e14-gen-7-amd-amd-ryzen-5-220-computer-portatile":"lenovo-thinkpad-e14-gen-7-21t0005emz","lenovo-thinkpad-t14s-gen-6-intel-intel-core-ultra-5-225u-computer":"lenovo-thinkpad-t14s-gen-6-21r1003bge","nintendo-switch-2-mario-kart-world-console-da-gioco-portatile":"nintendo-switch-2-mario-kart-world-console-da-gioco-10020023","nintendo-switch-2-mario-kart-world-console-da-gioco-portatile-10015920":"nintendo-switch-2-mario-kart-world-console-da-gioco-10015920","philips-ambilight-tv-oled-718-55-4k-uhd-dolby-vision-e-dolby-atmos":"philips-ambilight-55oled718-12","philips-ambilight-tv-oled-718-65-4k-uhd-dolby-vision-e-dolby-atmos":"philips-ambilight-65oled718-12","philips-b-line-monitor-lcd-241b8qjeb-00":"philips-b-line-241b8qjeb-00","philips-monitor-lcd-con-smoothtouch-242b9t-00":"philips-monitor-242b9t-00","philips-p-line":"philips-p-line-499p9h-00","philips-serie-4000-airfryer-con-doppio-cestello-verticale":"philips-serie-4000-airfryer-doppio-cestello-na462-70","philips-serie-4000-airfryer-doppio-cestello-verticale":"philips-serie-4000-airfryer-doppio-cestello-na462-80","samsung-galaxy-book4-ultra-intel-core-ultra-7-155h-computer-portatile":"samsung-galaxy-book4-ultra-np964xgl-xg3it","samsung-series-6-tv-qled-4k-55-qe55q60a-smart-tv-wi-fi-black-2021":"samsung-series-6-qe55q60aauxzt","samsung-tv-crystal-uhd-4k-43-ue43au9070-smart-tv-wi-fi-black-2021":"samsung-tv-crystal-ue43au9070uxzt","samsung-tv-crystal-uhd-4k-55-ue55au8070-smart-tv-wi-fi-black-2021":"samsung-tv-crystal-ue55au8070uxzt","samsung-tv-crystal-uhd-4k-98-ue98du9070uxzt-smart-tv-wi-fi-graphite":"samsung-tv-crystal-ue98du9070uxzt","samsung-tv-neo-qled-4k-75-qe75qn90a-smart-tv-wi-fi-titan-black-2021":"samsung-tv-neo-qe75qn90aatxzt","samsung-tv-oled-4k":"samsung-tv-qe55s95datxzt","samsung-tv-qled-4k":"samsung-tv-qe65q70ratxzt","samsung-tv-uhd-4k":"samsung-tv-ue43ru7090uxzt","trust-ayda-cuffie-con-microfono-per-pc-nero":"trust-ayda-cuffie-microfono-25087","trust-ayda-cuffie-con-microfono-usb-per-pc-nero":"trust-ayda-cuffie-microfono-25088","whirlpool-chef-plus-microonde-a-libera-installazione-mcp-345-bl":"whirlpool-chef-plus-microonde-a-libera-858734599490","whirlpool-chef-plus-microonde-a-libera-installazione-mcp-345-sl":"whirlpool-chef-plus-microonde-a-libera-858734599890","whirlpool-chef-plus-microonde-a-libera-installazione-mcp-345-wh":"whirlpool-chef-plus-microonde-a-libera-858734599290","whirlpool-supreme-chef-microonde-a-libera-installazione-mwsc-9133-sx":"whirlpool-supreme-chef-microonde-a-libera-859991663180","whirlpool-supreme-chef-microonde-a-libera-installazione-mwsc-933-sb":"whirlpool-supreme-chef-microonde-a-libera-859991663160","whirlpool-supreme-chef-microonde-a-libera-installazione-mwsc-933-sw":"whirlpool-supreme-chef-microonde-a-libera-859991663150","xiaomi-mini-led-gaming-monitor-g-pro-27i-eu-27":"xiaomi-mini-2","xiaomi-mini-led-gaming-monitor-g-pro-27qi-2026":"xiaomi-mini-3","xiaomi-tv-fx-mini-led-55-2026":"xiaomi-tv-fx-mini-2","xiaomi-tv-fx-mini-led-65-2026":"xiaomi-tv-fx-mini-3","xiaomi-tv-fx-mini-led-75-2026":"xiaomi-tv-fx-mini-4","xiaomi-tv-s-mini-led-55-2026":"xiaomi-tv-s-mini-5","xiaomi-tv-s-mini-led-65-2026":"xiaomi-tv-s-mini-2","xiaomi-tv-s-mini-led-75-2026":"xiaomi-tv-s-mini-3","xiaomi-tv-s-mini-led-85-2026":"xiaomi-tv-s-mini-4","xiaomi-tv-s-pro-mini-led-55-2026":"xiaomi-tv-s-pro-mini-2","xiaomi-tv-s-pro-mini-led-65-2026":"xiaomi-tv-s-pro-mini-3","xiaomi-tv-s-pro-mini-led-75-2026":"xiaomi-tv-s-pro-mini-4","zebra-et45-5g-snapdragon-64-gb":"zebra-et45-5g-et45cb-101d1b0-a6"};
function slugProdotto(id){return SLUG_SPECIALI[id]||normalizza(id)}
export { slugProdotto, normalizza, SLUG_SPECIALI };
