const GUIDE_DATE={"_test": "2026-12-10","buds": "2026-12-09","caffe": "2026-12-08","casse": "2026-12-09","clima": "2026-12-08","console": "2026-12-07","foto": "2026-12-08","friggitrice": "2026-12-08","frigo": "2026-12-08","laptop": "2026-12-07","lavastoviglie": "2026-12-08","lavatrice": "2026-12-08","monitor": "2026-12-07","robot": "2026-12-07","scopa": "2026-12-08","stampa": "2026-12-08","tablet": "2026-12-07","tv": "2026-12-07","watch": "2026-12-09","saldi": "2026-12-20","sanvalentino": "2026-12-20","natale": "2026-12-22","batterie": "2026-12-22","compatti": "2026-12-22","ricarica": "2026-12-22","acqua": "2026-12-22"};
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
const SLUG_SPECIALI={"amazfit-balance-1-5-amoled-46mm-3-81cm-w2286gl1g":"amazfit-balance-1-5-w2286gl1g","amazfit-bip-6-black":"amazfit-bip-6-w2435eu1n","cuffie-da-gaming-hyperx-cloud-stinger-2-core":"cuffie-da-gaming-hyperx-cloud-stinger-2-683l9aa","hisense-smart-tv":"hisense-smart-20011405","hisense-smart-tv-qled":"hisense-smart-20015991","hotpoint-ariston-lavastoviglie-a-libera-installazione-hfc-3c26-cw-x":"hotpoint-ariston-lavastoviglie-a-libera-869991609560","hp-poly-cuffie-poly-voyager-surround-80-uc-con-connettore-usb-c":"hp-poly-cuffie-poly-voyager-surround-80-uc-8g7u0aa","hp-poly-cuffie-poly-voyager-surround-80-uc-con-connettore-usb-c-8g7t9aa":"hp-poly-cuffie-poly-voyager-surround-80-uc-8g7t9aa","hp-poly-cuffie-stereo-poly-blackwire-8225-con-connettore-usb-c":"hp-poly-cuffie-stereo-poly-blackwire-8225-connettore-8x225aa","hp-poly-cuffie-stereo-poly-blackwire-8225-con-connettore-usb-c-8x223aa":"hp-poly-cuffie-stereo-poly-blackwire-8225-connettore-8x223aa","hp-poly-voyager-focus-2-usb-c-c-headset-usb-c-a-adapter":"hp-poly-voyager-focus-2-usb-c-c-headset-usb-c-a-9t9j3aa","hyperx-cloud-alpha-cuffie-da-gaming-nero-rosso":"hyperx-cloud-alpha-cuffie-da-gaming-4p5l1am","hyperx-cloud-iii-cuffie-da-gaming-nero":"hyperx-cloud-iii-cuffie-da-gaming-727a8aa","hyperx-cloud-iii-cuffie-da-gaming-nero-rosso":"hyperx-cloud-iii-cuffie-da-gaming-727a9aa","hyperx-cloud-iii-s-wireless-gaming-headset-nero":"hyperx-cloud-iii-s-wireless-gaming-headset-a59yzaa","hyperx-cloud-iii-s-wireless-gaming-headset-nero-rosso":"hyperx-cloud-iii-s-wireless-gaming-headset-a59z0aa","jabra-evolve-20-auricolare-cablato-a-padiglione-ufficio-usb-type-c":"jabra-evolve-20-auricolare-cablato-a-padiglione-4999-823-169","lenovo-thinkpad-e14-gen-7":"lenovo-thinkpad-e14-gen-7-21u200a0ix","lenovo-thinkpad-e14-gen-7-amd-amd-ryzen-5-220-computer-portatile":"lenovo-thinkpad-e14-gen-7-21t0005emz","lenovo-thinkpad-e16-gen-3-amd-amd-ryzen-5-220-computer-portatile":"lenovo-thinkpad-e16-gen-3-21st0049mz","lenovo-thinkpad-t14s-gen-6":"lenovo-thinkpad-t14s-gen-6-21n10007ix","lenovo-thinkpad-t14s-gen-6-intel-intel-core-ultra-5-225u-computer":"lenovo-thinkpad-t14s-gen-6-21r1003bge","lg-tv-77-oled-evo-ai-c5-4k-smart-tv-2025-oled77c5elb":"lg-tv-77-oled77c5elb-api","lg-tv-77-oled-evo-ai-g5-4k-smart-tv-2025-oled77g54lw":"lg-tv-77-oled77g54lw-api","lg-tv-83-oled-ai-b5-4k-smart-tv-2025-oled83b56la":"lg-tv-83-oled83b56la-api","lg-tv-83-oled-evo-ai-g5-4k-smart-tv-2025-oled83g54lw":"lg-tv-83-oled83g54lw-api","monitor-gaming-ultragear-oled-27-serie-gx704a-qhd-hdr-400-240hz-0-03ms-27gx704a-":"monitor-gaming-ultragear-27gx704a-b-aeu","monitor-gaming-ultragear-oled-32-serie-gx850a-4k-165hz-fhd-330hz-dual-mode-0-03m":"monitor-gaming-ultragear-32gx850a-b-aeu","monitor-gaming-ultragear-oled-34-serie-gx900a-wqhd-21-9-curvo-240hz-0-03ms-34gx9":"monitor-gaming-ultragear-34gx900a-b-aeu","philips-ambilight-tv-oled-718-55-4k-uhd-dolby-vision-e-dolby-atmos":"philips-ambilight-55oled718-12","philips-ambilight-tv-oled-718-65-4k-uhd-dolby-vision-e-dolby-atmos":"philips-ambilight-65oled718-12","philips-b-line-monitor-lcd-241b8qjeb-00":"philips-b-line-241b8qjeb-00","philips-monitor-lcd-con-smoothtouch-242b9t-00":"philips-monitor-242b9t-00","philips-p-line":"philips-p-line-499p9h-00","philips-serie-4000-airfryer-con-doppio-cestello-verticale":"philips-serie-4000-airfryer-doppio-cestello-na462-70","philips-serie-4000-airfryer-doppio-cestello-verticale":"philips-serie-4000-airfryer-doppio-cestello-na462-80","samsung-series-6-tv-qled-4k-55-qe55q60a-smart-tv-wi-fi-black-2021":"samsung-series-6-qe55q60aauxzt","samsung-tv-crystal-uhd-4k-43-ue43au9070-smart-tv-wi-fi-black-2021":"samsung-tv-crystal-ue43au9070uxzt","samsung-tv-crystal-uhd-4k-55-ue55au8070-smart-tv-wi-fi-black-2021":"samsung-tv-crystal-ue55au8070uxzt","samsung-tv-crystal-uhd-4k-98-ue98du9070uxzt-smart-tv-wi-fi-graphite":"samsung-tv-crystal-ue98du9070uxzt","samsung-tv-neo-qled-4k-75-qe75qn90a-smart-tv-wi-fi-titan-black-2021":"samsung-tv-neo-qe75qn90aatxzt","samsung-tv-oled-4k":"samsung-tv-qe55s95datxzt","samsung-tv-uhd-4k":"samsung-tv-ue43ru7090uxzt","trust-ayda-cuffie-con-microfono-per-pc-nero":"trust-ayda-cuffie-microfono-25087","trust-ayda-cuffie-con-microfono-usb-per-pc-nero":"trust-ayda-cuffie-microfono-25088","tv-42-lg-oled-evo-ai-c6-4k-smart-tv-2026-oled42c65la":"tv-42-lg-oled42c65la-api","tv-42-lg-oled-evo-ai-c6-pro-4k-smart-tv-2026-oled42c66lb":"tv-42-lg-oled42c66lb-api","tv-43-lg-nano-4k-uhd-ai-nu80-4k-smart-tv-2026-43nu800b6lc":"tv-43-lg-nano-4k-43nu800b6lc-apiq","tv-43-lg-nano-4k-uhd-ai-nu85-4k-smart-tv-2026-43nu850b6la":"tv-43-lg-nano-4k-43nu850b6la-api","tv-43-lg-nano-4k-uhd-ai-nu90-4k-smart-tv-2026-43nu900b6la":"tv-43-lg-nano-4k-43nu900b6la-api","tv-48-lg-oled-ai-b6-pro-4k-smart-tv-2026-oled48b65la":"tv-48-lg-oled48b65la-api","tv-48-lg-oled-evo-ai-c6-4k-smart-tv-2026-oled48c65la":"tv-48-lg-oled48c65la-api","tv-48-lg-oled-evo-ai-g6s-4k-smart-tv-2026-oled48g66ls":"tv-48-lg-oled48g66ls-api","tv-50-lg-nano-4k-uhd-ai-nu85-4k-smart-tv-2026-50nu850b6la":"tv-50-lg-nano-4k-50nu850b6la-api","tv-50-lg-nano-4k-uhd-ai-nu90-4k-smart-tv-2026-50nu900b6la":"tv-50-lg-nano-4k-50nu900b6la-api","tv-55-lg-nano-4k-uhd-ai-nu85-4k-smart-tv-2026-55nu850b6la":"tv-55-lg-nano-4k-55nu850b6la-api","tv-55-lg-nano-4k-uhd-ai-nu90-4k-smart-tv-2026-55nu900b6la":"tv-55-lg-nano-4k-55nu900b6la-api","tv-55-lg-oled-ai-b6-pro-4k-smart-tv-2026-oled55b65la":"tv-55-lg-oled55b65la-api","tv-55-lg-oled-evo-ai-c6-4k-smart-tv-2026-oled55c65la":"tv-55-lg-oled55c65la-api","tv-55-lg-oled-evo-ai-c6-pro-4k-smart-tv-2026-oled55c66lb":"tv-55-lg-oled55c66lb-api","tv-55-lg-oled-evo-ai-g6-4k-smart-tv-2026-oled55g64lw":"tv-55-lg-oled55g64lw-api","tv-55-lg-oled-evo-ai-g6s-4k-smart-tv-2026-oled55g66ls":"tv-55-lg-oled55g66ls-api","tv-65-lg-oled-ai-b6-pro-4k-smart-tv-2026-oled65b65la":"tv-65-lg-oled65b65la-api","tv-65-lg-oled-evo-ai-c6-pro-4k-smart-tv-2026-oled65c66lb":"tv-65-lg-oled65c66lb-api","tv-77-lg-oled-ai-b6-pro-4k-smart-tv-2026-oled77b65la":"tv-77-lg-oled77b65la-api","tv-77-lg-oled-evo-ai-g6-4k-smart-tv-2026-oled77g64lw":"tv-77-lg-oled77g64lw-api","whirlpool-chef-plus-microonde-a-libera-installazione-mcp-345-bl":"whirlpool-chef-plus-microonde-a-libera-858734599490","whirlpool-chef-plus-microonde-a-libera-installazione-mcp-345-sl":"whirlpool-chef-plus-microonde-a-libera-858734599890","whirlpool-chef-plus-microonde-a-libera-installazione-mcp-345-wh":"whirlpool-chef-plus-microonde-a-libera-858734599290","whirlpool-supreme-chef-microonde-a-libera-installazione-mwsc-9133-sx":"whirlpool-supreme-chef-microonde-a-libera-859991663180","whirlpool-supreme-chef-microonde-a-libera-installazione-mwsc-933-sb":"whirlpool-supreme-chef-microonde-a-libera-859991663160","whirlpool-supreme-chef-microonde-a-libera-installazione-mwsc-933-sw":"whirlpool-supreme-chef-microonde-a-libera-859991663150","xiaomi-mini-led-gaming-monitor-g-pro-27i-eu-27":"xiaomi-mini-2","xiaomi-mini-led-gaming-monitor-g-pro-27qi-2026":"xiaomi-mini-3","xiaomi-tv-fx-mini-led-55-2026":"xiaomi-tv-fx-mini-2","xiaomi-tv-fx-mini-led-65-2026":"xiaomi-tv-fx-mini-3","xiaomi-tv-fx-mini-led-75-2026":"xiaomi-tv-fx-mini-4","xiaomi-tv-s-mini-led-55-2026":"xiaomi-tv-s-mini-5","xiaomi-tv-s-mini-led-65-2026":"xiaomi-tv-s-mini-2","xiaomi-tv-s-mini-led-75-2026":"xiaomi-tv-s-mini-3","xiaomi-tv-s-mini-led-85-2026":"xiaomi-tv-s-mini-4","xiaomi-tv-s-pro-mini-led-55-2026":"xiaomi-tv-s-pro-mini-2","xiaomi-tv-s-pro-mini-led-65-2026":"xiaomi-tv-s-pro-mini-3","xiaomi-tv-s-pro-mini-led-75-2026":"xiaomi-tv-s-pro-mini-4","zebra-et45-5g-snapdragon-64-gb":"zebra-et45-5g-et45cb-101d1b0-a6"};
function slugProdotto(id){return SLUG_SPECIALI[id]||normalizza(id)}

// Rotte con indirizzi veri (buoni per Google) al posto di #rotte.
const PRE={sc:"prodotto",ct:"catalogo",p:"telefono",cmp:"confronto",tv:"tv",c:"categoria",cx:"confronta",aiuto:"guide",mig:"migliori",off:"offerte",mq:"marca",top:"migliori-sotto",mper:"migliori-per",scegli:"come-scegliere",vai:"vai",info:"info"};
const PREK=Object.fromEntries(Object.entries(PRE).map(([k,v])=>[v,k]));
// schede prodotto: indirizzo breve /prodotto/<slug>/ calcolato dall'id (src/slug.js); qui si ricorda il percorso inverso
const SL2ID={};
// Le vecchie liste (/tv/, /categoria/<nome>/) usano ora il catalogo con i filtri nuovi: un solo pannello filtri in tutto il sito.
const ICEALIAS={tv:"tv",caffe:"caffe",friggitrice:"friggitrici",lavatrice:"lavatrici",frigo:"frigoriferi",lavastoviglie:"lavastoviglie",foto:"fotocamere",casse:"altoparlanti",watch:"smartwatch",buds:"cuffie",tablet:"tablet",laptop:"portatili",console:"console",monitor:"monitor",robot:"aspirapolvere",scopa:"aspirapolvere"};
const iceAlias=r=>r==="tv"?"ct-tv":(r&&r.startsWith("c-")&&!r.includes("--")&&ICEALIAS[r.slice(2)])?"ct-"+ICEALIAS[r.slice(2)]:r;
function toPath(r){r=iceAlias(r);if(!r||r==="home")return"/";if(r==="guida")return"/guide/";if(r==="confpop")return"/confronti-popolari/";if(r.startsWith("sc-")){const id=r.slice(3),s=slugProdotto(id);SL2ID[s]=id;return `/prodotto/${s}/`}const m=r.match(/^([a-z]+)-(.+)$/);return m&&PRE[m[1]]?`/${PRE[m[1]]}/${m[2]}/`:`/${r}/`}
const LP=(location.pathname.match(/^\/(en|es|fr|de)(?=\/|$)/)||[""])[0];
function toRoute(p){return iceAlias(toRoute0(p))}
function toRoute0(p){p=decodeURIComponent(p).replace(/^\/+|\/+$/g,"");if(!p||p==="index.html")return"home";const i=p.indexOf("/");if(i<0)return p==="guide"?"guida":p==="confronti-popolari"?"confpop":p;const a=p.slice(0,i),b=p.slice(i+1);
 if(a==="prodotto"){let id=SL2ID[b];if(!id){const m=document.querySelector('meta[name="kp-id"]');if(m&&decodeURIComponent(location.pathname).replace(/\/+$/,"").endsWith("/"+b))id=m.content}return "sc-"+(id||b)}
 if(a==="scheda")return "sc-"+b;if(a==="aiuto")return "aiuto-"+b;
 return PREK[a]?PREK[a]+"-"+b:p}
function R(){return toRoute(location.pathname.slice(LP.length)||"/")}
function go(r){history.pushState(null,"",LP+toPath(r));dispatchEvent(new PopStateEvent("popstate"))}
// vecchi link con # → indirizzo vero
function fromHash(){if(location.hash.length>1&&/^#[a-z]/.test(location.hash)){history.replaceState(null,"",LP+toPath(location.hash.slice(1)));return true}}
fromHash();addEventListener("hashchange",()=>{if(fromHash())dispatchEvent(new PopStateEvent("popstate"))});
// trasforma i link #rotta in /indirizzo/ e aggiorna il titolo della pagina
function fixLinks(){for(const a of document.querySelectorAll('a[href^="#"]')){const h=a.getAttribute("href");if(h.length>1)a.setAttribute("href",toPath(h.slice(1)))}
 for(const a of document.querySelectorAll('a[href^="/vai/"]'))a.rel="nofollow sponsored";
 for(const a of document.querySelectorAll("a[data-lang]")){const l=a.dataset.lang,h=(l?"/"+l:"")+(location.pathname.slice(LP.length)||"/");if(a.getAttribute("href")!==h)a.setAttribute("href",h)}
 if(LP)for(const a of document.querySelectorAll('a[href^="/"]:not([data-lang])')){const h=a.getAttribute("href");if(!/^\/\/|^\/(vai|api|img|data|i18n|social|giramondo|vendor|en|es|fr|de)(\/|$)|\.[a-z0-9]{2,5}($|\?)/i.test(h))a.setAttribute("href",LP+h)}
 const h1=document.querySelector("#app h1");const t=(h1?h1.textContent.trim():"")||"Scegli il telefono giusto";let nt=(R()==="home"?"KualPhone – Confronta prezzi e scegli il telefono giusto":t+" – KualPhone");
 if(R().startsWith("sc-")&&h1){const nb=nomeBreve(t);nt=`${nb} — Prezzo e scheda tecnica | KualPhone`;if(nt.length>70)nt=`${nb} — Prezzo e scheda | KualPhone`}if(window.KPT)nt=KPT(nt);if(document.title!==nt)document.title=nt}
new MutationObserver(fixLinks).observe(document.documentElement,{childList:true,subtree:true});
addEventListener("click",e=>{if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest&&e.target.closest("a[href]");if(!a||a.target||a.dataset.lang!==undefined)return;let h=a.getAttribute("href");if(LP&&(h===LP||h.startsWith(LP+"/")))h=h.slice(LP.length)||"/";if(!h.startsWith("/")||h.startsWith("//")||/\.(xml|txt|jpg|webp|png)$/.test(h))return;e.preventDefault();if(toRoute(h)!==R()||location.hash)go(toRoute(h))});
// clic verso i negozi: il link va DIRETTO al negozio (mai mascherato). In parallelo registriamo il clic su /api/out
// con un codice che aggiungiamo al link Awin (clickref) o eBay (customid), per abbinare ogni vendita al suo clic.
function viaOut(e){const a=e.target.closest&&e.target.closest('a[rel~="sponsored"]');if(!a)return;const h=a.getAttribute("href")||"";if(!/^https:\/\//.test(h))return;
 let u;try{u=new URL(h)}catch(x){return}const id=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2)+Date.now()).replace(/-/g,"").slice(0,14);
 if(/(^|\.)awin1\.com$/i.test(u.hostname))u.searchParams.set("clickref",id);else if(/(^|\.)ebay\./i.test(u.hostname)&&u.searchParams.has("campid"))u.searchParams.set("customid",id);
 else if(/kelkoogroup\.net$/i.test(u.hostname))u.searchParams.set("originReferer",location.origin+location.pathname);
 const fin=u.toString();a.setAttribute("href",fin);setTimeout(()=>a.setAttribute("href",h),800);
 try{navigator.sendBeacon("/api/out",new Blob([JSON.stringify({id,u:fin,p:location.pathname})],{type:"text/plain"}))}catch(x){}}
addEventListener("click",viaOut,true);addEventListener("auxclick",viaOut,true);


{
const D=[
["Oppo Reno 14 F","Oppo",2025,6.57,180,8,256,6000,45,"Snapdragon 6 Gen 1",6,6,380,"IP69",158,75],
["Oppo Reno 15 F","Oppo",2026,6.6,195,8,256,7000,45,"Snapdragon 6 Gen 1",6,6,400,"IP69",158,75],
["Oppo Reno 15 FS","Oppo",2026,6.6,189,8,512,6500,45,"Snapdragon 6 Gen 1",6,7,470,"IP69",158,75],
["Oppo Reno 13 Pro","Oppo",2025,6.83,195,12,512,5800,80,"Dimensity 8350",8,8,800,"IP69",162,76],
["Redmi Note 15 5G","Xiaomi",2026,6.77,178,8,256,5520,45,"Snapdragon 6 Gen 3",7,6,300,"IP65",164,75],
["Redmi Note 15 Pro 5G","Xiaomi",2025,6.83,204,8,256,6580,45,"Dimensity 7400",7,8,380,"IP68",164,78],
["Redmi Note 17 Pro","Xiaomi",2026,6.8,226,12,256,8340,90,"Dimensity 7400",7,8,550,"IP68",163,77],
["Poco X7 Pro","Xiaomi",2025,6.67,195,12,512,6000,90,"Dimensity 8400",9,6,400,"IP68",160,75],
["Xiaomi 15T","Xiaomi",2025,6.83,194,12,256,5500,67,"Dimensity 8400",8,8,650,"IP68",163,78],
["Xiaomi 15","Xiaomi",2025,6.36,191,12,256,5240,90,"Snapdragon 8 Elite",10,9,1000,"IP68",152,72],
["Galaxy A26 5G","Samsung",2025,6.7,200,6,128,5000,25,"Exynos 1380",5,6,319,"IP67",164,77],
["Galaxy A56 5G","Samsung",2025,6.7,198,8,256,5000,45,"Exynos 1580",7,7,499,"IP67",162,78],
["Galaxy S25 FE","Samsung",2025,6.7,190,8,128,4900,45,"Exynos 2400",9,8,769,"IP68",161,77],
["Galaxy S25","Samsung",2025,6.2,162,12,256,4000,25,"Snapdragon 8 Elite",10,9,989,"IP68",147,71],
["iPhone 16e","Apple",2025,6.1,167,8,128,4005,20,"A18",9,8,729,"IP68",147,72],
["iPhone 16","Apple",2024,6.1,170,8,128,3561,25,"A18",10,9,979,"IP68",148,72],
["Pixel 9a","Google",2025,6.3,186,8,128,5100,23,"Tensor G4",8,9,549,"IP68",154,73],
["Moto Edge 60 Neo","Motorola",2025,6.36,172,8,256,4500,68,"Dimensity 7400",7,7,399,"IP69",154,72],
["Moto G85","Motorola",2024,6.67,172,12,256,5000,30,"Snapdragon 6s Gen 3",6,6,349,"IP52",161,74],
["Honor Magic7 Lite","Honor",2025,6.78,189,8,256,6600,66,"Snapdragon 6 Gen 1",6,6,369,"IP64",162,75],
["Honor 400","Honor",2025,6.55,184,8,256,5300,66,"Snapdragon 7 Gen 3",8,8,499,"IP66",157,74],
["Nothing Phone (3a)","Nothing",2025,6.77,201,12,256,5000,50,"Snapdragon 7s Gen 3",7,7,379,"IP64",164,78],
["CMF Phone 2 Pro","Nothing",2025,6.77,185,8,256,5000,33,"Dimensity 7300",6,6,279,"IP54",164,78],
["OnePlus Nord 5","OnePlus",2025,6.83,211,8,256,6800,80,"Snapdragon 8s Gen 3",9,7,449,"IP65",164,76],
["OnePlus 13R","OnePlus",2025,6.78,206,12,256,6000,80,"Snapdragon 8 Gen 3",9,8,699,"IP65",162,76]
];
const COL={Oppo:["#3fb6d9","#7b5cff"],Xiaomi:["#ff8a3d","#ff4d8d"],Samsung:["#5b8cff","#19c3b3"],Apple:["#c9a7ff","#5b3cff"],Google:["#7ee0a8","#3f7bff"],Motorola:["#6a8cff","#c34dff"],Honor:["#ff7ab6","#7b5cff"],Nothing:["#d9d9e6","#555"],OnePlus:["#ff5a5a","#ffb03d"]};
const SHOPS=["Amazon","eBay","MediaWorld","Unieuro","AliExpress","Euronics"];
const UPD={Samsung:6,Apple:6,Google:7,Oppo:4,Xiaomi:4,Motorola:3,Honor:4,Nothing:5,OnePlus:4};
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
// Prezzi veri: arrivano da /data/prezzi.js (window.KP_PREZZI), creato in automatico dai feed dei negozi.
const KPR=(window.KP_PREZZI&&window.KP_PREZZI.p)||{};
// Finché un prodotto non ha prezzi veri: prezzo di listino al lancio + pulsante verso Amazon (unico negozio affiliato attivo).
// Prezzi di lancio controllati su fonti ufficiali (10/12/2026). Gli altri sono indicativi finché non arrivano i feed dei negozi.
const VERP=new Set(["Oppo Reno 14 F","Oppo Reno 15 F","Oppo Reno 15 FS","Oppo Reno 13 Pro","Redmi Note 15 5G","Redmi Note 15 Pro 5G","Redmi Note 17 Pro","Moto Edge 60 Neo","Galaxy S25","iPhone 16e","iPhone 16","Pixel 9a","Xiaomi 15","OnePlus 13R","Nothing Phone (3a)","CMF Phone 2 Pro","Galaxy A56 5G","Poco X7 Pro","Galaxy A26 5G","Galaxy S25 FE","Moto G85","Honor Magic7 Lite","Honor 400","OnePlus Nord 5","Xiaomi 15T"]);
const LST=t=>[{s:"Amazon",v:t.pr,sp:0,t:t.pr,it:true,zone:"it",cp:"",est:VERP.has(t.n)?1:2}];
const isL=t=>!!(t.offers&&t.offers[0]&&t.offers[0].est);
const suS=t=>isL(t)?(t.offers[0].est===1?"di listino":"indicativo"):"su "+t.offers[0].s;
const nNeg=t=>isL(t)?"":t.offers.length+" negozi";
// Solo negozi con affiliazione attiva (regola di tools/test.js). Aggiungere qui un negozio solo dopo l'approvazione e dopo averlo verificato.
// Store ufficiale HONOR: programma Awin 28533 approvato il 23/12. Senza prezzo finché non c'è il loro elenco prodotti.
const HONP={"honor 400":"phones/honor-400/","honor magic7 lite":"phones/honor-magic7-lite/"};
const honUrl=n=>"https://www.awin1.com/cread.php?awinmid=28533&awinaffid=3180851&ued="+encodeURIComponent("https://www.honor.com/it/"+(HONP[n.toLowerCase()]||""));
const honRow=n=>/^honor /i.test(n)?`<div class="offer sto"><span class="sb" aria-hidden="true">H</span><span><b>Store ufficiale HONOR</b><br><span class="tag ita">🇮🇹 Italia</span><br><span class="st">Prezzo di oggi sul sito HONOR</span></span><a class="btn" ${ext("HONOR",n,honUrl(n))} style="padding:9px 14px">Vai allo store</a></div>`:"";
const amzRow=n=>honRow(n)+`<div class="offer sto amz"><span class="sb amzb" aria-hidden="true">a</span><span><b>Amazon.it</b><br><span class="tag ita">🇮🇹 Italia</span> <span class="tag fast">🚚 Consegna veloce con Prime, dove disponibile</span><br><span class="st">Prezzo di oggi sul sito di Amazon</span></span><a class="btn" ${ext("Amazon",n)} style="padding:9px 14px">Vedi su Amazon</a></div>`;
const ebRow=n=>`<div class="offer sto"><span class="sb" aria-hidden="true">e</span><span><b>eBay</b><br><span class="st">Il prezzo di oggi, anche usato</span></span><a class="btn ghost" ${ext("eBay",n)} style="padding:9px 14px">Apri</a></div>`;
const storeRows=n=>amzRow(n)+ebRow(n);
const lstRow=(t,n)=>storeRows(n)+`<p class="st" style="margin:8px 0 0">${t.offers[0].est===1?`${t.pr} € è il prezzo di listino al lancio: di solito oggi costa meno.`:`${t.pr} € è un prezzo indicativo, non ancora verificato: quello vero lo vedi sul negozio.`}</p>`;
const pzCard=(t,pr,sub)=>`<button class="box pzcard" type="button" data-pz id="prezzi" aria-haspopup="dialog"><span><small>Prezzi</small><b>Da ${pr} €</b><em>${sub}</em></span><span class="go">Vedi i negozi ›</span></button>`;
const pzPop=(t,body)=>`<div class="pzo" id="pzo" data-pzx hidden></div><section class="pzs" id="pzs" role="dialog" aria-modal="true" aria-labelledby="pzt" hidden><div class="pzh"><h2 id="pzt">Prezzi</h2><button class="pzc" type="button" data-pzx aria-label="Chiudi">✕</button></div><div class="pzp"><span><b>${esc(t.n)}</b></span></div>${body}${isL(t)?"":honRow(t.n)}<p class="trust"><span aria-hidden="true">🛡️</span> Se compri da questi link possiamo ricevere una commissione, senza costi per te.</p></section>`;
function kpReal(t,key,phone){const rr=window.KP_PREZZI&&KP_PREZZI.r&&KP_PREZZI.r[key];if(rr&&rr.length)t.used=rr.map(x=>({s:x.s,c:"Ricondizionato",t:Math.round(x.v+(x.sp||0)),u:x.u}));const r=KPR[key];if(!r||!r.o||!r.o.length)return;
 const o=r.o.map(x=>({s:x.s,v:Math.round(x.v),sp:x.sp||0,t:Math.round(x.v+(x.sp||0)),it:x.it!==false,zone:x.z||"it",cp:x.c||"",u:x.u,ck:x.t||"",ti:x.ti||""})).sort((a,b)=>a.t-b.t);
 t.lp=t.lp||t.pr;t.offers=o;t.pr=o[0].t;t.real=true;t.hd=r.d||"";t.hok=(r.n||0)>=14;if(!phone&&r.h&&r.h.length>1&&(r.n||0)>=14){t.hist=r.h.slice(-26);t.hist[t.hist.length-1]=t.pr}
 if(phone){t.ita=(o.find(x=>x.it)||o[0]).t;t.vars=[{r:t.r,m:t.m,d:0,n:o.length}];t.used=t.used||[];
  t.hist=r.h&&r.h.length>1&&(r.n||0)>=14?r.h.slice(-26):Array(26).fill(t.pr);t.hist[t.hist.length-1]=t.pr;t.deal=Math.max(0,Math.round((t.hist[0]-t.pr)/t.hist[0]*100))}}
// Tabella offerte: badge del negozio (fatti, non voti) e data dell'ultimo controllo di quel prezzo
const STB={Xiaomi:"Negozio ufficiale del marchio",eBay:"Garanzia cliente eBay",AliExpress:"Protezione acquirente AliExpress",Amazon:"Venduto o spedito da Amazon"};
const offIt=o=>o.it!==false&&(o.zone||o.z||"it")!=="cn";
function offB(o){return `<span class="tag${offIt(o)?" ita":""}">${offIt(o)?"Spedisce dall'Italia":"Spedisce dall'estero"}</span>${STB[o.s]?` <span class="st">· ${STB[o.s]}</span>`:""}`}
function offT(o){return o.ti?`<br><span class="st">Annuncio: «${esc(String(o.ti).slice(0,90))}»</span>`:""}
function offD(o){return ""}
const HMAP={};
function histBox(t,k){HMAP[k]=t;const h=t.hist;let g;
 if(h&&h.length>1&&t.hok!==false){const mn=Math.min(...h),mx=Math.max(...h),pts=h.map((v,i)=>`${i/(h.length-1)*300},${8+(mx-v)/(mx-mn||1)*84}`).join(" ");
  g=`<div class="hist" id="hist" data-id="${k}"><svg viewBox="0 0 300 100" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="var(--pri)" stroke-width="3" vector-effect="non-scaling-stroke"/><line id="hx" y1="0" y2="100" stroke="var(--soft)" stroke-width="1" vector-effect="non-scaling-stroke" visibility="hidden"/></svg><div id="htip" class="htip" hidden></div></div><div class="st" style="display:flex;justify-content:space-between"><span>Massimo ${mx} €</span><span>Minimo ${mn} €</span></div><p class="st" style="margin:4px 0 0">Trascina il dito sul grafico</p>`}
 else g="";
 return `<div class="box">${g?`<h2 style="margin-top:0">Storico prezzi</h2>${g}<h2>Avvisami se scende</h2>`:`<h2 style="margin-top:0">Avvisami se scende</h2>`}<form class="alert" id="al" data-k="${k}"><input id="alv" type="number" inputmode="numeric" value="${Math.round(t.pr*.9)}" aria-label="Prezzo"><button class="btn">Crea avviso</button></form><div id="alok"></div></div>`}
// Accessori da abbinare: ricerche su Amazon con il nostro tag (si guadagna su tutto il carrello)
const AZ=q=>`href="https://www.amazon.it/s?k=${encodeURIComponent(q)}&tag=kualphone-21" target="_blank" rel="noopener sponsored nofollow"`;
const AZB=(q,hi,lo)=>`href="https://www.amazon.it/s?k=${encodeURIComponent(q)}&rh=${encodeURIComponent("p_36:"+(lo?lo*100:"")+"-"+hi*100)}&tag=kualphone-21" target="_blank" rel="noopener sponsored nofollow"`;
const ACC={
 tv:t=>[["Soundbar","soundbar TV","Audio molto più pieno delle casse della TV"],["Staffa a muro",`staffa TV ${t.in} pollici VESA`,`Per ${t.in}", controlla l'attacco VESA`],["Cavo HDMI 2.1","cavo HDMI 2.1 8K","Per console e 4K a 120 Hz"],["Chiavetta streaming","chiavetta streaming 4K","Se vuoi app in più o più veloci"]],
 laptop:t=>[["Mouse senza fili","mouse wireless silenzioso",""],["Custodia",`custodia ${t.n}`,""],["Hub USB-C","hub USB-C HDMI",""]],
 tablet:t=>[["Cover",`cover ${t.n}`,""],["Pellicola",`pellicola ${t.n}`,""],["Pennino","pennino tablet",""]],
 watch:t=>[["Cinturino",`cinturino ${t.n}`,""],["Pellicola",`pellicola ${t.n}`,""],["Caricatore di ricambio",`caricatore ${t.n}`,""]],
 console:t=>[["Controller in più",`controller ${t.n}`,""],["Cuffie da gioco","cuffie gaming",""],["Memoria in più",`SSD ${t.n}`,""]],
 monitor:t=>[["Braccio da scrivania","braccio monitor",""],["Cavo DisplayPort","cavo DisplayPort",""]],
 foto:t=>[["Scheda di memoria","scheda SD V30",""],["Borsa",`borsa fotocamera`,""],["Batteria in più",`batteria ${t.n}`,""]],
 stampa:t=>[["Filamento PLA","filamento PLA 1,75",""],["Piatto di stampa",`piatto ${t.n}`,""]],
 caffe:t=>[["Decalcificante",`decalcificante ${t.b}`,""],["Caffè in grani","caffè in grani 1 kg",""]],
 friggitrice:t=>[["Carta forno su misura","carta forno friggitrice ad aria",""],["Accessori",`accessori ${t.n}`,""]],
 robot:t=>[["Ricambi",`ricambi ${t.n}`,"Spazzole e filtri da cambiare ogni tanto"]],
 scopa:t=>[["Ricambi",`filtro ${t.n}`,""]],
 lavatrice:t=>[["Anticalcare","anticalcare lavatrice",""]],
 lavastoviglie:t=>[["Pastiglie","pastiglie lavastoviglie",""]],
 buds:t=>[["Custodia",`custodia ${t.n}`,""]]};
function accBox(list){if(!list||!list.length)return"";
 return `<div class="box"><h2 style="margin-top:0">Abbinali</h2>${list.map(([l,q,d])=>`<div class="offer"><span><b>${esc(l)}</b>${d?`<br><span class="st">${esc(d)}</span>`:""}</span><span></span><a class="btn ghost" ${AZ(q)} style="padding:9px 14px">Vedi</a></div>`).join("")}<p class="st" style="margin:8px 0 0">Si aprono su Amazon.</p></div>`}
function accPhone(p){const bd=((GC.buds&&GC.buds.items)||[]).slice().sort((a,b)=>b.val-a.val).slice(0,3);
 return `<div class="box"><h2 style="margin-top:0">Abbinali</h2>${[["Cover",`cover ${p.n}`,"Proteggila dal primo giorno"],["Vetro temperato",`vetro temperato ${p.n}`,"Lo schermo è la riparazione più cara"],["Caricatore rapido",`caricatore USB-C ${p.ch}W`,`Spesso non è nella scatola: serve almeno ${p.ch} W`]].map(([l,q,d])=>`<div class="offer"><span><b>${l}</b><br><span class="st">${esc(d)}</span></span><span></span><a class="btn ghost" ${AZ(q)} style="padding:9px 14px">Vedi</a></div>`).join("")}
 ${bd.length?`<h3 class="zh">Auricolari che consigliamo</h3><div class="sug">${bd.map(x=>`<a href="#c-buds--${x.id}"><span>${esc(x.n)}</span><b>${x.pr} €</b></a>`).join("")}</div>`:""}<p class="st" style="margin:8px 0 0">Cover, vetro e caricatore si aprono su Amazon.</p></div>`}
let BQ="";const bHid=b=>BQ&&!b.toLowerCase().includes(BQ.toLowerCase())?" hidden":"";
const bIn=()=>`<input class="bsrch" type="search" placeholder="Scrivi una marca…" value="${esc(BQ)}" aria-label="Cerca marca" autocomplete="off" style="width:100%;font:16px 'Plus Jakarta Sans',sans-serif;padding:10px 14px;border:1px solid var(--line);border-radius:999px;background:var(--bg);color:var(--ink);margin:6px 0 10px">`;
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const P=D.map(a=>{const p={n:a[0],b:a[1],y:a[2],s:a[3],w:a[4],r:a[5],m:a[6],bat:a[7],ch:a[8],chip:a[9],perf:a[10],cam:a[11],pr:a[12],ip:a[13],h:a[14],wd:a[15]};p.id=slug(p.n);
 p.score=Math.round((4+.25*p.perf+.15*p.cam+.1*Math.min(10,p.bat/700)+(p.ch>=60?.15:0))*10)/10;
 p.offers=LST(p);p.ita=p.pr;p.upd=p.y+(UPD[p.b]||3);p.vars=[{r:p.r,m:p.m,d:0,n:1}];p.used=[];p.hist=[p.pr];p.deal=0;
 return p});
P.forEach(p=>{const k="telefono:"+p.id,k2="scheda:"+slug(p.b+" "+p.n),RR=window.KP_PREZZI&&KP_PREZZI.r||{};kpReal(p,KPR[k]&&KPR[k].o&&KPR[k].o.length?k:k2,1);const rr=RR[k]||RR[k2];if(rr&&rr.length&&!p.used.some(u=>u.u))p.used=rr.map(x=>({s:x.s,c:"Ricondizionato",t:Math.round(x.v+(x.sp||0)),u:x.u}))});   // stessi prezzi veri della scheda del catalogo (es. iPhone: telefono:iphone-16 = scheda:apple-iphone-16)
const byId=Object.fromEntries(P.map(p=>[p.id,p]));
{const rs=P.map(p=>p.score/p.pr),a=Math.min(...rs),b=Math.max(...rs);P.forEach((p,i)=>p.val=Math.round((4+6*(rs[i]-a)/(b-a))*10)/10)}
const CONDS=["Nuovo","Usato","Ricondizionato"];let AF="Tutte",OT="lampo";
let AU=[],OFK="all";
let DL=[];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>document.getElementById(id);
let gid=0;
const RIMG={"redmi-note-17-pro":{"c":"redmi-note-17-pro-5g","i":["https://images2.productserve.com/?w=200&h=200&bg=white&trim=5&t=letterbox&url=ssl%3Ai02.appmifile.com%2F213_operatorx_operatorx_xm%2F25%2F08%2F2026%2F60f2d40dd431935a40de4da9cfc0fbf3.png&feedId=65455&k=db7636c8d4fa2534453e961c57008ce9d55fb175","https://images2.productserve.com/?w=200&h=200&bg=white&trim=5&t=letterbox&url=ssl%3Ai05.appmifile.com%2F679_item_it%2F07%2F09%2F2026%2Fdf2eb804ebd19123efac070b0b58042e.png&feedId=65455&k=a560081a577d5e415a990f8ebec72c0ca2e54af2","https://images2.productserve.com/?w=200&h=200&bg=white&trim=5&t=letterbox&url=ssl%3Ai05.appmifile.com%2F308_item_it%2F07%2F09%2F2026%2Fe30ce3439d0946c8f248859607e7d0bd.png&feedId=65455&k=767a66d99d73d71298115a3edc6e2e6215a7ba76"]},"galaxy-a26-5g":{"c":"samsung-galaxy-a26-5g","i":["~gallery_mediums/50a9e8e96515cd3c4b7cb803510afb8916327731.jpg"]},"galaxy-a56-5g":{"c":"samsung-galaxy-a56-5g","i":["~gallery_mediums/faed896f41b2e7ba3e88027601bb8ba9ee92b782.jpg","~gallery_mediums/9d0d1777cabd2df642313e5816317421fbb7efc1.jpg","~gallery_mediums/6a5805d054090106d25ecb9692e3a3c8d6cfd1c2.jpg"]},"galaxy-s25-fe":{"c":"samsung-galaxy-s25-fe","i":["~gallery_mediums/fdbda9bd07a23fc08301b87b7079b03f6d62ac37.jpg","~gallery_mediums/5c5ee67bdcef63c3058eb744936e864b2cf6bac1.jpg","~gallery_mediums/26c798b07a543d6bd607ffb754d0410d0d0b725d.jpg"]},"galaxy-s25":{"c":"samsung-galaxy-s25","i":["~gallery_mediums/a498232e046991e43cd1e2b98e6edf6225597575.jpg"]},"moto-g85":{"c":"motorola-moto-g85-5g","i":["~gallery_mediums/63a36983c007476a6cfd0e45776fed21b558a2b6.jpg","~gallery_mediums/40fd28ff06ab09cf09dbad9e10b8db6d6d92e530.jpg","~gallery_mediums/d28f4e514437f33bb48b9dfba785732516da13e1.jpg","~gallery_mediums/3f6d93e2ce0047b8fe95596a7638c9187c7b59c8.jpg","~gallery_mediums/0d2b0d45c9d37b894c35c1066088ce2c096d8aa3.jpg"]},"honor-magic7-lite":{"c":"honor-magic7-lite","i":["~gallery_mediums/55369ee940909f6c557d4729151ec2365eb95d02.jpg","~gallery_mediums/e71af7f86b40f9607238cd8bb84cac3cf3eac4a5.jpg","~gallery_mediums/4fd9bdcd4732f842c615c8c2f584efaf2aa6553d.jpg","~gallery_mediums/878724a496ac12504d98079d282da716f3f900fd.jpg","~gallery_mediums/24e5cc2fa6b434943e8fa1d2a8cd3b50f33386c6.jpg","~gallery_mediums/7b603d0a97c3bb81616ea600dac951417eae4315.jpg"]},"honor-400":{"c":"honor-400","i":["~gallery_mediums/40b60f8f589f898856777a4d67931dcf40e2729e.jpg","~gallery_mediums/76ded8886a23aeb3c7410da359935ffbbca84bc5.jpg","~gallery_mediums/9f2283eb3f03bc74c054326f8b660f73753ceceb.jpg","~gallery_mediums/ce48c552b606b4547f9054be2ba28b753bd0f2dc.jpg","~gallery_mediums/275134da8a13ca24ad8880e87360a0814479246c.jpg","~gallery_mediums/fcdd750700f78f0d111b99af45c6539502fcdc8d.jpg"]}};
// prodotti dai negozi (tools/prezzi/feed-kelkoo.js): indirizzi accorciati da riallungare ("^" = foto, "~k" = pagina del negozio)
const kImg=u=>{const p=u.slice(1).split("|");return "https://r.kelkoo.com/resize.php?country=it&merchantId="+p[0]+"&categoryId="+p[1]+"&trackingId=97066533&width=300&height=300&image="+p.slice(3).join("|")+"&sign="+p[2]};
const kUrl=u=>u&&u.startsWith("~k")?"https://it-go.kelkoogroup.net/permanentLinkGo?country=it&id=691e5474-900a-4b3e-926a-cfe26d9ed90a&merchantUrl="+u.slice(2):u;
const icU=u=>u&&u[0]==="^"?kImg(u):u&&u[0]==="~"?"https://images.icecat.biz/img/"+u.slice(1):(u&&u.includes("storeimages.cdn-apple.com")?u.replace("wid=800&hei=800","wid=1600&hei=1600"):u);   // foto Apple più nitide
function phSrc(p){const r=RIMG[p.id];if(r)return r.i.map(icU);const f=window.KP_FOTO&&KP_FOTO["telefono:"+p.id];if(f)return f.map(icU);const e=window.KP_PREZZI&&KP_PREZZI.p&&KP_PREZZI.p["telefono:"+p.id];const im=e&&e.o.map(o=>o.im).find(Boolean);return im?[im]:null}
const realImg=(u,n,W,H)=>`<img class="gphoto" src="${esc(icU(u))}" alt="${esc(n)}" width="${W}" height="${H}" style="width:${W}px;height:${H}px" loading="lazy" referrerpolicy="no-referrer">`;
function ph(p,H){const S=phSrc(p);if(S)return `<img class="phs phimg" src="${esc(S[0])}" alt="${esc(p.n)}" style="width:${Math.round(H*.78)}px;height:${H}px" loading="lazy" referrerpolicy="no-referrer"${H>=180?` data-lb="${esc(JSON.stringify(S))}" data-i="0" role="button" tabindex="0" aria-label="Apri le foto di ${esc(p.n)}"`:""}>`;const W=H*p.wd/p.h,[c1,c2]=COL[p.b]||["#888","#444"],i=++gid;
 return `<svg class="phs" viewBox="0 0 ${p.wd} ${p.h}" style="width:${W.toFixed(1)}px;height:${H}px;flex:none" aria-hidden="true"><defs><linearGradient id="a${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><linearGradient id="b${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
 <rect x="0.5" y="0.5" width="${p.wd-1}" height="${p.h-1}" rx="${p.wd*.15}" fill="#1a1a26"/><rect x="3" y="3" width="${p.wd-6}" height="${p.h-6}" rx="${p.wd*.12}" fill="url(#a${i})"/>
 <path d="M3 ${p.h*.62} C ${p.wd*.35} ${p.h*.45}, ${p.wd*.6} ${p.h*.85}, ${p.wd-3} ${p.h*.55} L ${p.wd-3} ${p.h-10} Q ${p.wd-3} ${p.h-3} ${p.wd-12} ${p.h-3} L 12 ${p.h-3} Q 3 ${p.h-3} 3 ${p.h-10} Z" fill="#0b0b2a" opacity=".28"/>
 <rect x="3" y="3" width="${p.wd-6}" height="${p.h*.45}" rx="${p.wd*.12}" fill="url(#b${i})"/><circle cx="${p.wd/2}" cy="9" r="2.6" fill="#0b0b14"/></svg>`}
const KQSIL="M59 36 L35 59 L22 88 L10 104 L3 122 L0 123 L0 157 L3 158 L8 172 L23 189 L41 199 L56 201 L85 200 L88 214 L93 223 L101 231 L112 237 L142 242 L169 239 L196 263 L212 289 L219 296 L238 296 L241 291 L236 268 L237 262 L274 265 L289 261 L304 252 L312 244 L320 230 L321 213 L340 203 L352 188 L356 176 L359 175 L359 139 L356 138 L353 126 L343 105 L330 91 L319 62 L311 51 L293 34 L275 26 L268 26 L260 16 L253 12 L234 6 L215 8 L209 0 L190 0 L186 4 L178 4 L175 0 L144 0 L143 3 L127 6 L100 21 L79 25Z";
function ring(s,z=52){const w=Math.round(z*1.21),v=Number(s).toFixed(1).replace(".",",");
 return `<svg class="ring kq2" width="${w}" height="${z}" viewBox="-8 -8 376 313" role="img" aria-label="KQ ${v}"><path d="${KQSIL}" fill="#2fae5f" stroke="#fff" stroke-width="14" stroke-linejoin="round" paint-order="stroke"/><g fill="none" stroke="#0b6b3a" stroke-opacity=".38" stroke-width="8" stroke-linecap="round"><path d="M70 62C95 40 130 50 140 80"/><path d="M250 40C292 50 312 92 290 122"/><path d="M40 132C60 172 110 182 140 160"/><path d="M205 218C245 208 292 216 312 190"/><path d="M190 236C215 230 245 240 250 262"/></g><text x="170" y="150" text-anchor="middle" dominant-baseline="central" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="132" fill="#fff" stroke="#0b6b3a" stroke-width="9" paint-order="stroke" stroke-linejoin="round">${v}</text></svg>`}
const I={
 share:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.4M8.3 13.2l7.4 4.4"/></svg>',
 bell:'<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/></svg>',
 heart:'<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
 user:'<svg width="26" height="26" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13" cy="13" r="11"/><circle cx="13" cy="10.5" r="3.5"/><path d="M6.5 20.5c1.5-3 4-4 6.5-4s5 1 6.5 4"/></svg>',
 search:'<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="9" cy="9" r="6.5"/><path d="M14 14l4.5 4.5"/></svg>',
 phone:'<svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="3" width="12" height="22" rx="3"/><path d="M12.5 21.5h3"/></svg>',
 fire:'<svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M14 25c-5 0-8-3.3-8-7.5 0-4.5 4-6.5 4-11 3 1.5 4.5 4 4.5 6.5 1-1 1.5-2.5 1.5-4 3 2 6 5.5 6 9 0 4.2-3 7-8 7z"/></svg>',
 quiz:'<svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="14" cy="14" r="11"/><path d="M11 11a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.9V17M14 20.5v.1"/></svg>',
 gavel:'<svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 6l6 6M7 9l6-6M13 15l6-6M10 12l-6 6M5 24h12"/></svg>',
 tab:'<svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="5" width="20" height="18" rx="3"/><path d="M12 19.5h4"/></svg>',
 watch:'<svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><rect x="7" y="8" width="14" height="12" rx="4"/><path d="M10 8l1-5h6l1 5M10 20l1 5h6l1-5"/></svg>',
 moon:'<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M18.5 13.5A7.5 7.5 0 1 1 8.5 3.5a6 6 0 0 0 10 10z"/></svg>',
 sun:'<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="4"/><path d="M11 1.5v2.5M11 18v2.5M1.5 11H4M18 11h2.5M4.3 4.3l1.8 1.8M15.9 15.9l1.8 1.8M4.3 17.7l1.8-1.8M15.9 6.1l1.8-1.8"/></svg>',
 tv:'<svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="22" height="14" rx="2"/><path d="M10 24h8M14 19v5"/></svg>',
 grid:'<svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="8" height="8" rx="2"/><rect x="16" y="4" width="8" height="8" rx="2"/><rect x="4" y="16" width="8" height="8" rx="2"/><rect x="16" y="16" width="8" height="8" rx="2"/></svg>',
 bolt:'<svg width="28" height="28" fill="currentColor"><path d="M16 2L5 16h7l-2 10 11-14h-7z"/></svg>',
 list:'<svg width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h12M3 11h9M3 16h6"/><path d="M19 22s-5-3-5-6.5a2.6 2.6 0 0 1 5-1.2 2.6 2.6 0 0 1 5 1.2C24 19 19 22 19 22z"/></svg>',
 sim:'<svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M8 3h9l5 5v17H8z"/><rect x="11" y="13" width="8" height="8" rx="1.5"/></svg>',
 more:'<svg width="28" height="28" fill="currentColor"><circle cx="7" cy="14" r="2.4"/><circle cx="14" cy="14" r="2.4"/><circle cx="21" cy="14" r="2.4"/></svg>',
 gift:'<svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="11" width="20" height="13" rx="2"/><path d="M3 7h22v4H3zM14 7v17M14 7c-2-4-7-4-6-1s6 1 6 1zm0 0c2-4 7-4 6-1s-6 1-6 1z"/></svg>'};
const F={max:2000,w:230,ram:0,sort:"score",brands:new Set(),q:"",ita:false};
const cmp=new Set();
let T={step:0,a:{}},USER=null,SHEET=null;const VSEL={};let PTAB="new",CPH="oppo-reno-14-f";
const OLD=[{id:"galaxy-a52s",n:"Galaxy A52s 5G",b:"Samsung",s:6.5,w:189,bat:4500,perf:5,cam:7,upd:2025,ch:25},
{id:"iphone-13",n:"iPhone 13",b:"Apple",s:6.1,w:174,bat:3240,perf:8,cam:8,upd:2028,ch:20},
{id:"iphone-11",n:"iPhone 11",b:"Apple",s:6.1,w:194,bat:3110,perf:6,cam:6,upd:2025,ch:18},
{id:"galaxy-s21",n:"Galaxy S21",b:"Samsung",s:6.2,w:169,bat:4000,perf:7,cam:8,upd:2025,ch:25},
{id:"redmi-note-12",n:"Redmi Note 12",b:"Xiaomi",s:6.67,w:183,bat:5000,perf:4,cam:5,upd:2025,ch:33},
{id:"moto-g54",n:"Moto G54",b:"Motorola",s:6.5,w:177,bat:5000,perf:4,cam:5,upd:2025,ch:30}];
OLD.forEach(c=>c.score=Math.round((4+.25*c.perf+.15*c.cam+.1*Math.min(10,c.bat/700)+(c.ch>=60?.15:0))*10)/10);
const MINE=[...P.map(p=>({id:p.id,n:p.n,b:p.b,s:p.s,w:p.w,bat:p.bat,perf:p.perf,cam:p.cam,upd:p.upd,ch:p.ch,score:p.score})),...OLD].sort((a,b)=>a.n.localeCompare(b.n));
let MY="";try{MY=localStorage.getItem("kp-my")||""}catch(x){}
let MYAUTO=false,DETFAM="";
const MCODE={"SM-A528B":"galaxy-a52s","SM-G991B":"galaxy-s21","SM-A566B":"galaxy-a56-5g","SM-A266B":"galaxy-a26-5g","SM-S931B":"galaxy-s25"};
const norm=s=>String(s||"").toLowerCase().replace(/[^a-z0-9]/g,"");
function matchModel(s){if(!s||s==="K")return null;const u=String(s).toUpperCase().split("/")[0];if(MCODE[u])return MCODE[u];const n=norm(s);if(n.length<4)return null;const f=MINE.find(x=>{const k=norm(x.n);return n===k||n.endsWith(k)||k.endsWith(n)});return f?f.id:null}
function setAuto(id){if(MY&&!MYAUTO)return;MY=id;MYAUTO=true;try{localStorage.setItem("kp-my",MY)}catch(x){}if(typeof render==="function"&&$("app").innerHTML)render(true)}
(function detectPhone(){const ua=navigator.userAgent||"";if(/iPhone/.test(ua))DETFAM="Apple";const m=ua.match(/Android [\d.]+; ([^;)]+?)(?: Build|\))/),id=matchModel(m&&m[1]);if(id){MY=MY||id;MYAUTO=MY===id;return}
 try{navigator.userAgentData&&navigator.userAgentData.getHighEntropyValues(["model"]).then(v=>{const i=matchModel(v.model);if(i&&!MY)setAuto(i)}).catch(()=>{})}catch(x){}})();
let SEEN=[],LTAB="seen";try{SEEN=JSON.parse(localStorage.getItem("kp-seen")||"[]").filter(i=>byId[i])}catch(x){}
const f1=v=>(+v).toFixed(1).replace(".",",");
const BRAIN="/img/kq-cervello.webp";
const ANIM=new Set(),RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
function kqGauge(p,H=118,anim){const s=subs(p),i0=++gid,W=Math.round(H*.66),col=v=>v>=8?["#3df0a6","#12b886"]:v>=6.5?["#c8f56a","#7cc242"]:["#ffd36b","#f0a500"];
 return `<div class="kq3d${anim&&!RM?" anim":""}" style="width:${W}px;height:${H}px"><i class="kqsh"></i><svg viewBox="0 0 66 104" width="${W}" height="${H}" aria-hidden="true"><defs>
 <linearGradient id="kb${i0}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b3a44"/><stop offset="1" stop-color="#0c1418"/></linearGradient>
 <linearGradient id="ks${i0}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f5e4a"/><stop offset="1" stop-color="#05201a"/></linearGradient>
 ${s.map(([l,v],i)=>{const c=col(v);return `<linearGradient id="kc${i0}_${i}" x1="0" x2="1"><stop offset="0" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[0]}"/></linearGradient>`}).join("")}</defs>
 <rect x="7" y="5" width="56" height="97" rx="12" fill="#06362a"/><rect x="2" y="2" width="56" height="97" rx="12" fill="url(#kb${i0})" stroke="#ffffffd9" stroke-width="1.8"/>
 <rect x="6" y="6" width="48" height="89" rx="8.5" fill="url(#ks${i0})"/><rect x="24" y="9.5" width="12" height="2.6" rx="1.3" fill="#ffffff99"/>
 ${s.map(([l,v],i)=>{const y=81-i*15;return `<rect x="11" y="${y}" width="38" height="10" rx="3" fill="#ffffff17"/><g class="kb" style="animation-delay:${(.25+i*.12).toFixed(2)}s"><rect x="11" y="${y}" width="${(38*v/10).toFixed(1)}" height="10" rx="3" fill="url(#kc${i0}_${i})"><title>${l} ${f1(v)}</title></rect><rect x="12.5" y="${y+1.2}" width="${Math.max(0,38*v/10-3).toFixed(1)}" height="3" rx="1.5" fill="#fff" opacity=".35"/></g>`}).join("")}
 <path d="M6 30 L40 6 L54 6 L6 52 Z" fill="#fff" opacity=".07"/></svg></div>`}

function subs(p){return [["Design e schermo",Math.min(10,5+(p.s-5.6)+(/6[89]/.test(p.ip)?1:0)+(p.w<190?.5:0))],["Prestazioni",p.perf],["Fotocamera",p.cam],["Connettività",/6[89]/.test(p.ip)?8.8:8.4],["Batteria e ricarica",Math.min(10,p.bat/700+(p.ch>=60?.6:0))]]}
function proCon(p){const pr=[],co=[];
 if(p.bat>=6000)pr.push("Batteria enorme");else if(p.bat>=5000)pr.push("Batteria buona");else co.push("Batteria piccola");
 if(p.w<=180)pr.push("Leggero in mano");if(p.w>=205)co.push("Pesante");
 if(/6[89]/.test(p.ip))pr.push("Resiste ad acqua e polvere");else co.push("Poco protetto dall'acqua");
 if(p.upd>=2031)pr.push("Aggiornamenti lunghi");if(p.upd<=2028)co.push("Aggiornamenti brevi");
 if(p.perf>=9)pr.push("Velocissimo");else if(p.perf<=6)co.push("Prestazioni nella media");
 if(p.cam>=8)pr.push("Ottima fotocamera");else if(p.cam<=6)co.push("Fotocamera nella media");
 if(p.ch>=60)pr.push("Ricarica rapida");else if(p.ch<=30)co.push("Ricarica lenta");
 if(p.val>=8)pr.push("Ottimo rapporto qualità-prezzo");if(p.pr>=600)co.push("Prezzo alto");
 return [pr.slice(0,4),co.slice(0,4)]}
function euBox(p){const en=p.bat>=6000?"A":p.bat>=5000?"B":"C",rp=["Apple","Samsung","Google"].includes(p.b)?"B":"C",dr=/69/.test(p.ip)?"B":"C",cy=p.bat>5500?1400:1000,col={A:"#12a150",B:"#7cc242",C:"#e0c400"};
 return `<div class="eu"><div class="eul" style="background:${col[en]}">${en}</div><div><b>Efficienza energetica</b><span class="st">scala A-G</span></div></div>
 <div class="opr"><span>Riparabilità</span><b>${rp} <span class="st">(A-E)</span></b></div><div class="opr"><span>Resistenza alle cadute</span><b>${dr} <span class="st">(A-E)</span></b></div><div class="opr"><span>Cicli di ricarica della batteria</span><b>${cy}</b></div>
 <p class="st" style="margin:8px 0 0">Dall'etichetta UE obbligatoria per gli smartphone. Dati di esempio nel prototipo.</p>`}
function listsHtml(){const c=MINE.find(x=>x.id===MY),G={seen:SEEN,cmp:[...cmp],fav:[...FAV]},L=G[LTAB];
 return `<div class="sp" role="dialog" aria-label="Le tue liste"><h3>Le tue liste <button class="btn ghost" data-close style="padding:8px 14px;min-height:0">Chiudi</button></h3>
 <div class="seg seg3" style="margin-top:0">${[["seen","Ultimi visti"],["cmp","Confronto"],["fav","Preferiti"]].map(([k,l])=>`<button data-lt="${k}" aria-pressed="${LTAB===k}">${l}<small>${G[k].length}</small></button>`).join("")}</div>
 <h4 class="zh">Il tuo telefono</h4><select id="mysel" aria-label="Il tuo telefono"><option value="">Scegli il tuo telefono attuale</option>${MINE.map(x=>`<option value="${x.id}"${x.id===MY?" selected":""}>${esc(x.n)}</option>`).join("")}</select>${c?`<p class="st" style="margin:6px 0 0">Ogni scheda ti dirà se conviene passare dal tuo ${esc(c.n)}.</p>`:""}
 <h4 class="zh">${{seen:"Visti di recente",cmp:"Nel confronto",fav:"Salvati"}[LTAB]}</h4>
 ${L.length?L.map(id=>{const p=byId[id];return p?`<a class="tl" href="#p-${p.id}">${ph(p,44)}<span><b>${esc(p.n)}</b><small>${p.r} GB · ${p.m} GB · da ${p.pr} €</small></span><span style="margin-left:auto;color:var(--pri);font-weight:800;white-space:nowrap">Scheda ›</span></a>`:""}).join(""):`<p class="empty">Ancora vuota.</p>`}
 ${LTAB==="cmp"&&cmp.size>1?`<a class="btn" style="width:100%;margin-top:12px" href="${cmpH([...cmp])}">Confronta ${cmp.size} telefoni</a>`:""}</div>`}
function scoreHtml(){const p=byId[R().slice(2)];if(!p)return"";
 return `<div class="sp" role="dialog" aria-label="Punteggio" style="padding:0;overflow:auto"><div class="sgreen kqbg"><button class="btn ghost" data-close style="float:right;padding:8px 14px;min-height:0">Chiudi</button><div class="sbig"><img src="${BRAIN}" alt="" width="118" height="97" style="width:118px;height:auto">${f1(p.score)}<span>KQ<br>Quoziente Kual</span></div>
 ${subs(p).map(([l,v])=>`<div class="srow"><b>${f1(v)}</b><span>${l} · peso ${[20,25,20,10,25][subs(p).findIndex(x=>x[0]===l)]}%</span></div>`).join("")}<div class="srow" style="border-top:1px solid #ffffff44;margin-top:8px;padding-top:12px"><b>${f1(p.val)}</b><span>KQ€ · qualità-prezzo, a parte</span></div></div>
 <div style="padding:20px"><h3 style="display:block">Come lo calcoliamo</h3><p>Il <b>KQ</b>, il Quoziente Kual, misura <b>quanto è buono il telefono</b>: prestazioni, fotocamera, batteria e ricarica, schermo e connettività, dalle specifiche ufficiali.</p>
 <p>Ogni area prende un voto confrontando il telefono con tutti quelli in vendita oggi, poi facciamo la media con i pesi indicati sopra. La durata (aggiornamenti, impermeabilità, riparabilità) conta dentro design e batteria.</p><p>Il <b>KQ€</b>, il rapporto qualità-prezzo, lo teniamo separato. Così vedi subito sia quanto vale il telefono, sia se a quel prezzo conviene. Altri siti mescolano le due cose e un telefono mediocre ma scontato sembra il migliore.</p>
 <p><b>Le commissioni dei negozi non cambiano mai il punteggio.</b> Quando escono modelli nuovi la scala si aggiorna, e i telefoni più vecchi scendono un po'.</p></div></div>`}

const TVD=[["Samsung QE55Q60D","Samsung",55,"QLED","Dolby Vision",60,"Tizen",499,110],["LG OLED55B4","LG",55,"OLED","Dolby Vision",120,"webOS",999,95],["Sony Bravia 7 55\"","Sony",55,"Mini LED","Dolby Vision",120,"Google TV",1299,120],["TCL 55C805","TCL",55,"Mini LED","Dolby Vision",144,"Google TV",599,115],["Hisense 65U7N","Hisense",65,"Mini LED","Dolby Vision",144,"VIDAA",849,140],["Samsung QE65S90D","Samsung",65,"OLED","HDR10+",120,"Tizen",1599,130],["LG 43UR78","LG",43,"LED","HDR10",60,"webOS",329,65],["Xiaomi TV A 43","Xiaomi",43,"LED","Dolby Vision",60,"Google TV",269,60],["Philips 55PUS8909 Ambilight","Philips",55,"LED","Dolby Vision",120,"Titan OS",649,105],["TCL 75C655","TCL",75,"QLED","Dolby Vision",60,"Google TV",749,165]];
const TVC={Samsung:["#5b8cff","#19c3b3"],LG:["#ff5a8a","#7b4dff"],Sony:["#2b2b3a","#5f6b8a"],TCL:["#ff8a3d","#ff4d8d"],Hisense:["#19c3b3","#1f7ae0"],Xiaomi:["#ff8a3d","#ffcf6b"],Philips:["#3f7bff","#7ee0b8"]};
const TV=TVD.map(a=>{const t={n:a[0],b:a[1],in:a[2],pan:a[3],hdr:a[4],hz:a[5],os:a[6],pr:a[7],wt:a[8]};t.id=slug(t.n);
 const pic={OLED:9.5,"Mini LED":8.6,QLED:7.6,LED:6.3}[t.pan],flu=t.hz>=144?9.5:t.hz>=120?9:6.5,hd={"Dolby Vision":9,"HDR10+":8,HDR10:6.5}[t.hdr],sm={"Google TV":9,webOS:8.6,Tizen:8.6}[t.os]||7.2,eco=Math.max(4,Math.min(10,10-(t.wt/t.in-1.6)*4));
 t.subs=[["Immagine",pic],["Fluidità",flu],["HDR",hd],["Smart TV",sm],["Consumi",eco]];t.score=Math.round((.35*pic+.2*flu+.15*hd+.15*sm+.15*eco)*10)/10;
 t.offers=LST(t);return t});
TV.forEach(t=>kpReal(t,"tv:"+t.id));
{const rs=TV.map(t=>t.score/Math.sqrt(t.pr)),a=Math.min(...rs),b=Math.max(...rs);TV.forEach((t,i)=>t.val=Math.round((4+6*(rs[i]-a)/(b-a))*10)/10)}
const tvById=Object.fromEntries(TV.map(t=>[t.id,t]));let TVS="all";
function tvIll(t,W){const F=window.KP_FOTO&&KP_FOTO["tv:"+t.id];if(F)return realImg(F[0],t.n,W,Math.round(W*.75));const H=Math.round(W*.66),[c1,c2]=TVC[t.b]||["#888","#444"],i=++gid;return `<svg viewBox="0 0 160 106" width="${W}" height="${H}" aria-hidden="true" style="flex:none"><defs><linearGradient id="tv${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect x="2" y="2" width="156" height="90" rx="5" fill="#15151c"/><rect x="5" y="5" width="150" height="84" rx="3" fill="url(#tv${i})"/><path d="M5 60 C 50 40, 90 85, 155 55 L155 89 L5 89Z" fill="#0b0b2a" opacity=".25"/><rect x="5" y="5" width="150" height="34" fill="#fff" opacity=".1"/><path d="M62 92h36l6 12H56z" fill="#2a2a33"/></svg>`}
const tvBars=t=>`<div class="bars">${t.subs.map(([l,v])=>`<div class="bar"><span>${l}</span><i><b style="width:${v*10}%"></b></i><em>${f1(v)}</em></div>`).join("")}</div>`;
function tvList(){const L=applyFX("tv",TV.filter(t=>TVS==="all"||(TVS==="s"?t.in<50:TVS==="m"?t.in>=50&&t.in<60:t.in>=60)));
 return top("tv","Televisori a confronto","Immagine, consumi in bolletta e distanza giusta dal divano: ti diciamo quale conviene.",`<div class="pills"><span>${TV.length} televisori</span></div>`)+
 `<main class="g"><div class="wrap">${topCLinks("tv")}${helpB("tv")}
 <div class="list">${L.map(t=>`<article class="pc" style="--a:${(TVC[t.b]||["#888","#444"])[0]};--b:${(TVC[t.b]||["#888","#444"])[1]}"><div class="pch">${tvIll(t,104)}<div><a class="nm" href="#tv-${t.id}">${esc(t.n)}</a><div class="vr"><span class="tag ita">${t.pan}</span><span>${t.in}" · 4K</span></div><div class="st">${t.os} · ${t.hdr}</div></div>${cxBtn("tv",t)}</div>
 <div class="pcb"><div class="spec"><div class="kqm">${ring(t.score)}<small>KQ</small></div><div class="mini"><span><small>Pollici</small>${t.in}"</span><span><small>Pannello</small>${t.pan}</span><span><small>Fluidità</small>${t.hz} Hz</span><span><small>In bolletta</small>${Math.round(t.wt*5*365/1000*.3)} €/anno</span></div></div>
 <div class="pbox"><div class="st">${nNeg(t)}</div><a class="ppill" href="#tv-${t.id}">${t.pr} €</a><div class="st">${suS(t)}</div></div></div></article>`).join("")}</div>
 <p class="note">Prezzi e consumi indicativi. Il prezzo di oggi lo vedi sul negozio.</p></div></main>`}
function tvPage(t){const an=!ANIM.has(t.id);ANIM.add(t.id);const d=t.in*2.54/100,kwh=Math.round(t.wt*5*365/1000);
 return top("tv","","",`<div class="crumb"><a href="#tv">Televisori</a> › <span>${esc(t.b)}</span>${isL(t)?"":`<span class="cr2">Aggiornato oggi ${UPT}</span>`}<button class="hbtn" data-share="">Condividi</button></div><div class="phero" style="grid-template-columns:auto minmax(0,1fr)">${tvIll(t,Math.min(200,90+t.in))}<div><div class="pills" style="margin:0 0 8px"><span>${t.pan} · ${t.in}" · 4K</span></div><h1 style="margin:0">${esc(t.n)}</h1><p>Da <b style="font-size:26px;color:#fff">${t.pr} €</b> ${suS(t)}</p></div></div>`)+
 `<main class="g"><div class="wrap"><div class="two"><div class="box"><h2 style="margin-top:0">Sommario</h2><div class="sum"><button class="kcard" style="cursor:default"><img class="brain${an&&!RM?" anim":""}" src="${BRAIN}" alt="" width="360" height="297"><span class="kqt"><span class="kql">KQ</span><b class="kqnum"${an&&!RM?` data-v="${t.score}"`:""}>${f1(t.score)}</b><span class="kqe">KQ€ ${f1(t.val)}</span></span></button>${tvBars(t)}</div></div>
 ${pzCard(t,t.pr,isL(t)?(t.offers[0].est===1?"listino al lancio":"indicativo"):"in "+t.offers.length+(t.offers.length>1?" negozi":" negozio"))}${pzPop(t,`${isL(t)?lstRow(t,t.n):`<p class="st" style="margin:-6px 0 4px">Ordinati per costo totale, consegna inclusa</p>`+t.offers.map((o,i)=>`<div class="offer${i?"":" cheap"}"><span>${i?"":'<span class="cheapl">Miglior prezzo</span><br>'}<b>${o.s}</b><br>${offB(o)}${offT(o)}${offD(o)}</span><span class="v">${o.t} €</span><a class="btn${i?" ghost":""}" ${ext(o.s,t.n,o.u)} style="padding:9px 14px">Vai</a></div>`).join("")}`)}</div>
 <div class="two"><div class="box"><h2 style="margin-top:0">A che distanza dal divano?</h2><div class="cm"><b>${(d*1.2).toFixed(1).replace(".",",")} m</b><span>distanza ideale</span></div><p style="margin:6px 0 0">Va bene se il divano è tra <b>${d.toFixed(1).replace(".",",")}</b> e <b>${(d*1.6).toFixed(1).replace(".",",")} m</b>. Più lontano, meglio un ${t.in+10}" o più.</p></div>
 <div class="box"><h2 style="margin-top:0">Quanto consuma in bolletta</h2><div class="cm"><b>${Math.round(kwh*.3)} €</b><span>l'anno</span></div><p style="margin:6px 0 0">Circa ${kwh} kWh guardandolo 5 ore al giorno, a 0,30 €/kWh.</p></div></div>
 ${tvSim(t)}<div class="two">${histBox(t,"tv:"+t.id)}${accBox(ACC.tv(t))}</div><div class="box"><h2 style="margin-top:0">Scheda tecnica</h2><div class="scroll"><table><tbody>${[["Diagonale",`${t.in}" (${Math.round(t.in*2.54)} cm)`],["Pannello",t.pan],["Risoluzione","4K Ultra HD"],["Frequenza",`${t.hz} Hz`],["HDR",t.hdr],["Sistema",t.os],["Consumo medio",`${t.wt} W`]].map(([k,v])=>`<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join("")}</tbody></table></div></div></div></main>`}

const SI={screen:'<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="12" height="18" rx="2.5"/><path d="M5 5h12M5 17h12"/></svg>',
ruler:'<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 15L15 3l4 4L7 19z"/><path d="M7 11l2 2M10 8l2 2M13 5l2 2"/></svg>',
chip:'<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="5" width="12" height="12" rx="2"/><rect x="8.5" y="8.5" width="5" height="5"/><path d="M8 2v3M14 2v3M8 17v3M14 17v3M2 8h3M2 14h3M17 8h3M17 14h3"/></svg>',
speed:'<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 15a8 8 0 1 1 16 0"/><path d="M11 15l4-5"/></svg>',
batt:'<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="16" height="10" rx="2"/><path d="M20 9v4"/><rect x="5" y="9" width="8" height="4" fill="currentColor" stroke="none"/></svg>',
cam:'<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 7h3l2-3h6l2 3h3v11H3z"/><circle cx="11" cy="12" r="3.5"/></svg>',
net:'<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="1.6" fill="currentColor"/><path d="M7.5 7.5a5 5 0 0 0 0 7M14.5 7.5a5 5 0 0 1 0 7M4.5 4.5a9.5 9.5 0 0 0 0 13M17.5 4.5a9.5 9.5 0 0 1 0 13"/></svg>',
heart:'<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
have:'<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M9 12l2 2 4-4"/></svg>'};
const MASC={good:`<svg class="masc" viewBox="0 0 64 70" width="58" height="64" aria-hidden="true"><ellipse cx="32" cy="66" rx="16" ry="3" fill="#0003"/><path d="M14 40c-6-2-8-8-5-10M50 40c6-3 9-10 5-14" stroke="#0b8f68" stroke-width="4" stroke-linecap="round" fill="none"/><rect x="12" y="10" width="40" height="50" rx="20" fill="#3ddc97"/><rect x="12" y="10" width="40" height="22" rx="20" fill="#7ef0bf"/><circle cx="25" cy="30" r="6" fill="#fff"/><circle cx="39" cy="30" r="6" fill="#fff"/><circle cx="26" cy="31" r="3" fill="#10231e"/><circle cx="40" cy="31" r="3" fill="#10231e"/><path d="M24 42q8 8 16 0" stroke="#10231e" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M56 22l2-6M60 26l5-2" stroke="#ffd27a" stroke-width="3" stroke-linecap="round"/></svg>`,
bad:`<svg class="masc" viewBox="0 0 64 70" width="58" height="64" aria-hidden="true"><ellipse cx="32" cy="66" rx="16" ry="3" fill="#0003"/><rect x="12" y="10" width="40" height="50" rx="20" fill="#ff7a8a"/><rect x="12" y="10" width="40" height="22" rx="20" fill="#ffa3ae"/><path d="M19 24l10 4M45 24l-10 4" stroke="#10231e" stroke-width="3" stroke-linecap="round"/><circle cx="25" cy="32" r="5" fill="#fff"/><circle cx="39" cy="32" r="5" fill="#fff"/><circle cx="25" cy="33" r="2.5" fill="#10231e"/><circle cx="39" cy="33" r="2.5" fill="#10231e"/><path d="M25 47q7-6 14 0" stroke="#10231e" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M14 44h36" stroke="#e23d78" stroke-width="5" stroke-linecap="round" opacity=".55"/></svg>`};
const WANT=new Set(),HAVE=new Set();
const hashN=(s,k)=>{let h=k;for(const c of s)h=(h*31+c.charCodeAt(0))%9973;return h};
const POP=P.slice().sort((a,b)=>(b.val+hashN(b.id,7)%30/10)-(a.val+hashN(a.id,7)%30/10)).slice(0,5).map(p=>p.id);
function bento(p){const va=p.vars[VSEL[p.id]||0];
 return `<div class="bento"><div><i>${SI.screen}</i><b>${String(p.s).replace(".",",")}" AMOLED</b><span>${p.s>=6.7?"Schermo grande":"Compatto"} · 120 Hz</span></div>
 <div><i>${SI.ruler}</i><b>${p.w} g</b><span>${p.h} × ${p.wd} mm</span></div>
 <div><i>${SI.chip}</i><b>${esc(p.chip)}</b><span>${va.r} GB RAM · ${va.m} GB</span></div>
 <div><i>${SI.speed}</i><b>${(Math.round((p.perf*175000+p.r*20000)/1000)*1000).toLocaleString("it-IT")}</b><span>punti prestazioni</span></div>
 <div><i>${SI.batt}</i><b>${p.bat} mAh · ${p.ch} W</b><span>circa ${Math.round(p.bat/90)} h di uso misto</span></div>
 <div><i>${SI.cam}</i><b>Fotocamera ${f1(p.cam)}/10</b><span>${p.cam>=9?"Top anche di notte":p.cam>=8?"Ottima di giorno, buona di notte":p.cam>=7?"Buona di giorno":"Nella media"}</span></div>
 <div class="w2"><i>${SI.net}</i><b>5G · NFC · Wi-Fi</b><span>Banda 20 per l'Italia ✓ · ${p.ip}</span></div></div>
 <div class="acts2"><button class="act${WANT.has(p.id)?" on":""}" data-want="${p.id}">${SI.heart}<span><b>Lo voglio!</b><small>${WANT.has(p.id)?"Salvato nei desideri":"Aggiungi ai desideri"}</small></span></button><button class="act${HAVE.has(p.id)?" on":""}" data-have="${p.id}">${SI.have}<span><b>Ce l'ho</b><small>${HAVE.has(p.id)?"Segnato come tuo":"Segnalo come tuo"}</small></span></button></div>`}
function marche(){const B=[...new Set(P.map(p=>p.b))].map(b=>{const L=P.filter(p=>p.b===b);return{b,n:L.length,min:Math.min(...L.map(p=>p.pr)),best:L.slice().sort((x,y)=>y.score-x.score)[0]}}).sort((a,b)=>b.n-a.n);
 return top("home","Marche","Scegli una marca: vedi tutti i suoi telefoni, dal più conveniente al migliore.")+`<main class="g"><div class="wrap"><div class="brands2">${B.map(x=>{const c=COL[x.b]||["#888","#444"];return `<button class="brc" data-brand="${x.b}"><span class="bri" style="background:linear-gradient(135deg,${c[0]},${c[1]})">${x.b[0]}</span><b>${x.b}</b><span class="st">${x.n} ${x.n>1?"modelli":"modello"} · da ${x.min} €</span><span class="st">Il migliore: ${esc(x.best.n)}</span></button>`}).join("")}</div>${(L=>L&&L.marche?`<h2>Tutte le marche del catalogo</h2><p class="st">${Object.entries(L.marche).sort((x,y)=>y[1].n-x[1].n).map(([k,m])=>`<a href="#mq-${k}">${esc(m.b)} (${m.n})</a>`).join(" · ")}</p>`:"")(listeGet())}</div></main>`}
function ricond(){const L=P.map(p=>({p,u:Math.min(...p.used.map(u=>u.t))})).sort((a,b)=>(1-b.u/b.p.pr)-(1-a.u/a.p.pr));
 return top("home","Ricondizionati","Telefoni controllati e garantiti, a molto meno del nuovo.")+`<main class="g"><div class="wrap"><div class="list">${L.map(({p,u})=>`<article class="pc" style="--a:${(COL[p.b]||["#888","#444"])[0]};--b:${(COL[p.b]||["#888","#444"])[1]}"><div class="pch">${ph(p,70)}<div><a class="nm" href="#p-${p.id}">${esc(p.n)}</a><div class="vr"><span class="tag ita">Ricondizionato</span><span class="save">-${Math.round((1-u/p.pr)*100)}%</span></div><div class="st">Nuovo da ${p.pr} €</div></div><a class="ppill" href="#p-${p.id}" style="width:auto;padding:9px 16px">${u} €</a></div></article>`).join("")}</div>
 <p class="note">Ricondizionati con garanzia di almeno 12 mesi dai negozi partner. Prezzi di esempio.</p></div></main>`}
const TOPB=[150,200,300,400,500,600,800];
function topBands(){const out=[];let prev=-1;for(const m of TOPB){const n=P.filter(p=>p.pr<=m).length;if(n>=3&&n!==prev){out.push(m);prev=n}}return out}
function topPage(max){const all=P.filter(p=>p.pr<=max),L=all.slice().sort((a,b)=>b.score-a.score).slice(0,10),d=new Date().toLocaleDateString("it-IT",{day:"numeric",month:"long",year:"numeric"});
 const bands=topBands(),eu=n=>Math.round(n)+" €",mah=n=>String(n).replace(/\B(?=(\d{3})+$)/g,".");
 let txt="",faq=[],meta="";
 if(L.length){const b1=L[0],bat=all.slice().sort((x,y)=>y.bat-x.bat)[0],cam=all.slice().sort((x,y)=>y.cam-x.cam||y.score-x.score)[0],cheap=all.slice().sort((x,y)=>x.pr-y.pr)[0],upd=all.slice().sort((x,y)=>y.upd-x.upd||y.score-x.score)[0];
  const best=`${b1.n} (KQ ${f1(b1.score)}, ${eu(b1.pr)})`;
  meta=`${all.length} telefoni sotto ${max} € a confronto: il migliore per qualità-prezzo è ${b1.n}, KQ ${f1(b1.score)}. Batteria, fotocamera e aggiornamenti.`;
  txt=`<p>Tra i ${all.length} telefoni del nostro catalogo che costano al massimo ${max} €, il primo per punteggio KQ è <b>${esc(b1.n)}</b> (KQ ${f1(b1.score)}, ${eu(b1.pr)}). Il più economico è ${esc(cheap.n)} a ${eu(cheap.pr)}. Il punteggio KQ è calcolato da noi sui dati della scheda tecnica: prestazioni, fotocamera, batteria e ricarica rapida.</p>`;
  const rows=[["Miglior punteggio KQ",b1,`KQ ${f1(b1.score)}`],["Batteria più grande",bat,`${mah(bat.bat)} mAh`],["Fotocamera migliore",cam,`${f1(cam.cam)}/10`],["Aggiornamenti più lunghi",upd,`fino al ${upd.upd}`],["Prezzo più basso",cheap,eu(cheap.pr)]];
  txt+=`<h2>In breve: sotto ${max} €</h2><div class="tbw" style="overflow-x:auto"><table class="cmpt" style="width:100%;border-collapse:collapse"><tbody>${rows.map(([l,x,v])=>`<tr><th scope="row" style="text-align:left;padding:8px 6px;border-bottom:1px solid var(--line)">${l}</th><td style="padding:8px 6px;border-bottom:1px solid var(--line)"><a href="#p-${x.id}">${esc(x.n)}</a></td><td style="padding:8px 6px;border-bottom:1px solid var(--line);text-align:right"><b>${v}</b></td></tr>`).join("")}</tbody></table></div>`;
  txt+=`<h2>Come scegliere un telefono sotto ${max} €</h2><ul class="tipl"><li><b>Batteria:</b> da 5.000 mAh in su si arriva a fine giornata senza pensieri. In questa fascia la più grande è di ${mah(bat.bat)} mAh (${esc(bat.n)}).</li><li><b>Aggiornamenti:</b> contano quanto il prezzo. Un telefono aggiornato più a lungo si rivende meglio e resta sicuro. Qui il più longevo arriva al ${upd.upd}.</li><li><b>Acqua e polvere:</b> guarda la sigla IP (IP68 o IP69 sono le migliori).</li><li><b>Ricarica:</b> controlla i watt del caricatore e se è nella scatola: spesso non c'è.</li><li><b>Prezzo:</b> confronta sempre almeno due negozi. Sulla scheda di ogni telefono vedi i prezzi veri trovati, con il negozio e la data.</li></ul>`;
  faq=[[`Qual è il miglior telefono sotto ${max} €?`,`Nel nostro catalogo il primo per punteggio KQ è ${best}. La classifica completa è sopra.`],
   [`Quale telefono sotto ${max} € ha la batteria più grande?`,`${bat.n}, con ${mah(bat.bat)} mAh.`],
   [`Quale telefono sotto ${max} € ha la fotocamera migliore?`,`${cam.n}, con ${f1(cam.cam)} su 10 nel nostro punteggio fotocamera.`],
   [`Quanto durano gli aggiornamenti dei telefoni sotto ${max} €?`,`Dipende dal modello: ${upd.n} è il più longevo di questa fascia, con aggiornamenti previsti fino al ${upd.upd}.`],
   [`Cos'è il punteggio KQ?`,`È il nostro voto da 4 a 10, calcolato sui dati della scheda tecnica: prestazioni, fotocamera, batteria e ricarica rapida. I negozi non possono comprare un voto più alto.`]]}
 const fq=faq.length?`<h2>Domande frequenti</h2><div class="faq">${faq.map(([q,a])=>`<details data-faq open style="border-bottom:1px solid var(--line);padding:8px 0"><summary style="font-weight:700;cursor:pointer">${esc(q)}</summary><div class="faqa" style="padding-top:6px">${esc(a)}</div></details>`).join("")}</div>`:"";
 return top("home",`I migliori telefoni sotto ${max} €`,`Classifica aggiornata il ${d}, con i prezzi di listino.`)+`<main class="g"><div class="wrap" style="max-width:860px"><span data-meta="${esc(meta)}" hidden></span><div class="chips" style="margin-bottom:14px">${bands.map(m=>`<a class="chip" href="#top-${m}" aria-pressed="${m===max}" style="text-decoration:none">Sotto ${m} €</a>`).join("")}</div>
 ${txt}
 ${L.length?`<h2>Classifica: i migliori sotto ${max} €</h2>`+L.map((p,i)=>{const [pr]=proCon(p);return `<article class="pc tpc" style="--a:${(COL[p.b]||["#888","#444"])[0]};--b:${(COL[p.b]||["#888","#444"])[1]}"><span class="tr">${i+1}</span>${ph(p,76)}<div><a class="nm" href="#p-${p.id}">${esc(p.n)}</a><div class="st">KQ ${f1(p.score)} · ${pr.slice(0,2).join(" · ")||"Equilibrato"}</div><div class="pp"><b>${p.pr} €</b><span class="st">${suS(p)}</span></div></div><a class="btn" href="#p-${p.id}" style="padding:9px 14px">Vedi</a></article>`}).join(""):`<p class="empty">Nessun telefono sotto questa cifra.</p>`}
 ${fq}${altTop("phone")}</div></main>`}

function temiLinks(){return guideLinks()+`<h2>Classifiche per tema</h2><p class="st">${Object.entries(TEMI).map(([k,t])=>`<a href="#mper-${k}">${esc(t.h)}</a>`).join(" · ")}</p>`}
function altTop(cur){const ks=["tv",...Object.keys(GC)].filter(k=>k!==cur&&topCBands(k).length),ph=cur!=="phone"?`<a href="#top-300">Telefoni</a>`:"";return temiLinks()+(ks.length||ph?`<h2>Altre classifiche per prezzo</h2><p class="st">${[ph,...ks.map(k=>{const b=topCBands(k);return `<a href="#top-${k}-${b[Math.min(1,b.length-1)]}">${esc(catName(k))}</a>`})].filter(Boolean).join(" · ")}</p>`:"")}
const TEMI={
 batteria:{h:"Smartphone con la batteria più grande",nm:"batteria più grande",k:p=>p.bat,f:p=>String(p.bat).replace(/\B(?=(\d{3})+$)/g,".")+" mAh",why:"La batteria si misura in mAh: più è alta, più il telefono dura. Conta anche il processore, ma da 5.000 mAh in su si arriva a fine giornata senza pensieri."},
 fotocamera:{h:"Smartphone con la fotocamera migliore",nm:"fotocamera migliore",k:p=>p.cam,f:p=>f1(p.cam)+"/10",why:"Il voto fotocamera è nostro, calcolato sui dati della scheda tecnica. Conta quanto il sensore e l'elaborazione, non solo i megapixel."},
 compatti:{h:"Smartphone compatti",nm:"schermo più piccolo",k:p=>-p.s,f:p=>String(p.s).replace(".",",")+"\"",why:"Gli schermi sotto i 6,5 pollici stanno meglio in tasca e in una mano sola. Qui trovi i più piccoli del catalogo."},
 prestazioni:{h:"Smartphone più veloci",nm:"prestazioni più alte",k:p=>p.perf,f:p=>f1(p.perf)+"/10",why:"Il voto prestazioni dipende dal processore. Serve per giochi, app pesanti e per restare veloci negli anni."},
 aggiornamenti:{h:"Smartphone con gli aggiornamenti più lunghi",nm:"aggiornamenti più lunghi",k:p=>p.upd,f:p=>"fino al "+p.upd,why:"Un telefono aggiornato più a lungo resta sicuro e si rivende meglio. L'anno indicato è la fine degli aggiornamenti previsti dal produttore."},
 ricarica:{h:"Smartphone con la ricarica più veloce",nm:"ricarica più veloce",k:p=>p.ch,f:p=>p.ch+" W",why:"I watt dicono quanto in fretta si ricarica. Controlla se il caricatore è nella scatola: spesso non c'è."}};
function topTema(id){const T=TEMI[id];if(!T)return home();const L=P.slice().sort((a,b)=>T.k(b)-T.k(a)||b.score-a.score).slice(0,10),b1=L[0],d=new Date().toLocaleDateString("it-IT",{day:"numeric",month:"long",year:"numeric"});
 const meta=`${T.h}: la classifica dei ${P.length} modelli del catalogo. Al primo posto ${b1.n} (${T.f(b1)}). Con punteggio KQ e prezzi.`;
 const cheap=L.slice().sort((a,b)=>a.pr-b.pr)[0],best=L.slice().sort((a,b)=>b.score-a.score)[0];
 const faq=[[`Qual è lo smartphone con ${T.nm}?`,`Nel nostro catalogo è ${b1.n}: ${T.f(b1)}.`],[`Qual è il più economico tra i primi 10?`,`${cheap.n}, a ${cheap.pr} € di listino (${T.f(cheap)}).`],[`Qual è il migliore per punteggio KQ tra i primi 10?`,`${best.n}, con KQ ${f1(best.score)}.`],[`Cos'è il punteggio KQ?`,`È il nostro voto da 4 a 10, calcolato sui dati della scheda tecnica: prestazioni, fotocamera, batteria e ricarica rapida. I negozi non possono comprare un voto più alto.`]];
 return top("home",T.h,`Classifica aggiornata il ${d}.`)+`<main class="g"><div class="wrap" style="max-width:860px"><span data-meta="${esc(meta)}" hidden></span>
 <p>${esc(T.why)} Nel nostro catalogo di ${P.length} telefoni il primo è <b>${esc(b1.n)}</b> (${esc(T.f(b1))}). Il punteggio KQ e il prezzo ti aiutano a scegliere tra i primi.</p>
 <h2>Classifica: ${esc(T.nm)}</h2>${L.map((p,i)=>`<article class="pc tpc" style="--a:${(COL[p.b]||["#888","#444"])[0]};--b:${(COL[p.b]||["#888","#444"])[1]}"><span class="tr">${i+1}</span>${ph(p,76)}<div><a class="nm" href="#p-${p.id}">${esc(p.n)}</a><div class="st"><b>${esc(T.f(p))}</b> · KQ ${f1(p.score)}</div><div class="pp"><b>${p.pr} €</b><span class="st">${suS(p)}</span></div></div><a class="btn" href="#p-${p.id}" style="padding:9px 14px">Vedi</a></article>`).join("")}
 <h2>Domande frequenti</h2><div class="faq">${faq.map(([q,a])=>`<details data-faq open style="border-bottom:1px solid var(--line);padding:8px 0"><summary style="font-weight:700;cursor:pointer">${esc(q)}</summary><div class="faqa" style="padding-top:6px">${esc(a)}</div></details>`).join("")}</div>
 <h2>Altre classifiche</h2><p class="st">${Object.entries(TEMI).filter(([k])=>k!==id).map(([k,t])=>`<a href="#mper-${k}">${esc(t.h)}</a>`).join(" · ")} · <a href="#top-300">Telefoni sotto 300 €</a></p></div></main>`}

const GUIDE_LIST=[["smartphone","Come scegliere uno smartphone"],["tv","Come scegliere una TV"],["prezzo","Come capire se un prezzo è davvero conveniente"],["saldi","Saldi invernali 2027: come comprare telefoni e TV"],["sanvalentino","Regali di San Valentino hi-tech: idee per budget"],["costo-sim","Quanto costa una SIM in Italia: prezzi a confronto"],["listino","Smartphone: prezzo di lancio e prezzo nei negozi"],["aggiornamenti","Fino a quando si aggiorna il tuo smartphone"],["natale","Telefono a Natale: quanto serve spendere"],["batterie","Batterie degli smartphone: i numeri di fine 2026"],["compatti","Telefoni piccoli: quanti ne restano"],["ricarica","Ricarica rapida: quali telefoni si caricano prima"],["acqua","Telefoni resistenti all'acqua: cosa vuol dire IP68"]];
// ---- "Quale comprare?" (23/12): 10 pagine scritte a mano su prodotti venduti da più negozi. Prezzi presi al momento da prezzi.js, mai scritti nel testo.
// p: [id scheda, nome breve, per chi è, per chi non è]; r: righe della tabella (dati delle schede tecniche); s: sezioni; q: domande.
const SFIDE={
"galaxy-a57-o-a37":{t:"Galaxy A57 o A37: quale comprare",m:"Galaxy A57, A37 o A27: differenze vere, per chi è ognuno e prezzo più basso trovato oggi nei negozi.",
 i:"A57 e A37 hanno lo stesso schermo da 6,7 pollici a 120 Hz, la stessa batteria da 5.000 mAh e la stessa ricarica a 45 W. Cambiano il processore, la fotocamera grandangolare e la robustezza dichiarata. Se la differenza di prezzo è piccola prendi l'A57, se è sopra i 60 euro l'A37 basta alla maggior parte delle persone.",
 p:[["samsung-galaxy-a57-5g","Galaxy A57","Vuoi tenerlo quattro o cinque anni e usi spesso foto di gruppo e paesaggi: ha la grandangolare da 12 MP e il processore più veloce dei tre.","Lo usi per chiamate, WhatsApp e video: pagheresti una velocità che non noti."],["samsung-galaxy-a37-5g","Galaxy A37","Vuoi schermo, batteria e ricarica dell'A57 spendendo meno.","Scatti molto con la grandangolare: qui è da 8 MP."],["samsung-galaxy-a27-5g","Galaxy A27","Hai un budget stretto e vuoi la microSD, che su questo modello c'è.","Tieni tante app aperte: parte da 6 GB di memoria RAM."]],
 r:[["Schermo","6,7\" 120 Hz","6,7\" 120 Hz","6,7\" 120 Hz"],["Processore (velocità massima)","2,9 GHz","2,75 GHz","2,4 GHz"],["Versione più economica","8 + 128 GB","6 + 128 GB","6 + 128 GB"],["Fotocamere","50 + 12 + 5 MP","50 + 8 + 5 MP","50 + 5 + 2 MP"],["Batteria","5.000 mAh","5.000 mAh","5.000 mAh"],["Affidabilità alle cadute (etichetta UE)","A","B","non indicato"]],
 s:[["Cosa cambia ogni giorno","Con l'uso normale A57 e A37 si somigliano molto: stessa grandezza, stessa autonomia dichiarata nei video (29 ore) e stesso Android 16. La differenza si vede nelle foto larghe e quando il telefono avrà qualche anno."],["Attento al taglio di memoria","I negozi vendono versioni da 128 e da 256 GB con lo stesso nome. Il prezzo più basso di solito è la 128 GB. Per l'A37 cambia anche la RAM: la più economica ne ha 6 GB, le altre 8. Leggi il titolo dell'annuncio, lo riportiamo sotto ogni prezzo."]],
 q:[["La batteria dell'A57 dura più di quella dell'A37?","No: hanno entrambi 5.000 mAh e la stessa durata dichiarata nei video, 29 ore."],["Il caricatore veloce serve?","Tutti e due accettano fino a 45 W. Controlla nell'annuncio se il caricatore è nella scatola."]]},
"iphone-17-16-o-16e":{t:"iPhone 17, 16 o 16e: quale comprare",m:"iPhone 17, iPhone 16 o 16e: differenze su schermo, foto e batteria, per chi è ognuno e prezzo più basso trovato oggi.",
 i:"Il 17 è quello da tenere più a lungo: schermo fino a 120 Hz, memoria di partenza da 256 GB e due fotocamere da 48 MP. Il 16e costa meno e nei video dura più del 16, ma ha una sola fotocamera dietro. Il 16 conviene solo quando il suo prezzo si stacca bene da quello del 17.",
 p:[["apple-iphone-17","iPhone 17","Vuoi un iPhone per molti anni, fai tante foto e video e non vuoi pensare allo spazio.","Cerchi il prezzo più basso possibile per avere iMessage e FaceTime."],["apple-iphone-16","iPhone 16","Ti servono la grandangolare e MagSafe, e lo trovi con almeno 150 euro in meno del 17.","La differenza col 17 è piccola: a quel punto il 17 è l'acquisto migliore."],["apple-iphone-16e","iPhone 16e","Vuoi un iPhone recente, con lo stesso chip A18 del 16 e buona autonomia, spendendo meno.","Fai foto a gruppi e paesaggi con la grandangolare: qui non c'è."]],
 r:[["Schermo","6,3\" fino a 120 Hz","6,1\" 60 Hz","6,1\" 60 Hz"],["Chip","A19","A18","A18"],["Fotocamere dietro","48 + 48 MP","48 + 12 MP","48 MP"],["Fotocamera davanti","18 MP","12 MP","12 MP"],["Video in riproduzione","fino a 30 ore","fino a 22 ore","fino a 26 ore"],["Memoria di partenza","256 GB","128 GB","128 GB"],["Peso","177 g","170 g","167 g"]],
 s:[["Fai questo conto prima di comprare","Il 17 parte da 256 GB, gli altri due da 128. Se 128 GB non ti bastano, confronta il 17 con la versione da 256 GB degli altri: spesso la distanza quasi sparisce."],["Ricarica senza fili","17 e 16 usano MagSafe e Qi2 fino a 25 W. Il 16e ricarica senza fili con il Qi normale e non ha i magneti."]],
 q:[["L'iPhone 16e ha la grandangolare?","No. Ha una sola fotocamera dietro, da 48 MP, con zoom 2x."],["Quale dei tre dura di più?","Nei video Apple dichiara fino a 30 ore per il 17, 26 per il 16e e 22 per il 16."]]},
"galaxy-s26-o-s26-fe":{t:"Galaxy S26, S26 FE o S25: quale comprare",m:"Galaxy S26, S26 FE o S25: schermo, batteria, memoria e fotocamere a confronto, con il prezzo più basso trovato oggi.",
 i:"La scelta è prima di tutto di misura. S26 e S25 sono compatti, l'S26 FE ha uno schermo da 6,7 pollici e la batteria più grande dei tre. L'S25 è dell'anno scorso ma ha ancora 12 GB di RAM: quando costa come l'FE, per chi vuole un telefono piccolo è l'affare migliore.",
 p:[["samsung-galaxy-s26","Galaxy S26","Vuoi un telefono compatto, luminoso al sole e il più recente dei tre.","Vuoi spendere poco: S25 e FE costano meno e fanno quasi tutto."],["samsung-galaxy-s26-fe","Galaxy S26 FE","Guardi tanti video e vuoi schermo grande e batteria da 4.900 mAh.","Hai mani piccole, o ti servono più di 8 GB di RAM."],["samsung-galaxy-s25","Galaxy S25","Vuoi un telefono piccolo di fascia alta senza pagare la novità.","Arrivi a sera sempre scarico: 4.000 mAh sono la batteria più piccola qui."]],
 r:[["Schermo","6,3\" 120 Hz","6,7\" 120 Hz","6,2\" 120 Hz"],["Versione più economica","12 + 256 GB","8 + 128 GB","12 + 128 GB"],["Batteria","4.300 mAh","4.900 mAh","4.000 mAh"],["Processore","Exynos 2600","Exynos 2500","Snapdragon 8 Elite"],["Fotocamera principale","50 MP","50 MP","50 MP"],["Luminosità tipica","1.500 cd/m²","1.200 cd/m²","1.500 cd/m²"]],
 s:[["Nessuno dei tre ha la microSD","Lo spazio che compri è quello che resta. Se fai molti video parti da 256 GB e controlla il taglio nel titolo dell'annuncio."],["Quando aspettare","A gennaio i negozi si muovono molto con i saldi. Se il tuo telefono funziona ancora, tieni d'occhio il prezzo per qualche giorno prima di ordinare."]],
 q:[["Qual è il più piccolo?","L'S25, con 6,2 pollici. L'S26 è appena più grande: 6,3 pollici."],["L'S26 FE è peggio dell'S26?","Ha meno RAM e un processore dell'anno prima, ma schermo e batteria sono più grandi. Dipende da cosa ti serve di più."]]},
"iphone-18-pro-o-pro-max":{t:"iPhone 18 Pro o Pro Max: quale comprare",m:"iPhone 18 Pro o 18 Pro Max: cosa cambia davvero tra i due, per chi è ognuno e prezzo più basso trovato oggi nei negozi.",
 i:"Fotocamere, chip e ricarica sono gli stessi. Paghi il Pro Max per due cose: lo schermo da 6,9 pollici e fino a 9 ore di video in più. In cambio pesa 38 grammi in più. Se lo usi con una mano o lo tieni in tasca, prendi il Pro.",
 p:[["apple-iphone-18-pro","iPhone 18 Pro","Vuoi le stesse fotocamere del Max in un telefono che sta in tasca.","Guardi film e giochi per ore lontano dalla presa."],["apple-iphone-18-pro-max","iPhone 18 Pro Max","L'autonomia viene prima di tutto: Apple dichiara fino a 45 ore di video.","Ti danno fastidio i telefoni pesanti: sono 249 grammi, senza cover."]],
 r:[["Schermo","6,3\" fino a 120 Hz","6,9\" fino a 120 Hz"],["Chip","A20 Pro","A20 Pro"],["Fotocamere dietro","48 + 48 + 48 MP","48 + 48 + 48 MP"],["Zoom ottico","4x","4x"],["Video in riproduzione","fino a 36 ore","fino a 45 ore"],["Peso","211 g","249 g"],["Memoria","da 256 GB a 2 TB","da 256 GB a 2 TB"]],
 s:[["Occhio alla memoria","Tutti e due partono da 256 GB. Tra un taglio e l'altro il prezzo sale molto: confronta sempre lo stesso taglio tra i negozi."],["Solo eSIM","La scheda Apple che seguiamo indica doppia eSIM. Controlla che il tuo operatore offra la eSIM: chiedilo prima di ordinare."]],
 q:[["Le foto del Pro Max sono migliori?","No: le tre fotocamere dietro hanno gli stessi dati, compreso lo zoom ottico 4x."],["Quanto si ricarica in fretta?","Apple dichiara il 50% in circa 15 minuti, con un alimentatore da 60 W."]]},
"tv-65-pollici-tcl":{t:"TV 65 pollici: TCL T69C o P8L",m:"TV da 65 pollici TCL T69C o P8L: differenze per film, sport e giochi, consumi e prezzo più basso trovato oggi nei negozi.",
 i:"Sono due TV da 65 pollici con lo stesso Google TV, ma il pannello è diverso. La T69C ha uno schermo a 60 Hz, giusto per film e programmi. La P8L ha retroilluminazione Mini LED e 144 Hz: si vede con lo sport e con la console. Se giochi o guardi partite, la spesa in più ha senso.",
 p:[["tcl-t69c-65t69c","TCL 65T69C","Guardi film, serie e telegiornali e vuoi 65 pollici spendendo il meno possibile.","Hai PlayStation 5 o Xbox: con 60 Hz non sfrutti i giochi a 120."],["tcl-p8l-tv-65p8l-qd-mini-led","TCL 65P8L","Guardi sport, giochi, o hai più di tre apparecchi da collegare: ha quattro HDMI.","La TV è accesa tutto il giorno in HDR: consuma di più."]],
 r:[["Pannello","QLED, LED diretto","QD-Mini LED"],["Frequenza","60 Hz","144 Hz"],["Luminosità dichiarata","350 cd/m²","450 cd/m²"],["Prese HDMI","3","4"],["Classe energetica (SDR)","F","E"],["Consumo HDR per 1.000 ore","135 kWh","180 kWh"],["Larghezza","144,6 cm","144,4 cm"]],
 s:[["Misura il mobile","Con i piedini tutte e due sono larghe quasi un metro e mezzo e profonde circa 30 cm. Misura il mobile, non solo il muro."],["La consegna pesa sul prezzo","Su una TV da 65 pollici la consegna può costare fino a 49 euro. Noi ordiniamo i negozi per prezzo totale, consegna compresa. Controlla anche se la portano al piano."]],
 q:[["Per la PlayStation 5 quale prendo?","La P8L: arriva a 144 Hz, quindi regge i giochi a 120 Hz. La T69C si ferma a 60 Hz."],["Da che distanza si guarda un 65 pollici?","Da circa 2 metri in su."]]},
"tv-55-mini-led":{t:"TV 55 pollici Mini LED: TCL P8L o C7L",m:"TV 55 pollici Mini LED TCL P8L o C7L: luminosità, giochi e consumi a confronto, con il prezzo più basso trovato oggi.",
 i:"Tutte e due sono Mini LED a 144 Hz con quattro HDMI. La differenza grande è la luce: 450 contro 2.700 cd/m² dichiarati. In un salotto con finestre la C7L si vede molto meglio. Se guardi la TV soprattutto di sera, la P8L costa parecchio meno e basta.",
 p:[["tcl-p8l-tv-55p8l-qd-mini-led","TCL 55P8L","Vuoi Mini LED e 144 Hz con una spesa media e guardi la TV soprattutto di sera.","La TV sta di fronte a una finestra: la luce dichiarata è molto più bassa."],["tcl-c7l-tv-55c7l-sqd-mini-led-da","TCL 55C7L","Il salotto è luminoso, guardi film in HDR e vuoi un audio con subwoofer integrato.","Guardi solo canali normali: pagheresti una luce che non usi."]],
 r:[["Pannello","QD-Mini LED","SQD-Mini LED"],["Luminosità dichiarata","450 cd/m²","2.700 cd/m²"],["Frequenza","144 Hz","144 Hz"],["Prese HDMI","4","4"],["Audio","2.0 canali","2.2 canali"],["Classe energetica (SDR)","F","E"],["Consumo HDR per 1.000 ore","140 kWh","250 kWh"],["Appoggio","piedini","base centrale"]],
 s:[["La base cambia il mobile","La C7L ha la base centrale larga circa 32 cm, quindi sta anche su un mobile piccolo. La P8L ha i piedini: serve un piano largo quasi quanto la TV, 122 cm."],["HDR e bolletta","I consumi in tabella sono in HDR. Con i programmi normali le TV consumano molto meno."]],
 q:[["Vanno bene per giocare?","Sì, tutte e due: 144 Hz e HDMI 2.1."],["Mini LED o OLED?","Mini LED è più adatto alle stanze luminose. OLED ha i neri migliori ed è perfetto per i film al buio."]]},
"lavatrice-9-11-o-13-kg":{t:"Lavatrice da 9, 11 o 13 kg: quale comprare",m:"Lavatrice da 9, 11 o 13 kg: misure, acqua, rumore e per quale famiglia va bene ognuna, con il prezzo più basso trovato oggi.",
 i:"Per una o due persone 9 kg bastano. Da quattro persone in su, 11 kg fanno risparmiare lavaggi e fanno entrare un piumone. I 13 kg servono a famiglie grandi. Prima dei chili però misura la profondità: tra la più piccola e la più grande ci sono 6,5 cm.",
 p:[["samsung-lavatrice-ai-control-ecodosatore-9kg-ww90dg6u85lku3","Samsung 9 kg WW90DG6U85","Siete in due o tre e il bagno è stretto: è profonda 55 cm e dosa da sola il detersivo.","Lavi spesso piumoni matrimoniali."],["samsung-lavatrice-bespoke-ai-ecodosatore-11kg-ww11db7b94gbu3","Samsung Bespoke 11 kg WW11DB7B94","Siete in quattro o cinque e vuoi il dosaggio automatico.","Hai meno di 65 cm di profondità, tubi compresi."],["lg-f4r3013nswb-lavatrice-13kg-ai-dd","LG 13 kg F4R3013NSWB","Famiglia numerosa, o tante lenzuola e coperte: è la più capiente e strizza meglio.","Fai lavaggi piccoli tutti i giorni: useresti acqua per un cestello mezzo vuoto."]],
 r:[["Capacità","9 kg","11 kg","13 kg"],["Profondità","55 cm","60 cm","61,5 cm"],["Classe energetica","A","A","A"],["Classe centrifuga","B","B","A"],["Acqua per ciclo","50 litri","54 litri","58 litri"],["Rumore in centrifuga","72 dB","72 dB","72 dB"],["Dosaggio automatico","Sì","Sì","non indicato"]],
 s:[["Misura così","Le tre sono larghe 60 cm e alte 85. Alla profondità aggiungi circa 5 cm per tubi e presa, e controlla che lo sportello si apra tutto."],["Chiedi di consegna e ritiro","Una lavatrice pesa circa 70 kg. Prima di pagare guarda se la portano al piano e se ritirano quella vecchia: per i grandi elettrodomestici il ritiro dell'usato uno contro uno è gratuito per legge."]],
 q:[["Una lavatrice grande consuma molto di più?","Per ciclo la differenza è piccola: 50 litri per la 9 kg, 58 per la 13 kg. Conviene se la riempi."],["Quanti kg per quattro persone?","Di solito 9-11 kg. Con piumoni e molti cambi meglio 11."]]},
"frigorifero-samsung-combinato":{t:"Frigorifero Samsung: 344, 390 o 538 litri",m:"Frigorifero Samsung combinato da 344, 390 o 538 litri: misure, classe energetica, per chi è ognuno e prezzo più basso di oggi.",
 i:"I primi due occupano lo stesso spazio a terra: 60 cm di larghezza. Il 390 litri è solo più alto, 203 cm contro 185. Il 538 litri è largo 76 cm e nelle cucine normali non entra. Quindi misura altezza e larghezza prima di guardare il prezzo.",
 p:[["samsung-rb34c775cs9-frigorifero-combinato-ecoflex-ai-1-85m-344l","Samsung 344 L RB34C775CS9","Hai i pensili bassi, o vuoi la classe energetica migliore dei tre: C.","Fai la spesa grande una volta a settimana per quattro persone."],["samsung-rb38c600dsa-libera-installazione-390-l-acciaio-inox","Samsung 390 L RB38C600DSA","Siete in tre o quattro e hai almeno 2,05 metri di altezza libera.","Hai un pensile sopra: 203 cm non passano."],["samsung-rb53dg703ds9-libera-installazione-538-l-acciaio-inox","Samsung 538 L RB53DG703DS9","Famiglia grande e cucina ampia: 370 litri di frigo e 168 di congelatore.","Hai il vano standard da 60 cm: questo ne chiede 76."]],
 r:[["Capacità totale","344 litri","390 litri","538 litri"],["Frigo + congelatore","230 + 114 L","276 + 114 L","370 + 168 L"],["Altezza","185 cm","203 cm","203 cm"],["Larghezza","59,5 cm","59,5 cm","75,9 cm"],["Profondità","65,8 cm","65,8 cm","71,1 cm"],["Classe energetica","C","D","D"],["Senza corrente tiene","9 ore","9 ore","14 ore"]],
 s:[["Il passaggio è metà dell'acquisto","Il 538 litri pesa quasi 100 kg e con l'imballo è alto più di 2 metri. Misura porte, scale e ascensore prima di ordinare."],["Guarda il totale con la consegna","Sui frigoriferi la consegna può aggiungere 35-60 euro: qui i negozi sono in ordine di prezzo totale."]],
 q:[["Quanti litri per quattro persone?","Di solito 350-400 litri totali."],["Classe C o D: cambia molto?","La C consuma meno a parità di litri. Il consumo in kWh all'anno è scritto sull'etichetta energetica: moltiplicalo per il prezzo della tua corrente."]]},
"macchina-caffe-in-grani":{t:"Macchina caffè in grani: Philips 3300 o Rivelia",m:"Macchina del caffè in grani: Philips 3300 o De'Longhi Rivelia, differenze, per chi è ognuna e prezzo più basso trovato oggi.",
 i:"Fanno tutte e due espresso e cappuccino partendo dai chicchi. La Philips costa circa la metà e ha il serbatoio più grande. La Rivelia ha più bevande, anche fredde, e accetta il caffè già macinato. Se in casa si beve quasi solo espresso, la Philips basta.",
 p:[["philips-series-3300-ep3321-40-macchina-caffe-automatica","Philips 3300 EP3321","Bevete espresso e ogni tanto un cappuccino, e vuoi spendere il giusto.","Vuoi usare anche caffè macinato, per esempio il decaffeinato: la scheda indica solo chicchi."],["delonghi-rivelia-macchina-automatica-per-caffe-in-chicchi","De'Longhi Rivelia","In casa ognuno beve una cosa diversa: latte macchiato, bevande fredde, decaffeinato.","Hai poca profondità sul piano: è 43 cm, 6 più della Philips."]],
 r:[["Chicchi","275 g","250 g"],["Acqua","1,8 litri","1,4 litri"],["Caffè già macinato","non indicato","Sì"],["Montalatte integrato","Sì","Sì"],["Bevande fredde","non indicato","Sì"],["Larghezza x profondità","24,6 x 37,1 cm","24,5 x 43 cm"],["Pressione della pompa","15 bar","19 bar"]],
 s:[["I bar non fanno il caffè più buono","15 o 19 bar sono la spinta massima della pompa. Per un buon espresso ne servono circa 9: contano di più chicchi freschi e macinatura giusta."],["Il conto con le capsule","Un espresso usa circa 7-8 grammi di caffè: da un chilo di chicchi ne escono più o meno 125. Dividi il prezzo del tuo caffè per 125 e confrontalo con quello di una capsula."]],
 q:[["Quale è più facile da pulire?","Tutte e due hanno il montalatte da lavare dopo l'uso. La scheda della Philips indica anche il serbatoio dell'acqua rimovibile e la decalcificazione automatica."],["Quanto spazio serve?","Sono larghe circa 25 cm. Lascia spazio anche sopra, per riempire i chicchi."]]},
"tablet-samsung-a11-o-s11":{t:"Tablet Samsung: Galaxy Tab A11+ o Tab S11",m:"Galaxy Tab A11+ o Tab S11: differenze su schermo, memoria e resistenza, per chi è ognuno e prezzo più basso trovato oggi.",
 i:"Hanno la stessa misura, 11 pollici, ma l'S11 costa più di tre volte tanto. Per film, compiti e ricette il Tab A11+ basta. L'S11 ha senso se disegni, lavori con più app insieme o lo porti sempre fuori casa.",
 p:[["samsung-galaxy-tab-a11-128-gb","Galaxy Tab A11+","È per la famiglia: video, scuola, videochiamate, giochi semplici.","Vuoi uno schermo AMOLED o lavorarci tutto il giorno."],["samsung-galaxy-tab-s11","Galaxy Tab S11","Lo usi per lavorare o disegnare, e vuoi 12 GB di RAM e la protezione IP68 contro acqua e polvere.","Lo prendi per guardare Netflix sul divano: spenderesti troppo."]],
 r:[["Schermo","11\" LCD 90 Hz","11\" AMOLED"],["RAM","6 GB","12 GB"],["Memoria più venduta","128 GB","128 GB"],["microSD","Sì","Sì"],["Acqua e polvere","IP52","IP68"],["Ricarica massima","25 W","45 W"]],
 s:[["Lo spazio si allarga","Tutti e due hanno la microSD: puoi comprare la 128 GB e aggiungere una scheda dopo, spendendo poco."],["Solo Wi-Fi","I prezzi qui sotto sono quasi tutti della versione Wi-Fi. Se lo vuoi con la SIM cerca \"5G\" nel titolo dell'annuncio."]],
 q:[["Il Tab A11+ va bene per la scuola?","Sì, per lezioni, documenti e ricerche. Per prendere appunti a penna controlla prima che la penna che vuoi sia compatibile."],["Posso usarli in bagno o in piscina?","L'S11 è IP68, quindi regge meglio schizzi e polvere. L'A11+ è IP52: solo spruzzi leggeri."]]}
};
const SFBY={};for(const k in SFIDE)for(const p of SFIDE[k].p)SFBY[p[0]]=[k,p];
const sfEu=v=>v.toLocaleString("it-IT",{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2})+" €";
const sfOff=id=>((KPR["scheda:"+id]||{}).o||[]).map(o=>({...o,tt:Math.round((o.v+(o.sp||0))*100)/100})).sort((a,b)=>a.tt-b.tt);
const sfChi=p=>`<ul class="tipl"><li><b>Per chi è:</b> ${esc(p[2])}</li><li><b>Per chi non è:</b> ${esc(p[3])}</li></ul>`;
// riquadro nella scheda prodotto: testo a mano e link alla pagina "quale comprare"
const sfBox=id=>{const x=SFBY[id];return x?`<div class="box"><h2 style="margin-top:0">Fa per te?</h2>${sfChi(x[1])}<p style="margin:10px 0 0"><a href="#scegli-${x[0]}"><b>${esc(SFIDE[x[0]].t)}</b> ›</a></p></div>`:""};
function sfidaPage(id){const S=SFIDE[id],ag=window.KP_PREZZI&&KP_PREZZI.agg?new Date(KP_PREZZI.agg).toLocaleString("it-IT",{timeZone:"Europe/Rome",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}):"";
 const O=S.p.map(p=>sfOff(p[0])),da=o=>o.length?"da "+sfEu(o[0].tt):"vedi scheda";
 const prezzi=S.p.map((p,i)=>`<h3>${esc(p[1])}: ${da(O[i])}</h3>${O[i].slice(0,4).map((o,j)=>`<div class="pzr${j?"":" best"}">${j?"":'<span class="pzk">Il più economico</span>'}<div class="pzn"><b>${esc(o.s)}</b><span class="st">${o.sp?`${sfEu(o.v)} + ${sfEu(o.sp)} di consegna`:"Consegna inclusa"}</span>${o.ti?`<span class="st">Annuncio: «${esc(String(o.ti).slice(0,90))}»</span>`:""}</div><a class="pzg" href="${esc(o.u)}" target="_blank" rel="noopener sponsored nofollow">${sfEu(o.tt)}<small>Vai al negozio</small></a></div>`).join("")}<p><a href="#sc-${p[0]}">Scheda e tutti i prezzi: ${esc(p[1])}</a></p>`).join("");
 const fq=S.q.map(([q,a])=>`<details data-faq open style="border-bottom:1px solid var(--line);padding:8px 0"><summary style="font-weight:700;cursor:pointer">${esc(q)}</summary><div class="faqa" style="padding-top:6px">${esc(a)}</div></details>`).join("");
 return top("guida",S.t,"Differenze vere, per chi è ognuno e prezzi dei negozi.")+`<main class="g"><div class="wrap" style="max-width:860px"><span data-meta="${esc(S.m)}" hidden></span>
 <p>${esc(S.i)}</p><h2>In breve</h2>${table(["",...S.p.map(p=>esc(p[1]))],[["<b>Prezzo più basso</b>",...O.map(o=>`<b>${da(o)}</b>`)],...S.r.map(r=>r.map(esc))])}
 <h2>Prezzi nei negozi</h2><p class="st">${ag?`Prezzi controllati il ${ag}. `:""}In ordine di costo totale, consegna compresa. Alcuni negozi vendono tagli o colori diversi: leggi il titolo dell'annuncio. Se compri da questi link possiamo ricevere una commissione, senza costi per te.</p>${prezzi}
 <h2>Per chi è e per chi non è</h2>${S.p.map(p=>`<h3>${esc(p[1])}</h3>${sfChi(p)}`).join("")}
 ${S.s.map(([h,b])=>`<h2>${esc(h)}</h2><p>${esc(b)}</p>`).join("")}
 <h2>Domande frequenti</h2><div class="faq">${fq}</div>
 <h2>Altri confronti</h2><p class="st">${Object.keys(SFIDE).filter(k=>k!==id).map(k=>`<a href="#scegli-${k}">${esc(SFIDE[k].t)}</a>`).join(" · ")}</p></div></main>`}
function guideLinks(){return `<h2>Guide</h2><p class="st">${GUIDE_LIST.map(([k,t])=>`<a href="#scegli-${k}">${esc(t)}</a>`).join(" · ")}</p><h2>Quale comprare?</h2><p class="st">${Object.keys(SFIDE).map(k=>`<a href="#scegli-${k}">${esc(SFIDE[k].t)}</a>`).join(" · ")}</p>`}
const table=(h,r)=>`<div style="overflow-x:auto"><table class="gt"><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr>${r.map(l=>`<tr>${l.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</table></div>`;
function guidaTesto(id){if(SFIDE[id])return sfidaPage(id);const G=GUIDE_LIST.find(x=>x[0]===id);if(!G)return home();
 const sec=(h,b)=>`<h2>${esc(h)}</h2>${b}`,eu=n=>Math.round(n)+" €",mah=n=>String(n).replace(/\B(?=(\d{3})+$)/g,"."),by=(L,f)=>L.slice().sort((a,b)=>f(b)-f(a))[0];
 let body="",faq=[],meta="";
 if(id==="smartphone"){const lo=P.slice().sort((a,b)=>a.pr-b.pr)[0],hi=by(P,p=>p.pr),bat=by(P,p=>p.bat),upd=by(P,p=>p.upd),cam=by(P,p=>p.cam),prf=by(P,p=>p.perf),sm=by(P,p=>-p.s),ch=by(P,p=>p.ch),bd=topBands(),bq=by(P,p=>p.val);
  meta=`Guida pratica per scegliere lo smartphone: budget, batteria, aggiornamenti, fotocamera, resistenza all'acqua e ricarica. Con esempi dal nostro catalogo.`;
  body=`<p>Scegliere uno smartphone è più semplice se guardi poche cose, nell'ordine giusto. Qui trovi cosa controllare e perché, con esempi veri dal nostro catalogo di ${P.length} modelli. Per ogni punto c'è anche la classifica dei migliori.</p>`+
  sec("1. Parti dal budget",`<p>Nel catalogo si va da ${eu(lo.pr)} (${esc(lo.n)}) a ${eu(hi.pr)} (${esc(hi.n)}). Decidi prima quanto spendere, poi confronta solo i modelli di quella fascia: ${bd.map(m=>`<a href="#top-${m}">sotto ${m} €</a>`).join(", ")}.</p>`)+
  sec("2. Batteria",`<p>Si misura in mAh: più è alta, più il telefono dura. Da 5.000 mAh in su di solito si arriva a sera senza problemi. Qui il valore più alto è ${mah(bat.bat)} mAh (${esc(bat.n)}). Vedi la <a href="#mper-batteria">classifica per batteria</a>.</p>`)+
  sec("3. Aggiornamenti",`<p>Contano quanto il prezzo: un telefono aggiornato più a lungo resta sicuro e si rivende meglio. Tra i nostri modelli il più longevo arriva al ${upd.upd} (${esc(upd.n)}). Vedi la <a href="#mper-aggiornamenti">classifica per aggiornamenti</a>.</p>`)+
  sec("4. Fotocamera",`<p>I megapixel dicono poco: conta il sensore e come il telefono elabora la foto. Il nostro voto fotocamera va da 1 a 10 e il più alto è ${f1(cam.cam)} (${esc(cam.n)}). Vedi la <a href="#mper-fotocamera">classifica per fotocamera</a>.</p>`)+
  sec("5. Prestazioni",`<p>Dipendono dal processore. Per chat, social e video basta un modello medio. Per giochi e app pesanti serve di più: il voto più alto è ${f1(prf.perf)} (${esc(prf.n)}). Vedi la <a href="#mper-prestazioni">classifica per prestazioni</a>.</p>`)+
  sec("6. Dimensioni e peso",`<p>Uno schermo grande è comodo per video e giochi, ma pesa e non sta in una mano. Lo schermo più piccolo del catalogo è di ${String(sm.s).replace(".",",")} pollici (${esc(sm.n)}). Vedi gli <a href="#mper-compatti">smartphone compatti</a>.</p>`)+
  sec("7. Acqua e polvere (sigla IP)",`<p>La sigla IP ha due cifre. La prima riguarda la polvere: 6 vuol dire protezione totale. La seconda riguarda l'acqua: 5 e 6 reggono getti d'acqua, 7 e 8 reggono l'immersione, 9 anche getti caldi ad alta pressione. IP68 e IP69 sono le più protette. Attenzione: la garanzia di solito non copre i danni da acqua.</p>`)+
  sec("8. Ricarica",`<p>I watt dicono quanto in fretta si ricarica. Il valore più alto del catalogo è ${ch.ch} W (${esc(ch.n)}). Controlla anche se il caricatore è nella scatola: spesso non c'è. Vedi la <a href="#mper-ricarica">classifica per ricarica</a>.</p>`)+
  sec("9. Come usare il punteggio KQ",`<p>Il KQ è il nostro voto da 4 a 10, calcolato sui dati della scheda tecnica: prestazioni, fotocamera, batteria e ricarica rapida. Il KQ€ confronta il voto con il prezzo: qui il migliore è ${esc(bq.n)}. Le commissioni dei negozi non cambiano mai il punteggio.</p>`)+
  sec("Prima di comprare",`<ul class="tipl"><li>Confronta almeno due negozi e guarda il prezzo totale con la spedizione.</li><li>Controlla che sia la versione italiana, con 5G e le bande giuste per l'Italia.</li><li>Diffida di un prezzo troppo basso: può essere usato, ricondizionato o una versione estera. Leggi anche <a href="#scegli-prezzo">come capire se un prezzo è conveniente</a>.</li></ul>`);
  faq=[["Quanto devo spendere per un buono smartphone?",`Dipende dall'uso. Nel nostro catalogo i prezzi vanno da ${eu(lo.pr)} a ${eu(hi.pr)}: guarda le classifiche per fascia di prezzo e scegli il KQ più alto nel tuo budget.`],["Quanti mAh servono per una batteria che dura?","Da 5.000 mAh in su di solito si arriva a fine giornata. Conta anche il processore e come usi il telefono."],["Che differenza c'è tra IP68 e IP69?","Entrambi sono protetti dalla polvere. IP68 regge l'immersione in acqua, IP69 regge anche getti caldi ad alta pressione."],["Per quanto tempo un telefono riceve gli aggiornamenti?",`Dipende dal produttore. Tra i modelli del nostro catalogo il più longevo arriva al ${upd.upd}.`]];
 }else if(id==="tv"){const pans=["OLED","Mini LED","QLED","LED"].map(k=>[k,TV.filter(t=>t.pan===k)]).filter(x=>x[1].length),lo=TV.slice().sort((a,b)=>a.pr-b.pr)[0],hi=by(TV,t=>t.pr),hz=by(TV,t=>t.hz),bq=by(TV,t=>t.val);
  meta=`Guida pratica per scegliere la TV: pannello OLED, Mini LED, QLED o LED, grandezza e distanza, Hz, HDR e Smart TV. Con esempi dal nostro catalogo.`;
  const dsc={OLED:"Ogni punto dello schermo si accende da solo, quindi i neri sono davvero neri e il contrasto è altissimo. Ideale per film al buio.","Mini LED":"Una retroilluminazione con moltissimi piccoli LED: più luminosa e con più contrasto di un LED normale. Buona anche in stanze chiare.",QLED:"Un LED con uno strato di punti quantici che rende i colori più vivi e luminosi. Buon equilibrio tra prezzo e immagine.",LED:"Lo schermo più semplice ed economico. Va bene per un uso quotidiano, con meno contrasto degli altri."};
  body=`<p>Una TV si sceglie guardando pochi punti: il tipo di schermo, la grandezza giusta per la tua stanza e cosa guardi di più. Qui trovi una guida con esempi dal nostro catalogo di ${TV.length} televisori, da ${eu(lo.pr)} (${esc(lo.n)}) a ${eu(hi.pr)} (${esc(hi.n)}).</p>`+
  sec("1. Il tipo di schermo",pans.map(([k,L])=>`<h3>${esc(k)}</h3><p>${dsc[k]} Nel catalogo: ${L.length} ${L.length>1?"modelli":"modello"}, per esempio ${L.slice(0,2).map(t=>`<a href="#tv-${t.id}">${esc(t.n)}</a>`).join(" e ")}.</p>`).join(""))+
  sec("2. Grandezza e distanza dal divano",`<p>Come regola pratica, siediti a circa 1,2 volte la diagonale dello schermo. Una TV da 55 pollici (diagonale di circa 1,4 metri) si vede bene da circa 1,7 metri. Se la stanza è piccola, un 43 o 50 pollici basta. Per un salotto grande puoi salire a 65 pollici e oltre. Sulla scheda di ogni TV trovi il calcolo per la tua distanza.</p>`)+
  sec("3. Hz: quanto è fluida l'immagine",`<p>60 Hz va bene per film e serie. 120 Hz e oltre rendono migliori sport e videogiochi. Nel catalogo il valore più alto è ${hz.hz} Hz (${esc(hz.n)}).</p>`)+
  sec("4. HDR: luci e ombre",`<p>L'HDR amplia la differenza tra le parti chiare e scure dell'immagine. Dolby Vision e HDR10+ regolano l'immagine scena per scena, HDR10 è il formato base. Per un film conta anche la luminosità reale dello schermo.</p>`)+
  sec("5. Smart TV: il sistema",`<p>Il sistema decide quanto è semplice usare le app: Google TV, Tizen (Samsung), webOS (LG) e VIDAA (Hisense) hanno tutti le app principali. Se già usi uno streaming box, il sistema conta meno.</p>`)+
  sec("6. Il punteggio KQ delle TV",`<p>Il KQ delle TV mette insieme immagine, fluidità, HDR, Smart TV e consumi. Il KQ€ lo confronta con il prezzo: qui il migliore è <a href="#tv-${bq.id}">${esc(bq.n)}</a>. Per fascia di prezzo vedi le <a href="#top-tv-500">classifiche TV</a>.</p>`)+
  sec("Prima di comprare",`<ul class="tipl"><li>Misura lo spazio e la distanza dal divano.</li><li>Controlla gli ingressi HDMI se hai console o decoder.</li><li>Confronta il prezzo totale tra più negozi: leggi <a href="#scegli-prezzo">come capire se un prezzo è conveniente</a>.</li></ul>`);
  faq=[["OLED o Mini LED: quale scegliere?","OLED ha i neri migliori e va bene per film al buio. Mini LED è più luminoso, quindi è più adatto a stanze chiare."],["Di quanti pollici deve essere la mia TV?","Come regola pratica, siediti a circa 1,2 volte la diagonale. Per esempio un 55 pollici si guarda bene da circa 1,7 metri."],["Servono 120 Hz?","Per film e serie bastano 60 Hz. Per sport e videogiochi 120 Hz o più rendono l'immagine più fluida."],["Qual è la TV con il miglior rapporto qualità-prezzo?",`Nel nostro catalogo il KQ€ più alto è ${bq.n}.`]];
 }else if(id==="saldi"){const bq=by(P,p=>p.val),bqt=by(TV,t=>t.val);
  meta=`Saldi invernali 2027: date di inizio, come controllare che lo sconto sia vero e come scegliere telefono e TV al prezzo giusto.`;
  body=`<p>I saldi invernali 2027 partono martedì 5 gennaio nella maggior parte d'Italia. In Valle d'Aosta si comincia prima, il 2 gennaio. Le date le fissano le Regioni e valgono per i negozi: chi compra non deve fare nulla. Telefoni e TV non sono sempre in saldo vero, ma nello stesso periodo molti negozi fanno promozioni. Ecco come non farsi ingannare.</p>`+
  sec("1. Le date",`<ul class="tipl"><li>5 gennaio 2027: inizio in quasi tutte le Regioni.</li><li>2 gennaio 2027: Valle d'Aosta.</li><li>Alcune Regioni e province (per esempio Trento e l'Alto Adige) hanno regole proprie: controlla il sito della tua Regione.</li></ul>`)+
  sec("2. Controlla che lo sconto sia vero",`<p>Il prezzo barrato non basta. Una regola europea chiede ai negozi di indicare lo sconto rispetto al prezzo più basso dei 30 giorni precedenti. Se vedi un "-40%" senza altro, guarda lo storico del prezzo: sui nostri prodotti il grafico compare quando abbiamo dati veri, e aggiorniamo spesso i prezzi dei negozi.</p>`)+
  sec("3. Guarda il prezzo totale",`<p>Somma la spedizione e controlla che sia nuovo, versione italiana e con garanzia. Qui trovi i controlli da fare: <a href="#scegli-prezzo">come capire se un prezzo è davvero conveniente</a>.</p>`)+
  sec("4. Da dove partire",`<p>Nel nostro catalogo il telefono con il miglior rapporto qualità-prezzo è <a href="#p-${bq.id}">${esc(bq.n)}</a> e la TV è <a href="#tv-${bqt.id}">${esc(bqt.n)}</a>. Se hai un budget, scegli la fascia: ${topBands().map(m=>`<a href="#top-${m}">sotto ${m} €</a>`).join(", ")}.</p>`)+
  sec("5. Prima dei saldi: aspettare conviene?",`<p>Dipende. I modelli appena usciti raramente calano subito. Quelli di un anno fa spesso scendono quando arrivano i nuovi. Metti un modello nei preferiti e guarda il prezzo: se cala, lo vedi sulla scheda.</p>`);
  faq=[["Quando iniziano i saldi invernali 2027?","Martedì 5 gennaio 2027 nella maggior parte delle Regioni; in Valle d'Aosta sabato 2 gennaio."],["I telefoni e le TV vanno in saldo?","Spesso i negozi fanno promozioni nello stesso periodo. Controlla sempre il prezzo totale e confrontalo tra più negozi."],["Come capisco se lo sconto è vero?","Confronta il prezzo con quello dei giorni prima e tra più negozi. Per legge lo sconto va calcolato sul prezzo più basso dei 30 giorni precedenti."]]
 }else if(id==="sanvalentino"){const bq=by(P,p=>p.val);
  meta=`Regali di San Valentino hi-tech: idee per budget (50, 100, 300 €), come scegliere un telefono da regalare e quando ordinare per arrivare in tempo.`;
  body=`<p>San Valentino è il 14 febbraio 2027, una domenica. Un regalo di tecnologia funziona se è utile a chi lo riceve e se arriva in tempo. Qui trovi come scegliere in base a quanto vuoi spendere.</p>`+
  sec("1. Parti dal budget",`<p>Guarda le nostre idee per fascia: <a href="#regali-50">sotto 50 €</a>, <a href="#regali-100">sotto 100 €</a> e <a href="#regali-300">sotto 300 €</a>. Per ogni fascia trovi prodotti con la scheda tecnica e un link per cercare il prezzo più basso.</p>`)+
  sec("2. Un telefono da regalare",`<p>È un regalo importante: scegli un modello di cui conosci già marca e sistema (Android o iPhone), perché cambiare abitudini non piace a tutti. Nel nostro catalogo il miglior rapporto qualità-prezzo è <a href="#p-${bq.id}">${esc(bq.n)}</a>. Altre idee: <a href="#regalo-telefono">telefono da regalare</a>.</p>`)+
  sec("3. Ordina con anticipo",`<p>Ordina almeno una settimana prima: nei giorni intorno al 14 febbraio le consegne possono rallentare. Controlla la data di consegna del negozio e la possibilità di reso entro 14 giorni, utile se il regalo non va bene (<a href="/info/resi/">resi, garanzia e spedizioni</a>).</p>`)+
  sec("4. Occhio al prezzo vero",`<p>Prima di una festa molti negozi mostrano sconti grandi. Guarda il prezzo totale con spedizione e confrontalo tra più negozi: <a href="#scegli-prezzo">come capire se un prezzo è davvero conveniente</a>.</p>`);
  faq=[["Quanto spendere per un regalo hi-tech?","Dipende da te: ci sono idee utili anche sotto 50 €, e fasce sotto 100 € e 300 €. Scegli la fascia nella nostra guida."],["Quando ordinare per San Valentino?","Almeno una settimana prima del 14 febbraio, per evitare ritardi nelle consegne."],["Posso cambiare il regalo se non va bene?","Di solito sì: per gli acquisti online c'è il recesso entro 14 giorni dalla consegna. Controlla le condizioni del negozio."]]
 }else if(id==="costo-sim"){const A=((window.KP_SIM&&window.KP_SIM.o)||[]).map(simParse).concat(simExtra()).filter(o=>o.gb&&o.gb<9999),er=v=>v.toFixed(2).replace(".",",")+" €",d=SIMV.split("-").reverse().join("/");
  const med=L=>{const v=L.map(o=>o.mese).sort((a,b)=>a-b),m=v.length>>1;return v.length%2?v[m]:(v[m-1]+v[m])/2};
  const F=[["Fino a 99 GB",o=>o.gb<100],["Da 100 a 199 GB",o=>o.gb>=100&&o.gb<200],["200 GB e oltre",o=>o.gb>=200]].map(([n,f])=>[n,A.filter(f).sort((a,b)=>a.mese-b.mese)]).filter(x=>x[1].length);
  meta=`Quanto costa una SIM in Italia: prezzo più basso e prezzo tipico per fascia di giga, con le offerte controllate il ${d}.`;
  body=`<p>Abbiamo messo in fila ${A.length} offerte mobili di ${new Set(A.map(o=>o.op)).size} operatori, controllate il ${d}. Il "prezzo tipico" è quello a metà classifica (mediana). Puoi citare questi numeri indicando kualphone.com.</p>`+
  sec("Prezzo per fascia di giga",table(["Fascia","Offerte","Si parte da","Prezzo tipico"],F.map(([n,L])=>[n,L.length,er(L[0].mese),er(med(L))])))+
  sec("La meno cara di ogni fascia",`<ul class="tipl">${F.map(([n,L])=>`<li><b>${n}:</b> ${esc(L[0].op)} ${esc(L[0].n)}, ${L[0].gb} GB a ${er(L[0].mese)} al mese.${L[0].chi?` ${esc(L[0].chi)}.`:""}</li>`).join("")}</ul>`)+
  sec("Come leggere i prezzi",`<p>Molte delle offerte più basse valgono solo se porti il numero da certi operatori. Al canone si possono aggiungere SIM o attivazione. Tutte le offerte sono nella pagina <a href="#sim">Offerte SIM</a>.</p>`);
  faq=[["Quanto costa in media una SIM con 100 GB?",F[1]?`Nelle offerte controllate il ${d}, tra 100 e 199 GB si parte da ${er(F[1][1][0].mese)} e il prezzo tipico è ${er(med(F[1][1]))} al mese.`:"I prezzi aggiornati sono nella pagina Offerte SIM."],["Posso tenere il mio numero?","Sì: con la portabilità il numero passa al nuovo operatore. La richiesta si fa al nuovo operatore."]];
 }else if(id==="listino"){const L=P.filter(p=>p.real&&p.lp>0&&VERP.has(p.n)).map(p=>({p,sc:Math.round((1-p.pr/p.lp)*100)})).sort((a,b)=>b.sc-a.sc),giu=L.filter(x=>x.sc>0),oggi=window.KP_PREZZI&&KP_PREZZI.agg?new Date(KP_PREZZI.agg).toLocaleDateString("it-IT"):"";
  meta=`Smartphone: quanto costavano al lancio e quanto costano oggi nei negozi, modello per modello. Dati aggiornati dal catalogo KualPhone.`;
  body=`<p>Il prezzo di listino è quello del giorno del lancio. Qui lo confrontiamo con il prezzo più basso trovato tra i negozi che seguiamo${oggi?` il ${oggi}`:""}. Sono i ${L.length} telefoni del nostro catalogo per cui abbiamo un prezzo di negozio: è un campione piccolo, non tutto il mercato.</p>`+
  sec("La classifica",table(["Modello","Al lancio","Oggi","Differenza"],L.map(x=>[`<a href="#p-${x.p.id}">${esc(x.p.n)}</a>`,x.p.lp+" €",`${x.p.pr} € (${esc(x.p.offers[0].s)})`,(x.sc>0?"-":x.sc<0?"+":"")+Math.abs(x.sc)+"%"])))+
  sec("Cosa vuol dire",`<p>${giu.length} modelli su ${L.length} oggi costano meno che al lancio. Il prezzo di oggi include la spedizione quando il negozio la indica. Un annuncio molto basso va sempre controllato: leggi <a href="#scegli-prezzo">come capire se un prezzo è conveniente</a>.</p>`);
  faq=[["I telefoni calano di prezzo dopo il lancio?",L.length?`Nel nostro campione ${giu.length} modelli su ${L.length} costano oggi meno del prezzo di lancio.`:"Dipende dal modello."],["Il prezzo di oggi è garantito?","No. Cambia spesso: controlla sempre sul sito del negozio prima di comprare."]];
 }else if(id==="aggiornamenti"){const L=P.filter(p=>p.upd).slice().sort((a,b)=>b.upd-a.upd||a.pr-b.pr),top1=L[0],ec=L.filter(p=>p.upd===top1.upd).sort((a,b)=>a.pr-b.pr)[0];
  meta=`Fino a che anno si aggiorna il tuo smartphone: tabella con anno di fine aggiornamenti e prezzo, modello per modello.`;
  body=`<p>Un telefono senza aggiornamenti diventa meno sicuro. Qui trovi, per ${L.length} modelli del nostro catalogo, l'anno fino a cui sono previsti, secondo le nostre schede. I produttori possono cambiare i piani: per conferma guarda la pagina di supporto della marca.</p>`+
  sec("La tabella",table(["Modello","Aggiornamenti fino al","Prezzo"],L.map(p=>[`<a href="#p-${p.id}">${esc(p.n)}</a>`,p.upd,`${p.pr} €${p.real?"":" (listino)"}`])))+
  sec("Come usarla",`<p>Dividi il prezzo per gli anni di aggiornamenti che restano: così vedi quanto ti costa ogni anno di telefono sicuro. Vedi anche la <a href="#mper-aggiornamenti">classifica per aggiornamenti</a>.</p>`);
  faq=[["Quale smartphone si aggiorna più a lungo?",`Nel nostro catalogo si arriva al ${top1.upd}. Il meno caro tra questi è ${ec.n}.`],["Cosa succede quando finiscono gli aggiornamenti?","Il telefono continua a funzionare, ma non riceve più correzioni di sicurezza e alcune app, col tempo, possono smettere di funzionare."]];
 }else if(id==="natale"){const S=P.map(p=>p.pr).sort((a,b)=>a-b),med=S[S.length>>1],n300=P.filter(p=>p.pr<=300).length,n500=P.filter(p=>p.pr<=500).length;
  const rows=[200,300,500,800].map(m=>[m,by(P.filter(p=>p.pr<=m),p=>p.score)]).filter(x=>x[1]);
  meta=`Telefono a Natale: quanto serve spendere, con i numeri del catalogo KualPhone e il modello con il voto più alto per ogni fascia.`;
  body=`<p>Quanto serve spendere per regalare un telefono a Natale? Abbiamo guardato i ${P.length} telefoni principali che seguiamo. Il prezzo a metà classifica è di ${eu(med)}. Fino a 300 € ci sono ${n300} modelli, fino a 500 € ce ne sono ${n500}.</p>`+
  sec("Il voto più alto per fascia",table(["Fino a","Modello","Punteggio KQ","Prezzo"],rows.map(([m,x])=>[m+" €",`<a href="#p-${x.id}">${esc(x.n)}</a>`,f1(x.score),x.pr+" €"])))+
  sec("Prima di ordinare",`<p>Controlla la data di consegna scritta dal negozio. Guarda il prezzo totale con la spedizione. Il prezzo del catalogo può essere di negozio o di listino: quello di oggi lo vedi sulla scheda.</p>`);
  faq=[["Si può regalare un buon telefono con meno di 300 €?",`Tra i telefoni principali che seguiamo ci sono ${n300} modelli fino a 300 €.`]];
 }else if(id==="batterie"){const L=P.filter(p=>p.bat>0).slice().sort((a,b)=>b.bat-a.bat||a.pr-b.pr),med=L[L.length>>1].bat,n6=L.filter(p=>p.bat>=6000).length;
  meta=`Batterie degli smartphone: quanti modelli superano i 6.000 mAh e quali hanno la batteria più grande nel catalogo KualPhone.`;
  body=`<p>Quanto è grande oggi la batteria di un telefono? Tra i telefoni principali che seguiamo, ${n6} modelli su ${L.length} hanno almeno 6.000 mAh. Il valore a metà classifica è di ${mah(med)} mAh.</p>`+
  sec("Le dieci batterie più grandi",table(["Modello","Batteria","Prezzo"],L.slice(0,10).map(x=>[`<a href="#p-${x.id}">${esc(x.n)}</a>`,mah(x.bat)+" mAh",x.pr+" €"])))+
  sec("Cosa vuol dire",`<p>Più mAh di solito vuol dire più ore lontano dalla presa. Contano anche lo schermo, il processore e come usi il telefono.</p>`);
  faq=[["Quanti modelli hanno almeno 6.000 mAh?",`Tra i telefoni principali che seguiamo sono ${n6} su ${L.length}.`]];
 }else if(id==="compatti"){const L=P.filter(p=>p.s>0).slice().sort((a,b)=>a.s-b.s||a.pr-b.pr),nc=L.filter(p=>p.s<=6.3).length;
  meta=`Telefoni piccoli: quanti smartphone hanno ancora uno schermo fino a 6,3 pollici e quali sono i più compatti del catalogo KualPhone.`;
  body=`<p>Chi cerca un telefono piccolo ha poca scelta. Tra i telefoni principali che seguiamo, ${nc} modelli su ${L.length} hanno uno schermo fino a 6,3 pollici.</p>`+
  sec("I dieci schermi più piccoli",table(["Modello","Schermo","Prezzo"],L.slice(0,10).map(x=>[`<a href="#p-${x.id}">${esc(x.n)}</a>`,String(x.s).replace(".",",")+"\"",x.pr+" €"])))+
  sec("Come scegliere",`<p>Guarda anche il peso e la batteria: un telefono piccolo spesso ha meno autonomia.</p>`);
  faq=[["Quanti telefoni compatti ci sono?",`Tra i telefoni principali che seguiamo, quelli fino a 6,3 pollici sono ${nc} su ${L.length}.`]];
 }else if(id==="ricarica"){const L=P.filter(p=>p.ch>0).slice().sort((a,b)=>b.ch-a.ch||a.pr-b.pr),med=L[L.length>>1].ch,n6=L.filter(p=>p.ch>=60).length;
  meta=`Ricarica rapida: quali smartphone del catalogo KualPhone si caricano con più watt e quanto costano.`;
  body=`<p>I watt dicono quanta potenza accetta il telefono mentre si carica. Tra i telefoni principali che seguiamo, ${n6} modelli su ${L.length} arrivano almeno a 60 W. Il valore a metà classifica è di ${med} W.</p>`+
  sec("I dieci che accettano più watt",table(["Modello","Ricarica","Prezzo"],L.slice(0,10).map(x=>[`<a href="#p-${x.id}">${esc(x.n)}</a>`,x.ch+" W",x.pr+" €"])))+
  sec("Attenzione al caricatore",`<p>Per arrivare ai watt indicati serve un caricatore adatto, che spesso non è nella scatola.</p>`);
  faq=[["Quanti telefoni arrivano a 60 W?",`Tra i telefoni principali che seguiamo sono ${n6} su ${L.length}.`]];
 }else if(id==="acqua"){const L=P.filter(p=>/^IP6[89]/.test(p.ip||"")).slice().sort((a,b)=>a.pr-b.pr),tot=P.length;
  meta=`Telefoni resistenti all'acqua: cosa vuol dire IP68 e IP69 e quali modelli del catalogo KualPhone ce l'hanno, dal meno caro.`;
  body=`<p>La sigla IP dice quanto un telefono resiste a polvere e acqua. Tra i telefoni principali che seguiamo, ${L.length} modelli su ${tot} hanno IP68 o IP69.</p>`+
  sec("I meno cari con IP68 o IP69",table(["Modello","Sigla","Prezzo"],L.slice(0,10).map(x=>[`<a href="#p-${x.id}">${esc(x.n)}</a>`,esc(x.ip),x.pr+" €"])))+
  sec("Cosa vuol dire",`<p>IP68 regge l'immersione in acqua, IP69 anche getti caldi ad alta pressione. Attenzione: la garanzia di solito non copre i danni da acqua.</p>`);
  faq=[["Quanti telefoni hanno IP68 o IP69?",`Tra i telefoni principali che seguiamo sono ${L.length} su ${tot}.`]];
 }else{meta=`Come capire se un prezzo è davvero conveniente: prezzo totale con spedizione, nuovo o usato, versione italiana, garanzia e come confrontare i negozi.`;
  body=`<p>Un prezzo basso non è sempre un buon affare. Prima di comprare, controlla questi punti: ti evitano le brutte sorprese.</p>`+
  sec("1. Guarda il prezzo totale",`<p>Somma la spedizione al prezzo del prodotto: due offerte uguali possono costare diversamente.</p>`)+
  sec("2. Nuovo, usato o ricondizionato?",`<p>Un prezzo molto più basso del normale spesso nasconde un prodotto usato, ricondizionato o difettoso. Leggi bene la descrizione dell'annuncio.</p>`)+
  sec("3. Versione italiana o estera",`<p>Alcuni modelli venduti all'estero hanno bande di rete, caricabatterie o garanzia diversi. Meglio la versione europea, con caricatore e garanzia valida in Italia.</p>`)+
  sec("4. Garanzia e reso",`<p>Nell'Unione Europea chi compra da un venditore ha diritto a una garanzia legale di 2 anni sui prodotti nuovi. Per gli acquisti online c'è anche il diritto di recesso entro 14 giorni dalla consegna. Verifica che il venditore sia europeo e leggi la sua pagina sui resi. Più dettagli nella pagina <a href="/info/resi/">resi, garanzia e spedizioni</a>.</p>`)+
  sec("5. Confronta più negozi",`<p>Controlla almeno due o tre negozi e guarda da quanto tempo e a che prezzo è in vendita.</p>`)+
  sec("6. Occhio ai ricambi e agli accessori",`<p>Display, batterie e cover hanno nomi quasi uguali al telefono. Se il prezzo è pochissimo, controlla di non comprare un ricambio.</p>`);
  faq=[["Il prezzo più basso è sempre il migliore?","No. Conta il prezzo totale con la spedizione, se il prodotto è nuovo e di che versione è. Un'offerta troppo bassa va controllata."],["Quanto dura la garanzia legale?","Nell'Unione Europea la garanzia legale sui prodotti nuovi è di 2 anni."],["Posso restituire un prodotto comprato online?","Di solito sì, entro 14 giorni dalla consegna, con il diritto di recesso. Controlla le condizioni del negozio."]]}
 const fq=`<h2>Domande frequenti</h2><div class="faq">${faq.map(([q,a])=>`<details data-faq open style="border-bottom:1px solid var(--line);padding:8px 0"><summary style="font-weight:700;cursor:pointer">${esc(q)}</summary><div class="faqa" style="padding-top:6px">${esc(a)}</div></details>`).join("")}</div>`;
 const altri=GUIDE_LIST.filter(x=>x[0]!==id).map(([k,t])=>`<a href="#scegli-${k}">${esc(t)}</a>`).join(" · ");
 return top("guida",G[1],"Guida pratica, con esempi dal nostro catalogo.")+`<main class="g"><div class="wrap" style="max-width:860px"><span data-meta="${esc(meta)}" hidden></span>${body}${fq}<h2>Altre guide</h2><p class="st">${altri} · <a href="#top-300">Classifiche per prezzo</a> · <a href="#guida">Test: il telefono giusto per te</a></p></div></main>`}

const TOPC=[100,150,200,300,400,500,600,800,1000,1500,2000];
function topCBands(k){const L=catItems(k),out=[];let prev=-1;for(const m of TOPC){const n=L.filter(t=>t.pr<=m).length;if(n>=3&&n!==prev){out.push(m);prev=n}}return out}
function topCLinks(k){const b=topCBands(k);return b.length?`<p class="st" style="margin:0 0 10px">Classifiche per prezzo: ${b.map(m=>`<a href="#top-${k}-${m}">Sotto ${m} €</a>`).join(" · ")}</p>`:""}
function topCat(k,max){const all=catItems(k).filter(t=>t.pr<=max),nm=catName(k),L=all.slice().sort((a,b)=>b.score-a.score||b.val-a.val).slice(0,10),d=new Date().toLocaleDateString("it-IT",{day:"numeric",month:"long",year:"numeric"}),eu=n=>Math.round(n)+" €";
 const href=t=>k==="tv"?`#tv-${t.id}`:`#c-${k}--${t.id}`,ill=t=>k==="tv"?tvIll(t,76):gIll(k,t,76),col=t=>(k==="tv"?(TVC[t.b]||["#888","#444"]):GPAL[hashN(t.b,1)%GPAL.length]);
 const bands=topCBands(k);let txt="",faq=[],meta="";
 if(L.length){const b1=L[0],val=all.slice().sort((x,y)=>y.val-x.val)[0],cheap=all.slice().sort((x,y)=>x.pr-y.pr)[0],labs=(b1.subs||[]).map(x=>x[0]);
  const bestSub=l=>all.slice().sort((x,y)=>(y.subs.find(z=>z[0]===l)||[0,0])[1]-(x.subs.find(z=>z[0]===l)||[0,0])[1]||y.score-x.score)[0];
  meta=`${all.length} ${nm.toLowerCase()} sotto ${max} € a confronto: il migliore per punteggio KQ è ${b1.n}, KQ ${f1(b1.score)}. Classifica e domande frequenti.`;
  txt=`<p>Tra i ${all.length} prodotti della categoria ${esc(nm.toLowerCase())} che costano al massimo ${max} €, il primo per punteggio KQ è <b>${esc(b1.n)}</b> (KQ ${f1(b1.score)}, ${eu(b1.pr)}). Il più economico è ${esc(cheap.n)} a ${eu(cheap.pr)}. Il punteggio KQ è calcolato da noi sui dati della scheda tecnica, area per area. Le commissioni dei negozi non cambiano mai il voto.</p>`;
  const rows=[["Miglior punteggio KQ",b1,`KQ ${f1(b1.score)}`],["Miglior qualità-prezzo",val,`KQ€ ${f1(val.val)}`],["Prezzo più basso",cheap,eu(cheap.pr)],...labs.slice(0,5).map(l=>{const x=bestSub(l);return [`Migliore per: ${l}`,x,f1((x.subs.find(z=>z[0]===l)||[0,0])[1])+"/10"]})];
  txt+=`<h2>In breve: ${esc(nm.toLowerCase())} sotto ${max} €</h2><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><tbody>${rows.map(([l,x,v])=>`<tr><th scope="row" style="text-align:left;padding:8px 6px;border-bottom:1px solid var(--line)">${esc(l)}</th><td style="padding:8px 6px;border-bottom:1px solid var(--line)"><a href="${href(x)}">${esc(x.n)}</a></td><td style="padding:8px 6px;border-bottom:1px solid var(--line);text-align:right"><b>${v}</b></td></tr>`).join("")}</tbody></table></div>`;
  txt+=`<h2>Come scegliere: ${esc(nm.toLowerCase())} sotto ${max} €</h2><ul class="tipl"><li><b>Parti da cosa conta per te:</b> ${labs.slice(0,5).map(esc).join(", ")}. Ogni voto della scheda va da 1 a 10.</li><li><b>Non guardare solo il prezzo:</b> il KQ€ confronta la qualità con quanto costa. Qui il migliore è ${esc(val.n)}.</li><li><b>Confronta i negozi:</b> sulla scheda vedi i prezzi veri trovati, con negozio e data. Il prezzo di listino è solo indicativo.</li></ul>`;
  faq=[[`Qual è il miglior prodotto della categoria ${nm.toLowerCase()} sotto ${max} €?`,`Nel nostro catalogo il primo per punteggio KQ è ${b1.n} (KQ ${f1(b1.score)}, ${eu(b1.pr)}).`],
   [`Qual è il più economico sotto ${max} €?`,`${cheap.n}, a ${eu(cheap.pr)} di listino.`],
   [`Qual è il migliore per qualità-prezzo sotto ${max} €?`,`${val.n}, con KQ€ ${f1(val.val)}.`],
   ...labs.slice(0,2).map(l=>{const x=bestSub(l);return [`Qual è il migliore per ${l.toLowerCase()} sotto ${max} €?`,`${x.n}, con ${f1((x.subs.find(z=>z[0]===l)||[0,0])[1])} su 10.`]}),
   [`Cos'è il punteggio KQ?`,`È il nostro voto da 4 a 10, calcolato sui dati della scheda tecnica. I negozi non possono comprare un voto più alto.`]]}
 const fq=faq.length?`<h2>Domande frequenti</h2><div class="faq">${faq.map(([q,a])=>`<details data-faq open style="border-bottom:1px solid var(--line);padding:8px 0"><summary style="font-weight:700;cursor:pointer">${esc(q)}</summary><div class="faqa" style="padding-top:6px">${esc(a)}</div></details>`).join("")}</div>`:"";
 return top(k==="tv"?"tv":"categorie",`${nm}: i migliori sotto ${max} €`,`Classifica aggiornata il ${d}, con i prezzi di listino.`)+`<main class="g"><div class="wrap" style="max-width:860px"><span data-meta="${esc(meta)}" hidden></span><div class="chips" style="margin-bottom:14px">${bands.map(m=>`<a class="chip" href="#top-${k}-${m}" aria-pressed="${m===max}" style="text-decoration:none">Sotto ${m} €</a>`).join("")}</div>
 ${txt}
 ${L.length?`<h2>Classifica: i migliori sotto ${max} €</h2>`+L.map((t,i)=>{const sb=(t.subs||[]).slice().sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]).join(" · ");return `<article class="pc tpc" style="--a:${col(t)[0]};--b:${col(t)[1]}"><span class="tr">${i+1}</span>${ill(t)}<div><a class="nm" href="${href(t)}">${esc(t.n)}</a><div class="st">KQ ${f1(t.score)}${sb?" · "+esc(sb):""}</div><div class="pp"><b>${t.pr} €</b><span class="st">${suS(t)}</span></div></div><a class="btn" href="${href(t)}" style="padding:9px 14px">Vedi</a></article>`}).join(""):`<p class="empty">Nessun prodotto sotto questa cifra.</p>`}
 ${fq}${altTop(k)}</div></main>`}

const GIFTS=[50,100,300];
function giftChips(cur){return `<div class="chips" style="margin-bottom:14px">${GIFTS.map(m=>`<a class="chip" href="#regali-${m}" aria-pressed="${cur===m}" style="text-decoration:none">Sotto ${m} €</a>`).join("")}<a class="chip" href="#regalo-telefono" aria-pressed="${cur==="tel"}" style="text-decoration:none">Telefono da regalare</a></div>`}
function giftCard(x,i,why){return `<article class="pc tpc" style="--a:${(CATC[x.k]||CATC.phone)[0]};--b:${(CATC[x.k]||CATC.phone)[1]}"><span class="tr">${i+1}</span>${x.ill(64)}<div><a class="nm" href="${x.h}">${esc(x.n)}</a><div class="st">${esc(CATN[x.k]||x.sub)} · KQ ${f1(x.sc)}${why?" · "+esc(why):""}</div><div class="pp"><span class="st">Prezzo di oggi: sul sito del negozio</span></div></div><a class="btn" href="${x.h}" style="padding:9px 14px">Vedi</a></article>`}
const GBAND=[["Cuffie e auricolari","cuffie bluetooth",0],["Smart band e fitness","smart band",0],["Casse Bluetooth","cassa bluetooth",0],["Power bank","power bank",0],["Caricabatterie wireless","caricatore wireless",0],["Smartwatch","smartwatch",50],["Friggitrici ad aria","friggitrice ad aria",50],["Macchine da caffè","macchina da caffè",50],["Tablet","tablet",100],["Robot aspirapolvere","robot aspirapolvere",100],["Smartphone","smartphone",100],["Smart TV","smart tv",100]];
function giftAz(max){const L=GBAND.filter(g=>g[2]<max);return `<section class="box" style="margin-bottom:14px"><h2 style="margin-top:0">Cerca su Amazon entro ${max} €</h2><p class="st">Si apre Amazon con il budget già impostato: il prezzo e la data di consegna li vedi lì, sempre aggiornati.</p><div class="chips">${L.map(g=>`<a class="chip" ${AZB(g[1],max)} style="text-decoration:none">${g[0]}</a>`).join("")}</div><p style="margin-top:10px"><a class="btn ghost" href="https://t.me/kualphoneofferte" target="_blank" rel="noopener" style="padding:9px 14px">Ricevi le idee regalo su Telegram</a></p><p class="note" style="margin-top:10px">Natale è vicino: prima di ordinare controlla la data di consegna scritta da Amazon nella pagina del prodotto.</p></section>`}
function giftPage(max){const sc=x=>x.k==="phone"?byId[x.id].score:x.k==="tv"?tvById[x.id].score:GC[x.k].items.find(t=>t.id===x.id).score;
 const L=ITEMS.filter(x=>x.pr<=max).map(x=>({...x,sc:sc(x)})).sort((a,b)=>b.sc-a.sc),per={},out=[];
 for(const x of L){if((per[x.k]||0)>=2)continue;per[x.k]=(per[x.k]||0)+1;out.push(x);if(out.length>=12)break}
 const kinds=[...new Set(out.map(x=>CATN[x.k]))];
 return top("home",`Regali tech sotto ${max} €`,`Idee regalo di Natale scelte per qualità e prezzo: ${kinds.slice(0,4).join(", ").toLowerCase()} e altro.`)+`<main class="g"><div class="wrap" style="max-width:860px">${giftChips(max)}${giftAz(max)}
 ${out.length?out.map((x,i)=>giftCard(x,i)).join(""):`<p class="empty">Nessun regalo sotto questa cifra.</p>`}
 <p class="note">Ordinati per punteggio KQ, massimo due per tipo di prodotto. La fascia di budget segue il prezzo di listino indicativo: il prezzo di oggi e la data di consegna prevista li trovi sulla pagina del negozio, e sotto Natale la data conta.</p></div></main>`}
function giftPhone(){const W=p=>({k:"phone",id:p.id,n:p.n,h:"#p-"+p.id,pr:p.pr,sc:p.score,ill:w=>ph(p,w)}),best=(f,s)=>P.filter(f).sort(s||((a,b)=>b.score-a.score))[0];
 const G=[["Per mamma, papà o i nonni","Semplice, batteria lunga, sotto 300 €",best(p=>p.pr<=300&&p.bat>=5000)],
  ["Per un ragazzo o una ragazza","Il migliore sotto 250 €",best(p=>p.pr<=250)],
  ["Per chi ama le foto","La fotocamera migliore sotto 600 €",best(p=>p.pr<=600,(a,b)=>b.cam-a.cam||b.score-a.score)],
  ["Il regalo che fa colpo","Il punteggio KQ più alto",best(()=>true)],
  ["Il più conveniente","Il miglior rapporto qualità-prezzo",best(()=>true,(a,b)=>b.score/Math.sqrt(b.pr)-a.score/Math.sqrt(a.pr))]].filter(g=>g[2]);
 return top("home","Telefono da regalare a Natale","Il telefono giusto per chi lo riceve, non per chi lo compra: cinque scelte rapide.")+`<main class="g"><div class="wrap" style="max-width:860px">${giftChips("tel")}<section class="box" style="margin-bottom:14px"><h2 style="margin-top:0">Smartphone su Amazon per budget</h2><p class="st">Si apre Amazon con il budget già impostato.</p><div class="chips">${[150,250,400,600].map(m=>`<a class="chip" ${AZB("smartphone",m)} style="text-decoration:none">Fino a ${m} €</a>`).join("")}</div></section>
 ${G.map(([t,w,p],i)=>`<h2 style="margin:18px 0 8px">${t}</h2>${giftCard(W(p),i,w)}`).join("")}
 <p class="note">Non sai cosa preferisce? Fai il <a href="#guida">test da 1 minuto</a> pensando a chi riceverà il regalo.</p></div></main>`}
const GC={
caffe:{n:"Macchine da caffè",sub:["Qualità caffè","Latte","Facilità d'uso","Pulizia","Rumorosità"],items:[
["De'Longhi Magnifica S ECAM22.110","De'Longhi",299,{Tipo:"Automatica a grani",Pressione:"15 bar",Montalatte:"Lancia vapore",Macinacaffè:"13 livelli"},[8,6.5,8,7.5,7]],
["De'Longhi Dinamica Plus ECAM370.95","De'Longhi",699,{Tipo:"Automatica a grani",Pressione:"19 bar",Montalatte:"LatteCrema automatico",Macinacaffè:"13 livelli"},[9,9.5,9,8,7.5]],
["Philips Serie 3300 LatteGo","Philips",449,{Tipo:"Automatica a grani",Pressione:"15 bar",Montalatte:"LatteGo automatico",Macinacaffè:"12 livelli"},[8.5,8.5,9,9.5,7.5]],
["Gaggia Classic Evo Pro","Gaggia",449,{Tipo:"Manuale a leva",Pressione:"15 bar",Montalatte:"Lancia vapore",Macinacaffè:"Non incluso"},[9.5,8,5.5,7,8]],
["Sage Barista Express","Sage",599,{Tipo:"Manuale con macinino",Pressione:"15 bar",Montalatte:"Lancia vapore",Macinacaffè:"16 livelli"},[9.5,8.5,6.5,7,7]],
["Nespresso Vertuo Pop","Nespresso",99,{Tipo:"Capsule",Pressione:"Centrifuga",Montalatte:"No",Macinacaffè:"No"},[7,4,10,9,7]]]},
friggitrice:{n:"Friggitrici ad aria",sub:["Cottura","Capacità","Facilità d'uso","Pulizia","Consumi"],items:[
["Philips Airfryer Serie 3000 XL","Philips",129,{Capacità:"6,2 l",Potenza:"2000 W",Cestelli:"1",Finestra:"No"},[8.5,8,9,8.5,8]],
["Ninja Foodi Dual Zone AF300EU","Ninja",179,{Capacità:"7,6 l",Potenza:"2470 W",Cestelli:"2",Finestra:"No"},[9,9.5,8.5,8,7.5]],
["Cosori Pro LE 4,7 l","Cosori",89,{Capacità:"4,7 l",Potenza:"1500 W",Cestelli:"1",Finestra:"No"},[8,7,9,8.5,9]],
["Tefal Easy Fry & Grill XXL","Tefal",119,{Capacità:"6,5 l",Potenza:"1830 W",Cestelli:"1",Finestra:"No"},[8.5,8.5,8.5,8,8]],
["Xiaomi Smart Air Fryer 6,5 l","Xiaomi",99,{Capacità:"6,5 l",Potenza:"1800 W",Cestelli:"1",Finestra:"Sì"},[8,8.5,8.5,8,8]],
["De'Longhi MultiFry FH1394","De'Longhi",229,{Capacità:"1,7 kg",Potenza:"2300 W",Cestelli:"1",Finestra:"Sì"},[8.5,8,8,7.5,7]]]},
scopa:{n:"Scope elettriche",sub:["Aspirazione","Autonomia","Peso","Filtri","Accessori"],items:[
["Dyson V15 Detect","Dyson",649,{Aspirazione:"240 AW",Autonomia:"60 min",Peso:"3,1 kg",Lavaggio:"No"},[10,9,7,9.5,9.5]],
["Dyson V8 Advanced","Dyson",329,{Aspirazione:"130 AW",Autonomia:"40 min",Peso:"2,6 kg",Lavaggio:"No"},[8,7.5,8,8.5,8]],
["Dreame R20","Dreame",299,{Aspirazione:"190 AW",Autonomia:"90 min",Peso:"1,6 kg",Lavaggio:"No"},[9,9.5,9,8.5,8.5]],
["Xiaomi Vacuum Cleaner G20","Xiaomi",229,{Aspirazione:"150 AW",Autonomia:"65 min",Peso:"1,6 kg",Lavaggio:"No"},[8.5,8.5,9,8,8]],
["Rowenta X-Force Flex 11.60","Rowenta",279,{Aspirazione:"185 AW",Autonomia:"45 min",Peso:"2,9 kg",Lavaggio:"No"},[8.5,7.5,7.5,8,8.5]],
["Dreame H14 Pro lava e aspira","Dreame",449,{Aspirazione:"18.000 Pa",Autonomia:"40 min",Peso:"4,9 kg",Lavaggio:"Sì"},[8.5,7,6,8.5,9]]]},
lavatrice:{n:"Lavatrici",sub:["Lavaggio","Consumi","Rumorosità","Programmi","Affidabilità"],items:[
["Samsung WW90T534DAW","Samsung",449,{Carico:"9 kg",Classe:"A",Centrifuga:"1400 giri",Rumore:"72 dB"},[8.5,9,8,8.5,8]],
["LG F4WV309S6E","LG",499,{Carico:"9 kg",Classe:"A",Centrifuga:"1400 giri",Rumore:"71 dB"},[9,9,8.5,8.5,8.5]],
["Bosch Serie 6 WGG24409IT","Bosch",599,{Carico:"9 kg",Classe:"A",Centrifuga:"1400 giri",Rumore:"71 dB"},[9,9,8.5,8.5,9.5]],
["Beko WUX81282AI","Beko",329,{Carico:"8 kg",Classe:"A",Centrifuga:"1200 giri",Rumore:"76 dB"},[7.5,8.5,7,7.5,7.5]],
["Candy Smart Pro CO4 1072","Candy",279,{Carico:"7 kg",Classe:"A",Centrifuga:"1000 giri",Rumore:"77 dB"},[7,8,6.5,7.5,7]],
["Electrolux PerfectCare 700 EW7F494UBY","Electrolux",649,{Carico:"9 kg",Classe:"A",Centrifuga:"1400 giri",Rumore:"71 dB"},[9.5,9,8.5,9,9]]]},
frigo:{n:"Frigoriferi",sub:["Freschezza","Consumi","Spazio","Rumorosità","Funzioni"],items:[
["Samsung RB34C600EWW","Samsung",599,{Capacità:"344 l",Classe:"E",Tipo:"Combinato No Frost",Rumore:"36 dB"},[8.5,7.5,8,8.5,8]],
["LG GBB72PZVCN1","LG",749,{Capacità:"384 l",Classe:"D",Tipo:"Combinato No Frost",Rumore:"35 dB"},[9,8,8.5,9,8.5]],
["Bosch Serie 4 KGN39VLCT","Bosch",699,{Capacità:"363 l",Classe:"C",Tipo:"Combinato No Frost",Rumore:"35 dB"},[9,9,8,9,8]],
["Beko B5RCNE405HXB","Beko",499,{Capacità:"355 l",Classe:"D",Tipo:"Combinato No Frost",Rumore:"36 dB"},[8,8,8,8.5,7.5]],
["Haier HTF-520IP7 Side by Side","Haier",1199,{Capacità:"528 l",Classe:"F",Tipo:"4 porte No Frost",Rumore:"39 dB"},[9,6.5,10,7.5,9]],
["Hisense RB390N4AWF","Hisense",399,{Capacità:"304 l",Classe:"E",Tipo:"Combinato No Frost",Rumore:"38 dB"},[7.5,7.5,7.5,7.5,7]]]},
lavastoviglie:{n:"Lavastoviglie",sub:["Lavaggio","Consumi","Rumorosità","Asciugatura","Programmi"],items:[
["Bosch Serie 4 SMS4HVI33E","Bosch",549,{Coperti:"13",Classe:"D",Rumore:"44 dB",Larghezza:"60 cm"},[9,8,8.5,8,8.5]],
["Samsung DW60M6050FS","Samsung",449,{Coperti:"14",Classe:"E",Rumore:"44 dB",Larghezza:"60 cm"},[8.5,7.5,8.5,8,8]],
["Beko BDFN26430X","Beko",399,{Coperti:"14",Classe:"D",Rumore:"43 dB",Larghezza:"60 cm"},[8.5,8,8.5,8.5,8]],
["Electrolux EEM48321L","Electrolux",699,{Coperti:"14",Classe:"D",Rumore:"44 dB",Larghezza:"60 cm"},[9,8,8.5,9,8.5]],
["Candy CDPN 2D360PW","Candy",299,{Coperti:"13",Classe:"E",Rumore:"47 dB",Larghezza:"60 cm"},[7.5,7.5,7,7,7.5]],
["Bosch Serie 2 SPS2HKW58E slim","Bosch",449,{Coperti:"10",Classe:"E",Rumore:"46 dB",Larghezza:"45 cm"},[8.5,7.5,7.5,8,8]]]},
clima:{n:"Condizionatori",sub:["Raffrescamento","Consumi","Rumorosità","Riscaldamento","App e smart"],items:[
["Daikin Perfera 12000 BTU","Daikin",1099,{Potenza:"12000 BTU",Classe:"A+++",Rumore:"19 dB","Wi-Fi":"Sì"},[9.5,9.5,9.5,9,9]],
["Mitsubishi MSZ-LN35VG","Mitsubishi Electric",1199,{Potenza:"12000 BTU",Classe:"A+++",Rumore:"19 dB","Wi-Fi":"Sì"},[9.5,9.5,9.5,9,9]],
["Samsung WindFree Comfort 12000","Samsung",799,{Potenza:"12000 BTU",Classe:"A++",Rumore:"21 dB","Wi-Fi":"Sì"},[9,8.5,9,8.5,9]],
["LG Dualcool Premium 12000","LG",749,{Potenza:"12000 BTU",Classe:"A++",Rumore:"19 dB","Wi-Fi":"Sì"},[9,8.5,9,8.5,8.5]],
["Hisense Energy Pro 12000","Hisense",549,{Potenza:"12000 BTU",Classe:"A++",Rumore:"21 dB","Wi-Fi":"Sì"},[8.5,8,8,8,8]],
["De'Longhi Pinguino PAC EM90 portatile","De'Longhi",449,{Potenza:"10700 BTU",Classe:"A",Rumore:"63 dB","Wi-Fi":"No"},[7,6,5,6,6]]]},
stampa:{n:"Stampanti 3D",sub:["Qualità","Velocità","Facilità","Multicolore","Volume"],items:[
["Bambu Lab A1 mini","Bambu Lab",219,{Volume:"18×18×18 cm",Velocità:"500 mm/s",Multicolore:"Con AMS lite",Livellamento:"Automatico"},[8.5,9,9.5,8,6]],
["Bambu Lab A1","Bambu Lab",349,{Volume:"25×25×25 cm",Velocità:"500 mm/s",Multicolore:"Con AMS lite",Livellamento:"Automatico"},[9,9,9.5,8,8.5]],
["Bambu Lab P1S","Bambu Lab",599,{Volume:"25×25×25 cm",Velocità:"500 mm/s",Multicolore:"Con AMS",Livellamento:"Automatico"},[9.5,9.5,9,9,8.5]],
["Creality K1C","Creality",449,{Volume:"22×22×25 cm",Velocità:"600 mm/s",Multicolore:"No",Livellamento:"Automatico"},[8.5,9.5,8,5,8]],
["Anycubic Kobra 3 Combo","Anycubic",399,{Volume:"25×25×26 cm",Velocità:"600 mm/s",Multicolore:"Sì, 4 colori",Livellamento:"Automatico"},[8.5,9,8.5,8.5,8.5]],
["Elegoo Neptune 4 Pro","Elegoo",249,{Volume:"22,5×22,5×26,5 cm",Velocità:"500 mm/s",Multicolore:"No",Livellamento:"Automatico"},[8,8.5,7.5,5,8]]]},
foto:{n:"Fotocamere",sub:["Qualità foto","Video","Autofocus","Facilità","Ottiche"],items:[
["Sony Alpha 6400","Sony",799,{Sensore:"APS-C 24 MP",Video:"4K 30p",Stabilizzatore:"No",Peso:"403 g"},[8.5,8.5,9.5,8,9]],
["Canon EOS R50","Canon",699,{Sensore:"APS-C 24 MP",Video:"4K 30p",Stabilizzatore:"Digitale",Peso:"375 g"},[8.5,8.5,9,9.5,8]],
["Nikon Z50 II","Nikon",899,{Sensore:"APS-C 21 MP",Video:"4K 60p",Stabilizzatore:"Digitale",Peso:"550 g"},[8.5,9,9,9,8]],
["Fujifilm X-T30 II","Fujifilm",899,{Sensore:"APS-C 26 MP",Video:"4K 30p",Stabilizzatore:"No",Peso:"378 g"},[9,8,8.5,8,9]],
["Sony ZV-1 II","Sony",799,{Sensore:"1 pollice 20 MP",Video:"4K 30p",Stabilizzatore:"Digitale",Peso:"292 g"},[8,9,8.5,9.5,6]],
["DJI Osmo Pocket 3","DJI",519,{Sensore:"1 pollice",Video:"4K 120p",Stabilizzatore:"Gimbal 3 assi",Peso:"179 g"},[7.5,9.5,8.5,9.5,5]]]},
casse:{n:"Casse Bluetooth",sub:["Suono","Bassi","Batteria","Resistenza","Volume"],items:[
["JBL Go 4","JBL",49,{Autonomia:"7 ore",Impermeabile:"IP67",Potenza:"4,2 W",Peso:"190 g"},[6.5,5.5,6,9,6]],
["Anker Soundcore 2","Anker",35,{Autonomia:"24 ore",Impermeabile:"IPX7",Potenza:"12 W",Peso:"414 g"},[7,6.5,9.5,8,7]],
["JBL Charge 5","JBL",149,{Autonomia:"20 ore",Impermeabile:"IP67",Potenza:"40 W",Peso:"960 g"},[8.5,8.5,9,9,8.5]],
["JBL Flip 6","JBL",109,{Autonomia:"12 ore",Impermeabile:"IP67",Potenza:"30 W",Peso:"550 g"},[8,8,7.5,9,8]],
["Bose SoundLink Flex","Bose",149,{Autonomia:"12 ore",Impermeabile:"IP67",Potenza:"—",Peso:"600 g"},[9,8,7.5,9,7.5]],
["Sony ULT Field 1","Sony",129,{Autonomia:"12 ore",Impermeabile:"IP67",Potenza:"—",Peso:"650 g"},[8.5,9,7.5,9,8]],
["Marshall Emberton III","Marshall",169,{Autonomia:"32 ore",Impermeabile:"IP67",Potenza:"38 W",Peso:"680 g"},[8.5,8,10,8.5,8]],
["Anker Soundcore Motion 300","Anker",79,{Autonomia:"13 ore",Impermeabile:"IPX7",Potenza:"30 W",Peso:"780 g"},[8,7.5,8,8,7.5]]]},
watch:{n:"Smartwatch",sub:["Schermo","Batteria","Salute","Sport e GPS","App"],items:[
["Xiaomi Smart Band 9","Xiaomi",39,{Schermo:'1,62"',Autonomia:"21 giorni",GPS:"No (usa il telefono)",Pagamenti:"No",Compatibile:"Android e iPhone"},[7,9.5,7,6,6.5]],
["Apple Watch Series 10","Apple",399,{Schermo:'1,9"',Autonomia:"18 ore",GPS:"Sì",Pagamenti:"Apple Pay",Compatibile:"Solo iPhone"},[9.5,5,9,8.5,9.5]],
["Samsung Galaxy Watch7","Samsung",229,{Schermo:'1,5"',Autonomia:"40 ore",GPS:"Sì",Pagamenti:"Google Wallet",Compatibile:"Android"},[9,6.5,8.5,8,9]],
["Google Pixel Watch 3","Google",299,{Schermo:'1,7"',Autonomia:"24 ore",GPS:"Sì",Pagamenti:"Google Wallet",Compatibile:"Android"},[9,5.5,8.5,8.5,9]],
["Xiaomi Watch S4","Xiaomi",159,{Schermo:'1,43"',Autonomia:"15 giorni",GPS:"Sì",Pagamenti:"NFC",Compatibile:"Android e iPhone"},[8.5,9.5,7.5,7.5,6.5]],
["Huawei Watch GT 5","Huawei",199,{Schermo:'1,43"',Autonomia:"14 giorni",GPS:"Sì",Pagamenti:"Curve Pay",Compatibile:"Android e iPhone"},[9,9.5,8,8.5,6.5]],
["Amazfit Balance","Amazfit",179,{Schermo:'1,5"',Autonomia:"14 giorni",GPS:"Sì",Pagamenti:"Zepp Pay",Compatibile:"Android e iPhone"},[8.5,9,8,8.5,6.5]],
["Garmin Forerunner 265","Garmin",349,{Schermo:'1,3"',Autonomia:"13 giorni",GPS:"Sì, multibanda",Pagamenti:"Garmin Pay",Compatibile:"Android e iPhone"},[8.5,9,9,10,7]]]},
buds:{n:"Auricolari",sub:["Suono","Cancellazione rumore","Batteria","Microfoni","Comfort"],items:[
["Xiaomi Redmi Buds 6 Active","Xiaomi",25,{"Cancellazione rumore":"No",Autonomia:"6 h + 30 h",Impermeabili:"IPX4",Ricarica:"USB-C"},[6.5,3,8,6.5,7.5]],
["Soundcore P20i","Anker",29,{"Cancellazione rumore":"No",Autonomia:"10 h + 30 h",Impermeabili:"IPX5",Ricarica:"USB-C"},[7,3,9,6.5,7.5]],
["Apple AirPods Pro 2","Apple",229,{"Cancellazione rumore":"Sì",Autonomia:"6 h + 30 h",Impermeabili:"IP54",Ricarica:"USB-C e wireless"},[8.5,9,7.5,8.5,9]],
["Sony WF-1000XM5","Sony",249,{"Cancellazione rumore":"Sì",Autonomia:"8 h + 24 h",Impermeabili:"IPX4",Ricarica:"USB-C e wireless"},[9.5,9.5,8,8.5,8]],
["Samsung Galaxy Buds3 Pro","Samsung",199,{"Cancellazione rumore":"Sì",Autonomia:"6 h + 26 h",Impermeabili:"IP57",Ricarica:"USB-C e wireless"},[8.5,8.5,7.5,8,8.5]],
["Bose QuietComfort Ultra Earbuds","Bose",279,{"Cancellazione rumore":"Sì",Autonomia:"6 h + 18 h",Impermeabili:"IPX4",Ricarica:"USB-C"},[9,10,7,8,8.5]],
["Nothing Ear","Nothing",129,{"Cancellazione rumore":"Sì",Autonomia:"8 h + 32 h",Impermeabili:"IP54",Ricarica:"USB-C e wireless"},[8.5,8,8,7.5,8]],
["Soundcore Liberty 4 NC","Anker",79,{"Cancellazione rumore":"Sì",Autonomia:"10 h + 40 h",Impermeabili:"IPX4",Ricarica:"USB-C e wireless"},[8,8.5,9,7,8]],
["Xiaomi Redmi Buds 6 Pro","Xiaomi",69,{"Cancellazione rumore":"Sì",Autonomia:"9 h + 36 h",Impermeabili:"IP54",Ricarica:"USB-C"},[7.5,8,8.5,7,7.5]]]},
tablet:{n:"Tablet",sub:["Schermo","Prestazioni","Batteria","Penna e tastiera","Software"],items:[
["Apple iPad A16","Apple",389,{Schermo:'11"',Memoria:"128 GB",Penna:"Apple Pencil USB-C",Peso:"477 g"},[8,8,8.5,7.5,9.5]],
["Apple iPad Air M3 11\"","Apple",699,{Schermo:'11"',Memoria:"128 GB",Penna:"Apple Pencil Pro",Peso:"460 g"},[9,9.5,8.5,9,9.5]],
["Samsung Galaxy Tab S10 FE","Samsung",449,{Schermo:'10,9"',Memoria:"128 GB",Penna:"S Pen inclusa",Peso:"497 g"},[8.5,7.5,8.5,9,8.5]],
["Samsung Galaxy Tab A9+","Samsung",199,{Schermo:'11"',Memoria:"64 GB",Penna:"No",Peso:"480 g"},[7,6,8,5,8]],
["Xiaomi Pad 7","Xiaomi",349,{Schermo:'11,2"',Memoria:"128 GB",Penna:"Focus Pen",Peso:"500 g"},[9,8.5,8.5,7.5,8]],
["Lenovo Tab M11","Lenovo",179,{Schermo:'11"',Memoria:"128 GB",Penna:"Tab Pen inclusa",Peso:"465 g"},[7,5.5,8.5,7,7.5]]]},
laptop:{n:"PC portatili",sub:["Prestazioni","Schermo","Batteria","Leggerezza","Costruzione"],items:[
["Apple MacBook Air M3 13\"","Apple",999,{Processore:"Apple M3",RAM:"16 GB",Archivio:"256 GB SSD",Schermo:'13,6"',Peso:"1,24 kg"},[9,9,10,9.5,9.5]],
["ASUS Vivobook 15","ASUS",549,{Processore:"Intel Core i5",RAM:"16 GB",Archivio:"512 GB SSD",Schermo:'15,6" Full HD',Peso:"1,7 kg"},[7,6.5,7,7,7]],
["Lenovo IdeaPad Slim 5 14","Lenovo",699,{Processore:"AMD Ryzen 7",RAM:"16 GB",Archivio:"512 GB SSD",Schermo:'14" OLED',Peso:"1,4 kg"},[8,9,8,8.5,8]],
["HP Pavilion Plus 14","HP",799,{Processore:"Intel Core Ultra 5",RAM:"16 GB",Archivio:"512 GB SSD",Schermo:'14" OLED',Peso:"1,4 kg"},[8,9,7.5,8.5,8.5]],
["Acer Aspire 5","Acer",499,{Processore:"Intel Core i5",RAM:"8 GB",Archivio:"512 GB SSD",Schermo:'15,6" Full HD',Peso:"1,8 kg"},[6.5,6.5,6.5,7,6.5]],
["ASUS TUF Gaming A15","ASUS",899,{Processore:"AMD Ryzen 7",RAM:"16 GB",Archivio:"1 TB SSD",Schermo:'15,6" 144 Hz',Peso:"2,3 kg"},[9.5,8,5.5,5,7.5]]]},
console:{n:"Console",sub:["Giochi","Grafica","Portatile","Servizi online","Silenziosità"],items:[
["PlayStation 5 Slim","Sony",449,{Archivio:"1 TB",Risoluzione:"4K",Lettore:"Blu-ray",Abbonamento:"PS Plus"},[9.5,9,3,8.5,8]],
["Xbox Series X","Microsoft",499,{Archivio:"1 TB",Risoluzione:"4K",Lettore:"Blu-ray",Abbonamento:"Game Pass"},[8.5,9.5,3,9.5,8.5]],
["Xbox Series S","Microsoft",299,{Archivio:"512 GB",Risoluzione:"1440p",Lettore:"No",Abbonamento:"Game Pass"},[8.5,7,4,9.5,9]],
["Nintendo Switch 2","Nintendo",469,{Archivio:"256 GB",Risoluzione:"4K in TV",Lettore:"Cartucce",Abbonamento:"Switch Online"},[9,7.5,9.5,7.5,8.5]],
["Nintendo Switch OLED","Nintendo",319,{Archivio:"64 GB",Risoluzione:"1080p in TV",Lettore:"Cartucce",Abbonamento:"Switch Online"},[9,5.5,9.5,7,9]],
["Steam Deck OLED","Valve",569,{Archivio:"512 GB",Risoluzione:"800p",Lettore:"No",Abbonamento:"Steam"},[9,7,9,8,7.5]]]},
robot:{n:"Robot aspirapolvere",sub:["Aspirazione","Lavaggio","Mappatura","Autonomia","Svuotamento"],items:[
["Roborock Q7 Max+","Roborock",349,{Aspirazione:"4.200 Pa",Lavaggio:"Panno",Svuotamento:"Automatico",Autonomia:"180 min"},[8.5,7,9,8.5,9]],
["Roborock S8 MaxV Ultra","Roborock",1199,{Aspirazione:"10.000 Pa",Lavaggio:"Rulli che si lavano da soli",Svuotamento:"Automatico",Autonomia:"180 min"},[10,9.5,9.5,9,10]],
["Dreame L10s Ultra","Dreame",599,{Aspirazione:"7.000 Pa",Lavaggio:"Panni rotanti",Svuotamento:"Automatico",Autonomia:"170 min"},[9,9,9,8.5,9.5]],
["iRobot Roomba Combo i5+","iRobot",399,{Aspirazione:"Standard",Lavaggio:"Panno",Svuotamento:"Automatico",Autonomia:"120 min"},[8,7,8,7.5,9]],
["Xiaomi Robot Vacuum X20+","Xiaomi",499,{Aspirazione:"6.000 Pa",Lavaggio:"Panni rotanti",Svuotamento:"Automatico",Autonomia:"170 min"},[8.5,8.5,8.5,8.5,9.5]],
["Ecovacs Deebot T30 Omni","Ecovacs",699,{Aspirazione:"11.000 Pa",Lavaggio:"Panni rotanti",Svuotamento:"Automatico",Autonomia:"180 min"},[9.5,9,9,8.5,9.5]]]},
monitor:{n:"Monitor",sub:["Immagine","Fluidità","Colori","Ergonomia","Collegamenti"],items:[
["Samsung Odyssey G5 27\"","Samsung",229,{Pollici:'27"',Risoluzione:"QHD",Frequenza:"165 Hz",Pannello:"VA curvo"},[8,9,7.5,6.5,7]],
["LG UltraGear 27GR75Q","LG",279,{Pollici:'27"',Risoluzione:"QHD",Frequenza:"165 Hz",Pannello:"IPS"},[8.5,9,8,8,7.5]],
["Dell S2725DS","Dell",249,{Pollici:'27"',Risoluzione:"QHD",Frequenza:"100 Hz",Pannello:"IPS"},[8,6.5,8,9,8]],
["ASUS ProArt PA278CV","ASUS",399,{Pollici:'27"',Risoluzione:"QHD",Frequenza:"75 Hz",Pannello:"IPS calibrato"},[8.5,6,9.5,9,9.5]],
["Xiaomi G27i","Xiaomi",149,{Pollici:'27"',Risoluzione:"Full HD",Frequenza:"165 Hz",Pannello:"IPS"},[7,9,7,6,6.5]],
["LG 32UN650 4K","LG",379,{Pollici:'32"',Risoluzione:"4K",Frequenza:"60 Hz",Pannello:"IPS"},[9,6,8.5,8,8]]]}};
Object.entries(GC).forEach(([k,c])=>{c.k=k;c.items=c.items.map(a=>{const t={n:a[0],b:a[1],pr:a[2],sp:a[3],subs:c.sub.map((l,i)=>[l,a[4][i]])};t.id=slug(t.n);t.score=Math.round(a[4].reduce((s,v)=>s+v,0)/5*10)/10;
 t.offers=LST(t);return t});
 c.items.forEach(t=>kpReal(t,k+":"+t.id));
 const rs=c.items.map(t=>t.score/Math.sqrt(t.pr)),a=Math.min(...rs),b=Math.max(...rs);c.items.forEach((t,i)=>t.val=Math.round((4+6*(rs[i]-a)/((b-a)||1))*10)/10)});
window.KP_CAT=()=>[...P.map(x=>({k:"telefono:"+x.id,n:x.n,b:x.b,c:"telefono",pr:x.lp||x.pr})),...TV.map(x=>({k:"tv:"+x.id,n:x.n,b:x.b,c:"tv",pr:x.lp||x.pr})),...Object.values(GC).flatMap(c=>c.items.map(x=>({k:c.k+":"+x.id,n:x.n,b:x.b,c:c.k,pr:x.lp||x.pr})))]; // pr = listino, mai il prezzo dei negozi
const GPAL=[["#7b4dff","#ff4d8d"],["#1fb0d6","#5b5bff"],["#12b886","#19a3c3"],["#ff7a3d","#ff4d8d"],["#3f7bff","#7ee0b8"],["#b06dff","#5b8cff"]];
const GSH={caffe:'<rect x="22" y="14" width="56" height="16" rx="6" fill="url(#G)"/><rect x="26" y="28" width="48" height="60" rx="8" fill="url(#G)"/><rect x="36" y="40" width="28" height="18" rx="3" fill="#1f1f2a"/><path d="M40 62h20v14a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6z" fill="#fff"/><path d="M45 34c0-3 3-3 3-6M52 34c0-3 3-3 3-6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>',
friggitrice:'<rect x="22" y="12" width="56" height="78" rx="18" fill="url(#G)"/><rect x="30" y="44" width="40" height="34" rx="8" fill="#1f1f2a" opacity=".85"/><rect x="40" y="58" width="20" height="5" rx="2.5" fill="#fff"/><circle cx="50" cy="28" r="7" fill="#fff" opacity=".9"/><circle cx="50" cy="28" r="2.5" fill="#1f1f2a"/>',
scopa:'<rect x="46" y="6" width="9" height="62" rx="4.5" fill="url(#G)"/><rect x="38" y="10" width="26" height="22" rx="8" fill="url(#G)"/><rect x="42" y="14" width="10" height="14" rx="4" fill="#fff" opacity=".7"/><path d="M30 80h40l4 10H26z" fill="#1f1f2a"/><rect x="47" y="64" width="7" height="18" rx="3" fill="#1f1f2a"/>',
lavatrice:'<rect x="18" y="8" width="64" height="84" rx="10" fill="url(#G)"/><rect x="18" y="8" width="64" height="16" rx="10" fill="#fff" opacity=".35"/><circle cx="50" cy="56" r="22" fill="#fff"/><circle cx="50" cy="56" r="16" fill="#1f1f2a" opacity=".8"/><path d="M38 58c6-6 12 6 24-2" stroke="#7ee0ff" stroke-width="3" fill="none"/><circle cx="30" cy="16" r="3" fill="#1f1f2a"/>',
frigo:'<rect x="24" y="4" width="52" height="92" rx="9" fill="url(#G)"/><path d="M24 40h52" stroke="#fff" stroke-width="2.5" opacity=".8"/><rect x="66" y="16" width="4" height="16" rx="2" fill="#fff"/><rect x="66" y="50" width="4" height="22" rx="2" fill="#fff"/>',
lavastoviglie:'<rect x="18" y="8" width="64" height="84" rx="9" fill="url(#G)"/><rect x="18" y="8" width="64" height="16" rx="9" fill="#fff" opacity=".35"/><rect x="38" y="13" width="24" height="5" rx="2.5" fill="#1f1f2a"/><circle cx="38" cy="58" r="10" fill="#fff" opacity=".9"/><circle cx="62" cy="58" r="10" fill="#fff" opacity=".9"/><circle cx="50" cy="70" r="8" fill="#fff" opacity=".7"/>',
clima:'<rect x="8" y="22" width="84" height="36" rx="10" fill="url(#G)"/><rect x="16" y="46" width="68" height="5" rx="2.5" fill="#1f1f2a" opacity=".6"/><circle cx="78" cy="32" r="3" fill="#fff"/><path d="M28 66c-4 6 4 10 0 16M50 66c-4 6 4 10 0 16M72 66c-4 6 4 10 0 16" stroke="#7ee0ff" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
stampa:'<rect x="12" y="8" width="76" height="84" rx="8" fill="url(#G)"/><rect x="20" y="18" width="60" height="62" rx="4" fill="#1f1f2a" opacity=".85"/><rect x="26" y="26" width="48" height="5" rx="2" fill="#fff" opacity=".8"/><rect x="44" y="22" width="12" height="12" rx="2" fill="#fff"/><path d="M40 72l10-22 10 22z" fill="#ffb03d"/><rect x="30" y="72" width="40" height="5" rx="2" fill="#fff" opacity=".6"/>',
foto:'<rect x="8" y="26" width="84" height="58" rx="10" fill="url(#G)"/><rect x="18" y="18" width="22" height="12" rx="4" fill="url(#G)"/><circle cx="54" cy="56" r="22" fill="#1f1f2a"/><circle cx="54" cy="56" r="14" fill="#3a3a4d"/><circle cx="49" cy="51" r="4" fill="#fff" opacity=".7"/><circle cx="80" cy="36" r="3.5" fill="#fff"/>',
casse:'<rect x="10" y="30" width="80" height="44" rx="22" fill="url(#G)"/><circle cx="32" cy="52" r="13" fill="#1f1f2a" opacity=".85"/><circle cx="68" cy="52" r="13" fill="#1f1f2a" opacity=".85"/><circle cx="32" cy="52" r="5" fill="#fff" opacity=".6"/><circle cx="68" cy="52" r="5" fill="#fff" opacity=".6"/><rect x="44" y="36" width="12" height="4" rx="2" fill="#fff"/>',
watch:'<rect x="34" y="4" width="32" height="24" rx="6" fill="#2a2a33"/><rect x="34" y="72" width="32" height="24" rx="6" fill="#2a2a33"/><rect x="24" y="22" width="52" height="56" rx="14" fill="#15151c"/><rect x="28" y="26" width="44" height="48" rx="10" fill="url(#G)"/><text x="50" y="55" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" font-family="sans-serif">10:09</text><rect x="76" y="40" width="4" height="12" rx="2" fill="#2a2a33"/>',
buds:'<rect x="22" y="50" width="56" height="38" rx="17" fill="#fff" stroke="#c9ced8" stroke-width="2"/><path d="M22 63h56" stroke="#c9ced8" stroke-width="2"/><g fill="url(#G)"><ellipse cx="38" cy="28" rx="11" ry="12"/><rect x="34" y="32" width="7" height="20" rx="3.5"/><ellipse cx="64" cy="28" rx="11" ry="12"/><rect x="60" y="32" width="7" height="20" rx="3.5"/></g>',
tablet:'<rect x="14" y="16" width="72" height="68" rx="8" fill="#15151c"/><rect x="18" y="20" width="64" height="60" rx="5" fill="url(#G)"/><path d="M18 60 C40 48,60 75,82 55 L82 75 Q82 80 77 80 L23 80 Q18 80 18 75Z" fill="#0b0b2a" opacity=".25"/>',
laptop:'<rect x="18" y="20" width="64" height="44" rx="4" fill="#15151c"/><rect x="21" y="23" width="58" height="38" rx="2" fill="url(#G)"/><path d="M8 66h84l-6 10H14z" fill="#c9ccd4"/><rect x="42" y="66" width="16" height="3" rx="1.5" fill="#9aa0aa"/>',
console:'<path d="M28 34h44c10 0 16 8 18 20l3 16c1 8-8 12-14 6l-9-10H30l-9 10c-6 6-15 2-14-6l3-16c2-12 8-20 18-20z" fill="url(#G)"/><path d="M30 46v12M24 52h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="66" cy="48" r="3.5" fill="#fff"/><circle cx="74" cy="56" r="3.5" fill="#fff"/>',
robot:'<ellipse cx="50" cy="86" rx="34" ry="5" fill="#0002"/><circle cx="50" cy="52" r="36" fill="url(#G)"/><circle cx="50" cy="52" r="28" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2"/><circle cx="50" cy="30" r="8" fill="#15151c"/><rect x="42" y="58" width="16" height="4" rx="2" fill="#fff" opacity=".8"/>',
monitor:'<rect x="8" y="16" width="84" height="52" rx="4" fill="#15151c"/><rect x="11" y="19" width="78" height="46" rx="2" fill="url(#G)"/><path d="M44 68h12l4 14H40z" fill="#2a2a33"/><rect x="30" y="82" width="40" height="5" rx="2.5" fill="#2a2a33"/>'};
function gIll(k,t,W){const F=window.KP_FOTO&&KP_FOTO[k+":"+t.id];if(F)return realImg(F[0],t.n,W,W);const c=GPAL[hashN(t.b,1)%GPAL.length],i=++gid;return `<svg viewBox="0 0 100 100" width="${W}" height="${W}" aria-hidden="true" style="flex:none"><defs><linearGradient id="G${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs>${GSH[k].replace(/url\(#G\)/g,`url(#G${i})`)}</svg>`}
const CATLIST=[{n:"Telefoni",h:"#home",cnt:P.length,min:Math.min(...P.map(p=>p.pr)),big:()=>ph(byId["redmi-note-15-5g"],62),bg:"#efe9ff"},{n:"TV",h:"#tv",cnt:TV.length,min:Math.min(...TV.map(t=>t.pr)),big:()=>tvIll(TV[1],84),bg:"#e6efff"},
 ...Object.values(GC).map((c,i)=>({n:c.n,h:"#c-"+c.k,cnt:c.items.length,min:Math.min(...c.items.map(t=>t.pr)),big:()=>gIll(c.k,c.items[0],66),bg:["#fff0e8","#e6f7f0","#fde9f1","#eef2f6","#f3ecff","#e6f6fb","#fff6dc"][i%7]}))];
function catPage(){return top("categorie","Categorie","Tutto quello che confrontiamo, con il KQ e i prezzi di oggi.")+`<main class="g"><div class="wrap"><p class="st" style="margin:0 0 10px"><a href="#offerte">Offerte con prezzo vero</a> · <a href="#confpop">Confronti più cercati</a> · <a href="#marche">Marche</a></p><a class="cg icall" href="#catalogo"><b>Catalogo completo</b><span class="st">Migliaia di modelli con scheda tecnica e prezzi ›</span></a><div class="catg">${ESIMT("cg")}${catTiles("cg")}</div><h2>Aiutami a scegliere</h2><p class="st" style="margin-top:-6px">Per chi non è esperto: poche domande semplici, a caratteri grandi.</p><div class="chips">${[["#guida","Telefono"],["#aiuto-tv","TV"],["#aiuto-laptop","PC portatile"],...Object.values(GC).filter(c=>c.k!=="laptop").map(c=>["#aiuto-"+c.k,c.n])].map(([hh,l])=>`<a class="chip" href="${hh}" style="text-decoration:none">${l}</a>`).join("")}</div><p class="note">Prezzi e voti KualPhone indicativi.</p></div></main>`}
function gList(c){const L=applyFX(c.k,c.items);
 return top("categorie",c.n,`${c.items.length} modelli a confronto, dal migliore.`,`<div class="crumb"><a href="#categorie">Categorie</a> › <span>${c.n}</span></div>`)+`<main class="g"><div class="wrap">${topCLinks(c.k)}${helpB(c.k)}<div class="list">${L.length?"":`<p class="empty">Nessun risultato con questi filtri.</p>`}${L.map(t=>`<article class="pc" style="--a:${(GPAL[hashN(t.b,1)%GPAL.length])[0]};--b:${(GPAL[hashN(t.b,1)%GPAL.length])[1]}"><div class="pch">${gIll(c.k,t,78)}<div><a class="nm" href="#c-${c.k}--${t.id}">${esc(t.n)}</a><div class="st">${esc(t.b)}</div></div>${cxBtn(c.k,t)}</div><div class="pcb"><div class="spec"><div class="kqm">${ring(t.score)}<small>KQ</small></div><div class="mini wrapv">${Object.entries(t.sp).slice(0,4).map(([k,v])=>`<span><small>${k}</small>${esc(v)}</span>`).join("")}</div></div><div class="pbox"><div class="st">${nNeg(t)}</div><a class="ppill" href="#c-${c.k}--${t.id}">${t.pr} €</a><div class="st">${suS(t)}</div></div></div></article>`).join("")}</div><p class="note">Prezzi e voti KualPhone indicativi.</p></div></main>`}
function gPage(c,t){const an=!ANIM.has(t.id);ANIM.add(t.id);
 return top("categorie","","",`<div class="crumb"><a href="#categorie">Categorie</a> › <a href="#c-${c.k}">${c.n}</a><button class="hbtn cr2" data-share="">Condividi</button></div><div class="phero">${gIll(c.k,t,150)}<div><div class="pills" style="margin:0 0 8px"><span>${esc(t.b)}</span></div><h1 style="margin:0">${esc(t.n)}</h1><p>Da <b style="font-size:26px;color:#fff">${t.pr} €</b> ${suS(t)}</p></div></div>`)+
 `<main class="g"><div class="wrap"><div class="two"><div class="box"><h2 style="margin-top:0">Sommario</h2><div class="sum"><button class="kcard" style="cursor:default"><img class="brain${an&&!RM?" anim":""}" src="${BRAIN}" alt="" width="360" height="297"><span class="kqt"><span class="kql">KQ</span><b class="kqnum"${an&&!RM?` data-v="${t.score}"`:""}>${f1(t.score)}</b><span class="kqe">KQ€ ${f1(t.val)}</span></span></button><div class="bars">${t.subs.map(([l,v])=>`<div class="bar"><span>${l}</span><i><b style="width:${v*10}%"></b></i><em>${f1(v)}</em></div>`).join("")}</div></div>${c.k==="watch"?`<p class="st" style="margin:12px 0 0">${t.b==="Apple"?"Funziona solo con iPhone.":/Samsung|Google/.test(t.b)?"Funziona solo con Android.":"Funziona con Android e iPhone."}</p>`:""}</div>
 ${pzCard(t,t.pr,isL(t)?(t.offers[0].est===1?"listino al lancio":"indicativo"):"in "+t.offers.length+(t.offers.length>1?" negozi":" negozio"))}${pzPop(t,`${isL(t)?lstRow(t,t.n):`<p class="st" style="margin:-6px 0 4px">Ordinati per costo totale, consegna inclusa</p>`+t.offers.map((o,i)=>`<div class="offer${i?"":" cheap"}"><span>${i?"":'<span class="cheapl">Miglior prezzo</span><br>'}<b>${o.s}</b><br>${offB(o)}${offT(o)}${offD(o)}</span><span class="v">${o.t} €</span><a class="btn${i?" ghost":""}" ${ext(o.s,t.n,o.u)} style="padding:9px 14px">Vai</a></div>`).join("")}`)}</div>
 <div class="two"><div class="box"><h2 style="margin-top:0">Scheda tecnica</h2><div class="scroll"><table><tbody>${Object.entries(t.sp).map(([k,v])=>`<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join("")}</tbody></table></div></div>
 <div class="box"><h2 style="margin-top:0">Altri ${c.n.toLowerCase()}</h2><div class="sug">${c.items.filter(x=>x!==t).sort((a,b)=>Math.abs(a.pr-t.pr)-Math.abs(b.pr-t.pr)).slice(0,4).map(x=>`<a href="#c-${c.k}--${x.id}"><span>${esc(x.n)}</span><b>${x.pr} €</b></a>`).join("")}</div></div></div>${(()=>{const ac=accBox(ACC[c.k]&&ACC[c.k](t));return ac?`<div class="two">${histBox(t,c.k+":"+t.id)}${ac}</div>`:histBox(t,c.k+":"+t.id)})()}</div></main>`}
function tvSim(t){const w=i=>i*2.54*.8716,hh=i=>w(i)*9/16,floor=212,base=floor-70,S=[t.in,...[43,55,65,75].filter(s=>s!==t.in).sort((a,b)=>b-a)];
 const svg=`<svg viewBox="0 0 360 222" width="100%" style="display:block;max-height:280px;margin:8px 0" role="img" aria-label="Il televisore da ${t.in} pollici confrontato con altri formati e con una persona alta 1,70 m"><defs><linearGradient id="tvg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#5b8cff"/><stop offset="1" stop-color="#e23d78"/></linearGradient></defs><rect width="360" height="${floor}" rx="10" fill="var(--panel)"/><rect y="${floor}" width="360" height="10" fill="var(--line)"/><rect x="140" y="${base}" width="120" height="70" rx="3" fill="var(--line)"/>
 ${S.map(s=>{const W=w(s),H=hh(s),on=s===t.in;return `<rect x="${(200-W/2).toFixed(1)}" y="${(base-H-4).toFixed(1)}" width="${W.toFixed(1)}" height="${H.toFixed(1)}" rx="2" fill="${on?"url(#tvg)":"none"}" stroke="${on?"#e23d78":"var(--soft)"}" stroke-width="${on?2:1}" ${on?"":'stroke-dasharray="4 3"'}/><text x="${(200+W/2-4).toFixed(1)}" y="${(base-H+9).toFixed(1)}" text-anchor="end" font-size="10" font-weight="800" fill="${on?"#fff":"var(--soft)"}">${s}"</text>`}).join("")}
 <g transform="translate(40 ${floor-170})" fill="var(--soft)"><circle cx="14" cy="12" r="11"/><rect x="2" y="26" width="24" height="70" rx="10"/><rect x="5" y="90" width="8" height="80" rx="4"/><rect x="15" y="90" width="8" height="80" rx="4"/></g><text x="54" y="${floor-176}" font-size="10" fill="var(--soft)" text-anchor="middle">1,70 m</text></svg>`;
 return `<div class="box"><h2 style="margin-top:0">Prova la TV nel tuo salotto</h2><p class="st" style="margin:-6px 0 0">In colore il ${t.in}", tratteggiati gli altri formati, accanto a una persona alta 1,70 m.</p>${svg}
 <h3 class="zh">In 3D, alla misura vera</h3><div id="tv3d" data-in="${t.in}" data-c="${(TVC[t.b]||["#5b8cff","#e23d78"]).join(",")}"></div>
 <div class="chips" style="margin-top:10px">${[43,55,65,75].map(s=>`<button class="chip" data-tv3="${s}" aria-pressed="${s===t.in}">${s}"</button>`).join("")}</div>
 <p class="st" style="margin:6px 0 0">Trascina col dito per girarle intorno. Prova gli altri formati per confrontarli.</p>
 <button class="btn" data-ar style="width:100%;margin-top:12px">Vedi sulla tua parete con la fotocamera</button>
 <div class="arinfo" id="arinfo" hidden><b>Sul sito e nell'app KualPhone</b><p style="margin:4px 0 0">Si apre la fotocamera, il telefono riconosce il muro e la TV da ${t.in}" compare appoggiata alla parete, alla misura vera. Puoi avvicinarti e girarle intorno. In questa anteprima la fotocamera non è disponibile.</p></div>
 <h3 class="zh">Piano B: con una foto</h3><div class="wall" id="wall"><p style="margin:0 0 10px">Attacca un foglio A4 al muro dove vuoi la TV, poi fotografa la parete: te la mostriamo alla misura vera.</p><label class="btn">Scatta o scegli una foto<input type="file" accept="image/*" id="wallf" data-in="${t.in}" hidden></label></div></div>`}
function placeWall(init){if(init&&$("tvov")&&$("wst")){const ww=$("wst").clientWidth,inch0=+$("tvov").dataset.in;$("a4s").value=Math.max(16,Math.min(220,Math.round(.55*ww*21/(inch0*2.54*.8716))))}const s=+$("a4s").value,a4=$("a4"),tv=$("tvov"),wst=$("wst");if(!a4)return;const inch=+tv.dataset.in,ppc=s/21,W=inch*2.54*.8716*ppc;
 a4.style.width=s+"px";a4.style.height=(s*29.7/21)+"px";tv.style.width=W+"px";tv.style.height=(W*9/16)+"px";
 if(init){a4.style.left="16px";a4.style.top="16px";tv.style.left=Math.max(0,(wst.clientWidth-W)/2)+"px";tv.style.top="30%"}}
let AZ3=22;
function box3(w,h,d,x,y,z,F){const f=(cls,W,H,tr,bg)=>`<div class="f3 ${cls}" style="width:${W}px;height:${H}px;left:${(w-W)/2}px;top:${(h-H)/2}px;transform:${tr};background:${bg}"></div>`;
 return `<div class="b3 ${F.cls||""}" style="width:${w}px;height:${h}px;transform:translate3d(${x-w/2}px,${-(y+h)}px,${z}px)">${f("fr",w,h,`translateZ(${d/2}px)`,F.front)}${f("bk",w,h,`rotateY(180deg) translateZ(${d/2}px)`,F.side)}${f("rt",d,h,`rotateY(90deg) translateZ(${w/2}px)`,F.side)}${f("lt",d,h,`rotateY(-90deg) translateZ(${w/2}px)`,F.side)}${f("tp",w,d,`rotateX(90deg) translateZ(${h/2}px)`,F.top)}${f("bt",w,d,`rotateX(-90deg) translateZ(${h/2}px)`,F.side)}</div>`}
function scene3(inch,cols,W){const tw=inch*.0254*.8716,th=tw*9/16,S=Math.min(170,(W-24)/(2*(tw/2+.75))),m=v=>v*S;
 const scr=`linear-gradient(160deg,#ffffff22,transparent 45%),radial-gradient(120% 90% at 30% 110%,#0b0b2a55,transparent 60%),linear-gradient(135deg,${cols[0]},${cols[1]})`;
 return `<div class="r3cam" id="r3cam" style="transform:rotateX(-7deg) rotateY(${AZ3}deg)"><div class="r3w">
 <div class="pl3" style="width:${m(8)}px;height:${m(3.2)}px;transform:translate3d(${-m(4)}px,${-m(3.2)}px,0);background:linear-gradient(#e9e3da,#f3eee7 70%,#e6dfd5)"></div>
 <div class="pl3" style="width:${m(8)}px;height:${m(4)}px;transform:translate3d(${-m(4)}px,${-m(2)}px,${m(2)}px) rotateX(90deg);background:repeating-linear-gradient(90deg,#c7ae8c 0 ${m(.18)}px,#bda281 ${m(.18)}px ${m(.19)}px)"></div>
 ${box3(m(1.8),m(.45),m(.4),0,0,m(.2),{front:"linear-gradient(#9a7652,#86654a)",side:"#6e5139",top:"#b08a63"})}
 ${box3(m(tw+.02),m(th+.02),Math.max(4,m(.035)),0,m(1.12-th/2),m(.03),{front:scr,side:"#1b1b22",top:"#2a2a33",cls:"tvb"})}
 <div class="man3" style="width:${m(.46)}px;height:${m(1.7)}px;transform:translate3d(${-m(tw/2+.55)-m(.23)}px,${-m(1.7)}px,${m(.6)}px)"><svg viewBox="0 0 46 170" width="100%" height="100%" preserveAspectRatio="none"><g fill="#8a8f99"><circle cx="23" cy="12" r="11"/><rect x="9" y="26" width="28" height="70" rx="12"/><rect x="11" y="90" width="11" height="80" rx="5"/><rect x="24" y="90" width="11" height="80" rx="5"/></g></svg><span>1,70 m</span></div>
 </div></div>`}
function init3d(intro){const box=$("tv3d");if(!box)return;const W=box.clientWidth||340,inch=+box.dataset.in,cols=box.dataset.c.split(",");
 if(intro)AZ3=48;box.innerHTML=scene3(inch,cols,W);
 if(intro&&!RM)requestAnimationFrame(()=>requestAnimationFrame(()=>{AZ3=22;const c=$("r3cam");if(c)c.style.transform=`rotateX(-7deg) rotateY(${AZ3}deg)`}));else{AZ3=22;$("r3cam").style.transform=`rotateX(-7deg) rotateY(${AZ3}deg)`}}
let D3=null;
document.addEventListener("pointerdown",e=>{const b=e.target.closest("#tv3d");if(!b)return;D3={x:e.clientX,a:AZ3};b.classList.add("drag")});
document.addEventListener("pointermove",e=>{if(!D3)return;AZ3=Math.max(-55,Math.min(55,D3.a+(e.clientX-D3.x)*.35));const c=$("r3cam");if(c)c.style.transform=`rotateX(-7deg) rotateY(${AZ3}deg)`});
document.addEventListener("pointerup",()=>{if(!D3)return;D3=null;const b=$("tv3d");if(b)b.classList.remove("drag")});

const CMPX={},FX={};
const catItems=k=>k==="tv"?TV:GC[k].items, catName=k=>k==="tv"?"Televisori":GC[k].n;
const itemHref=(k,t)=>k==="tv"?"#tv-"+t.id:"#c-"+k+"--"+t.id, itemIll=(k,t,W)=>k==="tv"?tvIll(t,W):gIll(k,t,W);
const itemSpecs=(k,t)=>k==="tv"?{Pollici:t.in+'"',Pannello:t.pan,Frequenza:t.hz+" Hz",HDR:t.hdr,Sistema:t.os,"Consumo medio":t.wt+" W"}:t.sp;
function catOf(h){if(!h||h==="home"||/^(p-|cmp-|vai-|mper-|scegli-|top-\d|regali-|regalo-)/.test(h)||["marche","ricond","guida"].includes(h))return"phone";if(h==="tv"||h.startsWith("tv-"))return"tv";
 const m=h.match(/^(?:c|cx|aiuto|top)-([a-z]+)/);return m&&(GC[m[1]]||m[1]==="tv")?m[1]:null}
function fx(k){return FX[k]||(FX[k]={max:Math.max(...catItems(k).map(t=>t.pr)),brands:new Set(),sort:"score"})}
function applyFX(k,list){const f=fx(k);return list.filter(t=>t.pr<=f.max&&(!f.brands.size||f.brands.has(t.b))).sort((a,b)=>f.sort==="price"?a.pr-b.pr:f.sort==="val"?b.val-a.val:b.score-a.score)}
const cxSet=k=>CMPX[k]||(CMPX[k]=new Set());
const cxBtn=(k,t)=>`<div class="acts"><button class="add" data-cx="${k}|${t.id}" aria-pressed="${cxSet(k).has(t.id)}" aria-label="Confronta">${cxSet(k).has(t.id)?"✓":"+"}</button></div>`;
const helpB=k=>`<a class="helpb" href="#aiuto-${k}"><span class="tic" style="background:#fde9f1;color:#e23d78">${I.quiz}</span><span><b>Non sai quale scegliere?</b><span>3 domande semplici, ti diciamo noi quale prendere</span></span><i>›</i></a>`;
function fxHtml(){const k=catOf(R());if(!k||k==="phone")return"";const f=fx(k),L=catItems(k),mx=Math.max(...L.map(t=>t.pr)),mn=Math.min(...L.map(t=>t.pr)),B=[...new Set(L.map(t=>t.b))];
 return `<div class="sp" role="dialog" aria-label="Filtri"><h3>Filtra e ordina <button class="btn ghost" data-close style="padding:8px 14px;min-height:0">Chiudi</button></h3>
 <div class="f"><label class="t" for="fxMax">Prezzo massimo <span id="fxv">${f.max} €</span></label><input id="fxMax" type="range" min="${Math.floor(mn/10)*10}" max="${Math.ceil(mx/10)*10}" step="10" value="${f.max}"></div>
 <div class="f"><label class="t">Ordina per</label><div class="chips">${[["score","KQ"],["price","Prezzo"],["val","Qualità-prezzo"]].map(([v,l])=>`<button class="chip" data-fxs="${v}" aria-pressed="${f.sort===v}">${l}</button>`).join("")}</div></div>
 <div class="f"><label class="t">Marche</label>${bIn()}<div class="chips">${B.map(b=>`<button class="chip"${bHid(b)} data-fxb="${b}" aria-pressed="${f.brands.has(b)}">${b}</button>`).join("")}</div></div>
 <button class="btn" data-close style="width:100%">Mostra ${applyFX(k,L).length} risultati</button></div>`}
// ===== Confronti: quale valore è migliore (casella verde). Una regola sola per tutto il sito. =====
// Ogni valore diventa un numero (più alto = meglio) o null = non si può giudicare (gusto, misura della stanza, dato mancante).
// Verde solo se almeno due prodotti hanno il dato e i valori sono diversi: un dato mancante non vuol dire "No".
const cmpWin=r=>{const v=r.filter(x=>x!==null&&x===x),b=Math.max(...v);return v.length>1&&Math.min(...v)<b?r.map(x=>x===b):r.map(()=>false)};
const rkIP=v=>{const m=/IP([\dX])([\dX])/i.exec(v);return m?(+m[2]||0)*10+(+m[1]||0):null};
const rkRis=v=>{for(const [x,n] of [[/8K/i,33],[/7K/i,26],[/6K/i,20],[/5K/i,14.7],[/Dual UHD/i,16.6],[/WUHD/i,11],[/4K|\bUHD|2160p/i,8.3],[/Dual.*(QHD|Quad HD)/i,7.4],[/\b2K/i,null],[/3K/i,4.6],[/Quad HD\+/i,4.9],[/WQXGA/i,4.1],[/QHD|Quad HD|1440p/i,3.7],[/WFHD|UltraWide Full HD/i,2.8],[/WUXGA|Full HD\+/i,2.3],[/Full HD|1080p/i,2.1],[/HD\+/i,1.4],[/SXGA/i,1.3],[/^XGA/i,.8],[/^HD|800p|720p/i,1]])if(x.test(v))return n;return null};
const rkPan=(c,v)=>c==="tv"?(/OLED|Mini|Micro RGB|Neo QLED/i.test(v)?3:/QLED|QNED|NanoCell|ULED/i.test(v)?2:/LED|LCD/i.test(v)?1:null):/OLED/i.test(v)?3:/IPS|VA|ADS/i.test(v)?2:/TN|TFT|LCD|PLS|LTPS|STN/i.test(v)?(c==="monitor"?1:2):null;
const rkCls=v=>{const m=/^([A-G])(\+{0,3})$/.exec(v);return m?71-m[1].charCodeAt(0)+1+m[2].length:null};
// Due scale energetiche diverse (vecchia A+++…D, nuova A…G): non si confrontano tra loro.
function clsScala(t,v){if(/\+/.test(v))return"v";let n=0,o=0;for(const [,F] of t.sp||[])for(const [a,b] of F){if(/^Scala di efficienza energetica/.test(a)){if(/\+/.test(b))o=1;else n=2}else if(/scala legacy/.test(a))o=1;else if(/^Classe efficienza energetica$/.test(a))n=n||1}return n===2?"n":o?"v":n||t.fd||!(t.sp||[]).length?"n":""} // scheda nata da un negozio (vendita attuale) = etichetta nuova
const RKNEU={cassa:1,larg:1,drv:1,sc:1,pr:0};
const RKTXT={res:(c,v)=>rkRis(v),video:(c,v)=>rkRis(v),tec:rkPan,disp:rkPan,pan:(c,v)=>c==="tv"?(/Mini/.test(v)?3:/Direct/.test(v)?2:/Edge/.test(v)?1:null):rkPan(c,v),
 rete:(c,v)=>parseInt(v)||null,wifi:(c,v)=>{const m=/Wi-Fi (\d)(E?)/.exec(v);return m?+m[1]+(m[2]?.5:0):null},ip:(c,v)=>rkIP(v),acq:(c,v)=>/ATM/.test(v)?parseInt(v):rkIP(v),
 clc:(c,v)=>rkCls(v),asc:(c,v)=>rkCls(v),cls2:(c,v)=>rkCls(v),hdmiv:(c,v)=>Math.max(...(v.match(/\d\.\d/g)||[NaN]).map(Number)),
 sim:(c,v)=>/Tripla/.test(v)?3:/Doppia|Dual/.test(v)?2:/singola/.test(v)?1:null,cam:(c,v)=>parseInt(v)||null,doppia:(c,v)=>/Doppi/.test(v)?2:/Singol/.test(v)?1:null,
 sist:(c,v)=>c==="asciugatrici"?(/Pompa/.test(v)?3:/Condensa/.test(v)?2:1):c==="altoparlanti"&&/^\d/.test(v)?v.match(/\d/g).reduce((a,b)=>a+ +b,0):null,
 bat:(c,v)=>/Litio/.test(v)?2:/Nichel/.test(v)?1:null,disco:(c,v)=>/SSD/.test(v)?2:/HDD|eMMC/.test(v)?1:null};
// Catalogo: un filtro f, i prodotti T e i loro valori
function rkCat(c,f,T,V){if(RKNEU[f.k])return T.map(()=>null);
 if(f.k==="cls"){const S=T.map((t,i)=>V[i]===undefined?null:clsScala(t,String(V[i]))),K=[...new Set(S.filter(x=>x!==null))];return K.length===1&&K[0]?V.map(v=>v===undefined?null:rkCls(String(v))):T.map(()=>null)}
 const R=V.map(v=>{if(v===undefined||v===null||v==="")return null;if(f.u==="x")return v?1:0;if(Array.isArray(v))return f.k==="hdr"||f.k==="snd"?v.length:null;
  if(typeof v==="number"){if(f.u==="M")return v>0?-v:null;return f.u==="m"&&v>0?(c==="tv"&&f.k==="hz"?Math.max(60,v):v):null}
  const g=RKTXT[f.k];return g?g(c,String(v)):null});
 if(["bat","lt","peso"].includes(f.k)){const n=R.filter(x=>x!==null).map(Math.abs);if(n.length&&Math.max(...n)>10*Math.min(...n))return R.map(()=>null)} // dato sbagliato alla fonte
 return R}
// Sì/No: nell'elenco c'è solo il "Sì"; il "No" vero sta nella scheda completa
const SINO={smart:/^Smart TV$/,wifi:/^Wi-Fi$/,gps:/^GPS \(satellitare\)$/,nfc:/NFC/,lte:/^Connessione di rete mobile$/,spo2:/^Sensore di ossigeno nel sangue$/,anc:/^(Cancellazione attiva del rumore|ANC)/i,bt:/^Bluetooth$/,gpu:/^Adattatore di scheda grafica separato$/,touch:/^Touch screen$/,spk:/^Altoparlanti incorporati$/,hub:/^Hub USB integrato$/,diff:/^Partenza differita$/,piega:/^Funzione antipiega$/,nf:/^No Frost \(frigorifero\)$/,mac:/^Macinatore integrato$/,capp:/^Preparazione di cappuccino$/,disp:/^Display incorporato$/,lav:/^(Componenti lavabili in lavastoviglie|Filtro lavabile|Lavabile)$/,grill:/^Grill$/,timer:/^Timer (integrato|digitale)$/,vel:/^Velocità regolabile$/,ric:/^Ricaricabile$/,wd:/^Bagnato e secco$/,wet:/^Bagnato e secco$/,ott:/^Unità ottica integrata$/,wch:/^Ricarica (wireless|senza fili)$/,gioco:/^Modalità gioco$/,alexa:/^Funziona con Amazon Alexa$/,gass:/^Funziona con Google Assistant$/,airp:/^Supporto Apple AirPlay/,ci:/^Common interface Plus/,arc:/^Audio Return Channel/,vesa:/^Montaggio standard VESA$/,earc:/\(eARC\)$/,fsync:/^AMD FreeSync$/,sync:/^AMD FreeSync$/,rec:/^Registrazione USB$/,hbb:/\(HbbTV\)$/,lan:/^Collegamento ethernet LAN$/,eth:/^Collegamento ethernet LAN$/,cam:/^Fotocamera integrata$/,alt:/^Regolazione altezza$/,fp:/^Lettore di impronte digitali$/,numpad:/^Tastiera numerica$/,cardio:/^Cardiofrequenzimetro$/,sonno:/^Qualità del sonno$/,mic:/^Microfono incorporato$/,usb:/^Collegamento del dispositivo USB$/,jack:/^Connettore 3\.5 mm$/,sub:/^Subwoofer incluso$/,wall:/^Montabile a parete$/,kid:/^Protezione per i bambini$/,luce:/^Luce interna cestello$/,half:/^Mezzo carico$/,vap:/^Cottura a vapore$/,conv:/^Cottura a convezione$/,scong:/^Funzione scongelamento$/,giro:/^Piatto girevole$/,esp:/^Preparazione di caffè espresso$/,multi:/^Bevanda multipla$/,caldo:/^Sistema di acqua calda$/,spegn:/^Spegnimento automatico$/,fin:/^Finestra visuale$/,freddo:/^Pareti fredde$/,rapida:/^Ricarica rapida$/,trim:/^Trimmer$/,ind:/^Indicatore livello batteria$/,viag:/^Valigia da viaggio$/,hdmi:/^HDMI$/,game:/^Videogioco incluso$/};
function sinoNo(t,k){const x=SINO[k];if(!x)return undefined;let no=false;for(const [,F] of t.sp||[])for(const [a,b] of F)if(x.test(a)){if(/^No$/i.test(String(b).trim()))no=true;else return undefined}return no?0:undefined}
// Prodotti scelti da noi (tabelle con testo libero): regola per nome della voce
const qta=v=>{const m=/(\d+(?:\.\d{3})*(?:,\d+)?)\s*([^\s\d]*)/.exec(v);if(!m)return null;let n=parseFloat(m[1].replace(/\./g,"").replace(",",".")),u=m[2].toLowerCase();if(u==="kg"){n*=1000;u="g"}else if(u==="tb"){n*=1000;u="gb"}else if(/^giorn/.test(u)){n*=24;u="h"}else if(/^or[ae]$/.test(u))u="h";return [n,u]};
const VOCI={Pressione:1,"Capacità":1,Potenza:1,Cestelli:1,Aspirazione:1,Autonomia:1,Carico:1,Centrifuga:1,Coperti:1,"Velocità":1,RAM:1,Memoria:1,Archivio:1,Frequenza:1,Peso:-1,Rumore:-1,"Consumo medio":-1};
function rkVoce(c,l,V){const no=v=>/^No\b|^Non incluso/i.test(v),d=VOCI[l];
 if(d){const Q=V.map(v=>v?(c==="buds"&&l==="Autonomia"?[(v.match(/\d+/g)||[]).reduce((a,b)=>a+ +b,0),"h"]:qta(v)):null);if(new Set(Q.filter(Boolean).map(q=>q[1])).size>1)return V.map(()=>null);return Q.map(q=>q?q[0]*d:null)}
 return V.map(v=>{if(!v||v==="–"||v==="—")return null;
  if(["Finestra","Lavaggio","GPS","Wi-Fi","Cancellazione rumore","Macinacaffè","Montalatte","Pagamenti","Multicolore","Lettore"].includes(l)&&c!=="robot")return no(v)?0:1;
  if(l==="Stabilizzatore")return no(v)?0:/Gimbal/.test(v)?2:1;if(l==="Classe")return rkCls(v);if(/^Impermeabil/.test(l))return rkIP(v);if(l==="Risoluzione")return rkRis(v);
  if(l==="Video"){const m=/(\d+)p$/.exec(v),r=rkRis(v);return m&&r?r*1000+ +m[1]:r}if(l==="Ricarica")return /wireless/.test(v)?2:1;if(l==="Pannello")return rkPan(c,v);return null})}
function cxPage(k,ids){const L=ids.map(i=>catItems(k).find(t=>t.id===i)).filter(Boolean),act=k==="tv"?"tv":"categorie";
 if(L.length<2)return top(act,"Confronto","Scegli almeno 2 prodotti con il pulsante +.")+`<main class="g"><div class="wrap"></div></main>`;
 const keys=[...new Set(L.flatMap(t=>Object.keys(itemSpecs(k,t))))],subs=L[0].subs.map(s=>s[0]);
 const rows=[["KQ",t=>t.score,1,f1],["KQ€ qualità-prezzo",t=>t.val,1,f1],["Prezzo",t=>t.pr,-1,v=>v+" €"],...subs.map((s,i)=>[s,t=>t.subs[i][1],1,f1]),...keys.map(kk=>[kk,t=>itemSpecs(k,t)[kk]||"–",0,v=>esc(v)])];
 return top(act,L.map(t=>esc(t.n)).join(" vs "),"In verde il migliore per ogni voce.",`<div style="display:flex;gap:16px;align-items:flex-end;margin-top:14px;flex-wrap:wrap">${L.map(t=>itemIll(k,t,86)).join("")}</div>`)+
 `<main class="g"><div class="wrap"><div class="box"><div class="scroll"><table class="cmpgrid"><thead><tr><th></th>${L.map(t=>`<th class="n"><a href="${itemHref(k,t)}">${esc(t.n)}</a></th>`).join("")}</tr></thead><tbody>${rows.map(([l,g,d,fm])=>{const v=L.map(g),w=cmpWin(d?v.map(x=>x*d):rkVoce(k,l,v));return `<tr><th>${l}</th>${L.map((t,i)=>`<td class="n${w[i]?" win":""}">${fm(v[i])}</td>`).join("")}</tr>`}).join("")}</tbody></table></div></div>
 <button class="btn ghost" data-cmpclr="${k}">Svuota il confronto</button></div></main>`}
let HT={k:"",step:0,a:{}};
// "aggiornato il": data vera dell'ultima modifica della guida (src/guide-date.json, da tools/guide-date.py)
function guideAgg(k){const d=(typeof GUIDE_DATE!=="undefined"&&GUIDE_DATE[k])||"";return d?` · Aggiornato il ${new Date(d+"T12:00:00Z").toLocaleDateString("it-IT",{day:"numeric",month:"long",year:"numeric"})}`:""}
function budQ(k){const p=catItems(k).map(t=>t.pr).sort((a,b)=>a-b),q=i=>Math.ceil(p[Math.floor(p.length*i)]/10)*10;return["bud","Quanto vuoi spendere al massimo?",[[String(q(.34)),`Fino a ${q(.34)} €`],[String(q(.67)),`Fino a ${q(.67)} €`],["any","Non importa, voglio il migliore"]]]}
function hQs(k){if(k==="tv")return[["dist","Quanto è lontano il divano dalla TV?",[["s","Meno di 1 metro e mezzo"],["m","Tra 1 metro e mezzo e 2 metri e mezzo"],["l","Più di 2 metri e mezzo"]]],["use","Cosa guardi di più?",[["tg","Telegiornale e programmi"],["film","Film e serie"],["sport","Sport e partite"],["game","Videogiochi"]]],["easy","Deve essere facile da usare?",[["y","Sì, il più semplice possibile"],["n","Non importa"]]],budQ(k)];
 if(k==="laptop")return[["use","Per cosa lo userai?",[["web","Internet, posta e videochiamate"],["office","Ufficio e scuola"],["foto","Foto e video"],["game","Videogiochi"]]],["port","Lo porterai fuori casa?",[["y","Sì, deve essere leggero"],["n","No, resta quasi sempre a casa"]]],["big","Preferisci uno schermo grande?",[["y","Sì, ci vedo meglio in grande"],["n","Va bene normale"]]],budQ(k)];
 return[["pri","Cosa è più importante per te?",GC[k].sub.map((s,i)=>[String(i),s])],budQ(k)]}
function hScore(k,t,a){const S=Object.fromEntries(t.subs);let s=t.score*2-t.pr/400;
 if(k==="tv"){const ok=a.dist==="s"?t.in<50:a.dist==="m"?t.in>=50&&t.in<60:t.in>=60;s+=ok?8:-6;s+={tg:S["Smart TV"],film:S.Immagine*2+S.HDR,sport:S["Fluidità"]*2,game:S["Fluidità"]+S.Immagine}[a.use]||0;if(a.easy==="y")s+=(["Google TV","webOS"].includes(t.os)?4:0)+S["Smart TV"]}
 else if(k==="laptop"){s+={web:S.Batteria+(1000-t.pr)/100,office:S.Prestazioni+S.Batteria,foto:S.Schermo*2+S.Prestazioni,game:S.Prestazioni*3}[a.use]||0;if(a.port==="y")s+=S.Leggerezza*2+S.Batteria;if(a.big==="y")s+=/15/.test(t.sp.Schermo)?5:-2}
 else s+=(t.subs[+a.pri]||[0,0])[1]*3;return s}
function hWhy(k,t,a){const S=Object.fromEntries(t.subs),r=[];
 if(k==="tv"){r.push(`${t.in}": giusto per la tua distanza dal divano`);r.push({tg:`Smart TV ${f1(S["Smart TV"])}/10, semplice da usare`,film:`Immagine ${f1(S.Immagine)}/10 e ${t.hdr}`,sport:`Immagini fluide, ${t.hz} Hz`,game:`${t.hz} Hz e immagine ${f1(S.Immagine)}/10`}[a.use]);if(a.easy==="y")r.push(`Sistema ${t.os}, facile con il telecomando`)}
 else if(k==="laptop"){r.push({web:`Batteria ${f1(S.Batteria)}/10 e prezzo contenuto`,office:`Veloce e con buona batteria`,foto:`Schermo ${f1(S.Schermo)}/10`,game:`Prestazioni ${f1(S.Prestazioni)}/10`}[a.use]);if(a.port==="y")r.push(`Pesa ${t.sp.Peso}`);if(a.big==="y")r.push(`Schermo ${t.sp.Schermo}`)}
 else{const p=t.subs[+a.pri];if(p)r.push(`${p[0]}: ${f1(p[1])}/10`);const top2=t.subs.slice().sort((x,y)=>y[1]-x[1]).slice(0,2).map(x=>x[0].toLowerCase());r.push(`Il meglio: ${top2.join(" e ")}`)}
 r.push(`${t.pr} € ${suS(t)}`);return r.filter(Boolean)}
function hPage(k){if(HT.k!==k)HT={k,step:0,a:{}};const Q=hQs(k),nm=catName(k),act=k==="tv"?"tv":"categorie";
 if(HT.step<Q.length){const [key,q,o]=Q[HT.step];return top(act,`Ti aiutiamo a scegliere: ${nm}`,`Domanda ${HT.step+1} di ${Q.length}. Rispondi come ti viene, non serve essere esperti.`+guideAgg(k))+`<main class="g big-ui"><div class="wrap" style="max-width:720px"><div class="prog"><i style="width:${(HT.step+1)/Q.length*100}%"></i></div>
  <h2 style="margin-top:6px">${q}</h2><div class="opts">${o.map(([v,l])=>`<button class="opt" data-ht="${key}" data-v="${v}">${l}</button>`).join("")}</div>${HT.step?`<button class="btn ghost" data-hback style="margin-top:14px">Indietro</button>`:""}</div></main>`}
 const a=HT.a,lim=a.bud&&a.bud!=="any"?+a.bud:1e9,c=catItems(k).filter(t=>t.pr<=lim).map(t=>({t,s:hScore(k,t,a)})).sort((x,y)=>y.s-x.s).slice(0,3);
 if(!c.length)return top(act,"Nessun risultato","Con questo budget non troviamo nulla. Prova ad alzarlo.")+`<main class="g"><div class="wrap"><button class="btn" data-hrestart>Ricomincia</button></div></main>`;
 const R=["Il più adatto a te","Alternativa","Alternativa"];
 return top(act,`Ecco cosa ti consigliamo`,`I ${c.length} ${nm.toLowerCase()} più adatti alle tue risposte.`)+`<main class="g big-ui"><div class="wrap"><div class="pod">${c.map((x,i)=>`<div class="podc${i?"":" first"}" style="animation-delay:${i*.12}s"><span class="rib r${i}">${R[i]}</span><div class="rank">${i+1}°</div>${itemIll(k,x.t,i?110:130)}<h3>${esc(x.t.n)}</h3><div class="pp"><b>${x.t.pr} €</b></div><div class="whyb"><b>Perché te lo consigliamo</b><ul class="dl">${hWhy(k,x.t,a).map(y=>`<li class="s1">${esc(y)}</li>`).join("")}</ul></div><a class="btn${i?" ghost":""}" href="${itemHref(k,x.t)}" style="width:100%">Vedi i prezzi</a></div>`).join("")}</div>
 <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><button class="btn ghost" data-hrestart>Ricomincia</button><a class="btn ghost" href="${k==="tv"?"#tv":"#c-"+k}">Vedi tutti</a></div></div></main>`}

const CI={
 scan:'<svg viewBox="0 0 24 24" width="26" height="26"><path d="M3 8V5.5A2.5 2.5 0 0 1 5.5 3H8M16 3h2.5A2.5 2.5 0 0 1 21 5.5V8M21 16v2.5a2.5 2.5 0 0 1-2.5 2.5H16M8 21H5.5A2.5 2.5 0 0 1 3 18.5V16" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M7 8v8M10 8v8M13 8v8M17 8v8" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>',
 phone:'<svg viewBox="0 0 24 24" width="26" height="26"><rect x="6" y="1.5" width="12" height="21" rx="3.2" fill="#fff" opacity=".45"/><rect x="7.6" y="4.6" width="8.8" height="14.6" rx="1.4" fill="#fff"/><rect x="10" y="2.6" width="4" height="1" rx=".5" fill="#fff"/><path d="M7.6 14.5c2.8-2.6 5.6 1.8 8.8-1.5v4.8c0 .8-.6 1.4-1.4 1.4H9c-.8 0-1.4-.6-1.4-1.4z" fill="currentColor" opacity=".35"/></svg>',
 tv:'<svg viewBox="0 0 24 24" width="26" height="26"><rect x="1.5" y="3.5" width="21" height="14" rx="2.6" fill="#fff"/><rect x="3.4" y="5.4" width="17.2" height="10.2" rx="1.4" fill="currentColor" opacity=".3"/><path d="M5 13.5l4-4 3 3 2-2 5 3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><rect x="7" y="19.2" width="10" height="2.4" rx="1.2" fill="#fff" opacity=".6"/></svg>',
 deal:'<svg viewBox="0 0 24 24" width="26" height="26"><path d="M3 4.6V11c0 .6.2 1.1.7 1.5l8.6 8.6c.8.8 2 .8 2.8 0l6-6c.8-.8.8-2 0-2.8l-8.6-8.6c-.4-.4-1-.7-1.5-.7H4.6C3.7 3 3 3.7 3 4.6z" fill="#fff"/><circle cx="7.5" cy="7.5" r="1.7" fill="currentColor" opacity=".45"/><path d="M10.5 15.5l5-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity=".7"/><circle cx="11" cy="11" r="1.1" fill="currentColor" opacity=".7"/><circle cx="15" cy="15" r="1.1" fill="currentColor" opacity=".7"/></svg>',
 quiz:'<svg viewBox="0 0 24 24" width="26" height="26"><path d="M10 2.5l1.9 5.1 5.1 1.9-5.1 1.9L10 16.5l-1.9-5.1L3 9.5l5.1-1.9z" fill="#fff"/><path d="M18 13l1 2.6 2.6 1-2.6 1L18 20.2l-1-2.6-2.6-1 2.6-1z" fill="#fff" opacity=".7"/><circle cx="18.5" cy="4.5" r="1.4" fill="#fff" opacity=".55"/></svg>',
 timer:'<svg viewBox="0 0 24 24" width="26" height="26"><rect x="9" y="1" width="6" height="2.6" rx="1.3" fill="#fff" opacity=".7"/><circle cx="12" cy="13.5" r="8.5" fill="#fff"/><path d="M12 13.5V8.2A5.3 5.3 0 1 1 6.7 13.5z" fill="currentColor" opacity=".4"/><circle cx="12" cy="13.5" r="1.3" fill="currentColor" opacity=".7"/></svg>',
 sim:'<svg viewBox="0 0 24 24" width="26" height="26"><path d="M7 1.5h7.6l5.4 5.4V20a2.5 2.5 0 0 1-2.5 2.5h-10A2.5 2.5 0 0 1 5 20V4a2.5 2.5 0 0 1 2-2.5z" fill="#fff"/><rect x="8" y="10" width="8" height="8.6" rx="1.6" fill="currentColor" opacity=".35"/><path d="M12 10v8.6M8 14.3h8" stroke="#fff" stroke-width="1.2"/></svg>',
 gift:'<svg viewBox="0 0 24 24" width="26" height="26"><rect x="3" y="10" width="18" height="12" rx="2" fill="#fff"/><rect x="2" y="6.5" width="20" height="4.5" rx="1.6" fill="#fff" opacity=".7"/><rect x="10.6" y="6.5" width="2.8" height="15.5" fill="currentColor" opacity=".35"/><path d="M12 6.5C10 2 5.5 2.5 6.6 5.2 7.4 7 12 6.5 12 6.5zm0 0c2-4.5 6.5-4 5.4-1.3C16.6 7 12 6.5 12 6.5z" fill="#fff"/></svg>',
 grid:'<svg viewBox="0 0 24 24" width="26" height="26"><rect x="2.5" y="2.5" width="8.5" height="8.5" rx="2.6" fill="#fff"/><rect x="13" y="2.5" width="8.5" height="8.5" rx="4.25" fill="#fff" opacity=".6"/><rect x="2.5" y="13" width="8.5" height="8.5" rx="2.6" fill="#fff" opacity=".6"/><rect x="13" y="13" width="8.5" height="8.5" rx="2.6" fill="#fff"/></svg>',
 more:'<svg viewBox="0 0 24 24" width="26" height="26"><circle cx="5" cy="12" r="2.6" fill="#fff"/><circle cx="12" cy="12" r="2.6" fill="#fff" opacity=".75"/><circle cx="19" cy="12" r="2.6" fill="#fff" opacity=".5"/></svg>'};
const CIC={home:["#ff4d8d","#a03cff"],tv:["#2fa8ff","#3b4cff"],offerte:["#ff9b3d","#ff3d5a"],guida:["#b07bff","#5b3cff"],aste:["#1fd1c1","#1f7fd6"],sim:["#3ddc84","#0fa58f"],invita:["#ffcc4d","#ff6aa8"],categorie:["#ffd43d","#ff8a3d"],scan:["#ff7a59","#e5383b"],"":["#ffffff55","#ffffff22"]};

const CATN={phone:"Telefoni",tv:"TV"};Object.entries(GC).forEach(([k,c])=>CATN[k]=c.n);
const CATC={phone:["#ff4d8d","#a03cff"],tv:["#2fa8ff","#3b4cff"],watch:["#3ddc84","#0fa58f"],buds:["#ffb03d","#ff4d8d"],tablet:["#b07bff","#5b3cff"],laptop:["#1fd1c1","#1f7fd6"],console:["#ff6a3d","#ff3d5a"],robot:["#7ee0b8","#12b886"],monitor:["#5b8cff","#19c3b3"],caffe:["#c98a5a","#7a4a2a"],friggitrice:["#ff9b3d","#ff5a3d"],scopa:["#b07bff","#5b3cff"],lavatrice:["#2fa8ff","#19c3b3"],frigo:["#7ee0ff","#3f7bff"],lavastoviglie:["#19c3b3","#3f7bff"],clima:["#7ee0ff","#1f7fd6"],stampa:["#ffb03d","#ff4d8d"],foto:["#5b5bff","#1f1f2a"],casse:["#ff4d8d","#b06dff"]};
const ITEMS=[...P.map(p=>({k:"phone",id:p.id,n:p.n,b:p.b,pr:p.pr,h:"#p-"+p.id,ill:W=>ph(p,W),sub:`${p.r} GB · ${p.m} GB`})),
 ...TV.map(t=>({k:"tv",id:t.id,n:t.n,b:t.b,pr:t.pr,h:"#tv-"+t.id,ill:W=>tvIll(t,Math.round(W*1.25)),sub:`${t.in}" · ${t.pan}`})),
 ...Object.entries(GC).flatMap(([k,c])=>c.items.map(t=>({k,id:t.id,n:t.n,b:t.b,pr:t.pr,h:`#c-${k}--${t.id}`,ill:W=>gIll(k,t,W),sub:c.n})))];
{const pick=(k,n)=>ITEMS.filter(x=>x.k===k).sort(()=>rnd()-.5).slice(0,n);
 const dl=[...pick("phone",5),...pick("tv",2),...Object.keys(GC).flatMap(k=>pick(k,1))];
 DL=dl.map(p=>{const off=Math.round(10+rnd()*18);return{p,off,price:Math.round(p.pr*(1-off/100)),sold:Math.round(20+rnd()*75),shop:rnd()<.6?"Amazon":"eBay",end:Date.now()+Math.round((20+rnd()*600)*60000)}}).sort((a,b)=>a.end-b.end);
 const au=[...pick("phone",6),...pick("tv",2),...Object.keys(GC).flatMap(k=>pick(k,1))];
 AU=au.map(p=>{const c=CONDS[Math.floor(rnd()*3)];const val=c==="Nuovo"?p.pr:Math.round(p.pr*(c==="Usato"?.6:.72));const bids=1+Math.floor(rnd()*28);return{p,c,bids,bid:Math.round(val*(.35+rnd()*.45)),end:Date.now()+Math.round((5+rnd()*rnd()*600)*60000)}}).sort((a,b)=>a.end-b.end)}
const kchips=L=>{const ks=Object.keys(CATN).filter(k=>L.some(x=>x.p.k===k));return `<div class="chips kch">${[["all","Tutte"],...ks.map(k=>[k,CATN[k]])].map(([k,l])=>`<button class="chip" data-ofk="${k}" aria-pressed="${OFK===k}">${l}</button>`).join("")}</div>`};
const dcard=d=>{const c=CATC[d.p.k]||CATC.phone;return `<a class="dc" href="${d.p.h}" style="--c1:${c[0]};--c2:${c[1]}"><span class="dct"><span class="dcill">${d.p.ill(70)}</span><span class="dci"><span class="cond hotc">-${d.off}%</span><b>${esc(d.p.n)}</b><span class="st">${CATN[d.p.k]} · ${esc(d.p.sub)}</span></span></span><span class="dcb"><span class="cd st" data-end="${d.end}"></span><span class="dp"><s>${d.p.pr} €</s> <b>${d.price} €</b></span></span></a>`};
let BUD=400;
function budW(){const bins=[];for(let x=150;x<2000;x+=x<800?50:100)bins.push([x,P.filter(p=>p.pr>=x&&p.pr<x+(x<800?50:100)).length]);const mx=Math.max(...bins.map(b=>b[1]),1);
 return `<div class="bud"><button class="budcta" data-budgo><span><b id="budv"></b><small id="budn"></small></span><i>›</i></button>
 <div class="hist2"><div class="bins">${bins.map(([x,n])=>`<i data-lo="${x}" style="height:${14+n/mx*86}%"></i>`).join("")}</div><input type="range" id="budr" min="150" max="2000" step="10" value="${BUD}" aria-label="Quanto vuoi spendere"></div>
 <div class="budl"><span>150 €</span><span>2.000 € e oltre</span></div></div>`}
function updBud(){const r=$("budr");if(!r)return;const L=P.filter(p=>p.pr<=BUD),b=L.slice().sort((x,y)=>y.score-x.score)[0];const CL=ICE.list.telefoni,cx=CL&&CL.np>=CL.length*.3?CL.filter(t=>t.f&&t.f.pr<=BUD).length:0;
 const CC=iceCatsGet(),cc=CC&&CC.find(x=>x.k==="telefoni"),pri=CL&&CL.np>=CL.length*.3;
 $("budv").textContent=`Fino a ${BUD} €`;$("budn").textContent=pri||L.length?"Vedi i telefoni":cc?"Vedi tutti i telefoni":"Nessun telefono a questa cifra";
 document.querySelectorAll(".bins i").forEach(i=>i.classList.toggle("in",+i.dataset.lo<BUD));
 const bb=$("budb");if(b){bb.href="#p-"+b.id;bb.innerHTML=`${ph(b,40)}<span><small>Il migliore fino a ${BUD} €</small><b>${esc(b.n)}</b><em>KQ ${f1(b.score)} · ${b.pr} €</em></span><i>›</i>`}else{bb.removeAttribute("href");bb.innerHTML="<span><b>Nessun telefono a questa cifra</b></span>"}}

let YRS=3;
const ret=p=>p.b==="Apple"?[.6,.48]:p.b==="Samsung"?(/Galaxy S/.test(p.n)?[.45,.33]:[.35,.22]):p.b==="Google"?[.38,.27]:[.32,.2];
P.forEach(p=>{const r=ret(p);p.res2=Math.round(p.pr*r[0]);p.res3=Math.round(p.pr*r[1]);p.cm2=Math.round((p.pr-p.res2)/24*10)/10;p.cm3=Math.round((p.pr-p.res3)/36*10)/10});
const eur=v=>String(v).replace(".",",");
function mineBox(p){const c=MINE.find(x=>x.id===MY),opts=DETFAM&&!c?MINE.filter(x=>x.b===DETFAM):MINE;
 const sel=`<select id="mysel" aria-label="Il tuo telefono"><option value="">${c?"Cambia telefono":"Scegli il tuo telefono attuale"}</option>${opts.map(x=>`<option value="${x.id}"${x.id===MY?" selected":""}>${esc(x.n)}</option>`).join("")}</select>`;
 if(!c)return `<p class="st" style="margin-top:0">${DETFAM==="Apple"?"Hai un iPhone: dicci quale. Dal sito Apple non fa leggere il modello, l'app KualPhone lo riconosce da sola.":"Non siamo riusciti a riconoscerlo da qui: sceglilo una volta e lo ricordiamo. L'app KualPhone lo riconosce da sola."}</p>${sel}`;
 const head=`<div class="det">${ph(MINE.find(x=>x.id===c.id)&&byId[c.id]?byId[c.id]:{wd:72,h:150,b:c.b},44)}<div><small>${MYAUTO?"Riconosciuto in automatico":"Il tuo telefono"}</small><b>${esc(c.n)}</b></div></div>`;
 if(c.id===p.id)return `${head}<p class="ok" style="margin:12px 0 0">È il telefono che hai già.</p><details class="chg"><summary>Non è il tuo telefono?</summary>${sel}</details>`;
 const db=Math.round((p.bat-c.bat)/c.bat*100),dw=p.w-c.w,dp=p.perf-c.perf,dc=p.cam-c.cam,g=p.score-c.score;
 const L=[[`Batteria ${db>=0?"+":""}${db}%`,db>=10?1:db<=-10?-1:0],[`Peso ${dw>=0?"+":""}${dw} g`,dw<=-10?1:dw>=15?-1:0],[`Velocità ${dp>0?"più alta":dp<0?"più bassa":"uguale"}`,Math.sign(dp)],[`Fotocamera ${dc>0?"migliore":dc<0?"peggiore":"simile"}`,Math.sign(dc)],[`Aggiornamenti fino al ${p.upd} (il tuo: ${c.upd})`,p.upd>c.upd?1:0]];
 const v=c.upd<2026?["Ti conviene cambiare","Il tuo non riceve più aggiornamenti di sicurezza.",1]:g>=.8?["Ti conviene cambiare",`Il salto è netto: KQ ${f1(p.score)} contro ${f1(c.score)}.`,1]:g>0?["Miglioramento piccolo",`KQ ${f1(p.score)} contro ${f1(c.score)}: valuta se vale la spesa.`,0]:["Non ti conviene cambiare",`Il tuo è già allo stesso livello (KQ ${f1(c.score)} contro ${f1(p.score)}).`,-1];
 return `${head}<div class="verd v${v[2]}"><b>${v[0]}</b><span>${v[1]}</span></div><ul class="dl">${L.map(([t,s])=>`<li class="s${s}">${t}</li>`).join("")}</ul><details class="chg"><summary>Non è il tuo telefono?</summary>${sel}</details>`}
const ret4=p=>p.b==="Apple"?[.75,.6,.35]:p.b==="Samsung"?(/Galaxy S/.test(p.n)?[.62,.45,.2]:[.55,.35,.12]):p.b==="Google"?[.55,.38,.15]:[.5,.32,.1];
P.forEach(p=>{p.res2=Math.round(p.pr*ret4(p)[1])});
function costBox(p){const r=ret4(p),v=r.map(x=>Math.round(p.pr*x)),m2=Math.max(1,Math.round((p.pr-v[1])/24)),m4=Math.max(1,Math.round((p.pr-v[2])/48)),keep=r[1]>=.45;
 return `<p style="margin-top:0">Usandolo e poi rivendendolo, ti costa davvero:</p>
 <div class="cxm"><div><b>${m2} €</b><small>al mese<br>se lo tieni 2 anni</small></div><div><b>${m4} €</b><small>al mese<br>se lo tieni 4 anni</small></div></div>
 <p class="st" style="margin:12px 0 4px">Quanto puoi recuperare rivendendolo:</p>
 <div class="cxr">${[1,2,4].map((y,i)=>`<span>Dopo ${y} ${y>1?"anni":"anno"} <b>~${v[i]} €</b></span>`).join("")}</div>
 <p class="${keep?"ok":"st"}" style="margin:10px 0 0">${keep?"Tiene bene il valore nel tempo.":"Più lo tieni, meno ti costa al mese."}</p><p class="st" style="margin:4px 0 0">Stima sul prezzo di lancio, dall'andamento dell'usato per marca.</p>`}
function updRate(){const o=$("rres");if(!o)return;const r=+$("rR").value||0,m=+$("rM").value||0,a=+$("rA").value||0,tot=Math.round(a+r*m),pr=+o.dataset.pr,d=tot-pr;
 o.innerHTML=d>0?`A rate paghi <b>${tot} €</b>: <b class="bad">${d} € in più</b> che comprarlo qui a ${pr} € con una SIM separata.`:`A rate paghi ${tot} €: <b class="ok">${-d} € in meno</b>, l'offerta dell'operatore conviene.`}
function realBox(p){const h=Math.round((p.bat/880+(p.perf>8?-.4:.3))*60),hh=Math.floor(h/60),mm=h%60;
 return `<span class="tag" style="background:var(--deal);color:#fff">Anteprima</span><div class="opr"><span>Schermo acceso, media al giorno</span><b>${hh} h ${mm} min</b></div><div class="opr"><span>Batteria dopo 1 anno</span><b>${p.bat>5500?93:90}%</b></div><div class="opr"><span>Si scalda giocando</span><b>${p.perf>=9?"Un po'":"Poco"}</b></div><div class="opr"><span>Ricarica 0-100%</span><b>${Math.round(5800/p.ch+22)} min</b></div>
 <p class="st" style="margin:10px 0 0">Dati di esempio. Con l'app KualPhone, chi ha questo telefono li condividerà in modo anonimo, se lo autorizza: misure vere degli utenti italiani, non di laboratorio.</p>`}
let SIMF="all",SIMS="price";
// Offerte degli altri operatori, controllate a mano (SIMV = giorno del controllo). Dopo "fino", o dopo 45 giorni dal controllo, spariscono da sole.
// gb 9999 = illimitati. Nessun link di affiliazione: porta al sito ufficiale.
const SIMV="2026-12-21";
const SIMU={Iliad:"https://www.iliad.it/",Fastweb:"https://www.fastweb.it/adsl-fibra-ottica/fastweb-mobile/",Vodafone:"https://www.vodafone.it/",TIM:"https://www.tim.it/",WindTre:"https://www.windtre.it/","Very Mobile":"https://verymobile.it/","ho. Mobile":"https://www.ho-mobile.it/","Kena Mobile":"https://www.kenamobile.it/",PosteMobile:"https://www.postemobile.it/",CoopVoce:"https://www.coopvoce.it/",Optima:"https://shop.optimaitalia.com/"};
// Loghi ufficiali: l'icona che ogni operatore pubblica sul proprio sito (se non si carica resta l'iniziale).
const SIMLOGO={Iliad:"iliad.it",Fastweb:"fastweb.it",Vodafone:"vodafone.it",TIM:"tim.it",WindTre:"windtre.it","Very Mobile":"verymobile.it","ho. Mobile":"ho-mobile.it",PosteMobile:"poste.it",CoopVoce:"coopvoce.it",Optima:"optimaitalia.com","Lyca Mobile":"lycamobile.it"};
const SIMC={Iliad:["#e3172f","#8e0f1f"],Fastweb:["#e0a800","#b35c00"],Vodafone:["#e60000","#9c0d38"],TIM:["#0b4ea2","#1b86d1"],WindTre:["#f26522","#6a2c91"],"Very Mobile":["#0f9d58","#0b6e8a"],"ho. Mobile":["#6d2bd9","#b5179e"],"Kena Mobile":["#e85d04","#c9184a"],PosteMobile:["#1f3c88","#3a6ea5"],CoopVoce:["#d00000","#e85d04"],Optima:["#00897b","#1565c0"],"Lyca Mobile":["#1d4e89","#00a6a6"]};
const SIMX=[
{op:"Iliad",n:"Top 250",u:"https://www.iliad.it/offerta-iliad-top250-999.html",v:9.99,gb:250,g5:1,sms:"ill",att:"SIM 9,99 €",chi:"Per tutti",fino:"2027-01-21"},
{op:"Iliad",n:"Giga 150",u:"https://www.iliad.it/offerta-iliad-giga150-799.html",v:7.99,gb:150,sms:"ill",att:"Attivazione 9,99 €",chi:"Per tutti"},
{op:"Fastweb",n:"Mobile Start",u:"https://www.fastweb.it/adsl-fibra-ottica/fastweb-mobile-start/",v:9.95,gb:150,g5:1,sms:200,att:"SIM 10 €",chi:"Vedi condizioni sul sito"},
{op:"Fastweb",n:"Mobile Pro",u:"https://www.fastweb.it/adsl-fibra-ottica/fastweb-mobile-pro/",v:11.95,gb:250,g5:1,chi:"Vedi condizioni sul sito"},
{op:"Fastweb",n:"Mobile Ultra",u:"https://www.fastweb.it/adsl-fibra-ottica/fastweb-mobile-ultra/",v:19.95,gb:9999,g5:1,chi:"Vedi condizioni sul sito"},
{op:"Vodafone",n:"Mobile Start",u:"https://privati.vodafone.it/mobile/passa-a-vodafone-adv",v:9.95,gb:150,g5:1,sms:200,att:"Attivazione 10 €",chi:"Nuovo numero o portabilità"},
{op:"Vodafone",n:"Mobile Pro",u:"https://privati.vodafone.it/mobile/passa-a-vodafone-adv",v:11.95,gb:250,g5:1,sms:200,att:"Attivazione 10 €",chi:"Nuovo numero o portabilità"},
{op:"TIM",n:"Supreme GPRO",u:"https://www.tim.it/fisso-e-mobile/mobile/passa-a-tim",v:5.99,gb:300,g5:1,sms:200,att:"Online primo mese e attivazione gratis",chi:"Se arrivi da Iliad, Sky, Coop e altri virtuali"},
{op:"TIM",n:"Power Supreme",u:"https://www.tim.it/fisso-e-mobile/mobile/passa-a-tim",v:7.99,gb:300,g5:1,sms:200,att:"Online primo mese e attivazione gratis",chi:"Se arrivi da WindTre o Very"},
{op:"WindTre",n:"250 GB",v:6.99,gb:250,g5:1,att:"Attivazione gratis",chi:"Vedi condizioni sul sito",u:"https://www.windtre.it/passa-a-windtre-offerte-cambio-operatore"},
{op:"Very Mobile",n:"Very 4,99",u:"https://verymobile.it/passa-a-very",v:4.99,gb:100,g5:1,sms:200,att:"Attivazione 0,99 €",chi:"Se porti il numero da Iliad, CoopVoce, PosteMobile e altri virtuali",fino:"2027-01-14"},
{op:"Very Mobile",n:"Very 6,99",u:"https://verymobile.it/offerte/very-699",v:6.99,gb:200,g5:1,att:"Attivazione 0,99 €. Giga illimitati per 3 mesi",chi:"Se porti il numero da un altro operatore",fino:"2027-01-14"},
{op:"ho. Mobile",n:"ho. 150 GB",u:"https://www.ho-mobile.it/offerta-6-95-150-mnp",v:6.95,gb:150,g5:1,sms:200,att:"Costo iniziale da 2,99 €",chi:"Se porti il numero; il prezzo iniziale cambia per operatore",fino:"2026-12-31"},
{op:"Kena Mobile",n:"200 GB Limited",u:"https://www.kenamobile.it/prodotto/499-200-gb-limited-edition-5g/",v:4.99,gb:200,g5:1,sms:200,att:"SIM e attivazione gratis",chi:"Se porti il numero da Iliad, CoopVoce, Sky e altri virtuali",fino:"2026-12-28"},
{op:"Kena Mobile",n:"200 GB Promo",u:"https://www.kenamobile.it/prodotto/599-200gb-promo-5g/",v:5.99,gb:200,g5:1,sms:200,att:"SIM e attivazione gratis. 300 GB con ricarica automatica",chi:"Nuovo numero o portabilità (non da TIM, Vodafone, WindTre, Very)",fino:"2026-12-28"},
{op:"PosteMobile",n:"Creami Extra WOW 160",u:"https://www.postemobile.it/creami-extra-wow-160-special",v:4.99,gb:160,sms:"ill",att:"5G: controlla le condizioni",chi:"Se porti il numero da operatori selezionati",fino:"2026-12-30"},
{op:"CoopVoce",n:"Smart 30",u:"https://www.coopvoce.it/portale/offerte/smart-30.html",v:4.90,gb:30,sms:200,chi:"Vedi condizioni sul sito"},
{op:"CoopVoce",n:"Turbo 200",u:"https://www.coopvoce.it/portale/offerte/turbo-200.html",v:7.90,gb:200,g5:1,sms:200,chi:"Vedi condizioni sul sito"},
{op:"Optima",n:"Super Mobile Smart",u:"https://shop.optimaitalia.com/prodotto/optima-super-mobile-smart/",v:4.95,gb:100,sms:200,att:"SIM 9,90 € online",chi:"Per tutti"}];
function simExtra(){const oggi=new Date().toISOString().slice(0,10);if((Date.now()-new Date(SIMV))/864e5>45)return[];
 return SIMX.filter(o=>!o.fino||o.fino>=oggi).map(o=>({...o,mese:o.v,mesi:1,minIll:true,smsIll:o.sms==="ill",u:o.u||SIMU[o.op],uff:1,port:/porti il numero|arrivi da/i.test(o.chi),intl:false,ro:0,imin:0,esim:false}))}
let SIMOP="all";
// Legge cosa offre ogni tariffa dalla descrizione dell'operatore (feed Awin).
function simParse(x){const d=String(x.d||""),lo=d.toLowerCase(),num=r=>{const m=d.match(r);return m?+m[1].replace(",","."):0};
 const gb=num(/(\d+)\s*GB(?! di dati in roaming)(?:\s+in\s+5G)?\s+a\s/i)||num(/\+\s*(\d+)\s*GB/i),ro=num(/(\d+)\s*GB di dati in roaming/i),mesi=/per\s*3\s*mesi/i.test(d)?3:1;
 const minIll=/minuti( e sms)? (nazionali )?illimitati|illimitati minuti nazionali|minuti illimitati/i.test(d),smsIll=/minuti e sms (nazionali )?illimitati/i.test(lo);
 const intl=/internazional|turchia|nigeria|cina|pakistan/i.test(d),port=/solo portabilit/i.test(d),g5=/\b5G\b/i.test(d),esim=/esim/i.test(d);
 const im=d.match(/(\d+)\s*Minuti\s*(?:Internazionali|verso paesi|verso la Cina|verso Turchia)/i);
 return {...x,gb,ro,mesi,mese:Math.round(x.v/mesi*100)/100,minIll,smsIll,intl,port,g5,esim,imin:im?+im[1]:0}}
const SIMFIL=[["all","Tutte"],["giga","Tanti giga (200+)"],["g5","5G"],["new","Nuovo numero"],["port","Porto il mio numero"],["intl","Chiamate all'estero"]];
function simReal(){const A=((window.KP_SIM&&window.KP_SIM.o)||[]).map(simParse).concat(simExtra());if(!A.length)return"";
 const ops=[...Object.keys(SIMU),"Lyca Mobile"].filter(n=>A.some(o=>o.op===n));
 let L=A.filter(o=>(SIMOP==="all"||o.op===SIMOP)&&(SIMF==="all"||(SIMF==="giga"&&o.gb>=200)||(SIMF==="g5"&&o.g5)||(SIMF==="new"&&!o.port)||(SIMF==="port"&&o.port)||(SIMF==="intl"&&o.intl)));
 L=L.slice().sort((a,b)=>SIMS==="gb"?b.gb-a.gb||a.mese-b.mese:SIMS==="eur"?((a.gb?a.mese/a.gb:99)-(b.gb?b.mese/b.gb:99)):a.mese-b.mese);
 // nella vista "Tutti" un operatore con decine di tariffe non deve coprire gli altri
 if(SIMOP==="all"&&SIMF!=="intl"){let n=0;L=L.filter(o=>o.op!=="Lyca Mobile"||++n<=3)}
 const d=v=>v.split("-").reverse().join("/"),eur=v=>v.toFixed(2).replace(".",",");
 const pill=(ic,t)=>`<span class="sp2">${ic} ${t}</span>`,chip=(k,l,cur,v)=>`<button class="chip" data-${k}="${v}" aria-pressed="${cur===v}">${l}</button>`;
 const sel=(k,l,cur,voci)=>`<label>${l}<select data-simsel="${k}">${voci.map(([v,t])=>`<option value="${esc(v)}"${cur===v?" selected":""}>${esc(t)}</option>`).join("")}</select></label>`;
 return `<div class="simbar">${sel("op","Operatore",SIMOP,[["all","Tutti"],...ops.map(n=>[n,n])])}${sel("f","Mostra",SIMF,SIMFIL)}${sel("s","Ordina per",SIMS,[["price","Prezzo"],["gb","Più giga"],["eur","€ per giga"]])}</div>
 <p class="st" style="margin:10px 0 14px">${L.length} offerte di ${new Set(L.map(o=>o.op)).size} ${new Set(L.map(o=>o.op)).size===1?"operatore":"operatori"} · controllate il ${d(SIMV)}</p>
 <div class="simg">${L.map(o=>{const [c1,c2]=SIMC[o.op]||["#7b4dff","#2fa8ff"];return `<article class="simk" style="--c1:${c1};--c2:${c2}">
 <div class="simh"><span class="simi" aria-hidden="true">${esc(o.op[0].toUpperCase())}${SIMLOGO[o.op]?`<img src="https://www.google.com/s2/favicons?domain=${SIMLOGO[o.op]}&sz=128" alt="" width="44" height="44" loading="lazy" referrerpolicy="no-referrer">`:""}</span><div><b>${esc(o.op)}</b><span>${esc(o.n)}</span></div></div>
 <div class="simm"><div class="simgb">${o.gb===9999?`<b style="font-size:28px">Illimitati</b><small>Giga${o.g5?" in 5G":""}</small>`:o.gb?`<b>${o.gb}</b><small>GB${o.g5?" in 5G":""}</small>`:`<b style="font-size:26px">Chiamate</b><small>all'estero</small>`}</div><div class="simp"><b>${eur(o.mese)} €</b><small>al mese${o.mesi>1?` (${eur(o.v)} € ogni ${o.mesi} mesi)`:""}</small></div></div>
 <div class="simf">${[o.minIll&&pill("📞","Minuti illimitati"),o.smsIll?pill("✉️","SMS illimitati"):o.sms&&pill("✉️",o.sms+" SMS"),o.ro&&pill("🇪🇺",o.ro+" GB in UE"),o.imin&&pill("🌍",o.imin+" min estero"),o.esim&&pill("📲","Anche eSIM")].filter(Boolean).join("")}</div>
 ${o.chi||o.port?`<p class="simw">👤 ${esc(o.chi||"Solo se porti il tuo numero")}${o.att?`<br>💳 ${esc(o.att)}`:""}${o.fino?`<br>⏳ Fino al ${d(o.fino)}`:""}</p>`:""}
 <a class="btn" href="${esc(o.u)}" target="_blank" rel="noopener nofollow${o.uff?"":" sponsored"}" style="width:100%;margin-top:12px">${o.uff?"Vai al sito ufficiale":"Vedi l'offerta"}</a></article>`}).join("")||`<p class="empty">Nessuna offerta con questo filtro.</p>`}</div>
 <p class="note">Prezzi e condizioni possono cambiare: controlla sul sito dell'operatore prima di attivare.</p>`}
// riassunto e domande frequenti: calcolati sulle offerte mostrate, mai scritti a mano
function simTop(){const A=((window.KP_SIM&&window.KP_SIM.o)||[]).map(simParse).concat(simExtra()).filter(o=>o.gb);if(!A.length)return["",""];
 const eur=v=>v.toFixed(2).replace(".",",")+" €",gb=o=>o.gb===9999?"giga illimitati":o.gb+" GB",min=f=>A.filter(f).sort((a,b)=>a.mese-b.mese||b.gb-a.gb)[0];
 const P=[["Sotto i 6 €, più giga",A.filter(o=>o.mese<6).sort((a,b)=>b.gb-a.gb||a.mese-b.mese)[0]],["Senza cambiare da un operatore preciso",min(o=>!o.port&&o.gb>=100)],["La meno cara con almeno 200 GB",min(o=>o.gb>=200)]].filter(x=>x[1]);
 const frase=o=>`${o.op} ${o.n}: ${gb(o)} a ${eur(o.mese)} al mese`;
 const box=`<div class="simtop">${P.map(([t,o])=>`<div><span class="st">${t}</span><b>${esc(o.op)} · ${eur(o.mese)}</b><span>${esc(o.n)}, ${gb(o)}</span></div>`).join("")}</div>`;
 const faq=[["Qual è la SIM più economica con almeno 100 GB?",frase(min(o=>o.gb>=100))+". "+(min(o=>o.gb>=100).chi||"")],
  ["Cosa serve per cambiare operatore tenendo il numero?","Un documento, il codice fiscale, il numero da trasferire e la SIM attuale con il suo codice seriale (ICCID). La richiesta si fa al nuovo operatore, non a quello vecchio."],
  ["Il credito rimasto si perde?","Con la portabilità puoi chiedere il trasferimento del credito residuo: di solito c'è un piccolo costo e non valgono i bonus in omaggio."],
  ["Perché alcune offerte non sono per tutti?","Molti prezzi bassi valgono solo se arrivi da certi operatori: sotto ogni offerta c'è scritto chi può attivarla."]];
 return[box,`<h2 style="margin-top:24px">Domande sulle SIM</h2>${faqH(faq)}`]}
// eSIM da viaggio Simbye (Awin 107814, approvato 23/12/2026). Prezzi letti a mano dal sito ufficiale il giorno ESIMV:
// dopo 45 giorni i prezzi spariscono da soli e resta solo il link. min = piano da 1 GB per 7 giorni, m5 = 5 GB per 30 giorni.
const ESIMV="2026-12-23";
const ESIMX=[["🇺🇸","Stati Uniti, Canada e Messico","esim-north-america",5.95,17.95],["🇬🇧","Regno Unito","uk-data-esim",1.95,6.95],["🇹🇷","Turchia","esim-turkey",1.95,6.95],["🇯🇵","Giappone","esim-japan",1.95,7.95],["🇪🇺","Europa, 38 paesi","europe-data-esim",4.95,9.95]];
const ESIML=h=>"https://www.awin1.com/cread.php?awinmid=107814&awinaffid=3180851&ued="+encodeURIComponent("https://simbye.com/it/products/"+h);
const esimOk=()=>(Date.now()-new Date(ESIMV))/864e5<=45;
// striscia verso la pagina eSIM: in cima alla home e alla pagina SIM
const esimBan=()=>`<a class="budb budm esb" href="#esim"><span class="esi" aria-hidden="true">✈️</span><span><small>Abbiamo anche le eSIM</small><b>Internet in viaggio</b>${esimOk()?`<em>da ${Math.min(...ESIMX.map(x=>x[3])).toFixed(2).replace(".",",")} €</em>`:""}</span><i>›</i></a>`;
function esimPage(){return top("sim","eSIM per viaggiare","Internet all'estero, pronto prima di partire.")+`<main class="g"><div class="wrap" style="max-width:860px"><span data-meta="eSIM da viaggio per Stati Uniti, Regno Unito, Turchia, Giappone ed Europa: giga, durata e prezzo a confronto." hidden></span>${esimBox(1)}
 ${faqH([["Che cos'è una eSIM?","È una SIM digitale: non c'è una scheda da inserire, si installa sul telefono con un link o un codice QR."],["Come arriva la eSIM?","Per email, dopo l'acquisto sul sito del venditore. La installi con il Wi-Fi prima di partire."],["Perdo il mio numero italiano?","No. La tua SIM resta nel telefono e il tuo numero resta attivo."],["Quando iniziano i giorni?","Dalla prima connessione a una rete del paese scelto."]])}
 <p style="margin:18px 0 0"><a class="btn ghost" href="#sim">Vedi le offerte SIM</a></p></div></main>`}
function esimBox(pag){const ok=esimOk(),e=v=>v.toFixed(2).replace(".",",")+" €";
 return `<div class="box" style="margin-top:${pag?0:24}px">${pag?"":`<h2 style="margin-top:0">eSIM per viaggiare</h2>`}<p class="st" style="margin:${pag?0:-6}px 0 10px">Internet all'estero senza cambiare SIM: la installi prima di partire e il tuo numero resta attivo.</p>
 ${ESIMX.map(([b,n,h,min,m5])=>`<div class="offer"><span><b>${b} <span>${n}</span></b>${ok?`<br><span class="st">1 GB per 7 giorni: ${e(min)}</span><br><span class="st">5 GB per 30 giorni: ${e(m5)}</span>`:""}</span><span></span><a class="btn ghost" href="${esc(ESIML(h))}" target="_blank" rel="noopener sponsored nofollow" style="padding:9px 14px">Vedi</a></div>`).join("")}
 <p class="st" style="margin:10px 0 0">Nei paesi dell'Unione Europea di solito basta la tua SIM italiana. Il telefono deve essere compatibile con le eSIM. Solo internet, senza chiamate né SMS.</p>
 <p class="st" style="margin:8px 0 0">Venduta da Simbye.${ok?` <span>Prezzi controllati il ${ESIMV.split("-").reverse().join("/")}.</span>`:""} <span>Se compri da questi link riceviamo una commissione, senza costi in più per te.</span></p></div>`}
function simPage(){const [box,faq]=simTop();
 return top("sim","Offerte SIM ed eSIM","Iliad, Fastweb, TIM, Vodafone, WindTre, Very, ho., Kena, PosteMobile, CoopVoce, Optima e Lyca: giga, prezzo e chi può averle.")+`<main class="g"><div class="wrap">${esimBan("m")}${box}${simReal()||`<p class="empty">Offerte in aggiornamento, torna tra poco.</p>`}${esimBox()}${faq}</div></main>`}

const ILL={test:`<svg viewBox="0 0 64 64" width="62" height="62"><rect x="16" y="6" width="30" height="52" rx="7" fill="#fff"/><rect x="19" y="11" width="24" height="40" rx="4" fill="#efe7ff"/><circle cx="31" cy="31" r="10" fill="#7b4dff"/><path d="M26 31l4 4 7-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M52 10l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffe066"/><circle cx="10" cy="46" r="3" fill="#ffe066"/></svg>`,
bolt:`<svg viewBox="0 0 64 64" width="62" height="62"><circle cx="30" cy="32" r="23" fill="#fff" opacity=".22"/><path d="M34 5L15 36h13l-4 23 21-33H33z" fill="#ffe066" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><g transform="translate(41 38) rotate(-12)"><rect width="19" height="15" rx="4" fill="#fff"/><text x="9.5" y="11.5" text-anchor="middle" font-size="11" font-weight="800" fill="#ff4d8d" font-family="sans-serif">%</text></g></svg>`,
gavel:`<svg viewBox="0 0 64 64" width="62" height="62"><g transform="rotate(-35 32 30)"><rect x="18" y="12" width="26" height="12" rx="3" fill="#ffd27a"/><rect x="15" y="9" width="6" height="18" rx="2" fill="#fff"/><rect x="41" y="9" width="6" height="18" rx="2" fill="#fff"/><rect x="29" y="24" width="5" height="26" rx="2.5" fill="#fff"/></g><rect x="8" y="51" width="32" height="7" rx="3" fill="#fff" opacity=".9"/><path d="M47 43c3 2 5 5 5 9M52 38c4 3 7 8 7 14" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".85"/></svg>`,
sim:`<svg viewBox="0 0 64 64" width="62" height="62"><path d="M16 8h22l12 12v36a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3V11a3 3 0 0 1 3-3z" fill="#fff"/><rect x="20" y="28" width="22" height="19" rx="3" fill="#ffd27a"/><path d="M20 34h22M20 41h22M31 28v19" stroke="#e0a400" stroke-width="1.5"/><path d="M47 5a13 13 0 0 1 11 11M45 11a7 7 0 0 1 7 6" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>`};
const FAV=new Set(),ALERTS=[],REV={};let revOpen=false;
const GCID="909858069582-6ug0d1m2dnu0kbu946qt82di5lk4e8t9.apps.googleusercontent.com";
const api=(u,o={})=>fetch("/api/"+u,{credentials:"same-origin",...o,headers:{"content-type":"application/json",...(o.headers||{})}}).then(r=>r.json().then(j=>(j.__s=r.status,j))).catch(()=>({__s:0}));
const fk=id=>"telefono:"+id;
function nameOf(k){const [c,id]=String(k).split(":");if(c==="telefono"){const p=byId[id];return p&&{n:p.n,h:"#p-"+id,pr:p.pr}}
 if(c==="tv"){const t=tvById[id];return t&&{n:t.n,h:"#tv-"+id,pr:t.pr}}
 const g=GC[c],t=g&&g.items.find(x=>x.id===id);return t&&{n:t.n,h:"#c-"+c+"--"+id,pr:t.pr}}
function setMe(j){if(!j||!j.user)return false;USER=j.user.nome||"Tu";FAV.clear();(j.preferiti||[]).forEach(k=>{if(k.startsWith("telefono:"))FAV.add(k.slice(9))});ALERTS.length=0;(j.avvisi||[]).forEach(a=>ALERTS.push({k:a.k,v:a.v}));return true}
let PEND=null;
function gsi(){return new Promise((ok,ko)=>{if(window.google&&google.accounts)return ok();const sc=document.createElement("script");sc.src="https://accounts.google.com/gsi/client";sc.async=true;sc.onload=()=>ok();sc.onerror=ko;document.head.appendChild(sc)})}
async function onCred(r){const j=await api("login",{method:"POST",body:JSON.stringify({credential:r.credential})});
 if(j.__s!==200){toast("Accesso non riuscito, riprova");return}
 closeLogin();setMe(await api("me"));toast("Accesso fatto: ciao "+USER);
 if(PEND&&PEND.v){await api("avvisi",{method:"POST",body:JSON.stringify({k:PEND.k,v:PEND.v})});ALERTS.unshift({k:PEND.k,v:+PEND.v});toast("Accesso fatto, avviso salvato")}
 PEND=null;render(true)}
function closeLogin(){const m=$("lgm");if(m)m.remove()}
async function openLogin(p){PEND=p||null;closeLogin();
 const m=document.createElement("div");m.id="lgm";m.className="lgm";m.innerHTML=`<div class="lgb" role="dialog" aria-label="Accedi"><b style="font-size:19px">Accedi a KualPhone</b><p class="st" style="margin:6px 0 14px">Con il tuo account Google, senza password. Salviamo solo nome ed email per preferiti, avvisi e opinioni.</p><div id="gbtn" style="min-height:44px;display:flex;justify-content:center"></div><button class="btn ghost" data-lgx style="margin-top:12px;width:100%">Annulla</button></div>`;document.body.appendChild(m);
 try{await gsi();google.accounts.id.initialize({client_id:GCID,callback:onCred,ux_mode:"popup",use_fedcm_for_prompt:true});google.accounts.id.renderButton($("gbtn"),{theme:"filled_blue",size:"large",shape:"pill",text:"continue_with",locale:"it",width:260})}
 catch(x){$("gbtn").innerHTML='<p class="st">Google non risponde: controlla la connessione e riprova.</p>'}}
function loadRev(id){if(REV[id]!==undefined)return;REV[id]=[];api("opinioni?k="+encodeURIComponent(fk(id))).then(j=>{if(j.l&&j.l.length){REV[id]=j.l;if(R().slice(2)===id)render(true)}})}
const now=window.KP_PREZZI&&window.KP_PREZZI.agg?new Date(window.KP_PREZZI.agg):new Date(),UPT=String(now.getHours()).padStart(2,"0")+":"+String(Math.floor(now.getMinutes()/15)*15).padStart(2,"0");
const SURL={Amazon:"https://www.amazon.it/s?k=",eBay:"https://www.ebay.it/sch/i.html?_nkw=",MediaWorld:"https://www.mediaworld.it/it/search.html?query=",Unieuro:"https://www.unieuro.it/online/?q=",AliExpress:"https://it.aliexpress.com/wholesale?SearchText=",Euronics:"https://www.euronics.it/search?q="};
const ATAG={Amazon:"&tag=kualphone-21"};
const ext=(s,n,u)=>{if(u)return `href="${esc(u)}" target="_blank" rel="noopener sponsored nofollow"`;const k=SURL[s]?s:"Amazon";return `href="${SURL[k]+encodeURIComponent(n)+(ATAG[k]||"")}" target="_blank" rel="noopener sponsored"`};
function toast(m){const t=$("toast");t.textContent=m;t.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>{t.hidden=true},2600)}

const LINGUE=[["","Italiano",'<path fill="#009246" d="M0 0h8v24H0z"/><path fill="#fff" d="M8 0h8v24H8z"/><path fill="#ce2b37" d="M16 0h8v24h-8z"/>'],
 ["en","English",'<path fill="#012169" d="M0 0h24v24H0z"/><path stroke="#fff" stroke-width="5" d="M0 0l24 24M24 0L0 24"/><path stroke="#c8102e" stroke-width="2" d="M0 0l24 24M24 0L0 24"/><path stroke="#fff" stroke-width="8" d="M12 0v24M0 12h24"/><path stroke="#c8102e" stroke-width="4.5" d="M12 0v24M0 12h24"/>'],
 ["es","Español",'<path fill="#aa151b" d="M0 0h24v24H0z"/><path fill="#f1bf00" d="M0 6h24v12H0z"/>'],
 ["fr","Français",'<path fill="#002395" d="M0 0h8v24H0z"/><path fill="#fff" d="M8 0h8v24H8z"/><path fill="#ed2939" d="M16 0h8v24h-8z"/>'],
 ["de","Deutsch",'<path d="M0 0h24v8H0z"/><path fill="#dd0000" d="M0 8h24v8H0z"/><path fill="#ffce00" d="M0 16h24v8H0z"/>']];
const bandiera=g=>`<svg class="fl" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${g}</svg>`;
const linguaOra=()=>{const c=(typeof LP!=="undefined"?LP:"").slice(1);return LINGUE.find(l=>l[0]===c)||LINGUE[0]};
function acctHtml(){const cur=linguaOra(),dark=document.documentElement.dataset.kp==="dark",row=(c,ic,t,s,at)=>`<${at.startsWith("href")?"a":"button"} class="tl" ${at}><span class="ti" style="background:${c}">${ic}</span><span><b>${t}</b><small>${s}</small></span></${at.startsWith("href")?"a":"button"}>`;
 return `<div class="sp acs" role="dialog" aria-label="Account e impostazioni"><button class="acx" data-close aria-label="Chiudi">✕</button>
 <div class="acc"><span class="aci">${I.user}</span>${USER?`<b class="acn">Ciao ${esc(USER)}</b><p class="st">Preferiti e avvisi sono salvati sul tuo account.</p><div class="acb"><a class="btn" href="#profilo" data-close>Il tuo profilo</a><button class="btn ghost" data-logout>Esci</button></div>`:`<b class="acn">Accedi a KualPhone</b><p class="st">Salva preferiti e avvisi prezzo su tutti i tuoi dispositivi. Senza password.</p><button class="btn acg" data-login="">Continua con Google</button>`}</div>
 <h4>Paese, lingua e valuta</h4><div class="acr"><span>${bandiera(LINGUE[0][2])}<b>Italia</b><small>Negozi</small></span><span><i class="eur">€</i><b>Euro</b><small>Valuta</small></span><span>${bandiera(cur[2])}<b>${cur[1]}</b><small>Lingua</small></span></div>
 <div class="acl">${LINGUE.map(([k,n,g])=>`<a data-lang="${k}" href="${k?"/"+k+"/":"/"}" hreflang="${k||"it"}" lang="${k||"it"}"${k===cur[0]?' class="on" aria-current="true"':""}>${bandiera(g)}<span>${n}</span>${k===cur[0]?"<i>✓</i>":""}</a>`).join("")}</div>
 <p class="st acm">I prezzi sono in euro, dai negozi che spediscono in Italia.</p>
 <h4>Le tue cose</h4>${row("#ff4d8d",I.list,"Preferiti e liste","Telefoni salvati, visti e da confrontare","data-lists")}${row("#ffb03d",I.bell,"Avvisi prezzo",ALERTS.length?ALERTS.length+" attivi":"Salva il prezzo a cui vuoi comprare",'href="#profilo" data-close')}
 <h4>Altro</h4>${row("#5b5bd6",dark?I.sun:I.moon,dark?"Tema chiaro":"Tema scuro","Cambia i colori del sito","data-th")}${row("#19c3b3",I.share,"Condividi KualPhone","Manda il sito a un amico",'data-share="/"')}</div>`}
function sceltaLingua(){const c=(typeof LP!=="undefined"?LP:"").slice(1),cur=LINGUE.find(l=>l[0]===c)||LINGUE[0];
 return `<button class="ic lg" type="button" data-lgm aria-label="Lingua" aria-expanded="false">${bandiera(cur[2])}</button><div class="lmenu" hidden>${LINGUE.map(([k,n,g])=>`<a data-lang="${k}" href="${k?"/"+k+"/":"/"}" hreflang="${k||"it"}" lang="${k||"it"}"${k===cur[0]?' class="on"':""}>${bandiera(g)}<span>${n}</span></a>`).join("")}</div>`}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-lgm]");for(const m of document.querySelectorAll(".lmenu")){const open=!!b&&m.previousElementSibling===b&&m.hidden;m.hidden=!open;m.previousElementSibling.setAttribute("aria-expanded",open)}});
document.addEventListener("keydown",e=>{if(e.key==="Escape")for(const m of document.querySelectorAll(".lmenu")){m.hidden=true;m.previousElementSibling.setAttribute("aria-expanded","false")}});
function blogPage(){const L=Object.keys(SFIDE).map(k=>[k,SFIDE[k].t]).concat(GUIDE_LIST).map(([k,t])=>[k,t,(typeof GUIDE_DATE!=="undefined"&&GUIDE_DATE[k])||(SFIDE[k]?"2026-12-23":"")]).sort((a,b)=>b[2].localeCompare(a[2]));
 return top("guida","Blog KualPhone","Articoli e guide con i dati del nostro catalogo.")+`<main class="g"><div class="wrap" style="max-width:860px"><span data-meta="Blog KualPhone: articoli e guide su telefoni, TV e SIM, con i dati del nostro catalogo." hidden></span><div class="blog">${L.map(([k,t])=>`<a href="#scegli-${k}"><h2>${esc(t)}</h2><p>${guideAgg(k).replace(/^ · /,"")}</p></a>`).join("")}</div></div></main>`}
function top(active,title,sub,extra=""){
 const cats=[["home","Telefoni",CI.phone],["tv","TV",CI.tv],["categorie","Categorie",CI.grid],["guida","Test",CI.quiz],["sim","SIM/eSIM",CI.sim],["scan","Scansiona",CI.scan],["","Più",CI.more,2]];
 const cico=(h,ic)=>{const c=CIC[h]||CIC[""];return `<span class="cico" style="--c1:${c[0]};--c2:${c[1]};color:${c[1]}">${ic}</span>`};
 return `<header class="mesh g th-${({home:"home",tv:"tv",offerte:"offerte",aste:"aste",guida:"guida",sim:"sim",invita:"invita",profilo:"invita",categorie:"cat"})[active]||"home"}"><svg class="wave" viewBox="0 0 800 420" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="wg1" gradientUnits="userSpaceOnUse" x1="0" x2="800"><stop offset="0" stop-color="#3ddc84"/><stop offset=".5" stop-color="#19c3b3"/><stop offset="1" stop-color="#3ddc84"/></linearGradient><linearGradient id="wg2" gradientUnits="userSpaceOnUse" x1="0" x2="800"><stop offset="0" stop-color="#ff4d8d"/><stop offset=".5" stop-color="#ffb03d"/><stop offset="1" stop-color="#ff4d8d"/></linearGradient></defs><g class="wl wl1"><path class="wglow" d="M0 300 Q 200 190 400 300 T 800 300 T 1200 300 T 1600 300" stroke="url(#wg1)"/><path d="M0 300 Q 200 190 400 300 T 800 300 T 1200 300 T 1600 300" stroke="url(#wg1)" stroke-width="6"/></g><g class="wl wl2"><path class="wglow" d="M0 350 Q 200 420 400 350 T 800 350 T 1200 350 T 1600 350" stroke="url(#wg2)"/><path d="M0 350 Q 200 420 400 350 T 800 350 T 1200 350 T 1600 350" stroke="url(#wg2)" stroke-width="5"/></g><g class="wl wl3"><path d="M0 250 Q 200 150 400 250 T 800 250 T 1200 250 T 1600 250" stroke="#fff" stroke-width="2" opacity=".45"/></g></svg><div class="wrap"><div class="hd"><a class="logo" href="#home" aria-label="KualPhone"><img class="lk" src="/img/logo-k-s.webp" alt="" width="40" height="40"><span class="lw">Kual<b>Phone</b></span></a>
 <label class="search">${I.search}<span class="sl" aria-hidden="true">Cerca</span><input id="q" type="search" placeholder="Cerca" value="${esc(F.q)}" aria-label="Cerca"></label>
 <span class="hic"><a class="ic xs" href="#profilo" aria-label="Avvisi prezzo">${I.bell}${ALERTS.length?"<i></i>":""}</a><button class="ic lst" data-lists aria-label="Preferiti e liste">${I.list}</button><button class="ic av" data-acct aria-label="Account, lingua e impostazioni">${I.user}<span class="avf">${bandiera(linguaOra()[2])}</span></button></span></div>
 <nav class="cats">${cats.map(([h,l,ic,soon])=>soon===2?`<button class="cat" data-more>${cico(h,ic)}${l}</button>`:soon?`<button class="cat soon" data-soon="${l}">${cico(h,ic)}${l}<small>presto</small></button>`:`<a class="cat${h===active?" on":""}" href="#${h}">${cico(h,ic)}${l}</a>`).join("")}</nav>
 
 ${active==="home"?(()=>{const hh=R()||"home";return `<nav class="sub">${[["home","Tutti i telefoni"],["esim","✈️ eSIM per viaggiare"],["blog","📰 Blog KualPhone"],["regali-100","🎁 Regali di Natale"],["marche","Marche"],["top-300","Migliori sotto 300 €"],["top-500","Sotto 500 €"],["top-200","Sotto 200 €"]].map(([k,l])=>`<a href="#${k}" class="${hh===k?"on":""}">${l}</a>`).join("")}</nav>`})():""}<div class="ht">${title?`<h1>${title}</h1>`:""}${sub?`<p>${sub}</p>`:""}${extra}</div></div></header>`;
}
function filtered(){return P.filter(p=>(F.max>=2000||p.pr<=F.max)&&p.w<=F.w&&p.r>=F.ram&&(!F.brands.size||F.brands.has(p.b))&&(!F.q||p.n.toLowerCase().includes(F.q))&&(!F.ita||p.offers.some(o=>o.it&&(F.max>=2000||o.t<=F.max))))
 .sort((a,b)=>F.sort==="price"?a.pr-b.pr:F.sort==="w"?a.w-b.w:F.sort==="bat"?b.bat-a.bat:b.score-a.score)}
function card(p){const pr=F.ita?p.ita:p.pr,o=F.ita?p.offers.find(x=>x.it):p.offers[0];
 return `<article class="pc" style="--a:${(COL[p.b]||["#888","#444"])[0]};--b:${(COL[p.b]||["#888","#444"])[1]}"><div class="pch">${ph(p,74)}<div><a class="nm" href="#p-${p.id}">${esc(p.n)}</a>
 <div class="vr">${o.it?'<span class="tag ita">ITA</span>':'<span class="tag">Global</span>'}<span>${p.r} GB · ${p.m} GB</span></div><div class="st">${p.y} · aggiornamenti fino al ${p.upd}</div></div>
 <div class="acts"><button class="add fav" data-f="${p.id}" aria-pressed="${FAV.has(p.id)}" aria-label="Preferiti">${FAV.has(p.id)?"♥":"♡"}</button><button class="add" data-c="${p.id}" aria-pressed="${cmp.has(p.id)}" aria-label="Confronta">${cmp.has(p.id)?"✓":"+"}</button><button class="add shr" data-share="${toPath("p-"+p.id)}" data-st="${esc(p.n)} su KualPhone" aria-label="Condividi ${esc(p.n)}">${I.share}</button></div></div>
 <div class="pcb"><div class="spec"><div class="kqm">${ring(p.score)}<small>KQ</small></div><div><div class="mini"><span><small>Schermo</small>${String(p.s).replace(".",",")}"</span><span><small>Peso</small>${p.w} g</span><span><small>Batteria</small>${p.bat} mAh</span><span><small>Ricarica</small>${p.ch} W</span></div><div class="nets" style="margin-top:6px"><span>5G</span><span>NFC</span><span>${p.ip}</span></div></div></div>
 <div class="pbox">${!F.ita&&!o.it?(p.offers.some(x=>x.it)?`<div class="st">${pr<p.ita?"Prezzo più basso: versione internazionale. ":""}Versione italiana ${p.ita} €</div>`:`<div class="st">Solo versione Global</div>`):`<div class="st">${nNeg(p)}</div>`}<a class="ppill" href="#p-${p.id}">${pr} €</a><div class="st">${o.est?(o.est===1?"prezzo di listino":"prezzo indicativo"):"su "+o.s+" · ore "+UPT}</div></div></div></article>`}

const CATBG=["#efe9ff","#e6efff","#fff0e8","#e6f7f0","#fde9f1","#eef2f6","#f3ecff","#e6f6fb","#fff6dc"];
// Foto di categoria sparite da Icecat (404): qui quella buona. Dal prossimo catalogo importa.js sceglie solo foto che esistono.
const CATFOTO={altoparlanti:"~gallery_lows/f5b83d929b87a367f6c3ed20f28a43c6fe9ebe32.jpg"};
const ESIMT=mode=>{const im='<span aria-hidden="true" style="font-size:34px">✈️</span>',bg="linear-gradient(145deg,#d9fbe9,#bfeedd)";
 return mode==="cs"?`<a class="cs" href="#esim"><span class="csi" style="background:${bg}">${im}</span><span>eSIM viaggio</span></a>`:`<a class="cg" href="#esim"><span class="cgi" style="background:${bg}">${im}</span><b>eSIM viaggio</b><span class="st">${ESIMX.length} destinazioni</span></a>`};
function catTiles(mode){const C=(iceCatsGet()||[]).filter(c=>c.cnt>0);
 if(!C||!C.length)return CATLIST.map(c=>mode==="cs"?`<a class="cs" href="${c.h}"><span class="csi" style="background:${c.bg}">${c.big()}</span><span>${c.n}</span></a>`:`<a class="cg" href="${c.h}"><span class="cgi" style="background:${c.bg}">${c.big()}</span><b>${c.n}</b><span class="st">${c.cnt} modelli · da ${c.min} €</span></a>`).join("");
 return C.map((c,i)=>{const im=iceImg(CATFOTO[c.k]||c.img,c.n,72),bg=`linear-gradient(145deg,#fff,${CATBG[i%CATBG.length]})`;
  return mode==="cs"?`<a class="cs" href="#ct-${c.k}"><span class="csi csp" style="background:${bg}">${im}</span><span>${esc(c.n)}</span></a>`:`<a class="cg" href="#ct-${c.k}"><span class="cgi csp" style="background:${bg}">${im}</span><b>${esc(c.n)}</b><span class="st">${c.cnt.toLocaleString("it-IT")} modelli</span></a>`}).join("")}
let HTAB="fav";
function favStrip(){const G={fav:[...FAV],seen:SEEN,cmp:[...cmp]};if(HTAB==="fav"&&!G.fav.length&&SEEN.length)HTAB="seen";const L=G[HTAB].map(id=>byId[id]).filter(Boolean);
 const tabs=[["fav","♥","Preferiti"],["seen","◷","Visti"],["cmp","⇄","Confronto"]].map(([k,i,l])=>`<button type="button" class="ftab${HTAB===k?" on":""}" data-ht="${k}" aria-pressed="${HTAB===k}"><i>${i}</i>${l}<small>${G[k].length}</small></button>`).join("");
 const empty={fav:["♥","Salva i telefoni che ti piacciono","Tocca ♡ su un telefono e lo ritrovi qui, su ogni visita."],seen:["◷","Ancora nessun telefono visto","Apri una scheda: la ritrovi qui per tornarci con un tocco."],cmp:["⇄","Confronto vuoto","Tocca + Confronta su 2 o più telefoni e mettili fianco a fianco."]}[HTAB];
 return `<section class="favs"><div class="ftabs">${tabs}</div>`+(L.length?`<div class="favr">${L.map(p=>`<div class="favc">${HTAB==="fav"?`<button class="favx" data-f="${p.id}" aria-label="Togli ${esc(p.n)} dai preferiti">♥</button>`:""}<a href="#p-${p.id}"><span class="favi">${ph(p,66)}</span><b>${esc(p.n)}</b><em>da ${p.pr} €</em></a></div>`).join("")}${HTAB==="cmp"&&L.length>1?`<a class="favc favadd" href="${cmpH([...cmp])}"><span class="favp">⇄</span><b>Confronta ora</b><em>${L.length} telefoni</em></a>`:`<a class="favc favadd" href="#tutti"><span class="favp">+</span><b>Aggiungi</b><em>Sfoglia i telefoni</em></a>`}</div>`:`<a class="favempty" href="#tutti"><span class="favheart">${empty[0]}</span><span><b>${empty[1]}</b><br><span class="st">${empty[2]}</span></span></a>`)+`</section>`}
function homeExtra(){
 spLoad();
 const used=new Set(),pairs=[],S=P.slice().sort((a,b)=>b.val-a.val);
 for(const a of S){if(pairs.length>=5)break;if(used.has(a.id))continue;let c=P.filter(x=>x.id!==a.id&&!used.has(x.id)).sort((x,y)=>(x.b===a.b?0:1)-(y.b===a.b?0:1)||Math.abs(x.pr-a.pr)-Math.abs(y.pr-a.pr))[0];if(!c)continue;used.add(a.id);used.add(c.id);pairs.push([a,c])}
 const side=x=>`<span class="cct"><b>${esc(x.n)}</b><small>${x.r} GB · ${x.m} GB</small><strong>${x.pr} €</strong></span>`;
 const cc=pairs.map(([a,b])=>`<a class="ccr" href="${cmpH([a.id,b.id])}">${side(a)}<span class="ccv">${ph(a,52)}<i>vs</i>${ph(b,52)}</span>${side(b)}</a>`).join("");
 const tiers=[["Fascia alta",x=>x.pr>=700],["Fascia media",x=>x.pr>=300&&x.pr<700],["Fascia bassa",x=>x.pr<300]];
 const kq=tiers.map(([l,f])=>{const x=P.filter(f).sort((a,b)=>b.score-a.score)[0];return x?`<a class="kqr" href="#p-${x.id}"><small>${l}</small><span class="kqi">${ph(x,64)}</span><span class="kqn"><b>${esc(x.n)}</b><em>${x.pr} €</em></span><span class="kqk">${ring(x.score,44)}<small>KQ</small></span></a>`:""}).join("");
 const L=ICE.list&&ICE.list.telefoni,w=L?L.filter(t=>t.img).slice(0,5):[];
 const wl=w.map((t,i)=>{const e=icePr(t.id),pr=e?Math.round(Math.min(...e.o.map(o=>o.v+(o.sp||0)))):0;return `<a class="wsr" href="#sc-${t.id}"><b>${i+1}</b><span class="spi-w">${iceImg(t.img,t.n,48)}</span><span class="wsn">${esc(t.n)}</span>${pr?`<em>${pr} €</em>`:""}</a>`}).join("");
 return `<section class="hx"><h2>Confronti comuni</h2><div class="hxl">${cc}</div></section><section class="hx"><h2>Migliori KQ</h2><div class="hxl">${kq}</div></section>${wl?`<section class="hx"><h2>I più desiderati</h2><div class="hxl">${wl}</div><a class="hxm" href="#ct-telefoni">Vedi la lista completa ›</a></section>`:""}`}
function home(){
 const shown=filtered(),best=P.slice().sort((a,b)=>b.val-a.val).slice(0,10),nOff=P.reduce((t,p)=>t+p.offers.length,0);
 return top("home","Quanto vuoi spendere per il tuo prossimo telefono?",`Sposta il cursore: ti mostriamo subito il migliore.`,budW())+
 `<main class="g"><div class="wrap">${esimBan()}${favStrip()}<a class="budb budm" id="budb" href="#home"></a>${(iceHomeBan(),"")}<p class="trust"><span aria-hidden="true">🛡️</span> Solo negozi partner ufficiali e verificati: aziende registrate, condizioni di vendita chiare, recesso e garanzia di legge. <a href="#info-negozi">Come li scegliamo</a></p>
 <section><h2>Categorie</h2><div class="catstrip">${ESIMT("cs")}${catTiles("cs")}<a class="cs" href="#categorie"><span class="csi" style="background:var(--panel);font-size:22px;font-weight:800">›</span><span>Tutte</span></a></div></section>
 ${homeExtra()}
 <div class="cols"><section><h2>Top 10 · <em>qualità-prezzo</em></h2><ol class="top">${best.map((p,i)=>`<li><a href="#p-${p.id}"><span class="rk">${i+1}</span>${ph(p,46)}<span class="tn">${esc(p.n)}<span>Voto qualità-prezzo ${f1(p.val)}</span></span><span class="tp">${p.pr} €</span></a></li>`).join("")}</ol></section>
 <section><h2>Non sai cosa scegliere?</h2><div class="tiles">
 <a class="tile" href="#guida" style="background:linear-gradient(135deg,#7b4dff,#ff4d8d)"><span class="tg"><span class="ill">${ILL.test}</span><i class="tgo">›</i></span><b>Test</b><span>Il telefono giusto per te in 6 domande</span><em class="tf">1 minuto · gratis</em></a>
 <a class="tile" href="#sim" style="background:linear-gradient(135deg,#12b886,#19a3c3)"><span class="tg"><span class="ill">${ILL.sim}</span><i class="tgo">›</i></span><b>Offerte SIM ed eSIM</b><span>Tariffe aggiornate ogni 3 ore, anche eSIM</span></a></div></section></div>
 <section class="wrap" style="margin-top:18px">${guideLinks()}<h2>Classifiche</h2><p class="st"><a href="#top-300">Telefoni sotto 300 €</a> · <a href="#top-500">sotto 500 €</a> · <a href="#top-tv-500">TV sotto 500 €</a> · <a href="#mper-batteria">Batteria più grande</a> · <a href="#mper-fotocamera">Fotocamera migliore</a> · <a href="#mper-compatti">Compatti</a></p></section>
 <h2 id="tutti">Telefoni consigliati</h2>
 <div class="list">${shown.length?shown.map(card).join(""):`<p class="empty">Nessun telefono con questi filtri.</p>`}</div>
 <p class="note">I prezzi mostrati sono di listino al lancio o indicativi; il prezzo di oggi lo vedi sul negozio. Se compri dai nostri link riceviamo una commissione, senza costi in più per te.</p><a class="tgb" href="https://t.me/kualphoneofferte" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#2aabee"/><path d="M5.400 11.800 17.600 7c.6-.2 1.100.1.900 1l-2.100 9.800c-.2.700-.6.900-1.200.5l-3.300-2.400-1.600 1.500c-.2.200-.3.300-.7.300l.2-3.400 6.200-5.600c.3-.2-.1-.4-.4-.2l-7.700 4.800-3.300-1c-.7-.2-.7-.7.200-1z" fill="#fff"/></svg><span><b>Offerte e telefoni scelti, su Telegram</b><small>Ogni giorno i telefoni migliori, con scheda e link al negozio. Gratis.</small></span><i>›</i></a></div></main>`;
}
function sheet(p){
 const an=!ANIM.has(p.id);ANIM.add(p.id);
 const vi=VSEL[p.id]||0,va=p.vars[vi],del=va.d,offs=p.offers.map((o,i)=>({...o,t:o.t+del,i})),best=offs[0],ita=offs.find(o=>o.it);
 const sim=P.filter(x=>x!==p&&Math.abs(x.pr-p.pr)<90).sort((a,b)=>Math.abs(a.pr-p.pr)-Math.abs(b.pr-p.pr)).slice(0,4);
 const spec=[["Schermo",`${p.s}" AMOLED`],["Dimensioni",`${p.h} × ${p.wd} mm`],["Peso",`${p.w} g`],["Processore",p.chip],["RAM",`${va.r} GB`],["Memoria",`${va.m} GB`],["Batteria",`${p.bat} mAh`],["Ricarica",`${p.ch} W`],["Resistenza",p.ip],["Uscita",p.y],["Aggiornamenti",`fino al ${p.upd} (indicativo)`]];
 const row=o=>`<div class="offer${o===best?" cheap":""}"><span>${o===best?'<span class="cheapl">Miglior prezzo</span><br>':""}<b>${o.s}</b><br><span class="tag${o.it?" ita":""}">${o.it?"Dall'Italia":"Dall'estero · versione internazionale"}</span>${STB[o.s]?` <span class="st">· ${STB[o.s]}</span>`:""} <span class="st">${o.sp?"+ "+o.sp.toFixed(2).replace(".",",")+" € sped.":"sped. gratis"}${o.cp?" · coupon":""}</span>${offD(o)}</span><span class="v">${o.t} €</span><a class="btn${o===best?"":" ghost"}" href="#vai-${o.i}-${p.id}" style="padding:9px 14px">Vai</a></div>`;
 const zones=[["Spedizione dall'Italia","it"],["Magazzino in Europa","eu"],["Spedizione dalla Cina","cn"]];
 const newHtml=zones.map(([l,z])=>{const l2=offs.filter(o=>o.zone===z);return l2.length?`<h3 class="zh">${l}</h3>${l2.map(row).join("")}${z==="cn"?'<p class="st" style="margin:6px 0 0">Dalla Cina: consegna più lenta, garanzia del venditore. Il prezzo include già le spese indicate dal negozio.</p>':""}`:""}).join("");
 const au=AU.filter(a=>a.p===p),usedHtml=p.used.map(u=>`<div class="offer"><span><b>${esc(u.s)}</b><br><span class="st">${u.c}</span></span><span class="v">${u.u?u.t:u.t+Math.round(del*.8)} €</span><a class="btn ghost" ${u.u?`href="${esc(u.u)}" target="_blank" rel="noopener sponsored nofollow"`:ext(u.s,p.n+" "+u.c)} style="padding:9px 14px">Vai</a></div>`).join("")+au.map(a=>`<div class="offer"><span><b>Asta eBay</b><br><span class="st">${a.c} · ${a.bids} offerte · <span class="cd" data-end="${a.end}"></span></span></span><span class="v">${a.bid} €</span><a class="btn ghost" ${ext("eBay",p.n)} style="padding:9px 14px">Vai</a></div>`).join("");
 const usedMin=Math.min(...p.used.map(u=>u.t+Math.round(del*.8)),...au.map(a=>a.bid));
 const bars=[["Prestazioni",p.perf],["Fotocamera",p.cam],["Batteria",Math.min(10,p.bat/700)],["Schermo",subs(p)[0][1]],["KQ€ qualità-prezzo",p.val]];
 return top("home","","",`<div class="crumb"><a href="#home">Telefoni</a> › <span>${esc(p.b)}</span>${isL(p)?"":`<span class="cr2">Aggiornato oggi ${UPT}</span>`}<button class="hbtn" data-share="">Condividi</button></div><div class="phero">${ph(p,190)}<div><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px"><button class="rbtn" data-score aria-label="Come calcoliamo il KQ">${ring(p.score,64).replace('fill="currentColor"','fill="#fff"').replace('stroke="var(--line)"','stroke="#ffffff33"')}</button><span class="pills" style="margin:0"><span>${esc(p.b)} · ${p.y}</span></span><button class="hbtn" data-f="${p.id}">${FAV.has(p.id)?"♥ Salvato":"♡ Salva"}</button></div><h1 style="margin:0">${esc(p.n)}</h1>
 <button class="vsel" data-vs><span>${best.it?"Italia":"Global"} · ${va.r} GB · ${va.m} GB<small>${p.vars.length>1?p.vars.length+" versioni da":(VERP.has(p.n)?"Listino":"Indicativo")} ${p.pr} €</small></span><i>⌄</i></button></div></div>`)+
 `<main class="g"><div class="wrap">${best.it?"":`<div class="warn"><b>Il prezzo più basso è una versione Global</b><br>Funziona in Italia, ma la garanzia non è italiana e il caricabatterie può avere la spina diversa. ${ita?`Versione italiana da ${ita.t} €.`:"Per la versione italiana guarda anche Amazon ed eBay qui sotto."}</div>`}
 <div class="two"><div class="box"><h2 style="margin-top:0;display:flex;align-items:center;gap:8px">Sommario<img class="sealm" src="/img/bollo-qualita-s.webp" alt="Bollo di qualità" width="40" height="40" loading="lazy"></h2><div class="sum"><button class="kcard" data-score><img class="brain${an&&!RM?" anim":""}" src="${BRAIN}" alt="" width="360" height="297"><span class="kqt"><span class="kql">KQ</span><b class="kqnum"${an&&!RM?` data-v="${p.score}"`:""}>${f1(p.score)}</b><span class="kqe">KQ€ ${f1(p.val)}</span><small>Come lo calcoliamo ›</small></span></button>
 <div class="bars">${bars.map(([l,v])=>`<div class="bar"><span>${l}</span><i><b style="width:${v*10}%"></b></i><em>${f1(v)}</em></div>`).join("")}</div></div>
 ${(()=>{const [pr,co]=proCon(p),rv=REV[p.id]||[];return `<div class="pc2"><div class="pcc good">${MASC.good}<b>Punti forti</b><ul class="dl">${pr.map(x=>`<li class="s1">${x}</li>`).join("")}</ul></div><div class="pcc bad">${MASC.bad}<b>Da sapere</b><ul class="dl">${co.map(x=>`<li class="s-1">${x}</li>`).join("")||'<li class="s0">Niente di rilevante</li>'}</ul></div></div><p class="st" style="margin:10px 0 0">Valutazione utenti: ${rv.length?(rv.reduce((a,r)=>a+r.s,0)/rv.length).toFixed(1).replace(".",",")+"/5 su "+rv.length:"ancora nessuna"}</p>`})()}</div>
 <div class="box"><h2 style="margin-top:0">Funziona in Italia?</h2>${netBox()}<a class="btn ghost" href="#sim" style="margin-top:12px">Vedi le offerte SIM</a></div></div>
 <div class="box"><h2 style="margin-top:0">Caratteristiche in breve</h2>${bento(p)}</div>
 ${phoneText(p)}
 <div class="two"><div class="box"><h2 style="margin-top:0">Rispetto al tuo telefono</h2>${mineBox(p)}</div><div class="box"><h2 style="margin-top:0">Quanto ti costa davvero</h2>${costBox(p)}</div></div>
 <div class="two">${pzCard(p,best.t,isL(p)?(p.offers[0].est===1?"listino al lancio":"indicativo"):"in "+p.offers.length+(p.offers.length>1?" negozi":" negozio"))}${pzPop(p,`${isL(p)?lstRow(p,p.n):`<p class="st" style="margin:-6px 0 0">Ultimo controllo ${window.KP_PREZZI&&KP_PREZZI.agg?new Date(KP_PREZZI.agg).toLocaleString("it-IT",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"in corso"} · ${va.r} GB · ${va.m} GB · spedizione inclusa</p>`}
 ${isL(p)?"":`<div class="seg"><button data-pt="new" aria-pressed="${PTAB==="new"}">Nuovo<small>da ${best.t} €</small></button><button data-pt="used" aria-pressed="${PTAB==="used"}">Usato e ricondizionato<small>${isFinite(usedMin)?"da "+usedMin+" €":"nessuna offerta"}</small></button></div>
 ${PTAB==="new"?newHtml:usedHtml}`}`)}
 ${histBox(p,"telefono:"+p.id)}</div>
 ${accPhone(p)}
 <div class="box" style="margin-bottom:14px"><h2 style="margin-top:0">Telefoni scelti da noi, su Telegram</h2><p class="st" style="margin:-6px 0 10px">Ogni post ha la scheda e il link al negozio. Gratis, puoi uscire quando vuoi.</p><a class="btn ghost" href="https://t.me/kualphoneofferte" target="_blank" rel="noopener" style="padding:9px 14px">Apri il canale Telegram</a></div>
  <div class="two"><div class="box"><h2 style="margin-top:0">Scheda tecnica</h2><div class="scroll"><table><tbody>${spec.map(([k,v])=>`<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join("")}</tbody></table></div></div>
 <div><div class="box"><h2 style="margin-top:0">Confrontalo con</h2><div class="sug">${sim.map(x=>`<a href="${cmpH([p.id,x.id])}"><span>${esc(p.n)} vs ${esc(x.n)}</span><b>${x.pr} €</b></a>`).join("")}</div></div>
 <div class="box"><h2 style="margin-top:0">Opinioni degli utenti</h2>${opinions(p)}</div></div></div></div></main>`;
}
function vai(i,p){const o=p.offers[i];if(!o)return home();const va=p.vars[VSEL[p.id]||0],t=o.t+va.d,lo=Math.min(...p.hist)+va.d;
 return top("",`Stai andando su ${o.s}`,"Controlla il riepilogo, poi prosegui sul sito del negozio.")+`<main class="g"><div class="wrap" style="max-width:640px"><div class="box">
 <div style="display:flex;gap:14px;align-items:center">${ph(p,84)}<div><b style="font-size:21px">${esc(p.n)}</b><div class="st">${o.it?"Versione italiana":"Versione Global"} · ${va.r} GB · ${va.m} GB</div></div></div>
 <div class="rcp" style="margin-top:14px"><div><span>Prezzo</span><span>${o.v+va.d} €</span></div><div><span>Spedizione</span><span>${o.sp?o.sp.toFixed(2).replace(".",",")+" €":"gratis"}</span></div><div class="tot"><span>Totale</span><span>${t} €</span></div></div>
 <p class="st" style="margin:6px 0 0">Aggiornato oggi alle ${UPT}. Minimo degli ultimi 6 mesi: ${lo} €.</p>
 <p style="margin:10px 0 0">${t<=lo*1.03?"<b class='ok'>Ottimo momento: è vicino al minimo degli ultimi 6 mesi.</b>":"Di solito questo telefono scende: puoi <a href='#p-"+p.id+"'>creare un avviso</a>."}</p>
 <p class="st">${o.it?"Garanzia italiana di 2 anni dal venditore.":"Versione Global: funziona in Italia, garanzia del venditore, spina del caricabatterie forse diversa."}</p>
 ${o.cp?`<div style="text-align:center;margin-top:8px"><b>Codice sconto</b><div class="cpn">${o.cp}</div></div>`:""}
 <a class="btn" ${ext(o.s,p.n,o.u)}${o.cp?` data-cp="${o.cp}"`:""} style="width:100%;font-size:17px">${o.cp?"Copia il codice e continua":"Continua su "+o.s}</a>
 <div style="margin-top:16px"><b>Non dimenticare</b><p class="st" style="margin:2px 0 6px">Si aprono in un'altra scheda: questa pagina resta qui.</p>${[["Cover",`cover ${p.n}`],["Vetro temperato",`vetro temperato ${p.n}`],["Caricatore "+p.ch+" W",`caricatore USB-C ${p.ch}W`]].map(([l,q])=>`<div class="offer"><span><b>${l}</b></span><span></span><a class="btn ghost" ${AZ(q)} style="padding:9px 14px">Vedi</a></div>`).join("")}</div>
 <p class="st" style="text-align:center;margin:12px 0 0">Se compri da questo link riceviamo una commissione, senza costi in più per te.${o.cp&&!o.u?" Codice di esempio nel prototipo.":""}</p></div></div></main>`}
// Niente bande "a memoria": non le abbiamo verificate modello per modello (23/12). Tutti i telefoni di P hanno un processore 5G.
const netBox=()=>`<div class="opr"><b>Rete</b><span>Telefono 5G</span></div><div class="opr"><b>Versione venduta in Italia</b><span class="ok">✓ Va bene</span></div><div class="opr"><b>Versione importata</b><span>Da controllare</span></div><p class="st" style="margin:10px 0 0">Se compri dall'estero, guarda nell'annuncio che ci siano la banda B20 (campagne e interni) e la n78 (5G): le versioni cinesi spesso non hanno la B20. Il 5G dipende anche dalla tua offerta.</p>`;
function versHtml(){const p=byId[R().slice(2)];if(!p)return"";const vi=VSEL[p.id]||0;
 return `<div class="sp" role="dialog" aria-label="Versioni"><h3>Scegli una versione <button class="btn ghost" data-close style="padding:8px 14px;min-height:0">Chiudi</button></h3>
 ${p.vars.map((v,i)=>`<button class="vl" data-vi="${i}" aria-pressed="${i===vi}"><span><b>${v.r} GB · ${v.m} GB</b><br><span style="opacity:.75">${isL(p)?(VERP.has(p.n)?"Listino":"Indicativo"):p.offers.length+(p.offers.length>1?" negozi":" negozio")}</span></span><b>${p.pr+v.d} €</b></button>`).join("")}
 <p class="st" style="margin:18px 0 0"><b>Versione Cina: sconsigliata.</b> <span>Spesso manca la banda B20 (campagne e interni), la garanzia può non valere in Italia e alcuni servizi Google possono mancare. Per questo non la mostriamo.</span></p></div>`}
function moreHtml(){const T2=[["#ff4d8d",I.fire,"Canale Telegram offerte","Le offerte migliori appena escono",""],["#19c3b3",I.phone,"Funziona in Italia?","Controlla operatori e bande","#compat"],["#12b886",I.quiz,"Test: lo smartphone per te","La tua classifica di 3","#guida"],["#ff8a3d",I.gift,"App KualPhone","Per Android e iPhone",""]];
 return `<div class="sp" role="dialog" aria-label="Strumenti"><h3>Strumenti <button class="btn ghost" data-close style="padding:8px 14px;min-height:0">Chiudi</button></h3>
 ${T2.map(([c,ic,t,s,h])=>h?`<a class="tl" href="${h}"><span class="ti" style="background:${c}">${ic}</span><span><b>${t}</b><small>${s}</small></span></a>`:`<button class="tl" data-soon="${t}"><span class="ti" style="background:${c}">${ic}</span><span><b>${t}</b><small>${s} · presto</small></span></button>`).join("")}
 <h3 style="margin-top:18px">Seguici</h3>${["Instagram","TikTok","YouTube"].map(s=>`<button class="tl" data-soon="${s}"><span><b>${s}</b><small>presto</small></span></button>`).join("")}</div>`}
function compat(){const p=byId[CPH]||P[0];
 return top("","Funziona in Italia?","Scegli un telefono e controlla se va bene con il tuo operatore.")+`<main class="g"><div class="wrap" style="max-width:720px"><div class="box">
 <label class="st" for="cph">Telefono</label><select id="cph">${P.map(x=>`<option value="${x.id}"${x===p?" selected":""}>${esc(x.n)}</option>`).join("")}</select>
 <h2>${esc(p.n)}</h2>${netBox()}</div></div></main>`}
// Testi unici, calcolati solo dai dati veri della scheda e dai prezzi dei negozi
const cmpH=ids=>"#cmp-"+[...ids].sort().join("-vs-");
const nmi=v=>(+v).toLocaleString("it-IT",{useGrouping:"always"});
const faqH=faq=>`<h2>Domande frequenti</h2><div class="faq">${faq.map(([q,a])=>`<details data-faq open style="border-bottom:1px solid var(--line);padding:8px 0"><summary style="font-weight:700;cursor:pointer">${esc(q)}</summary><div class="faqa" style="padding-top:6px">${esc(a)}</div></details>`).join("")}</div>`;
const prezzoFrase=p=>p.real?`Il prezzo più basso che troviamo oggi è ${p.pr} € (${p.offers[0].s}, spedizione compresa).${p.lp&&p.lp>p.pr?` Al lancio costava ${p.lp} €.`:""}`:`Non abbiamo ancora un prezzo verificato nei negozi: il listino al lancio è ${p.pr} €.`;
function phoneText(p){
 const pos=(k,asc)=>1+P.filter(x=>asc?x[k]<p[k]:x[k]>p[k]).length,N=P.length;
 const ord=(n,best)=>n===1?best:`al ${n}° posto su ${N}`;
 const [pr,co]=proCon(p),si=[],no=[];
 if(p.bat>=5500)si.push("stai molto fuori casa e vuoi ricaricare poco");else if(p.bat<4500)no.push("usi il telefono tutto il giorno lontano da una presa");
 if(p.cam>=8)si.push("fai spesso foto e video");else if(p.cam<=6)no.push("la fotocamera è la cosa che conta di più");
 if(p.perf>=8)si.push("giochi o usi app pesanti");else if(p.perf<=6)no.push("giochi con titoli pesanti");
 if(p.w<=180)si.push("vuoi un telefono leggero");else if(p.w>=205)no.push("vuoi un telefono leggero");
 if(p.upd>=2031)si.push("vuoi tenerlo tanti anni");else if(p.upd<=2028)no.push("vuoi tenerlo tanti anni");
 if(p.ch>=60)si.push("ricarichi di fretta");
 const faq=[[`Quanto costa ${p.n}?`,prezzoFrase(p)],
  [`Quanto è grande la batteria di ${p.n}?`,`Ha ${nmi(p.bat)} mAh con ricarica da ${p.ch} W: per capacità è ${ord(pos("bat"),"la più grande")} tra i telefoni che confrontiamo.`],
  [`${p.n} resiste all'acqua?`,/6[89]/.test(p.ip)?`Sì, è certificato ${p.ip}: resiste a polvere e acqua. L'acqua salata e le cadute in acqua per molto tempo restano da evitare.`:`Ha solo la protezione ${p.ip}: meglio non bagnarlo.`],
  [`Fino a quando si aggiorna ${p.n}?`,`Indicativamente fino al ${p.upd}.`]];
 return `<div class="box"><h2 style="margin-top:0">${esc(p.n)}: com'è e per chi va bene</h2><p>${esc(p.n)} è un telefono ${esc(p.b)} del ${p.y} con schermo da ${String(p.s).replace(".",",")}", processore ${esc(p.chip)}, ${p.r} GB di RAM e ${p.m} GB di memoria. Pesa ${p.w} g (${ord(pos("w",true),"il più leggero")}) e ha una batteria da ${nmi(p.bat)} mAh. ${esc(prezzoFrase(p))}</p>
 ${si.length?`<p><b>Va bene se</b> ${si.join(", ")}.</p>`:""}${no.length?`<p><b>Meglio un altro se</b> ${no.join(", ")}.</p>`:""}${faqH(faq)}</div>`}
function cmpText(cs){
 if(cs.length!==2)return"";
 const F=[["bat",1,(a,b)=>`una batteria più grande (${nmi(a.bat)} contro ${nmi(b.bat)} mAh)`],["ch",1,(a,b)=>`una ricarica più veloce (${a.ch} contro ${b.ch} W)`],["cam",1,(a,b)=>`foto migliori (voto ${a.cam} contro ${b.cam})`],["perf",1,(a,b)=>`più velocità (voto ${a.perf} contro ${b.perf}, con ${a.chip})`],["w",-1,(a,b)=>`un telefono più leggero (${a.w} contro ${b.w} g)`],["m",1,(a,b)=>`più memoria (${a.m} contro ${b.m} GB)`],["upd",1,(a,b)=>`aggiornamenti più lunghi (fino al ${a.upd} contro ${b.upd})`],["pr",-1,(a,b)=>`spendere meno (${a.pr} € contro ${b.pr} €${a.real&&b.real?"":", contando il listino dove manca il prezzo di un negozio"})`]];
 const side=(a,b)=>{const L=F.filter(([k,d])=>(a[k]-b[k])*d>0).map(f=>f[2](a,b));if(/6[89]/.test(a.ip)&&!/6[89]/.test(b.ip))L.push(`resistenza all'acqua (${a.ip} contro ${b.ip})`);return `<h3>Scegli ${esc(a.n)} se vuoi</h3>${L.length?`<ul class="tipl">${L.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:"<p>Non ha vantaggi netti nei dati: conviene solo se ti piace di più o se lo trovi in offerta.</p>"}`};
 const [a,b]=cs,faq=[[`Quanto costano ${a.n} e ${b.n}?`,`${a.n}: ${prezzoFrase(a)} ${b.n}: ${prezzoFrase(b)}`]];
 const altri=cs.map(c=>P.filter(x=>!cs.includes(x)&&Math.abs(x.pr-c.pr)<90).sort((x,y)=>Math.abs(x.pr-c.pr)-Math.abs(y.pr-c.pr)).slice(0,2).map(x=>`<a href="${cmpH([c.id,x.id])}"><span>${esc(c.n)} vs ${esc(x.n)}</span><b>${x.pr} €</b></a>`).join("")).join("");
 return `<div class="box">${side(a,b)}${side(b,a)}${faqH(faq)}</div>${altri?`<div class="box"><h2 style="margin-top:0">Altri confronti</h2><div class="sug">${altri}</div></div>`:""}`}
function compare(ids){
 const cs=ids.map(i=>byId[i]).filter(Boolean);
 if(cs.length<2)return top("home","Confronto","Scegli almeno 2 telefoni con il pulsante +.")+`<main class="g"><div class="wrap"></div></main>`;
 const R=[["KQ","score","",1],["KQ€ qualità-prezzo","val","",1],[cs.every(c=>c.real)?"Prezzo migliore":"Prezzo (listino se manca il negozio)","pr"," €",-1],["Peso","w"," g",-1],["Schermo","s",'"',0],["RAM","r"," GB",1],["Memoria","m"," GB",1],["Batteria","bat"," mAh",1],["Ricarica","ch"," W",1],["Prestazioni","perf","/10",1],["Fotocamera","cam","/10",1],["Aggiornamenti fino al","upd","",1],["Valore tra 2 anni","res2"," €",1],["Processore","chip","",0],["Resistenza","ip","",0]];
 const V=[["📸","Foto e video","cam",1],["⚡","Velocità e giochi","perf",1],["🔋","Batteria","bat",1],["🪶","Più leggero","w",-1],["🔄","Aggiornamenti più lunghi","upd",1],["💶","Prezzo più basso","pr",-1],["⭐","Qualità-prezzo","val",1]];
 const wins=Object.fromEntries(cs.map(c=>[c.id,0]));
 const rows=V.map(([ic,l,k,d])=>{const vs=cs.map(c=>+c[k]),b=d>0?Math.max(...vs):Math.min(...vs),w=cs.filter(c=>+c[k]===b);if(w.length===cs.length)return `<div class="offer"><span>${ic} <b>${l}</b></span><span></span><span class="st">Pari</span></div>`;w.forEach(c=>wins[c.id]++);return `<div class="offer"><span>${ic} <b>${l}</b></span><span></span><b class="win">${w.map(c=>esc(c.n)).join(" e ")}</b></div>`}).join("");
 const best=cs.slice().sort((a,b)=>wins[b.id]-wins[a.id]||b.val-a.val)[0],cheap=cs.slice().sort((a,b)=>a.pr-b.pr)[0],dear=cs.slice().sort((a,b)=>b.pr-a.pr)[0];
 const verdict=`<div class="box"><h2 style="margin-top:0">In breve</h2><p style="margin:0 0 6px;font-size:18px"><b>${esc(best.n)}</b> vince in ${wins[best.id]} cose su ${V.length}.</p>${cheap!==dear?`<p class="st" style="margin:0 0 10px">${esc(dear.n)} costa ${dear.pr-cheap.pr} € in più di ${esc(cheap.n)}${cs.every(c=>c.real)?"":" (listino dove manca il prezzo di un negozio)"}.</p>`:""}${rows}<p class="st" style="margin:10px 0 0">Sotto trovi tutti i numeri, il migliore per ogni voce è in verde.</p></div>`;
 return top("home",cs.map(c=>esc(c.n)).join(" vs "),"Chi vince e in cosa, spiegato semplice.",`<div style="display:flex;gap:22px;align-items:flex-end;margin-top:18px">${cs.map(c=>ph(c,130)).join("")}</div>`)+
 `<main class="g"><div class="wrap">${verdict}<div class="box"><div class="scroll"><table><thead><tr><th></th>${cs.map(c=>`<th class="n"><a href="#p-${c.id}">${esc(c.n)}</a></th>`).join("")}</tr></thead><tbody>
 ${R.map(([l,k,u,d])=>{const w=cmpWin(cs.map(c=>k==="ip"?rkIP(c.ip):d?c[k]*d:null));return `<tr><th>${l}</th>${cs.map((c,i)=>`<td class="n${w[i]?" win":""}">${esc(c[k])}${u}</td>`).join("")}</tr>`}).join("")}</tbody></table></div></div>${cmpText(cs)}</div></main>`;
}
function offerte(lampo){
 const cardA=(p,inner)=>`<div class="auc">${p.ill(96)}<div>${inner}</div></div>`;
 const nm=p=>`<div class="st" style="margin-top:4px">${CATN[p.k]}</div><div style="font-weight:800;font-size:18px;line-height:1.15;margin:2px 0 4px"><a href="${p.h}" style="text-decoration:none">${esc(p.n)}</a></div>`;
 if(lampo){const l=DL.filter(d=>OFK==="all"||d.p.k===OFK);return top("offerte","Offerte lampo","Sconti a tempo su telefoni, TV, smartwatch e altro: finito il timer, torna il prezzo pieno.")+
 `<main class="g"><div class="wrap">${kchips(DL)}<div class="au">${l.map(d=>cardA(d.p,`<span class="cond hotc">-${d.off}%</span>${nm(d.p)}<div style="font-size:22px;font-weight:800">${d.price} € <s>${d.p.pr} €</s></div><div class="st">su ${d.shop} · <span class="cd" data-end="${d.end}"></span></div><div class="sold"><i style="width:${d.sold}%"></i></div><div class="st">${d.sold}% già venduto</div><a class="btn deal" ${ext(d.shop,d.p.n)} style="margin-top:8px;padding:9px 16px">Prendi l'offerta</a>`)).join("")||`<p class="empty">Nessuna offerta in questa categoria.</p>`}</div>
 <p class="note">Esempio: nel sito vero arrivano in automatico da Amazon ed eBay.</p></div></main>`}
 const l=AU.filter(a=>(AF==="Tutte"||a.c===AF)&&(OFK==="all"||a.p.k===OFK));
 return top("aste","Aste eBay in scadenza","Aste vere di altri venditori su eBay, di ogni categoria, ordinate per chi finisce prima.")+
 `<main class="g"><div class="wrap">${kchips(AU)}<div class="chips" style="margin-bottom:14px">${["Tutte",...CONDS].map(c=>`<button class="chip" data-ac="${c}" aria-pressed="${AF===c}">${c==="Tutte"?"Ogni condizione":c}</button>`).join("")}</div>
 <div class="au">${l.map(a=>cardA(a.p,`<span class="cond">${a.c}</span>${nm(a.p)}<div style="font-size:22px;font-weight:800">${a.bid} €</div><div class="st">${a.bids} offerte · <span class="cd" data-end="${a.end}"></span></div><div class="st">Nuovo da ${a.p.pr} € · <span class="save">-${Math.round((1-a.bid/a.p.pr)*100)}%</span></div><a class="btn" ${ext("eBay",a.p.n)} style="margin-top:8px;padding:9px 16px">Fai un'offerta su eBay</a>`)).join("")||`<p class="empty">Nessuna asta con questi filtri.</p>`}</div>
 <p class="note">Esempio: nel sito vero le aste arrivano da eBay Partner Network e il pulsante porta all'asta.</p></div></main>`;
}
const TQ=[
["bud","Quanto vuoi spendere al massimo?",[["200","Fino a 200 €"],["300","Fino a 300 €"],["450","Fino a 450 €"],["650","Fino a 650 €"],["900","Senza limiti"]]],
["br","Hai una marca preferita?",[["any","Nessuna, voglio il migliore"],["Samsung","Samsung"],["Apple","Apple (iPhone)"],["Xiaomi","Xiaomi"],["Oppo","Oppo"],["Motorola","Motorola"]]],
["sz","Come lo vuoi in mano?",[["light","Piccolo e leggero"],["any","Normale"],["big","Grande, schermo ampio"]]],
["use","Cosa ci fai di più?",[["social","WhatsApp, social, internet"],["foto","Foto e video"],["game","Giochi"],["work","Lavoro, sempre in giro"]]],
["keep","Quanto pensi di tenerlo?",[["2","1-2 anni"],["4","3-4 anni"],["6","5 anni o più"]]],
["pri","Cosa conta di più per te?",[["price","Spendere poco"],["bat","Batteria"],["cam","Fotocamera"],["perf","Velocità"]]]];
function tScore(p,a){let s=p.score*2;
 if(a.sz==="light")s+=(190-p.w)*.5+(6.6-p.s)*8;if(a.sz==="big")s+=(p.s-6.5)*25;
 s+={social:p.bat/800,foto:p.cam*3,game:p.perf*3,work:p.bat/400}[a.use]||0;
 if(a.keep!=="2")s+=(p.upd-2026)*(a.keep==="6"?3:1.5);
 s+={price:(+a.bud-p.pr)/15,bat:p.bat/300,cam:p.cam*3,perf:p.perf*3}[a.pri]||0;return s}
function tWhy(p,a){const r=[];
 if(a.sz==="light")r.push(`Pesa ${p.w} g, schermo ${p.s}"`);if(a.sz==="big")r.push(`Schermo ampio da ${p.s}"`);
 if(a.use==="foto"||a.pri==="cam")r.push(`Fotocamera ${p.cam}/10`);if(a.use==="game"||a.pri==="perf")r.push(`Prestazioni ${p.perf}/10`);
 if(a.use==="work"||a.use==="social"||a.pri==="bat")r.push(`Batteria ${p.bat} mAh`);
 if(a.keep!=="2")r.push(`Aggiornamenti fino al ${p.upd}`);r.push(`${p.pr} € ${suS(p)}`);return r}
function test(){
 if(T.step<TQ.length){const [k,t,o]=TQ[T.step];
  return top("guida","Test: lo smartphone per te",`Domanda ${T.step+1} di ${TQ.length}`+guideAgg("_test"))+`<main class="g"><div class="wrap" style="max-width:720px"><div class="prog"><i style="width:${(T.step+1)/TQ.length*100}%"></i></div>
  <h2 style="margin-top:6px;font-size:28px">${t}</h2><div class="opts">${o.map(([v,l])=>`<button class="opt" data-t="${k}" data-v="${v}">${l}</button>`).join("")}</div>
  ${T.step?`<button class="btn ghost" data-back style="margin-top:14px">Indietro</button>`:""}</div></main>`}
 const a=T.a,c=P.filter(p=>p.pr<=+a.bud&&(a.br==="any"||p.b===a.br)).map(p=>({p,s:tScore(p,a)})).sort((x,y)=>y.s-x.s).slice(0,3);
 if(!c.length)return top("guida","Nessun telefono trovato","Con questo budget non ci sono modelli di quella marca.")+`<main class="g"><div class="wrap"><button class="btn" data-restart>Rifai il test</button></div></main>`;
 const pct=x=>Math.max(55,Math.round(96-(c[0].s-x.s)*1.2)),f=c[0].p;
 const dif=(p,q)=>{const L=[],db=Math.round((p.bat-q.bat)/q.bat*100),dw=p.w-q.w,dp=p.pr-q.pr;
  if(dp<=-10)L.push([1,`${-dp} € in meno`,"price"]);if(dp>=10)L.push([0,`${dp} € in più`,"price"]);
  if(Math.abs(db)>=5)L.push([db>0?1:0,`Batteria ${db>0?"+":""}${db}%`,"bat"]);
  if(p.cam!==q.cam)L.push([p.cam>q.cam?1:0,`Fotocamera ${p.cam>q.cam?"migliore":"meno buona"}`,"cam"]);
  if(p.perf!==q.perf)L.push([p.perf>q.perf?1:0,p.perf>q.perf?"Più veloce":"Meno veloce","perf"]);
  if(Math.abs(dw)>=8)L.push([dw<0?1:0,`${Math.abs(dw)} g ${dw<0?"più leggero":"più pesante"}`,"w"]);
  if(p.upd!==q.upd)L.push([p.upd>q.upd?1:0,`Aggiornamenti fino al ${p.upd}`,"upd"]);return L};
 const SC={price:"vuoi spendere meno",bat:"vuoi più autonomia",cam:"le foto contano di più",perf:"giochi o usi app pesanti",w:"lo vuoi più leggero",upd:"vuoi tenerlo più a lungo"};
 const role=(x,i)=>{if(!i)return"Scelta KualPhone";const d=x.p.pr-f.pr;return d<=-20?"Spendi meno":d>=20?"Più completo":"Alternativa"};
 return top("guida","La tua classifica",`I ${c.length} telefoni più adatti a te, e perché.`)+`<main class="g"><div class="wrap">
 <div class="pod">${c.map((x,i)=>{const p=x.p,D=i?dif(p,f):[],g=D.filter(d=>d[0]),l=D.filter(d=>!d[0]);
  return `<div class="podc${i?"":" first"}" style="animation-delay:${i*.12}s"><span class="rib r${i}">${role(x,i)}</span><div class="rank">${i+1}°</div>${ph(p,128)}<div class="match" style="margin-top:8px">${pct(x)}% adatto a te</div><h3>${esc(p.n)}</h3>
  <div class="pp"><b>${p.pr} €</b>${p.deal>3?`<s>${p.hist[0]} €</s>`:""}</div><div class="st">${suS(p)}${p.deal>3?` · sceso del ${p.deal}% in 6 mesi`:""}</div>
  <div class="whyb"><b>Perché è ${i+1}°</b>${i?`<ul class="dl">${g.slice(0,2).map(d=>`<li class="s1">${d[1]} del 1°</li>`).join("")}${l.slice(0,1).map(d=>`<li class="s-1">${d[1]}</li>`).join("")}</ul><p class="sc">Sceglilo se ${g[0]?SC[g[0][2]]:"preferisci questa marca"}.</p>`
   :`<ul class="dl">${tWhy(p,a).slice(0,3).map(y=>`<li class="s1">${esc(y)}</li>`).join("")}</ul><p class="sc">È quello che risponde meglio a tutto ciò che hai chiesto.</p>`}</div>
  <a class="btn${i?" ghost":""}" href="#p-${p.id}" style="width:100%">Vedi le offerte</a></div>`}).join("")}</div>
 <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:16px">${c.length>1?`<a class="btn" href="${cmpH(c.map(x=>x.p.id))}">Confronta i ${c.length}</a>`:""}<button class="btn ghost" data-restart>Rifai il test</button><button class="btn ghost" data-share="">Condividi</button><span id="shok" class="ok"></span></div></div></main>`;
}
function invita(){return top("invita","Invita gli amici, sblocca di più","Ogni amico che si registra con il tuo link ti fa salire di livello.")+`<main class="g"><div class="wrap" style="max-width:820px"><div class="box">
 <div class="keys"><div>Amici invitati<b>3</b></div><div>Livello<b>Avvisi illimitati</b></div><div>Prossimo<b>tra 2 amici</b></div></div>
 <p><b>Livelli</b><br>3 amici: avvisi prezzo illimitati<br>5 amici: offerte lampo in anteprima, 1 ora prima<br>10 amici: badge Esperto KualPhone sulle tue opinioni</p>
 <div class="alert"><input readonly value="kualphone.com/i/TUONOME" style="width:15em" aria-label="Il tuo link"><button class="btn" data-share="https://kualphone.com/i/TUONOME">Copia il link</button></div><p id="shok" class="ok"></p>
 <p class="note">Esempio di area personale dopo l'accesso.</p></div></div></main>`}

function opinions(p){loadRev(p.id);const l=REV[p.id]||[];
 const list=l.length?l.map(r=>`<div class="rv"><b style="color:var(--mid)">${"★".repeat(r.s)}${"☆".repeat(5-r.s)}</b> <span class="st">${esc(r.u)}${r.d?" · "+new Date(r.d).toLocaleDateString("it-IT"):""}</span><p style="margin:4px 0 0">${esc(r.t)}</p></div>`).join(""):`<p class="empty" style="padding-top:0">Ancora nessuna opinione. Scrivi la prima.</p>`;
 if(!revOpen)return list+`<button class="btn ghost" data-ro style="margin-top:10px">Scrivi un'opinione</button>`;
 if(!USER)return list+`<div class="login"><b>Accedi per scrivere</b><p class="st" style="margin:4px 0 10px">Solo chi accede può lasciare un'opinione: così restano vere.</p><button class="btn" data-login="">Continua con Google</button></div>`;
 return list+`<form id="rvf" style="margin-top:10px"><div class="stars">${[1,2,3,4,5].map(n=>`<label class="chip"><input type="radio" name="s" value="${n}"${n===5?" checked":""}> ${n} ★</label>`).join("")}</div><textarea id="rvt" required placeholder="Com'è il telefono dopo qualche settimana d'uso?" style="margin-top:10px"></textarea><button class="btn" style="margin-top:8px">Pubblica</button></form>`}
function profilo(){const fl=[...FAV].map(i=>byId[i]);
 return top("profilo","Il tuo profilo",USER?`Ciao ${esc(USER)}: preferiti e avvisi sono salvati sul tuo account.`:"Accedi con Google per salvare preferiti e avvisi su tutti i tuoi dispositivi.",`<div class="pills">${USER?`<button class="hbtn" data-logout>Esci</button>`:`<button class="hbtn" data-login="">Continua con Google</button>`}</div>`)+
 `<main class="g"><div class="wrap"><div class="two"><div class="box"><h2 style="margin-top:0">Preferiti</h2>${fl.length?`<div class="sug">${fl.map(p=>`<a href="#p-${p.id}"><span>${esc(p.n)}</span><b>${p.pr} €</b></a>`).join("")}</div>`:`<p class="empty">Tocca ♡ su un telefono per salvarlo qui.</p>`}</div>
 <div class="box"><h2 style="margin-top:0">Avvisi prezzo</h2>${ALERTS.length?ALERTS.map((a,i)=>{const p=nameOf(a.k);return p?`<div class="offer"><span><b><a href="${p.h}">${esc(p.n)}</a></b><br><span class="st">sotto ${a.v} €</span></span><span></span><button class="btn ghost" data-ra="${i}" style="padding:8px 12px">Togli</button></div>`:""}).join(""):`<p class="empty">Nessun avviso. Crealo dalla scheda di un prodotto.</p>`}</div></div></div></main>`}
const INFO={partner:["Per i negozi partner",`<p><b>KualPhone</b> è un comparatore italiano di smartphone ed elettronica: oltre 6.500 schede prodotto in 20 categorie, con filtri, confronti affiancati, guide ai regali e il punteggio KQ. Il sito è online su <b>kualphone.com</b> ed è pensato prima di tutto per chi naviga da telefono.</p><p><b>Come promuoviamo i negozi</b></p><ul><li>Schede prodotto e confronti con il pulsante che porta direttamente alla pagina del negozio.</li><li>Elenco dei negozi ordinato solo per prezzo totale, spedizione inclusa.</li><li>Guide e pagine regalo per fascia di prezzo.</li><li>Canale Telegram <a href="https://t.me/kualphoneofferte" target="_blank" rel="noopener">@kualphoneofferte</a> e profili social con prodotti scelti.</li></ul><p><b>Le nostre regole</b></p><ul><li>Prezzi solo dai feed ufficiali dei negozi tramite le reti di affiliazione, aggiornati in automatico ogni 3 ore. Niente prezzi inventati o copiati da altri siti.</li><li>Nessun codice sconto non autorizzato, nessuna pubblicità a pagamento sul nome del vostro marchio, niente email non richieste.</li><li>Link diretti e dichiarati (<i>rel="sponsored"</i>), con tracciamento dei clic per abbinare correttamente le vendite.</li><li>Il vostro logo e i vostri testi li usiamo solo se ce li fornite voi o la rete di affiliazione.</li></ul><p><b>Contatti per le affiliazioni:</b> <a href="mailto:info@kualphone.com">info@kualphone.com</a>. I dati fiscali del titolare sono disponibili su richiesta scritta a questo indirizzo.</p>`],
resi:["Resi, garanzia e spedizioni",`<p><b>KualPhone non vende prodotti.</b> Confrontiamo i prezzi dei negozi partner: l'ordine, il pagamento, la spedizione e il reso sono gestiti dal negozio da cui compri.</p><p><b>Spedizioni.</b> Dove il negozio comunica il costo di consegna, lo sommiamo al prezzo e ordiniamo per costo totale. Tempi e corrieri sono quelli indicati dal negozio nella pagina del prodotto.</p><p><b>Recesso.</b> Per gli acquisti online da negozi dell'Unione Europea hai 14 giorni per ripensarci, come previsto dalla legge. Le condizioni di reso sono sul sito del negozio.</p><p><b>Garanzia.</b> I prodotti nuovi hanno 2 anni di garanzia legale. Sui marketplace (come eBay) la garanzia dipende dal venditore: controlla che sia un venditore in Italia e che l'annuncio sia "nuovo".</p><p><b>Non ci sono pagamenti su KualPhone.</b> Paghi solo sul sito del negozio, con i metodi che il negozio offre.</p><p>Qualcosa non va con un prezzo o un annuncio? Scrivi a <b>info@kualphone.com</b>.</p>`],
scelta:["Come scegliamo i prodotti",`<p><b>1. Schede.</b> Caratteristiche controllate, mai copiate da altri comparatori. Se un dato manca lo scriviamo, non lo inventiamo.</p><p><b>2. Prezzi.</b> Solo da negozi partner, tramite reti di affiliazione o API ufficiali, con negozio e data dell'ultimo controllo. Se non c'è un prezzo verificato scriviamo "non disponibile".</p><p><b>3. Ordine.</b> Solo per costo totale, spedizione inclusa. Le commissioni non cambiano l'ordine.</p><p><b>4. Punteggio KQ.</b> Voto da 4 a 10 calcolato su caratteristiche e prezzo, uguale per tutti.</p><p><b>5. Cosa escludiamo.</b> Usato o "come nuovo", ricondizionati, versioni non per l'Italia, accessori, preordini e annunci con prezzi fuori scala.</p><p><b>6. Errori.</b> Se trovi un prezzo sbagliato scrivi a <b>info@kualphone.com</b>: controlliamo e correggiamo.</p>`],
chi:["Chi siamo",`<p>KualPhone ti aiuta a scegliere lo smartphone, il televisore o il dispositivo giusto e a trovarlo al prezzo più basso tra i negozi italiani.</p><p>Per ogni prodotto confrontiamo prezzi, caratteristiche, durata degli aggiornamenti e costi nel tempo, e li riassumiamo nel <b>punteggio KQ</b>: un voto da 0 a 10 calcolato solo sulle caratteristiche tecniche e sul prezzo, uguale per tutti i negozi.</p><p>Il servizio è gratuito e indipendente: nessun negozio può pagare per migliorare il punteggio di un prodotto.</p><p>KualPhone è un progetto indipendente italiano.</p>`],
 negozi:["Negozi verificati",`<p><b>Su KualPhone trovi solo negozi partner ufficiali.</b> Prima di mostrare un negozio controlliamo che sia un'azienda registrata, con ragione sociale, partita IVA e sede indicate sul proprio sito, e che abbia condizioni di vendita, spedizione e reso chiare e consultabili.</p><p>Collaboriamo con i negozi solo attraverso programmi di affiliazione riconosciuti, che a loro volta approvano e controllano i negozi che ne fanno parte.</p><p><b>Acquisti tutelati.</b> Per i negozi con sede nell'Unione Europea valgono le garanzie previste dalla legge: 14 giorni per il recesso negli acquisti online e 2 anni di garanzia legale sui prodotti nuovi. Prima di pagare trovi sempre sul sito del negozio le sue condizioni.</p><p><b>Se qualcosa non va, scrivici.</b> Se un negozio non rispetta questi requisiti o hai avuto un problema, scrivi a <a href="mailto:info@kualphone.com">info@kualphone.com</a>: verifichiamo e, se serve, lo togliamo dal sito.</p><p class="st">L'acquisto avviene sempre sul sito del negozio, che è responsabile della vendita, della consegna e dell'assistenza.</p>`],
guadagno:["Come guadagniamo",`<p>Il sito è gratis per chi lo usa. Alcuni link verso i negozi sono <b>link di affiliazione</b>: se compri dopo aver cliccato, il negozio ci riconosce una piccola commissione. <b>Tu paghi lo stesso prezzo</b>, senza costi aggiuntivi.</p><p>Le commissioni non influenzano mai classifiche e punteggi: l'ordine dei prezzi dipende solo dal prezzo totale (spedizione inclusa) e il punteggio KQ solo da caratteristiche e prezzo. Mostriamo solo negozi partner verificati: <a href="#info-negozi">ecco come li scegliamo</a>.</p><p>I link di affiliazione sono segnalati nel codice della pagina come "sponsored".</p>`],
 privacy:["Informativa privacy",`<p><b>Titolare del trattamento:</b> Maurizio Bevilacqua (ditta individuale KualPhone), contatto: info@kualphone.com. I dati fiscali e la sede sono comunicati su richiesta scritta.</p><p><b>Quali dati trattiamo</b></p><ul><li><b>Dati di navigazione</b> (indirizzo IP, tipo di browser, pagine visitate): raccolti dal fornitore di hosting Cloudflare per far funzionare il sito e proteggerlo da attacchi.</li><li><b>Preferenze salvate sul tuo dispositivo</b> (tema chiaro/scuro, scelta cookie, telefono selezionato): restano nel tuo browser e non vengono inviate a noi.</li><li><b>Account, se accedi con Google</b>: nome, email e foto del profilo che Google ci comunica, più i preferiti, gli avvisi di prezzo e le opinioni che salvi. Usiamo un cookie tecnico di sessione per tenerti collegato. Non riceviamo la tua password.</li><li><b>Email</b>: la usiamo solo per inviarti gli avvisi di prezzo che hai chiesto o per risponderti se ci scrivi.</li><li><b>Opinioni</b>: sono pubbliche con il tuo nome di battesimo; la tua email non viene mostrata.</li></ul><p><b>Base giuridica:</b> esecuzione del servizio richiesto (avvisi, risposte), legittimo interesse alla sicurezza del sito, consenso per i cookie di affiliazione.</p><p><b>Conservazione:</b> account, preferiti e avvisi finché non li cancelli o per massimo 24 mesi di inattività; le email ricevute per il tempo necessario a rispondere.</p><p><b>Destinatari:</b> Google (solo per l'accesso con il tuo account), Cloudflare Inc. (hosting e database, con garanzie per i trasferimenti extra UE tramite clausole contrattuali standard). Non vendiamo né cediamo i tuoi dati.</p><p><b>I tuoi diritti:</b> accesso, rettifica, cancellazione, limitazione, opposizione e portabilità (artt. 15-22 GDPR), scrivendo a info@kualphone.com. Puoi anche presentare reclamo al Garante per la protezione dei dati personali (garanteprivacy.it).</p><p class="st">Ultimo aggiornamento: 10 dicembre 2026.</p>`],
 cookie:["Cookie",`<p><b>Cookie tecnici</b> (sempre attivi): servono a far funzionare il sito e a ricordare le tue scelte, ad esempio tema e preferenze cookie. Non richiedono consenso.</p><p><b>Cookie di affiliazione dei negozi</b> (solo con il tuo consenso): quando clicchi su un negozio partner, il negozio o la rete di affiliazione (ad esempio Amazon o altre reti di affiliazione) può salvare un cookie per riconoscere che l'acquisto arriva da KualPhone. Sono gestiti da loro secondo le rispettive informative.</p><p>Non usiamo cookie pubblicitari di profilazione propri.</p><p>Puoi cambiare scelta in qualsiasi momento con il pulsante qui sotto o cancellare i cookie dalle impostazioni del browser.</p>`],
 termini:["Termini d'uso",`<p>Testi, punteggi KQ, grafica, logo e codice di KualPhone sono protetti dal diritto d'autore e dalla legge sulle banche dati (L. 633/1941, artt. 64-quinquies e 102-bis). <b>È vietato copiare, ripubblicare o estrarre in modo sistematico</b> (anche con programmi automatici, scraping o bot) contenuti, prezzi o dati del sito senza autorizzazione scritta. <b>È vietato anche usare il sito per addestrare, istruire o alimentare sistemi di intelligenza artificiale</b>: ci riserviamo espressamente i diritti di estrazione di testo e dati (art. 70-quater L. 633/1941 e art. 4 Direttiva UE 2019/790).</p><p>Puoi condividere liberamente i link alle pagine.</p><p>I prezzi sono forniti dai negozi e possono cambiare: fa fede il prezzo mostrato dal negozio al momento dell'acquisto.</p><p class="st">Ultimo aggiornamento: 16 dicembre 2026.</p>`],
 contatti:["Contatti",`<p>Per domande, segnalazioni di prezzi sbagliati o richieste sui tuoi dati scrivici a <b>info@kualphone.com</b>.</p><p>Rispondiamo di solito entro 2 giorni lavorativi.</p>`]};
function info(k){const [t,x]=INFO[k]||INFO.chi;return top("",t,"")+`<main class="g"><div class="wrap" style="max-width:760px"><div class="box legal">${x}${k==="cookie"?`<button class="btn ghost" id="ckReset" style="margin-top:12px">Cambia scelta cookie</button>`:""}</div></div></main>`}
function fab(){const h=R()||"home",n=filtered().length,k=catOf(h);
 const act=(F.brands.size?1:0)+(F.max<2000?1:0)+(F.w<230?1:0)+(F.ram?1:0)+(F.ita?1:0);
 const pp=h.startsWith("p-")&&byId[h.slice(2)];let out="";
 if(pp)out=`<button class="fpill" id="goP"><span>Prezzi<small>${isL(pp)?(pp.offers[0].est===1?"listino al lancio":"indicativo"):"in "+pp.offers.length+(pp.offers.length>1?" negozi":" negozio")}</small></span><span class="b pink">Da ${pp.pr+pp.vars[VSEL[pp.id]||0].d} €</span></button>`;
 else if(h==="home"){const cc=ICE.cats&&ICE.cats.find(x=>x.k==="telefoni");out=cc?`<a class="fpill" href="#ct-telefoni" data-fopen style="text-decoration:none"><span>Filtra<small>tutti i ${cc.cnt.toLocaleString("it-IT")} telefoni</small></span><span class="b">Apri</span></a>`:`<button class="fpill" id="openF"><span>Filtra<small>${act?act+" filtri attivi · ":""}${n} telefoni</small></span><span class="b">Apri</span></button>`}
 else if(h==="tv"||(k&&k!=="phone"&&h==="c-"+k)){const f=fx(k),L=catItems(k),na=(f.brands.size?1:0)+(f.max<Math.max(...L.map(t=>t.pr))?1:0);out=`<button class="fpill" data-fxopen><span>Filtra<small>${na?na+" filtri attivi · ":""}${applyFX(k,L).length} ${catName(k).toLowerCase()}</small></span><span class="b">Apri</span></button>`}
 if(k==="phone"&&cmp.size&&!pp)out+=`<a class="fpill c" href="${cmpH([...cmp])}">Confronta ${cmp.size}</a><button class="fpill xx" data-cmpclr="phone" aria-label="Svuota confronto">×</button>`;
 else if(k&&k!=="phone"&&cxSet(k).size&&!h.startsWith("cx-"))out+=`<a class="fpill c" href="#cx-${k}--${[...cxSet(k)].join("--")}">Confronta ${cxSet(k).size}</a><button class="fpill xx" data-cmpclr="${k}" aria-label="Svuota confronto">×</button>`;
 if(ICMP.length&&!h.startsWith("ic-cmp-"))out+=(ICMP.length>1?`<a class="fpill c" href="#ic-cmp-${ICMP.join("--")}">Confronta ${ICMP.length}</a>`:`<span class="fpill c" style="opacity:.85">Scegli un altro modello</span>`)+`<button class="fpill xx" data-icclr aria-label="Svuota confronto">×</button>`;
 $("fab").innerHTML=out;
}
function drawSheet(){const s=$("sheet");s.hidden=!SHEET;if(!SHEET)return;if(SHEET!=="f"){s.innerHTML=({v:versHtml,m:moreHtml,l:listsHtml,s:scoreHtml,fx:fxHtml,u:acctHtml}[SHEET])();return}const brands=[...new Set(P.map(p=>p.b))];
 s.innerHTML=`<div class="sp" role="dialog" aria-label="Filtri"><h3>Filtra e ordina <button class="btn ghost" data-close style="padding:8px 14px;min-height:0">Chiudi</button></h3>
 <div class="f"><label class="t" for="fMax">Prezzo massimo <span>${F.max>=2000?"nessun limite":F.max+" €"}</span></label><input id="fMax" type="range" min="150" max="2000" step="10" value="${F.max}"></div>
 <div class="f"><label class="t" for="fW">Peso massimo <span>${F.w} g</span></label><input id="fW" type="range" min="160" max="230" value="${F.w}"></div>
 <div class="f"><label class="t">RAM minima</label><div class="chips">${[0,8,12].map(v=>`<button class="chip" data-ram="${v}" aria-pressed="${F.ram===v}">${v?v+" GB":"Qualsiasi"}</button>`).join("")}</div></div>
 <div class="f"><label class="t">Ordina per</label><div class="chips">${[["score","KQ"],["price","Prezzo"],["w","Più leggeri"],["bat","Batteria"]].map(([v,l])=>`<button class="chip" data-sort="${v}" aria-pressed="${F.sort===v}">${l}</button>`).join("")}</div></div>
 <div class="f"><label class="t">Marche</label>${bIn()}<div class="chips">${brands.map(b=>`<button class="chip"${bHid(b)} data-b="${b}" aria-pressed="${F.brands.has(b)}">${b}</button>`).join("")}</div></div>
 <div class="f"><label class="t">Mercato</label><div class="chips"><button class="chip" data-ita="0" aria-pressed="${!F.ita}">Tutti i prezzi</button><button class="chip" data-ita="1" aria-pressed="${F.ita}">Solo versione italiana</button></div></div>
 <button class="btn" data-close style="width:100%">Mostra ${filtered().length} telefoni</button></div>`}
function bindHist(){const hs=$("hist");if(!hs)return;const p=byId[hs.dataset.id]||HMAP[hs.dataset.id],n=p.hist.length,mx=Math.max(...p.hist),mn=Math.min(...p.hist);
 const mv=e=>{const r=hs.getBoundingClientRect(),f=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),i=Math.round(f*(n-1)),x=i/(n-1)*300,hx=$("hx");
  hx.setAttribute("x1",x);hx.setAttribute("x2",x);hx.setAttribute("visibility","visible");
  const d=new Date();d.setDate(d.getDate()-(n-1-i)*7);const tip=$("htip");tip.hidden=false;
  tip.textContent=d.toLocaleDateString("it-IT",{day:"numeric",month:"short"})+": "+p.hist[i]+" €";
  tip.style.left=Math.min(r.width-120,Math.max(0,f*r.width-60))+"px";tip.style.top=Math.max(0,(8+(mx-p.hist[i])/(mx-mn||1)*84)/100*r.height-36)+"px"};
 hs.addEventListener("pointerdown",mv);hs.addEventListener("pointermove",mv)}
const fmt=ms=>{if(ms<=0)return"Terminata";const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return "finisce tra "+(h?h+"h ":"")+m+"m "+String(x).padStart(2,"0")+"s"};
function tick(){document.querySelectorAll(".cd").forEach(el=>{const ms=+el.dataset.end-Date.now();el.textContent=fmt(ms);el.classList.toggle("hot",ms<3600000)})}
const ticker=setInterval(tick,1000);
// ===== Catalogo completo: schede ufficiali dei produttori (Icecat). Prezzi solo quando arrivano dai negozi. =====
const ICE={cats:undefined,list:{},p:{},busy:{},fp:{}};
function iceGet(key,url,set){if(ICE.busy[key])return;ICE.busy[key]=1;fetch(url).then(r=>r.ok?r.json():false).catch(()=>false).then(d=>{set(d||false);ICE.busy[key]=0;render(true)})}
const iceLoad=()=>`<main class="g"><div class="wrap"><p class="kload st" style="padding:24px 0">Caricamento della scheda in corso…</p></div></main>`;
const iceErr=()=>`<main class="g"><div class="wrap"><p class="empty">Questa pagina non è disponibile. <a href="#catalogo">Torna al catalogo</a></p></div></main>`;
const iceImg=(u,n,z)=>(u&&(u[0]==="~"?u="https://images.icecat.biz/img/"+u.slice(1):u[0]==="^"&&(u=kImg(u))),u)?`<img class="icimg" src="${esc(u)}" alt="${esc(n)}" width="${z}" height="${z}" loading="lazy" referrerpolicy="no-referrer">`:"";
const ICEPG=48;
// prezzi veri dei negozi (public/data/prezzi.js, chiave "scheda:<id>"): il più basso, spedizione inclusa
const ICMP=[];
function iceCmp(arg){const ids=arg.split("--").filter(Boolean).slice(0,3);let wait=false;
 for(const id of ids){if(ICE.p[id]===undefined){wait=true;const b=iceBucket(id);iceGet("b"+b,"/data/p/"+b+".json?v="+(ICE.v||""),d=>{if(d)Object.assign(ICE.p,d);if(!ICE.p[id])ICE.p[id]=false})}}
 const hd=top("categorie","Confronto","In verde il migliore per ogni voce.",`<div class="crumb"><a href="#categorie">Categorie</a> › <a href="#catalogo">Catalogo</a> › <span>Confronto</span></div>`);
 if(wait)return hd+iceLoad();const T=ids.map(id=>ICE.p[id]).filter(Boolean);if(T.length<2)return hd+`<main class="g"><div class="wrap"><p class="empty">Scegli almeno due modelli dall'elenco con il pulsante "+ Confronta". <a href="#catalogo">Torna al catalogo</a></p></div></main>`;
 const C=iceCatsGet(),ck=T[0].c,c=C&&C.find(x=>x.k===ck);
 // i filtri in più (HDR, consumi, porte…) stanno solo nell'elenco della categoria
 if(C===undefined||(c&&ICE.list[ck]===undefined)){if(c)iceGet("l"+ck,"/data/cat/"+ck+".json?v="+(ICE.v||""),d=>{ICE.list[ck]=d&&icePrezzi(d)});return hd+iceLoad()}
 const LI=ICE.list[ck]||[],TF=T.map(t=>({...t.f,...((LI.find(x=>x.id===t.id)||{}).f)}));
 const F=(c&&c.fil||[]).filter(x=>x.u!=="none"&&x.k!=="tipo"),fv=(f,v)=>v===undefined||v===""||v===null?"non indicato":f.u==="x"?(v?"Sì":"No"):v===true?"Sì":Array.isArray(v)?v.join(", "):typeof v==="number"?v.toLocaleString("it-IT")+(f.k==="sc"?"\"":(f.un||"")):String(v);
 const rows=F.map(f=>{const V=T.map((t,i)=>{const v=TF[i][f.k];return v===undefined&&f.u==="x"?sinoNo(t,f.k):v});return[f.l,V.map(v=>fv(f,v)),cmpWin(rkCat(ck,f,T,V))]}).filter(r=>r[1].some(x=>x!=="non indicato"));
 return hd+`<main class="g"><div class="wrap"><div class="iccmp"><table><thead><tr><th></th>${T.map(t=>`<th><a href="#sc-${t.id}">${iceImg(t.img,t.n,64)}<b>${esc(t.n)}</b></a><a class="btn" ${AZ(t.n)} style="padding:8px 6px;margin-top:8px;font-size:12px;text-align:center">Vedi su Amazon</a></th>`).join("")}</tr></thead><tbody>${rows.map(([l,v,w])=>`<tr><th>${esc(l)}</th>${v.map((x,i)=>`<td${x==="non indicato"?' class="st"':w[i]?' class="win"':""}>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="note">Dove un dato non è indicato dal produttore o dall'elenco, leggi la scheda completa. Il prezzo lo vedi sul sito del negozio.</p></div></main>`}
const iceRic=id=>{const r=window.KP_PREZZI&&KP_PREZZI.r&&KP_PREZZI.r["scheda:"+id];return r&&r.length?r:null};   // offerte ricondizionate (23/12), sempre separate dal nuovo
const icePr=id=>{const e=window.KP_PREZZI&&KP_PREZZI.p&&KP_PREZZI.p["scheda:"+id]||ICE.fp[id];if(!e||!e.o||!e.o.length)return null;return e};
const iceFp=L=>{for(const t of L||[])if(t.pv)ICE.fp[t.id]={o:[{v:t.pv[0],s:""}]};return L};   // prezzo minimo dei prodotti dai negozi, già scritto nell'elenco
const TVSZ=/(?<!\d)(24|28|32|40|42|43|46|48|49|50|55|58|60|65|70|75|77|80|82|83|85|86|98|100)(?!\d)/;
function icDeriveSc(t){const f=t.f||(t.f={});if(f.tec==="LED"&&/mini[ -]?led/i.test(t.n))f.tec="Mini LED";if(f.sc!==undefined||!/\bTV\b/i.test(t.n)||/stick|box|apple tv|google tv streamer/i.test(t.n))return;const m=String(t.n).match(TVSZ);if(m)f.sc=+m[1]}
function icePrezzi(L){let n=0;L.pm=0;iceFp(L);for(const t of L){icDeriveSc(t);const e=icePr(t.id),rc=!e&&iceRic(t.id);if(e||rc){(t.f=t.f||{}).pr=Math.round(Math.min(...(e?e.o:rc).map(o=>o.v+(o.sp||0))));t.rc=rc?1:0;n++}}L.np=n;return L}

// KQ: punteggio di qualità calcolato solo dalle caratteristiche ufficiali (4–10). Il "qualità-prezzo" aggiunge il prezzo vero quando c'è.
const KQW={telefoni:{ram:1,mem:.7,bat:1,mp:.8,hz:.8,fch:.5,sc:.3}};
function iceKQ(L,k){if(!L||L.kq)return L;const C=ICE.cats,c=C&&C.find(x=>x.k===k);if(!c)return L;L.kq=1;const D=c.fil||[],W=KQW[k]||{};
 for(const t of L){const f=t.f=t.f||{};if(!f.ram||!f.mem){const h=(t.hl||[]).map(x=>x[1]).join(" ")+" "+t.n,m=h.match(/(\d+)\s*GB\s*\+\s*(\d+)\s*(GB|TB)/i);if(m){f.ram=f.ram||+m[1];f.mem=f.mem||+m[2]*(/TB/i.test(m[3])?1000:1)}}}
 const up=D.filter(F=>F.u==="m"||F.s).map(F=>F.k),dn=D.filter(F=>F.u==="M").map(F=>F.k);
 const num=[...new Set([...up,...Object.keys(W)])].filter(x=>x!=="pr"&&L.filter(t=>+t.f[x]>0).length>=5),inv=dn.filter(x=>x!=="pr"&&L.filter(t=>+t.f[x]>0).length>=5),xs=D.filter(F=>F.u==="x").map(F=>F.k);
 const R={};for(const x of [...num,...inv])R[x]=L.map(t=>+t.f[x]).filter(v=>v>0).sort((a,b)=>a-b);
 const pct=(x,v)=>{const a=R[x];if(!(v>0)||!a||!a.length)return null;let lo=0,hi=a.length;while(lo<hi){const m=(lo+hi)>>1;if(a[m]<v)lo=m+1;else hi=m}let h=lo;while(h<a.length&&a[h]===v)h++;return (lo+h)/2/a.length};
 const ymax=Math.max(0,...L.map(t=>t.y||0)),all=num.length+inv.length;
 for(const t of L){const f=t.f;let s=0,w=0,kn=0;
  for(const x of num){const wt=W[x]||(D.find(F=>F.k===x&&F.s)?.8:.5),q=pct(x,+f[x]);if(q!==null)kn++;s+=wt*(q===null?.42:q);w+=wt}
  for(const x of inv){const q=pct(x,+f[x]);if(q!==null)kn++;s+=.35*(q===null?.42:1-q);w+=.35}
  for(const x of xs){s+=.2*(f[x]?1:0);w+=.2}
  if(k==="telefoni"){s+=/5G/.test(f.rete||t.n)?1:0;w+=1;s+=/OLED/i.test(f.pan||"")?.8:0;w+=.8;const ip=String(f.ip||"");s+=/6[789]/.test(ip)?.5:/5\d/.test(ip)?.25:0;w+=.5}
  const age=t.y?Math.max(0,ymax-t.y):5;s+=1.4*Math.max(0,1-age/5);w+=1.4;
  let q=4+5.9*s/w;if(k==="telefoni"&&f.tipo&&!/smart/i.test(f.tipo))q=Math.min(q,6.4);t.q=Math.round(q*10)/10;t.qk=all<3?1:kn/all}
 const Q=L.filter(t=>t.qk>=.5).map(t=>t.q).sort((a,b)=>a-b),qm=Q[Q.length>>1]||6;for(const t of L)if(t.qk<.5)t.q=Math.min(t.q,qm);
 return L}
const kqCol=q=>`hsl(${Math.round(Math.max(0,Math.min(1,(q-4.5)/5))*135)} 78% ${q>=7?42:48}%)`;
const kqBadge=(q,t)=>q&&(!t||t.qk>=.5)?`<span class="kqb" title="KQ: punteggio qualità calcolato dalle caratteristiche ufficiali">${ring(q,36)}</span>`:"";
function icfSortL(FL,so,L){if(so==="pr")so="pa";if(so==="pop")return FL;
 if(!L.pm){const v=L.map(t=>t.f&&+t.f.pr).filter(Boolean).sort((a,b)=>a-b);L.pm=v[v.length>>1]||1}const pm=L.pm,pr=t=>t.f&&+t.f.pr||0;
 const key=!so?t=>{const g=pr(t)?Math.log2(pr(t)/pm):0,s=(t.q||0)-(t.f&&t.f.tipo==="Telefono semplice"?4:0);return pr(t)?100+s-(t.qk<.5?Math.max(g,0)+1.5:g):s}   // chi ha pochi dati o è un cellulare a tasti non passa davanti solo perché costa poco
  :so==="new"?t=>(t.y||0)*100+(t.q||0):so==="pa"?t=>pr(t)?1e6-pr(t):-1:so==="pd"?t=>pr(t)||-1:t=>t.f&&+t.f[so]||0;
 return FL.map((t,i)=>[key(t),i,t]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).map(x=>x[2])}

const ICSH=[[/diagonale/i,"Schermo"],[/capacità della ram|^ram|memoria interna$|^memoria interna/i,null],[/capacità memoria interna|archiviazione/i,"Memoria"],[/capacità della batteria/i,"Batteria"],[/^capacità della ram|^ram|^memoria interna$/i,"RAM"],[/modello del processore|famiglia processore/i,"CPU"],[/risoluzione del display|tipologia hd/i,"Risoluzione"],[/tempo massimo di refresh|frequenza di aggiornamento/i,"Hz"],[/capacità cestello|capacità di carico/i,"Carico"],[/centrifuga/i,"Centrifuga"],[/capacità netta totale/i,"Capacità"],[/numero di coperti/i,"Coperti"],[/potenza/i,"Potenza"],[/peso/i,"Peso"],[/tipo di pannello|tecnologia display/i,"Display"],[/sistema operativo|piattaforma/i,"Sistema"]];
function icShort(a,b){let l=null;for(const [re,n] of ICSH)if(re.test(a)&&n){l=n;break}
 if(/^Memoria Interna$/i.test(a))l="RAM";if(!l)l=a.replace(/^(Capacità|Dimensioni|Tipo di|Numero di)\s+/i,"").split(" ").slice(0,2).join(" ");l=l.charAt(0).toUpperCase()+l.slice(1);
 let v=String(b);const m=v.match(/\(([\d.,]+")\)/);if(m)v=m[1].replace(".",",");v=v.replace(/ Pixel$/,"").replace(/\s*\(punti per pollice\)/,"");return [l,v.length>18?v.slice(0,17)+"…":v]}
const icCol=b=>GPAL[hashN(b,1)%GPAL.length];

// Filtri del catalogo: arrivano da /data/catalogo.json (tipi: e scelta, m almeno, M al massimo, r fasce, x sì, g parole)
const icfDefs=k=>{const C=ICE.cats,c=C&&C.find(x=>x.k===k),d=c&&c.fil||[],L=ICE.list[k];return L&&L.np>=3?[{k:"pr",l:"Prezzo",u:"M",un:" €",s:1},...d]:d};
const icfNum=v=>String(v).replace(".",",").replace(/\B(?=(\d{3})+(?!\d))/g,".");
const icfLab=(F,v)=>F.u==="m"?"almeno "+(F.un===" GB"&&v>=1000?v/1000+" TB":icfNum(v)+(F.un||"")):F.u==="M"?"fino a "+(F.un===" g"&&v>=1000?icfNum(v/1000)+" kg":icfNum(v)+(F.un||"")):String(v);
let CF={k:"",lim:48};
const ICFI={
 b:'<path d="M20 12 12 20 4 12V4h8z"/><circle cx="8" cy="8" r="1.4"/>',
 pr:'<path d="M17 6.5A6 6 0 1 0 17 17.5M5 10h9M5 14h9"/>',
 y:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
 ram:'<rect x="3" y="8" width="18" height="8" rx="1.5"/><path d="M7 16v3M11 16v3M15 16v3M7 11v2M11 11v2M15 11v2"/>',
 mem:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
 bat:'<rect x="3" y="8" width="16" height="9" rx="2"/><path d="M21 11v3M9 10l-1.5 3H11l-1.5 3"/>',
 fch:'<path d="M13 3 5 13h6l-1 8 8-10h-6z"/>',
 sc:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
 hz:'<path d="M2 12h3l2-6 3 12 3-9 2 3h7"/>',
 pan:'<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
 mp:'<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 cpu:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
 rete:'<path d="M5 20v-3M10 20v-7M15 20v-11M20 20V5"/>',
 nfc:'<path d="M8 6a8 8 0 0 1 0 12M12 8a5 5 0 0 1 0 8M16 10a2 2 0 0 1 0 4"/>',
 sim:'<path d="M7 3h7l4 4v14H7z"/><rect x="10" y="11" width="5" height="6" rx="1"/>',
 esim:'<path d="M7 3h7l4 4v14H7z"/><path d="M10 14h5M12.5 11.5v5"/>',
 jack:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
 sd:'<path d="M7 3h8l3 3v15H7z"/><path d="M10 6v3M12.5 6v3M15 6v3"/>',
 ip:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>',
 acq:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>',
 peso:'<path d="M6 8h12l2 12H4z"/><circle cx="12" cy="5" r="2"/>',
 form:'<rect x="4" y="4" width="16" height="16" rx="3"/>',
 os:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>',
 tipo:'<path d="M20 12 12 20 4 12V4h8z"/><circle cx="8" cy="8" r="1.4"/>',
 wch:'<circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/>',
 res:'<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M7 21h10"/>',
 smart:'<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M10 9l5 2.500-5 2.500z"/>',
 wifi:'<path d="M3 9a13 13 0 0 1 18 0M6 12.500a8.500 8.500 0 0 1 12 0M9.500 16a3.500 3.500 0 0 1 5 0"/><circle cx="12" cy="19" r="1"/>',
 gps:'<path d="M12 21s6-5.500 6-11a6 6 0 0 0-12 0c0 5.500 6 11 6 11z"/><circle cx="12" cy="10" r="2.200"/>',
 audio:'<path d="M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6"/>',
 bt:'<path d="m7 7 10 10-5 4V3l5 4L7 17"/>',
 anc:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M3 3l18 18"/>',
 cls:'<path d="M13 3 5 13h6l-1 8 8-10h-6z"/>',
 kg:'<path d="M6 8h12l2 12H4z"/><circle cx="12" cy="5" r="2"/>',
 lt:'<path d="M6 4h12v16H6zM6 10h12"/>'};
const icfIco=k=>`<svg class="ifico" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICFI[k]||'<rect x="4" y="4" width="7" height="7" rx="1.500"/><rect x="13" y="4" width="7" height="7" rx="1.500"/><rect x="4" y="13" width="7" height="7" rx="1.500"/><rect x="13" y="13" width="7" height="7" rx="1.500"/>'}</svg>`;

function icfPass(t,k){const f=t.f||{};if(CF.kq&&!((t.q||0)>=+CF.kq))return false;if(CF.b&&!CF.b.split("|").includes(t.b))return false;if(CF.y&&!(t.y>=+CF.y))return false;
 if(CF.q){const n=(t.n+" "+t.b).toLowerCase();if(!CF.q.toLowerCase().split(/\s+/).filter(Boolean).every(w=>n.includes(w)))return false}
 for(const F of icfDefs(k)){const v=CF[F.k];if(v===undefined||v==="")continue;const x=f[F.k];
  if(F.u==="x"){if(!x)return false;continue}
  if(F.u==="e"||F.u==="g"){const S=String(v).split("|");if(Array.isArray(x)?!x.some(z=>S.includes(z)):!S.includes(String(x)))return false;continue}
  const [lo,hi]=String(v).split("~").map(Number);if(x===undefined||x===null||x===""||!(x>=lo&&x<=hi))return false}
 return true}
const icfUnit=F=>F.un||(F.k==="sc"?'"':"");
const icfFmt=(F,v)=>{const u=icfUnit(F);if(u===" GB"&&v>=1000)return icfNum(Math.round(v/100)/10)+" TB";if(u===" g"&&v>=1000)return icfNum(Math.round(v/100)/10)+" kg";return icfNum(v)+u};
function icfHist(vals,all){const n=vals.length,B=Math.min(28,n),c=new Array(B).fill(0);for(const v of all){const i=vals.indexOf(v);if(i>=0)c[Math.min(B-1,Math.floor(i/n*B))]++}const m=Math.max(...c)||1;return c.map(x=>Math.max(6,Math.round(x/m*100)))}
function icfBar(k,L,N){if(ICE.openOnLoad){ICE.openOnLoad=0;ICE.sheet=1;document.documentElement.classList.add("nosc")}
 const actK=Object.keys(CF).filter(x=>!["k","lim","so","q"].includes(x)&&CF[x]!==""&&CF[x]!==undefined);
 const dot=on=>on?'<i class="ifdot"></i>':"";
 const block=(key,title,body,on)=>`<section class="ifs-sec" data-k="${key}"><h3>${dot(on)}${icfIco(key)}${esc(title)}${on?`<em>${esc(on)}</em>`:""}</h3>${body}</section>`;
 const row=(key,title,body,on)=>{const o=ICE.open||(ICE.open=new Set());return `<details class="ifx" data-k="${key}"${o.has(key)||on?" open":""}><summary><span>${dot(on)}${icfIco(key)}${esc(title)}</span>${on?`<em>${esc(on)}</em>`:""}</summary><div class="ifb">${body}</div></details>`};
 const zero=(key,v)=>{if(String(CF[key]||"").split("|").includes(String(v)))return false;const sv=CF[key];CF[key]=String(v);let ok=false;try{ok=L.some(t=>icfPass(t,k))}finally{if(sv===undefined)delete CF[key];else CF[key]=sv}return !ok};
 const chips=(key,vals,multi=true)=>{const S=String(CF[key]||"").split("|");return `<div class="ifc">${vals.map(([v,l,c])=>{const z=zero(key,v);return `<button type="button" class="ichip${S.includes(String(v))?" on":""}${z?" off":""}"${z?' disabled aria-disabled="true"':""} data-cf="${key}" data-v="${esc(String(v))}"${multi?"":' data-one="1"'}>${esc(l)}${c!=null?` <small>${c}</small>`:""}</button>`}).join("")}</div>`};
 const slider=(F,vals,all)=>{const n=vals.length;let a=0,b=n-1;if(CF[F.k]){const [lo,hi]=String(CF[F.k]).split("~").map(Number);a=Math.max(0,vals.findIndex(v=>v>=lo));const r=[...vals].reverse().findIndex(v=>v<=hi);b=r<0?n-1:n-1-r;if(b<a)b=a}
  const pa=n>1?a/(n-1)*100:0,pb=n>1?b/(n-1)*100:100,H=icfHist(vals,all);
  return `<div class="irange" data-cf="${F.k}" data-vals="${vals.join(",")}" data-un="${esc(icfUnit(F))}"><div class="irt"><span class="irbars">${H.map(h=>`<b style="height:${h}%"></b>`).join("")}</span><i style="left:${pa}%;right:${100-pb}%"></i></div><input type="range" class="irl" min="0" max="${n-1}" value="${a}" aria-label="${esc(F.l)} minimo"><input type="range" class="irh" min="0" max="${n-1}" value="${b}" aria-label="${esc(F.l)} massimo"></div>
  <div class="irv"><span class="irb lo"><button type="button" data-st="-1" data-w="l" aria-label="meno">−</button><b>${icfFmt(F,vals[a])}</b><button type="button" data-st="1" data-w="l" aria-label="più">+</button></span><span class="irb hi"><button type="button" data-st="-1" data-w="h" aria-label="meno">−</button><b>${icfFmt(F,vals[b])}</b><button type="button" data-st="1" data-w="h" aria-label="più">+</button></span></div>`};
 let body="";const D=icfDefs(k),prF=D.find(F=>F.k==="pr");
 const sorts=[["","KQ Qualità-Prezzo"],["new","Uscita"],["pop","Più cercati"],...(L.np?[["pa","Più economici"],["pd","Più costosi"]]:[]),...D.filter(F=>F.s&&F.k!=="pr"&&L.some(t=>t.f&&t.f[F.k]!==undefined)).map(F=>[F.k,F.l])];if(CF.so==="pr")CF.so="pa";
 body+=`<section class="ifs-sec"><h3>Ordina</h3><label class="ifsel"><select class="icf" data-cf="so" aria-label="Ordina">${sorts.map(([v,l])=>`<option value="${v}"${String(CF.so||"")===v?" selected":""}>${esc(l)}</option>`).join("")}</select></label></section>`;
 const num=F=>{const has=L.filter(t=>t.f&&t.f[F.k]!==undefined);const all=has.map(t=>+t.f[F.k]).filter(v=>v>0);const vals=[...new Set(all)].sort((a,b)=>a-b);return {vals,all}};
 if(prF){const {vals,all}=num(prF);if(vals.length>1){const on=actK.includes("pr");const [lo,hi]=on?String(CF.pr).split("~").map(Number):[];body+=block("pr","Prezzo",slider(prF,vals,all)+`<p class="ifnote">Solo i modelli con un prezzo dei negozi partner.</p>`,on?icfFmt(prF,lo)+" – "+icfFmt(prF,hi):"")}}
 const cnt={};L.forEach(t=>cnt[t.b]=(cnt[t.b]||0)+1);const brands=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]);if(cnt.Apple){brands.splice(brands.indexOf("Apple"),1);brands.splice(1,0,"Apple")}const sel=String(CF.b||"").split("|").filter(Boolean);
 const showB=ICE.allb?brands:[...new Set([...brands.slice(0,9),...sel])];
 body+=block("b","Marche",chips("b",showB.map(b=>[b,b==="Apple"?"Apple · iPhone":b,cnt[b]]))+(brands.length>9?`<button type="button" class="ifmore">${ICE.allb?"Vedere meno":"Vedere altro…"}</button>`:""),sel.length?sel.join(", "):"");
 {const T=[0,5,5.5,6,6.5,7,7.5,8,8.5,9],i=Math.max(0,T.indexOf(+CF.kq||0));body+=block("kq","KQ Qualità-Prezzo",`<div class="ikq" data-t="${T.join(",")}"><div class="ikqt">${T.map((v,j)=>`<i style="background:${kqCol(j?v+.25:4.6)}"${i&&j>=i?' class="on"':""}></i>`).join("")}</div><input type="range" class="ikqr" min="0" max="10" step="1" value="${i}" aria-label="KQ minimo"></div><p class="ifnote ikqn">${i?"KQ almeno "+f1(T[i])+": "+L.filter(t=>(t.q||0)>=T[i]).length+" modelli":"Trascina verso il verde per tenere solo i modelli migliori. KQ = punteggio da 4 a 10 calcolato sulle caratteristiche ufficiali."}</p>`,i?"almeno "+f1(T[i]):"")}
 for(const F of D){if(F.k==="pr"||(F.k==="tipo"&&k==="telefoni"))continue;const has=L.filter(t=>t.f&&t.f[F.k]!==undefined);if(has.length<3)continue;const on=actK.includes(F.k);
  if(F.u==="e"){const c2={};has.forEach(t=>c2[t.f[F.k]]=(c2[t.f[F.k]]||0)+1);const vs=Object.keys(c2).sort((a,b)=>c2[b]-c2[a]).slice(0,16);if(vs.length>1)body+=row(F.k,F.l,chips(F.k,vs.map(v=>[v,v,c2[v]])),on?String(CF[F.k]).split("|").join(", "):"")}
  else if(F.u==="g")body+=row(F.k,F.l,chips(F.k,(F.o||[]).map(v=>[v,v])),on?String(CF[F.k]).split("|").join(", "):"");
  else if(F.u==="x")body+=row(F.k,F.l,chips(F.k,[["1","Sì"]],false),on?"Sì":"");
  else{const {vals,all}=num(F);if(vals.length>1){const [lo,hi]=on?String(CF[F.k]).split("~").map(Number):[];const miss=L.length-has.length;body+=row(F.k,F.l,slider(F,vals,all)+(miss>0?`<p class="ifnote">${miss} modelli senza questo dato non compaiono se usi questo filtro.</p>`:""),on?icfFmt(F,lo)+" – "+icfFmt(F,hi):"")}}}
 const yrs=[...new Set(L.map(t=>t.y).filter(Boolean))].sort((a,b)=>b-a).slice(0,6);if(yrs.length>1)body+=row("y","Anno di uscita",chips("y",yrs.map(y=>[y,"dal "+y]),false),CF.y?"dal "+CF.y:"");
 const na=actK.length;
 const bar=`<div class="ifbar2"><button type="button" class="ifopen" aria-haspopup="dialog"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 4h18l-7 8v6l-4 2v-8z" fill="currentColor"/></svg>Filtri${na?` <b>${na}</b>`:""}</button><label class="ifq">${I.search}<input class="icf" id="icq" data-cf="q" type="search" placeholder="Cerca un modello" value="${esc(CF.q||"")}" autocomplete="off" aria-label="Cerca modello"></label></div>`;
 const sheet=ICE.sheet?`<div class="ifsheet" role="dialog" aria-modal="true" aria-label="Filtri"><div class="ifs-in"><header class="ifs-h"><h2><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M3 4h18l-7 8v6l-4 2v-8z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>Filtri</h2><button type="button" class="ifclose" aria-label="Chiudi i filtri">✕</button></header><div class="ifs-body">${body}</div><footer class="ifs-f"><button type="button" class="ifcnt${na?" on":""}"${na?' title="Azzera i filtri"':""}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><span>${na?na+(na>1?" filtri attivi":" filtro attivo"):"Nessun filtro"}</span>${na?"<small>Azzera</small>":""}</button><button type="button" class="ifgo">Vedi i ${N.toLocaleString("it-IT")} risultati</button></footer></div></div>`:"";
 return bar+sheet}

function iceHomeBan(){const C=iceCatsGet(),c=C&&C.find(x=>x.k==="telefoni");if(c&&ICE.list.telefoni===undefined&&window.KP_PREZZI&&KP_PREZZI.p&&Object.keys(KP_PREZZI.p).some(x=>x.startsWith("scheda:")))iceGet("ltelefoni","/data/cat/telefoni.json?v="+(ICE.v||""),d=>{ICE.list.telefoni=d&&icePrezzi(d)});return c?`<a class="cg icall" href="#ct-telefoni"><b>Tutti i ${c.cnt.toLocaleString("it-IT")} telefoni</b><span class="st">Con tutti i filtri: marca, RAM, memoria, batteria, schermo, fotocamera, 5G, NFC, eSIM e altro ›</span></a>`:""}
// filtri del catalogo (pannello a tutto schermo stile app)
function icfRender(){const b=document.querySelector(".ifs-body");const y=b?b.scrollTop:0;render(true);requestAnimationFrame(()=>{const b2=document.querySelector(".ifs-body");if(b2)b2.scrollTop=y})}
function icfSheet(on){ICE.sheet=on?1:0;document.documentElement.classList.toggle("nosc",!!on);icfRender();if(!on){const L=document.querySelector(".icres")||document.querySelector(".iclist");if(L)L.scrollIntoView({behavior:"smooth",block:"start"})}}
addEventListener("hashchange",()=>{if(ICE.sheet&&!(ICE.opT&&Date.now()-ICE.opT<1500)){ICE.sheet=0;document.documentElement.classList.remove("nosc")}});
addEventListener("keydown",e=>{if(e.key==="Escape"&&ICE.sheet)icfSheet(false)});
const icfSet=(k,v)=>{if(v===""||v===undefined)delete CF[k];else CF[k]=v;CF.lim=ICEPG;icfRender()};
document.addEventListener("change",e=>{const t=e.target;if(!t.classList)return;
 if(t.classList.contains("icf")&&t.id!=="icq"){icfSet(t.dataset.cf,t.value);return}
 if(t.classList.contains("irl")||t.classList.contains("irh"))irCommit(t.closest(".irange"))});
document.addEventListener("input",e=>{const t=e.target;if(!t)return;
 if(t.id==="icq"){CF.q=t.value;CF.lim=ICEPG;render(true);const q=document.getElementById("icq");if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}return}
 if(t.classList&&(t.classList.contains("irl")||t.classList.contains("irh"))){const R=t.closest(".irange"),l=R.querySelector(".irl"),h=R.querySelector(".irh");if(+l.value>+h.value){if(t===l)l.value=h.value;else h.value=l.value}irPaint(R)}});
// KQ nel pannello filtri: si colora mentre trascini, si applica quando lasci
function kqPaint(R){const T=R.dataset.t.split(",").map(Number),i=Math.min(9,+R.querySelector(".ikqr").value);R.querySelectorAll(".ikqt i").forEach((e,j)=>e.classList.toggle("on",i>0&&j>=i));const n=R.parentElement.querySelector(".ikqn");if(n){const L=ICE.list[CF.k]||[];n.textContent=i?"KQ almeno "+f1(T[i])+": "+L.filter(t=>(t.q||0)>=T[i]).length+" modelli":"Tutti i KQ"}return i?String(T[i]):""}
document.addEventListener("input",e=>{const t=e.target;if(t&&t.classList&&t.classList.contains("ikqr")){if(+t.value>9)t.value=9;kqPaint(t.closest(".ikq"))}});
document.addEventListener("change",e=>{const t=e.target;if(t&&t.classList&&t.classList.contains("ikqr"))icfSet("kq",kqPaint(t.closest(".ikq")))});
// prezzo in home: quando lasci il dito si apre subito la lista dei telefoni con quel prezzo (come Kimovil)
document.addEventListener("change",e=>{const t=e.target;if(t&&t.id==="budr"){BUD=+t.value;CF={k:"telefoni",lim:ICEPG,pr:"0~"+BUD};go("ct-telefoni")}});
// galleria foto della scheda + foto a tutto schermo
function lbOpen(U,i){const d=document.createElement("div");d.className="lb";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Foto del prodotto");
 d.innerHTML=`<button class="lbx" type="button" aria-label="Chiudi le foto">✕</button><div class="lbs">${U.map(u=>`<figure><img src="${esc(u)}" alt="" referrerpolicy="no-referrer"></figure>`).join("")}</div>${U.length>1?`<span class="lbn">${i+1} / ${U.length}</span>`:""}`;
 document.body.appendChild(d);document.documentElement.classList.add("nosc");const S=d.querySelector(".lbs");requestAnimationFrame(()=>{S.scrollLeft=i*S.clientWidth});
 S.addEventListener("scroll",()=>{const n=d.querySelector(".lbn");if(n)n.textContent=(Math.round(S.scrollLeft/S.clientWidth)+1)+" / "+U.length},{passive:true});
 const close=()=>{d.remove();document.documentElement.classList.remove("nosc");removeEventListener("keydown",key)},key=e=>{if(e.key==="Escape")close();if(e.key==="ArrowRight")S.scrollBy({left:S.clientWidth,behavior:"smooth"});if(e.key==="ArrowLeft")S.scrollBy({left:-S.clientWidth,behavior:"smooth"})};
 addEventListener("keydown",key);d.addEventListener("click",e=>{if(e.target===d||e.target.tagName==="FIGURE"||e.target.closest(".lbx"))close()});d.querySelector(".lbx").focus()}
document.addEventListener("click",e=>{const im=e.target.closest&&e.target.closest("[data-lb]");if(im){e.preventDefault();e.stopPropagation();lbOpen(JSON.parse(im.dataset.lb),+im.dataset.i||0);return}
 const b=e.target.closest&&e.target.closest(".icgb");if(b){const S=b.closest(".icg").querySelector(".icgs");S.scrollTo({left:+b.dataset.gi*S.clientWidth,behavior:"smooth"})}},true);
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.dataset&&e.target.dataset.lb){e.preventDefault();lbOpen(JSON.parse(e.target.dataset.lb),+e.target.dataset.i||0)}});
function pzSet(on){const sh=document.getElementById("pzs"),ov=document.getElementById("pzo");if(!sh||!ov)return;sh.hidden=!on;ov.hidden=!on;document.body.classList.toggle("pzon",!!on);if(on){const c=sh.querySelector(".pzc");c&&c.focus()}}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-pz],[data-pzx]");if(!t)return;e.preventDefault();pzSet(t.hasAttribute("data-pz")?1:0)});
document.addEventListener("keydown",e=>{if(e.key==="Escape")pzSet(0)});
document.addEventListener("scroll",e=>{const S=e.target;if(!S.classList||!S.classList.contains("icgs"))return;const i=Math.round(S.scrollLeft/S.clientWidth),G=S.closest(".icg"),n=G.querySelector(".icgn");if(n)n.textContent=(i+1)+" / "+S.children.length;G.querySelectorAll(".icgb").forEach((x,j)=>x.classList.toggle("on",j===i))},true);
function irVals(R){return R.dataset.vals.split(",").map(Number)}
function irPaint(R){const V=irVals(R),n=V.length-1||1,l=+R.querySelector(".irl").value,h=+R.querySelector(".irh").value,un=R.dataset.un,f=v=>(un===" GB"&&v>=1000?icfNum(Math.round(v/100)/10)+" TB":un===" g"&&v>=1000?icfNum(Math.round(v/100)/10)+" kg":icfNum(v)+un);
 const i=R.querySelector(".irt i");i.style.left=l/n*100+"%";i.style.right=100-h/n*100+"%";const b=R.nextElementSibling.querySelectorAll("b");b[0].textContent=f(V[l]);b[1].textContent=f(V[h])}
function irCommit(R){const V=irVals(R),l=+R.querySelector(".irl").value,h=+R.querySelector(".irh").value;icfSet(R.dataset.cf,l===0&&h===V.length-1?"":V[l]+"~"+V[h])}
document.addEventListener("click",e=>{
 if(ICE.sheet&&e.target.classList&&e.target.classList.contains("ifsheet")){icfSheet(false);return}
 const t=e.target.closest&&e.target.closest(".ichip,.irb button,.ifgo,.icmore,.icreset,.ifopen,.ifclose,.ifcnt,.ifmore");if(!t)return;e.preventDefault();
 if(t.classList.contains("ifopen")){icfSheet(true);return}
 if(t.classList.contains("ifclose")||t.classList.contains("ifgo")){icfSheet(false);return}
 if(t.classList.contains("ifmore")){ICE.allb=!ICE.allb;icfRender();return}
 if(t.classList.contains("ifcnt")){if(t.classList.contains("on")){CF={k:CF.k,lim:ICEPG};icfRender()}return}
 if(t.classList.contains("ichip")){const k=t.dataset.cf,v=t.dataset.v;if(t.dataset.one){icfSet(k,String(CF[k]||"")===v?"":v);return}const S=new Set(String(CF[k]||"").split("|").filter(Boolean));S.has(v)?S.delete(v):S.add(v);icfSet(k,[...S].join("|"));return}
 if(t.closest(".irb")){const R=t.closest(".irv").previousElementSibling,inp=R.querySelector(t.dataset.w==="l"?".irl":".irh"),o=R.querySelector(t.dataset.w==="l"?".irh":".irl");let v=+inp.value+(+t.dataset.st);v=Math.max(0,Math.min(+inp.max,v));if(t.dataset.w==="l"&&v>+o.value)v=+o.value;if(t.dataset.w==="h"&&v<+o.value)v=+o.value;inp.value=v;irPaint(R);irCommit(R);return}
 if(t.classList.contains("icmore"))CF.lim+=ICEPG;else CF={k:CF.k,lim:ICEPG};icfRender()});
document.addEventListener("toggle",e=>{const d=e.target;if(!d.classList||!d.classList.contains("ifx"))return;const o=ICE.open||(ICE.open=new Set());d.open?o.add(d.dataset.k):o.delete(d.dataset.k)},true);
// barra dei cursori "piena" e verde anche per gli altri cursori del sito (prezzo, peso…)
function rangeFill(){document.querySelectorAll('input[type=range]:not(.irl):not(.irh)').forEach(r=>{const p=(r.value-r.min)/((r.max-r.min)||1)*100;r.style.setProperty("--p",p+"%")})}
document.addEventListener("input",e=>{if(e.target&&e.target.type==="range")rangeFill()});
new MutationObserver(()=>requestAnimationFrame(rangeFill)).observe(document.documentElement,{childList:true,subtree:true});

function iceCatsGet(){if(ICE.cats===undefined)iceGet("cats","/data/catalogo.json?t="+Math.floor(Date.now()/60000),d=>{ICE.cats=d?d.cats||[]:false;ICE.v=d&&d.agg?String(Date.parse(d.agg)):""});return ICE.cats}
function iceHome(){const C=iceCatsGet();
 const hd=top("categorie","Catalogo completo","Schede tecniche ufficiali dei produttori, divise per categoria.",`<div class="crumb"><a href="#categorie">Categorie</a> › <span>Catalogo</span></div>`);
 if(C===undefined)return hd+iceLoad();if(!C||!C.length)return hd+`<main class="g"><div class="wrap"><p class="empty">Il catalogo completo arriva a breve.</p></div></main>`;
 return hd+`<main class="g"><div class="wrap"><div class="catg">${C.map(c=>`<a class="cg" href="#ct-${c.k}"><span class="cgi icbg">${iceImg(c.img,c.n,66)}</span><b>${esc(c.n)}</b><span class="st">${c.cnt} modelli</span></a>`).join("")}</div><p class="note">${ICENOTE}</p></div></main>`}
const ICENOTE2="Caratteristiche: dati letti e controllati sulle pagine di supporto Apple. L'immagine è un'illustrazione di KualPhone, non una foto del prodotto. I prezzi compaiono solo quando un negozio partner li comunica.";
const ICENOTE="Caratteristiche e foto: schede ufficiali dei produttori fornite da Icecat; per i modelli più nuovi, nome e foto dal negozio ufficiale del marchio. I prezzi compaiono solo quando un negozio partner li comunica.";
// ---- elenchi nuovi: /migliori/<cat>/, /offerte/ e /offerte/<cat>/, /marca/<marca>/, /confronti-popolari/ (dati: public/data/liste.json, da tools/liste.js) ----
function listeGet(){if(ICE.liste===undefined){ICE.liste=undefined;iceGet("liste","/data/liste.json?v="+(ICE.v||""),d=>{if(d){for(const k in d.migliori||{})iceFp(d.migliori[k]);for(const k in d.offerte||{})iceFp(d.offerte[k]);for(const k in d.marche||{})iceFp(d.marche[k].top)}ICE.liste=d})}return ICE.liste}
function lstCard(t){const e=icePr(t.id)||iceRic(t.id)&&{o:iceRic(t.id),rc:1},pr=e?Math.round(Math.min(...e.o.map(o=>o.v+(o.sp||0)))):0;return `<div class="icw"><a class="iccard" href="#sc-${t.id}" style="--a:${icCol(t.b)[0]};--b:${icCol(t.b)[1]}"><span class="icbg">${iceImg(t.img,t.n,96)}</span><span><span class="ict"><b>${esc(t.n)}</b>${pr?`<span class="icpr">da ${pr.toLocaleString("it-IT")} €${e.rc?" ricondizionato":""}</span>`:""}</span><span class="st">${esc(t.b)}${t.y?" · "+t.y:""}</span>${pr?"":`<span class="icpr no">Prezzo non ancora disponibile</span>`}<span class="ichl">${(t.hl||[]).map(x=>icShort(x[0],x[1])).map(([a,b])=>`<span><small>${esc(a)}</small>${esc(b)}</span>`).join("")}</span></span></a></div>`}
const lstCrumb=(n)=>`<div class="crumb"><a href="#categorie">Categorie</a> › <a href="#catalogo">Catalogo</a> › <span>${esc(n)}</span></div>`;
function catLinks(k){const L=listeGet(),o=L&&L.offerte&&L.offerte[k]&&L.offerte[k].length;return `<p class="st" style="margin:14px 0 6px"><a href="#ct-${k}">Tutti i modelli</a> · <a href="#mig-${k}">I più recenti</a>${o?` · <a href="#off-${k}">Offerte</a>`:""}</p>`}
function listaMigliori(k){const C=iceCatsGet(),L=listeGet(),c=C&&C.find(x=>x.k===k);if(!C||L===undefined)return top("categorie","","",lstCrumb("…"))+iceLoad();if(!c||!L||!L.migliori[k])return top("categorie","Pagina non trovata","")+iceErr();
 const A=L.migliori[k],nA=A.filter(t=>icePr(t.id)).length;
 return top("categorie",`${c.n}: i modelli più recenti`,"I 12 più recenti con scheda tecnica completa.",lstCrumb(c.n+" – più recenti"))+`<main class="g"><div class="wrap">${nA<3?'<span data-noindex hidden></span>':""}<p class="st">Come li scegliamo: anno di uscita, poi numero di caratteristiche note. Nessun negozio può pagare per comparire qui. Il rapporto qualità-prezzo si aggiunge quando abbiamo prezzi veri e storico.</p><div class="iclist">${A.map(lstCard).join("")}</div>${catLinks(k)}</div></main>`}
function listaOfferte(k){const C=iceCatsGet(),L=listeGet();if(!C||L===undefined)return top("categorie","","",lstCrumb("…"))+iceLoad();if(!L)return top("categorie","Pagina non trovata","")+iceErr();
 const ks=k?[k]:Object.keys(L.offerte),c=k&&C.find(x=>x.k===k);if(k&&!c)return top("categorie","Pagina non trovata","")+iceErr();
 const all=ks.flatMap(x=>(L.offerte[x]||[]).map(t=>({t,p:icePr(t.id)}))).filter(x=>x.p).map(x=>({...x,pr:Math.min(...x.p.o.map(o=>o.v+(o.sp||0)))})).sort((a,b)=>a.pr-b.pr);
 const nm=c?c.n:"tutte le categorie";
 return top("categorie",`Offerte: ${nm}`,all.length?`${all.length} prodotti con un prezzo vero oggi.`:"Per ora nessuna offerta verificata.",lstCrumb("Offerte"))+`<main class="g"><div class="wrap">${all.length?"":'<span data-noindex hidden></span>'}${!k&&L.cali&&L.cali.length?`<h2>Cali veri di prezzo</h2><p class="st">Prezzo di oggi più basso di almeno il 5% rispetto alla mediana degli ultimi 30 giorni. Lo sconto lo calcoliamo noi dallo storico, non è quello dichiarato dal negozio.</p><div class="iclist">${L.cali.map(t=>lstCard(t).replace('<span class="ichl">',`<span class="icpr" style="color:#0a7d32">−${t.cv.p}% rispetto alla mediana (${t.cv.m} €)</span><span class="ichl">`)).join("")}</div><h2>Tutte le offerte</h2>`:""}<p class="st">Ordinate per costo totale (prodotto + spedizione). Gli sconti veri, rispetto alla mediana dei 30 giorni, compaiono dopo 14 giorni di storico: non mostriamo sconti dichiarati dai negozi.</p>${all.length?`<div class="iclist">${all.map(x=>lstCard(x.t)).join("")}</div>`:`<p class="empty">Nessuna offerta verificata in questa categoria. <a href="#ct-${k||"telefoni"}">Guarda il catalogo</a></p>`}${k?catLinks(k):""}<p class="st" style="margin-top:14px">${(L?Object.keys(L.offerte):[]).filter(x=>x!==k).map(x=>`<a href="#off-${x}">${esc((C.find(y=>y.k===x)||{}).n||x)}</a>`).join(" · ")}</p></div></main>`}
function listaMarca(sl){const L=listeGet();if(L===undefined)return top("categorie","","",lstCrumb("…"))+iceLoad();const m=L&&L.marche[sl];if(!m)return top("categorie","Marca non trovata","")+iceErr();const C=iceCatsGet()||[];
 return top("categorie",`${m.b}: modelli e prezzi`,`${m.n} modelli con scheda tecnica.`,lstCrumb(m.b))+`<main class="g"><div class="wrap"><p class="st">Le categorie di ${esc(m.b)}: ${Object.entries(m.cats).map(([k,n])=>`<a href="#ct-${k}">${esc((C.find(y=>y.k===k)||{}).n||k)} (${n})</a>`).join(" · ")}</p><div class="iclist">${m.top.map(lstCard).join("")}</div></div></main>`}
function listaConfronti(){const L=listeGet();if(L===undefined)return top("categorie","","",lstCrumb("…"))+iceLoad();if(!L||!L.confronti.length)return top("categorie","Pagina non trovata","")+iceErr();
 const nm=s=>{const p=byId[s]||(P.find(x=>x.id===s));return p?p.n:s.replace(/-/g," ")};
 return top("categorie","Confronti più cercati","Telefoni messi uno accanto all'altro, con KQ, prezzo e caratteristiche.",lstCrumb("Confronti"))+`<main class="g"><div class="wrap"><div class="box"><ul class="lst">${L.confronti.map(c=>{const [a,b]=c.split("-vs-");return `<li><a href="#cmp-${c}">${esc(nm(a))} vs ${esc(nm(b))}</a></li>`}).join("")}</ul></div></div></main>`}
function iceList(arg){const m=arg.split("--"),k=m[0],pg=Math.max(1,+m[1]||1);const C=iceCatsGet(),c=C&&C.find(x=>x.k===k);
 if(ICE.list[k]===undefined&&C!==undefined)iceGet("l"+k,"/data/cat/"+k+".json?v="+(ICE.v||""),d=>{ICE.list[k]=d&&icePrezzi(d)});
 const nm=c?c.n:"Catalogo",L=ICE.list[k];if(L)iceKQ(L,k);
 const hd=top("categorie",nm+(pg>1?` – pagina ${pg}`:""),L?`${L.length} modelli con scheda tecnica e prezzi. In ordine di KQ qualità-prezzo: prima quelli con prezzo dei negozi.`:"",`<div class="crumb"><a href="#categorie">Categorie</a> › <a href="#catalogo">Catalogo</a> › <span>${esc(nm)}</span></div>`);
 if(L===undefined||C===undefined)return hd+iceLoad();if(!L)return hd+iceErr();
 if(CF.k!==k)CF={k,lim:ICEPG};
 const act=Object.keys(CF).some(x=>x!=="k"&&x!=="lim"&&CF[x]!==""&&CF[x]!==undefined);
 let FL=act?L.filter(t=>icfPass(t,k)):L;
 FL=icfSortL(FL,CF.so,L);
 const np=act?1:Math.ceil(L.length/ICEPG),P=act?FL.slice(0,CF.lim):FL.slice((pg-1)*ICEPG,pg*ICEPG);if(!act&&!P.length)return hd+iceErr();
 const bar=icfBar(k,L,FL.length)+(act?`<p class="st icres"><b>${FL.length.toLocaleString("it-IT")}</b> modelli trovati · <button class="linkb icreset" type="button">Azzera filtri</button></p>`:"");
 const more=act&&FL.length>CF.lim?`<p style="text-align:center"><button class="btn ghost icmore" type="button">Mostra altri ${Math.min(ICEPG,FL.length-CF.lim)}</button></p>`:"";
 const nav=np>1?`<nav class="icpg">${pg>1?`<a class="chip" href="#ct-${k}${pg>2?"--"+(pg-1):""}">‹ Precedente</a>`:""}<span class="st">Pagina ${pg} di ${np}</span>${pg<np?`<a class="chip" href="#ct-${k}--${pg+1}">Successiva ›</a>`:""}</nav>`:"";
 const gk=Object.keys(ICEALIAS).find(x=>ICEALIAS[x]===k),ex=gk&&(gk==="tv"||GC[gk])?topCLinks(gk)+helpB(gk):"";
 return hd+`<main class="g"><div class="wrap">${ex}${bar}${act&&!FL.length?`<p class="empty">Nessun modello con questi filtri.</p>`:""}<div class="iclist">${P.map(t=>`<div class="icw"><a class="iccard" href="#sc-${t.id}" style="--a:${icCol(t.b)[0]};--b:${icCol(t.b)[1]}"><span class="icbg">${iceImg(t.img,t.n,96)}${kqBadge(t.q,t)}</span><span><span class="ict"><b>${esc(t.n)}</b>${t.f&&t.f.pr?`<span class="icpr">da ${t.f.pr.toLocaleString("it-IT")} €${t.rc?" ricondizionato":""}</span>`:""}</span><span class="st">${esc(t.b)}${t.y?" · "+t.y:""}</span>${t.f&&t.f.pr?"":`<span class="icpr no">Prezzo non ancora disponibile</span>`}<span class="ichl">${(t.hl||[]).map(x=>icShort(x[0],x[1])).map(([a,b])=>`<span><small>${esc(a)}</small>${esc(b)}</span>`).join("")}</span></span></a><div class="icrow">${t.f&&t.f.pr?"<span></span>":`<span class="icsl">Cerca su <a ${ext("Amazon",t.n)}>Amazon</a> · <a ${ext("eBay",t.n)}>eBay</a></span>`}<button class="iccb${ICMP.includes(t.id)?" on":""}" type="button" data-icc="${t.id}" aria-pressed="${ICMP.includes(t.id)}" aria-label="${ICMP.includes(t.id)?"Togli dal confronto":"Aggiungi al confronto"}">${ICMP.includes(t.id)?"✓ Nel confronto":"+ Confronta"}</button></div></div>`).join("")}</div>${more}${act?"":nav}${catLinks(k)}<p class="note">${ICENOTE}</p></div></main>`}
const iceBucket=id=>{let h=5381;for(let i=0;i<id.length;i++)h=((h*33)^id.charCodeAt(i))>>>0;return h%512};
// TV: le caratteristiche che contano davvero, lette dalla scheda ufficiale, con parole semplici
const TVK=[["Schermo",/^Dimensioni diagonale schermo$/,v=>(v.match(/\((\d+(?:[.,]\d+)?)\s*"\)/)||[])[1]?(v.match(/\((\d+(?:[.,]\d+)?)\s*"\)/)[1])+" pollici":v],["Risoluzione",/^Tipologia HD$/],["Tecnologia",/^Tecnologia display$/],["Retroilluminazione",/^Tipo di retroilluminazione LED$/],["Frequenza",/^Frequenza di aggiornamento nativo$/,v=>v+" nativi"],["Porte HDMI",/^Quantità porte HDMI$/],["Versione HDMI",/^Versione HDMI$/],["HDR",/^Tecnologia High Dynamic Range/,v=>v.replace(/High Dynamic Range 10\+?\s*\((HDR10\+?)\)/g,"$1").replace(/High Dynamic Range 10\+/g,"HDR10+").replace(/High Dynamic Range 10/g,"HDR10").replace(/Hybrid Log-Gamma\s*\(HLG\)/g,"HLG").replace(/Hybrid Log-Gamma/g,"HLG")],["Giochi",/^Caratteristiche del gioco$/,v=>["VRR","ALLM","HGiG"].filter(x=>v.includes(x)||(x==="VRR"&&/variabile/i.test(v))||(x==="ALLM"&&/bassa latenza/i.test(v))).join(" · ")],["Audio",/^Potenza in uscita \(RMS\)$/],["Suono",/^Formato audio integrato$/],["Sistema",/^Sistema operativo incluso$/],["Satellite",/^Formato del segnale digitale$/,v=>/DVB-S2/i.test(v)?"Sì (DVB-S2)":"No"],["Classe energetica",/^Classe di efficienza energetica \(SDR\)$/],["Consumo",/^Consumo di energia \(SDR\) per 1000 ore$/,v=>v.replace(/kWh/,"kWh ogni 1000 ore")],["Larghezza con piedi",/^Larghezza \(con supporto\)$/,v=>{const n=parseFloat(String(v).replace(",","."));return n?(Math.round(n/10*10)/10).toLocaleString("it-IT")+" cm":v}],["Peso",/^Peso \(senza supporto\)$/],["Attacco a parete",/^Montaggio standard VESA$/]];
function tvHl(t){if(!t.sp)return [];const get=re=>{for(const g of t.sp)for(const r of g[1]||[])if(re.test(r[0])&&String(r[1]).trim())return String(r[1]).trim();return ""};
 return TVK.map(([l,re,f])=>{let v=get(re);if(!v)return null;if(f)v=f(v);if(!v||v.length>40)return null;return [l,v]}).filter(Boolean)}
function iceSheet(id){const C0=iceCatsGet();if(ICE.p[id]===undefined&&C0!==undefined){const b=iceBucket(id);iceGet("b"+b,"/data/p/"+b+".json?v="+(ICE.v||""),d=>{if(d)Object.assign(ICE.p,d);if(!ICE.p[id])ICE.p[id]=false})}const t=ICE.p[id],C=iceCatsGet();
 if(t===undefined)return top("categorie","","",`<div class="crumb"><a href="#categorie">Categorie</a> › <a href="#catalogo">Catalogo</a></div>`)+iceLoad();
 if(!t)return top("categorie","Scheda non trovata","")+iceErr();
 const c=C&&C.find(x=>x.k===t.c),cn=c?c.n:"Catalogo";
 // KQ: serve la lista della categoria (si scarica una volta; finché non c'è la pagina resta "in caricamento")
 let kq=0,kl="";
 if(ICE.list[t.c]===undefined&&C!==undefined){iceGet("l"+t.c,"/data/cat/"+t.c+".json?v="+(ICE.v||""),d=>{ICE.list[t.c]=d&&icePrezzi(d)});kl=`<i class="kload" style="display:none" aria-hidden="true"></i>`}
 else if(ICE.list[t.c]){const LL=iceKQ(ICE.list[t.c],t.c),r=LL.find(x=>x.id===t.id);if(r&&r.q&&r.qk>=.5)kq=r.q}
 const IM=[...new Set((t.imgs&&t.imgs.length?t.imgs:[t.img]).filter(Boolean).map(icU))],lb=esc(JSON.stringify(IM));
 const hero=`<div class="icg"><div class="icgs">${IM.map((u,i)=>`<img class="icgi" src="${esc(u)}" alt="${esc(t.n)}${IM.length>1?" – foto "+(i+1):""}" ${i?'loading="lazy" ':'fetchpriority="high" '}referrerpolicy="no-referrer" data-lb="${lb}" data-i="${i}" role="button" tabindex="0">`).join("")}</div>${IM.length>1?`<span class="icgn">1 / ${IM.length}</span><div class="icgt">${IM.map((u,i)=>`<button type="button" class="icgb${i?"":" on"}" data-gi="${i}" aria-label="Foto ${i+1}"><img src="${esc(u)}" alt="" loading="lazy" referrerpolicy="no-referrer"></button>`).join("")}</div>`:""}<span class="icgz">Tocca per ingrandire</span></div>`;
 // ---- prezzi: ordinati per costo totale (prodotto + consegna) ----
 const e=t.src==="feed"?(t.pz&&t.pz.o.length?{o:t.pz.o.map(o=>({...o,u:kUrl(o.u)}))}:null):icePr(t.id),L=e?e.o.slice().sort((x,y)=>(x.v+(x.sp||0))-(y.v+(y.sp||0))):[],tot=o=>o.v+(o.sp||0),
  eu=v=>{const r=Math.round(v*100)/100;return r.toLocaleString("it-IT",{minimumFractionDigits:r%1?2:0,maximumFractionDigits:2})+" €"},
  bt=L.length?tot(L[0]):0,sv=L.length>1?tot(L[L.length-1])-bt:0,nn=L.length+" "+(L.length>1?"negozi":"negozio"),
  ck=(d=>{if(!d)return"";const x=new Date(d+(d.length===16?"Z":""));return isNaN(x)?"":x.toLocaleString("it-IT",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})})(L[0]&&(L[0].ck||(L[0].t&&String(L[0].t).includes("T")&&L[0].t))),
  nob=s=>s.replace(/<br>/g,"");
 const RL=iceRic(t.id)||[],rb=RL.length?tot(RL[0]):0,nr=RL.length+" "+(RL.length>1?"negozi":"negozio");
 const rrows=RL.map(o=>`<div class="pzr"><div class="pzn"><b>${esc(o.s)}</b><span class="pzb"><span class="tag">Ricondizionato</span></span><span class="st">${o.sp?`${eu(o.v)} + ${eu(o.sp)} di consegna`:"Consegna inclusa"}</span>${nob(offT(o))}</div><a class="pzg" href="${esc(o.u)}" target="_blank" rel="noopener sponsored nofollow">${eu(tot(o))}<small>Vai al negozio</small></a></div>`).join(""),
  rsec=RL.length?`<h3 class="pzh3">Ricondizionati</h3><p class="st" style="margin:0 0 8px">Non sono nuovi: usati, controllati e rimessi a posto dal negozio, con la garanzia di legge del venditore (di solito 12 mesi). Leggi sempre le condizioni sul sito del negozio.</p>${rrows}`:"";
 const rows=L.map((o,i)=>`<div class="pzr${i?"":" best"}">${i?"":'<span class="pzk">Il più economico</span>'}<div class="pzn"><b>${esc(o.s)}</b><span class="pzb">${offB(o)}</span><span class="st">${o.sp?`${eu(o.v)} + ${eu(o.sp)} di consegna`:"Consegna inclusa"}</span>${nob(offD(o))}${nob(offT(o))}</div><a class="pzg" href="${esc(o.u)}" target="_blank" rel="noopener sponsored nofollow">${eu(tot(o))}<small>Vai al negozio</small></a></div>`).join("");
 const hs=e&&e.h&&e.h.length>1&&(e.n||0)>=14?e.h.slice(-26):null;
 let gr;if(hs){const mn=Math.min(...hs),mx=Math.max(...hs),W=300,H=64,pts=hs.map((v,i)=>`${(i/(hs.length-1)*W).toFixed(1)},${(H-6-(mx>mn?(v-mn)/(mx-mn):.5)*(H-12)).toFixed(1)}`).join(" ");gr=`<svg class="pzgr" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Andamento del prezzo più basso"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><p class="st" style="margin:4px 0 0">Prezzo più basso negli ultimi ${hs.length} controlli: da ${eu(mn)} a ${eu(mx)}</p>`}
 else gr="";
 const pop=`<div class="pzo" id="pzo" data-pzx hidden></div><section class="pzs" id="pzs" role="dialog" aria-modal="true" aria-labelledby="pzt" hidden>
 <div class="pzh"><h2 id="pzt">Prezzi</h2><button class="pzc" type="button" data-pzx aria-label="Chiudi">✕</button></div>
 <div class="pzp"><span class="pzi"><img src="${esc(IM[0]||"")}" alt="" referrerpolicy="no-referrer" ${IM[0]?"":"hidden"}></span><span><b>${esc(t.n)}</b><span class="st">${L.length?`Nuovo · ${nn}`:RL.length?`Ricondizionato · ${nr}`:"Nessun prezzo vero ancora"}</span></span></div>
 ${gr?`<div class="pzgb">${gr}</div>`:""}
 ${L.length?`<div class="pzt2"><span>Nuovo<small>da ${eu(bt)}</small></span>${RL.length?`<span>Ricondizionato<small>da ${eu(rb)}</small></span>`:""}</div><h3 class="pzh3">Negozi in Italia e in Europa</h3>${rows}${sv>=1?`<p class="pzv">Scegliendo il più economico risparmi fino a ${eu(sv)}.</p>`:""}${rsec}${amzRow(t.n)}<details class="icmore2"><summary>Cerca anche su eBay</summary>${ebRow(t.n)}</details>`:RL.length?`<div class="pzt2"><span>Ricondizionato<small>da ${eu(rb)}</small></span></div><p class="st" style="margin:8px 0 4px">Nuovo: per ora nessun prezzo vero. Controlla anche nei negozi:</p>${storeRows(t.n)}${rsec}`:`<p class="st" style="margin:12px 0 4px">Non abbiamo ancora un prezzo vero per questo modello. Controlla il prezzo di oggi direttamente nei negozi:</p>${storeRows(t.n)}`}
 <p class="trust"><span aria-hidden="true">🛡️</span> Mostriamo solo prezzi di negozi con recesso e garanzia di legge, ordinati per costo totale. Quando compri da questi link possiamo ricevere una commissione, senza costi per te. <a href="#info-negozi">Come li scegliamo</a></p></section>`;
 const bar=`<div class="kvbar"><button class="pzbtn" type="button" data-pz aria-haspopup="dialog">${L.length?`<span class="pzl"><small><span aria-hidden="true">🛡️</span> Prezzo migliore</small><b>${eu(bt)}</b><em>${nn} ${L.length>1?"verificati":"verificato"} · consegna inclusa${RL.length?` · ricondizionato da ${eu(rb)}`:""}</em></span><span class="pzgo">Vedi tutti i prezzi <span aria-hidden="true">›</span></span>`:RL.length?`<span class="pzl"><small><span aria-hidden="true">🛡️</span> Ricondizionato</small><b>${eu(rb)}</b><em>${nr} · non nuovo · consegna inclusa</em></span><span class="pzgo">Vedi i prezzi <span aria-hidden="true">›</span></span>`:`<span class="pzl"><small><span aria-hidden="true">🛡️</span> Prezzi</small><b>Cerca nei negozi</b><em>Il prezzo di oggi sul sito del negozio</em></span><span class="pzgo">Apri <span aria-hidden="true">›</span></span>`}</button></div>`;
 // ---- sommario ----
 const hl=(t.c==="tv"&&tvHl(t).length>=6?tvHl(t):(t.hl||[])).filter(h=>Array.isArray(h)&&h[0]&&h[1]),bp=t.bp&&t.bp.length?t.bp:null;
 const sum=`<h2 class="kvh2">Sommario</h2><div class="kvs">${kq?`<div class="kvc kq" style="--c:${kqCol(kq)}"><small>KQ Qualità-prezzo</small><b>${f1(kq)}</b><span class="kvm"><i style="width:${Math.max(4,Math.min(100,Math.round((kq-4)/6*100)))}%"></i></span><span class="st">Voto da 4 a 10 sulla scheda ufficiale${L.length?" e sul prezzo":""}</span></div>`:""}<button class="kvc pr" type="button" data-pz><small>${L.length?"Prezzo migliore":"Prezzi"}</small><b${L.length?"":` class="sm"`}>${L.length?eu(bt):"Cerca nei negozi"}</b><span class="st">${L.length?`in ${nn} · tocca per vederli`:"tocca per aprire i negozi"}</span></button>${bp?`<div class="kvc bp"><small>Punti chiave</small><ul class="icbp">${bp.slice(0,6).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:""}</div>${hl.length?`<div class="kvg">${hl.map(([a,b])=>`<span><small>${esc(a)}</small><b>${esc(b)}</b></span>`).join("")}</div>`:""}`;
 return top("categorie","","",`<div class="crumb"><a href="#categorie">Categorie</a> › <a href="#catalogo">Catalogo</a> › <a href="#ct-${t.c}">${esc(cn)}</a><button class="hbtn cr2" data-share="">Condividi</button></div><div class="phero icph">${hero}<div class="kvt"><div><div class="pills" style="margin:0 0 8px"><span>${esc(t.b)}</span>${t.y?`<span>${t.y}</span>`:""}</div><h1 style="margin:0">${esc(t.n)}</h1><p>${t.manuale?"Scheda controllata sulle pagine di supporto Apple":t.src==="feed"&&!t.ic?"Dati e foto comunicati dai negozi":t.src==="negozio"?"Dati e foto dal negozio ufficiale · scheda tecnica completa non ancora disponibile":"Scheda tecnica ufficiale"}${t.code?" · codice "+esc(t.code):""}</p><button class="iccb icbig" type="button" data-icc="${t.id}" aria-pressed="${ICMP.includes(t.id)}">${ICMP.includes(t.id)?"✓ Nel confronto":"+ Confronta"}</button></div>${kq?`<span class="kvq" style="--c:${kqCol(kq)}" title="KQ: punteggio qualità-prezzo KualPhone"><img src="${BRAIN}" alt="" width="72" height="59"><b>${f1(kq)}</b></span>`:""}</div></div>`)+
 `<main class="g"><div class="wrap">${sum}${t.c==="telefoni"?accBox([["Cover",`cover ${t.n}`,"Proteggila dal primo giorno"],["Vetro temperato",`vetro temperato ${t.n}`,"Lo schermo è la riparazione più cara"],["Protezione danni (facoltativa)",`assicurazione danno accidentale ${t.n}`,"È un extra a parte: non è il prezzo del telefono"]]):""}${sfBox(t.id)}<div class="box" id="caratteristiche"><h2 style="margin-top:0">Caratteristiche</h2>${t.sp.map(([g,F],i)=>`<details class="icsp"${i===0||t.sp.length<4?" open":""}><summary>${esc(g)}</summary><table>${F.map(([a,b])=>`<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join("")}</table></details>`).join("")}</div>
 <p class="note">${t.manuale?ICENOTE2:t.src==="feed"&&!t.ic?"Caratteristiche e foto: quelle comunicate dai negozi che lo vendono. Prima di comprare controlla i dettagli sul sito del negozio.":ICENOTE}${t.gtin&&t.gtin.length?" Codice a barre (EAN): "+esc(t.gtin[0])+".":""}</p></div></main>`+pop+bar+kl}
function render(keep){
 document.body.classList.remove("pzon");
 const h=R()||"home",y=scrollY;let html;
 if(h.startsWith("p-")&&byId[h.slice(2)])html=sheet(byId[h.slice(2)]);
 else if(h.startsWith("cmp-"))html=compare(h.slice(4).split("-vs-"));
 else if(h==="guida")html=test();
 else if(h==="scan")html=scanPage();
 else if(h==="offerte")html=listaOfferte("");
 else if(h==="aste"||h==="ricond")html=home();
 else if(h.startsWith("mig-"))html=listaMigliori(h.slice(4));
 else if(h.startsWith("off-"))html=listaOfferte(h.slice(4));
 else if(h.startsWith("mq-"))html=listaMarca(h.slice(3));
 else if(h==="confpop")html=listaConfronti();
  else if(h==="invita")html=home();
 else if(h==="profilo")html=profilo();
 else if(h==="blog")html=blogPage();
 else if(h==="compat")html=compat();
 else if(h==="sim")html=simPage();
 else if(h==="esim")html=esimPage();
 else if(h==="tv")html=tvList();
 else if(h==="marche")html=marche();
 else if(h==="categorie")html=catPage();
 else if(h.startsWith("cx-")){const m=h.slice(3).split("--");html=(m[0]==="tv"||GC[m[0]])?cxPage(m[0],m.slice(1)):home()}
 else if(h.startsWith("aiuto-")&&(h.slice(6)==="tv"||GC[h.slice(6)]))html=hPage(h.slice(6));
 else if(h==="catalogo")html=iceHome();
 else if(h.startsWith("ct-"))html=iceList(h.slice(3));
 else if(h.startsWith("sc-"))html=iceSheet(h.slice(3));
 else if(h.startsWith("c-")){const m=h.slice(2).split("--"),c=GC[m[0]],t=c&&m[1]&&c.items.find(x=>x.id===m[1]);html=c?(t?gPage(c,t):gList(c)):home()}
 
 else if(h.startsWith("mper-"))html=topTema(h.slice(5));
 else if(h.startsWith("scegli-"))html=guidaTesto(h.slice(7));
 else if(/^top-\d+$/.test(h))html=topPage(+h.slice(4));
 else if(/^top-[a-z]+-\d+$/.test(h)){const m=h.match(/^top-([a-z]+)-(\d+)$/);html=(m[1]==="tv"||GC[m[1]])?topCat(m[1],+m[2]):home()}
 else if(h.startsWith("ic-cmp-"))html=iceCmp(h.slice(7));
 else if(/^regali-(50|100|300)$/.test(h))html=giftPage(+h.slice(7));
 else if(h==="regalo-telefono")html=giftPhone();
 else if(h.startsWith("tv-")&&tvById[h.slice(3)])html=tvPage(tvById[h.slice(3)]);
 else if(h.startsWith("vai-")){const m=h.match(/^vai-(\d+)-(.+)$/);html=m&&byId[m[2]]?vai(+m[1],byId[m[2]]):home()}
 else if(h.startsWith("info-"))html=info(h.slice(5));
 else html=home();
 const qf=document.activeElement&&document.activeElement.id==="q";
 if(h.startsWith("p-")&&byId[h.slice(2)]){const id=h.slice(2);SEEN=[id,...SEEN.filter(x=>x!==id)].slice(0,12);try{localStorage.setItem("kp-seen",JSON.stringify(SEEN))}catch(x){}}
 if(ICE.pre===undefined)ICE.pre=($("app").innerHTML.length>800&&!$("app").querySelector(".kload"))?1:0;if(ICE.pre&&html.includes('class="kload'))return;if(!html.includes('class="kload'))ICE.pre=0;ICE.first=1;
 $("app").innerHTML=html;fab();drawSheet();tick();bindHist();updRate();updBud();if($("tv3d"))init3d(!keep);
 {const co=document.querySelector(".cat.on");if(co)co.parentElement.scrollLeft=co.offsetLeft-co.parentElement.clientWidth/2+co.clientWidth/2}
 document.querySelectorAll(".kqnum[data-v]").forEach(el=>{const v=+el.dataset.v,t0=performance.now();const st=n=>{const k=Math.min(1,(n-t0)/1100),e=1-Math.pow(1-k,3);el.textContent=f1(v*e);if(k<1)requestAnimationFrame(st)};el.textContent="0,0";setTimeout(()=>requestAnimationFrame(st),250)});
 if(keep)scrollTo(0,y);if(qf){const q=$("q");q.focus();q.setSelectionRange(q.value.length,q.value.length)}
}

/* ---- Scansiona: controlla il prezzo in negozio col codice a barre (EAN) ---- */
let EANM=null,SCN=null;
const eanKey=c=>String(c).replace(/\D/g,"").replace(/^0+/,"");
function scanPage(){
 return top("scan","Controlla il prezzo in negozio","Inquadra il codice a barre del prodotto: ti diciamo subito dove costa meno online.",`<div class="scanb">
 <button class="btn scanbig" data-scango type="button">📷 Inquadra il codice a barre</button>
 <div id="scanV" hidden><video id="scanVid" playsinline muted></video><button class="btn ghost" data-scanstop type="button">Chiudi fotocamera</button></div>
 <label class="btn ghost scanph">Scatta una foto del codice<input type="file" accept="image/*" capture="environment" id="scanFile" hidden></label>
 <form id="scanForm" class="scanf"><input id="scanEan" inputmode="numeric" autocomplete="off" placeholder="Oppure scrivi il codice (13 numeri)" aria-label="Codice a barre EAN"><button class="btn" type="submit">Cerca</button></form>
 <form id="scanName" class="scanf"><input id="scanNm" autocomplete="off" placeholder="Oppure scrivi il modello (es. Galaxy S25)" aria-label="Nome del prodotto"><button class="btn" type="submit">Cerca</button></form>
 <p class="st" id="scanRes" aria-live="polite">Il codice a barre è sulla scatola o sull'etichetta del prodotto. Non salviamo nessuna foto.</p></div>`)+`<main class="g"><div class="wrap"><p class="st">Come funziona: leggiamo i numeri del codice a barre, li cerchiamo nel catalogo e ti portiamo alla scheda con il prezzo più basso trovato nei negozi online.</p></div></main>`}
function scanMsg(m){const r=$("scanRes");if(r)r.textContent=m}
function scanLoadZx(){return window.ZXing?Promise.resolve():new Promise((ok,ko)=>{const s=document.createElement("script");s.src="/vendor/zxing.min.js";s.onload=ok;s.onerror=ko;document.head.appendChild(s)})}
function scanReader(){const Z=window.ZXing,h=new Map();h.set(Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.EAN_13,Z.BarcodeFormat.EAN_8,Z.BarcodeFormat.UPC_A,Z.BarcodeFormat.UPC_E]);h.set(Z.DecodeHintType.TRY_HARDER,true);return new Z.BrowserMultiFormatReader(h)}
function scanStop(){if(SCN){try{SCN.reset()}catch(x){}SCN=null}const v=$("scanV");if(v)v.hidden=true}
async function scanFind(code){
 const k=eanKey(code);if(k.length<8){scanMsg("Il codice deve avere almeno 8 numeri.");return}
 scanMsg("Cerco "+code+"…");
 try{if(!EANM)EANM=await fetch("/data/ean.json").then(r=>r.json())}catch(x){scanMsg("Non riesco a caricare il catalogo. Riprova.");return}
 const id=EANM[k];
 if(id){toast("Trovato!");go("sc-"+id)}
 else scanMsg("Il codice "+code+" non è ancora nel nostro catalogo. Prova a scrivere il modello qui sotto.")}
document.addEventListener("click",async e=>{
 if(e.target.closest&&e.target.closest("[data-scanstop]")){scanStop();return}
 if(!(e.target.closest&&e.target.closest("[data-scango]")))return;
 try{await scanLoadZx();scanStop();SCN=scanReader();$("scanV").hidden=false;scanMsg("Avvicina il codice a barre, ben illuminato e fermo.");
  SCN.decodeFromConstraints({video:{facingMode:"environment"}},"scanVid",(r,er)=>{if(r){const c=r.getText();scanStop();scanFind(c)}}).catch(()=>{scanStop();scanMsg("Fotocamera non disponibile: consenti l'accesso alla fotocamera, oppure usa «Scatta una foto» o scrivi il codice.")})}
 catch(x){scanMsg("Scanner non disponibile ora. Scrivi il codice a mano.")}});
document.addEventListener("change",async e=>{const t=e.target;if(t.id!=="scanFile"||!t.files[0])return;
 try{scanMsg("Leggo la foto…");await scanLoadZx();const url=URL.createObjectURL(t.files[0]);const r=await scanReader().decodeFromImageUrl(url);URL.revokeObjectURL(url);scanFind(r.getText())}
 catch(x){scanMsg("Non riesco a leggere il codice dalla foto. Riprova da più vicino e con più luce, oppure scrivilo a mano.")}t.value=""});
document.addEventListener("submit",e=>{const f=e.target;
 if(f.id==="scanForm"){e.preventDefault();scanFind($("scanEan").value)}
 else if(f.id==="scanName"){e.preventDefault();const v=$("scanNm").value.trim().toLowerCase();if(v){F.q=v;go("home")}}});
window.addEventListener("popstate",scanStop);
window.addEventListener("popstate",()=>{ICE.pre=0;SHEET=null;revOpen=false;render();scrollTo(0,0)});
document.addEventListener("input",e=>{const t=e.target;
 if(t.classList&&t.classList.contains("bsrch")){BQ=t.value;const q=BQ.trim().toLowerCase(),box=t.nextElementSibling;let n=0;
  box.querySelectorAll(".chip").forEach(c=>{const ok=!q||c.textContent.toLowerCase().includes(q);c.hidden=!ok;if(ok)n++});
  let em=box.querySelector(".bnone");if(!n){if(!em){em=document.createElement("span");em.className="st bnone";box.appendChild(em)}em.textContent="Nessuna marca trovata";em.hidden=false}else if(em)em.hidden=true;return}
 if(t.id==="budr"){BUD=+t.value;updBud();return}
 if(t.id==="a4s"){placeWall();return}
 if(t.id==="mysel"){MY=t.value;MYAUTO=false;try{localStorage.setItem("kp-my",MY)}catch(x){}render(true);return}
 if(t.id==="rR"||t.id==="rM"||t.id==="rA"){updRate();return}
 if(t.id==="cph"){CPH=t.value;render(true);return}
 if(t.id==="q"){F.q=t.value.trim().toLowerCase();if(R()!=="home")go("home");else render(true);return}
 if(t.id==="fxMax"){fx(catOf(R())).max=+t.value;$("fxv").textContent=t.value+" €";return}
 if(t.id==="fMax")F.max=+t.value;else if(t.id==="fW")F.w=+t.value;else return;
 t.previousElementSibling.querySelector("span").textContent=t.id==="fMax"?(F.max>=2000?"nessun limite":F.max+" €"):F.w+" g"});
document.addEventListener("change",e=>{const k=e.target.dataset&&e.target.dataset.simsel;if(!k)return;const v=e.target.value;if(k==="op")SIMOP=v;else if(k==="f")SIMF=v;else SIMS=v;render(true)});
document.addEventListener("change",e=>{if(["fMax","fW","fxMax"].includes(e.target.id))render(true)});
// ===== Ricerca a finestra (popup) su tutto il catalogo telefoni =====
const SPQ={open:0,q:"",all:null};
const spNorm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const spKey=(n,b)=>{let k=spNorm(n).replace(/[^a-z0-9]/g,""),bb=spNorm(b).replace(/[^a-z0-9]/g,"");if(bb&&k.startsWith(bb))k=k.slice(bb.length);return k};
function spItems(){if(SPQ.all)return SPQ.all;const out=[],seen=new Set();
 for(const p of P){seen.add(spKey(p.n,p.b));out.push({n:p.n,b:p.b,y:p.y,h:"#p-"+p.id,sc:p.score,pr:p.pr,p})}
 const L=ICE.list&&ICE.list.telefoni;if(L){for(const t of L){const k=spKey(t.n,t.b);if(seen.has(k))continue;seen.add(k);const e=icePr(t.id);out.push({n:t.n,b:t.b,y:t.y,h:"#sc-"+t.id,pr:e?Math.round(Math.min(...e.o.map(o=>o.v+(o.sp||0)))):0,img:t.img})}SPQ.all=out}
 return out}
function spLoad(){if(ICE.list&&ICE.list.telefoni!==undefined||SPQ.ld)return;SPQ.ld=1;fetch("/data/cat/telefoni.json?v="+(ICE.v||"")).then(r=>r.ok?r.json():false).catch(()=>false).then(d=>{if(d){ICE.list.telefoni=icePrezzi(d);SPQ.all=null}SPQ.ld=0;if(SPQ.open)spDraw();else render(true)})}
function spRow(x){const t=x.p?`<span class="spi">${ph(x.p,52)}</span>`:`<span class="spi">${x.img?iceImg(x.img,x.n,52):""}</span>`;
 return `<a class="spr" href="${x.h}" data-spc><span class="spi-w">${t}</span><span class="spt"><b>${esc(x.n)}</b><small>${esc(x.b||"")}${x.y?" · "+x.y:""}</small></span>${x.sc?`<span class="spk"><i>${ring(x.sc,38)}</i><small>KQ</small></span>`:""}${x.pr?`<span class="spp"><small>Da</small>${x.pr} €</span>`:""}</a>`}
function spDraw(){const b=document.getElementById("spbody");if(!b)return;const q=spNorm(SPQ.q).trim(),ws=q.split(/\s+/).filter(Boolean),all=spItems();
 if(!ws.length){const top=all.filter(x=>x.p).sort((a,b)=>b.sc-a.sc).slice(0,5);
  b.innerHTML=`<p class="sph">Scegli una marca o un nome</p><div class="spch">${["iPhone","Galaxy","Pixel","Xiaomi","Redmi","Motorola","OPPO","Honor","Nothing","OnePlus"].map(c=>`<button type="button" data-spq="${c}">${c}</button>`).join("")}</div><p class="sph">I migliori per KQ</p>${top.map(spRow).join("")}`;return}
 const m=all.filter(x=>{const n=spNorm(x.n+" "+(x.b||""));return ws.every(w=>n.includes(w))});
 m.sort((a,b)=>(spNorm(b.n).startsWith(ws[0])-spNorm(a.n).startsWith(ws[0]))||((b.sc||0)-(a.sc||0))||((b.y||0)-(a.y||0)));
 const sh=m.slice(0,30);
 b.innerHTML=sh.length?`<p class="sph">${m.length} ${m.length===1?"telefono":"telefoni"}${m.length>30?" · mostro i primi 30":""}</p>${sh.map(spRow).join("")}${m.length>30?`<a class="spmore" href="#ct-telefoni" data-spc data-spq2="${esc(SPQ.q)}">Vedi tutti nel catalogo ›</a>`:""}`:`<p class="empty" style="padding:20px 4px">Nessun telefono trovato. Prova con meno parole, per esempio solo la marca.</p>`}
function spOpen(v){if(SPQ.open)return;SPQ.open=1;SPQ.q=v||"";const d=document.createElement("div");d.id="spop";d.className="spop";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Cerca un telefono");
 d.innerHTML=`<div class="spin"><div class="sph2"><label class="spq">${I.search}<input id="spq" type="search" inputmode="search" enterkeyhint="search" placeholder="Cerca un telefono, es. iPhone 17" autocomplete="off" aria-label="Cerca un telefono" value="${esc(SPQ.q)}"></label><button type="button" class="spx" data-spx>Chiudi</button></div><div id="spbody" class="spb"></div></div>`;
 document.body.appendChild(d);document.documentElement.classList.add("nosc");spLoad();spDraw();setTimeout(()=>{const i=document.getElementById("spq");if(i)i.focus()},30)}
function spClose(){const d=document.getElementById("spop");if(d)d.remove();SPQ.open=0;if(!ICE.sheet)document.documentElement.classList.remove("nosc")}
document.addEventListener("focusin",e=>{if(e.target.id==="q"){e.target.blur();spOpen("")}});
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-fopen]")){ICE.openOnLoad=1;ICE.opT=Date.now()}const cq=e.target.closest&&e.target.closest("[data-cfq]");if(cq){const v=cq.dataset.cfq;if(String(CF.q||"").toLowerCase()===v.toLowerCase())delete CF.q;else CF.q=v;CF.lim=ICEPG;icfRender();return}const t=e.target;if(t.closest&&t.closest("label.search")&&!SPQ.open){spOpen("");return}
 if(!SPQ.open)return;
 if(t.closest("[data-spx]")||t.id==="spop"){spClose();return}
 const c=t.closest("[data-spq]");if(c){SPQ.q=c.dataset.spq;const i=document.getElementById("spq");i.value=SPQ.q;spDraw();i.focus();return}
 if(t.closest("[data-spc]"))spClose()});
document.addEventListener("input",e=>{if(e.target.id==="spq"){SPQ.q=e.target.value;spDraw()}});
addEventListener("keydown",e=>{if(e.key==="Escape"&&SPQ.open)spClose()});
addEventListener("hashchange",()=>{if(SPQ.open)spClose()});
addEventListener("hashchange",()=>{if(SHEET==="u"){SHEET=null;drawSheet()}});
document.addEventListener("click",e=>{const ca=e.target.closest("a[data-cp]");if(ca){try{navigator.clipboard.writeText(ca.dataset.cp)}catch(x){}}
 const t=e.target.closest("button");
 if(e.target.id==="sheet"){SHEET=null;drawSheet();return}
 if(!t)return;const d=t.dataset;
 if(t.id==="ckOk"||t.id==="ckNo"){try{localStorage.setItem("kp-ck",t.id)}catch(x){}$("ck").hidden=true;document.body.classList.remove("ckon");return}
 if(t.id==="goP"){pzSet(1);return}
 if(d.vs!==undefined){SHEET="v";drawSheet();return}
 if(d.vi!==undefined){VSEL[R().slice(2)]=+d.vi;SHEET=null;render(true);return}
 if(d.more!==undefined){SHEET="m";drawSheet();return}
 if(d.pt){PTAB=d.pt;render(true);pzSet(1);return}
 if(d.tvs){TVS=d.tvs;render(true);return}
 if(d.fxopen!==undefined){SHEET="fx";drawSheet();return}
 if(d.fxs){fx(catOf(R())).sort=d.fxs;render(true);return}
 if(d.fxb){const f=fx(catOf(R()));f.brands.has(d.fxb)?f.brands.delete(d.fxb):f.brands.add(d.fxb);render(true);return}
 if(d.icc){const i=ICMP.indexOf(d.icc);if(i>=0)ICMP.splice(i,1);else if(ICMP.length<3)ICMP.push(d.icc);else{toast("Puoi confrontare al massimo 3 prodotti");return}render(true);return}
 if(d.icclr!==undefined){ICMP.length=0;if(R().startsWith("ic-cmp-"))history.back();else render(true);return}
 if(d.cx){const [k,id]=d.cx.split("|"),s=cxSet(k);if(s.has(id))s.delete(id);else if(s.size<3)s.add(id);else{toast("Puoi confrontare al massimo 3 prodotti");return}render(true);return}
 if(d.cmpclr){if(d.cmpclr==="phone")cmp.clear();else cxSet(d.cmpclr).clear();if(R().startsWith("cx-")||R().startsWith("cmp-"))history.back();else render(true);return}
 if(d.ht){HT.a[d.ht]=d.v;HT.step++;render();scrollTo(0,0);return}
 if(d.hback!==undefined){HT.step=Math.max(0,HT.step-1);render();return}
 if(d.hrestart!==undefined){HT={k:"",step:0,a:{}};render();return}
 if(d.tv3){const b=$("tv3d");b.dataset.in=d.tv3;document.querySelectorAll("[data-tv3]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.tv3===d.tv3));init3d(false);return}
 if(d.ar!==undefined){const a=$("arinfo");a.hidden=!a.hidden;return}
 if(d.budgo!==undefined){const CL=ICE.list.telefoni;if(CL&&CL.np>=CL.length*.3){CF={k:"telefoni",lim:ICEPG,pr:"0~"+BUD};go("ct-telefoni");return}if(!P.some(p=>p.pr<=BUD)&&iceCatsGet()){CF={k:"telefoni",lim:ICEPG};go("ct-telefoni");return}F.max=Math.min(2000,BUD);render(true);const z=$("tutti");if(z)z.scrollIntoView({behavior:"smooth"});return}
 if(d.car){const c=$("car");c.scrollBy({left:+d.car*c.clientWidth*.8,behavior:"smooth"});return}
 if(d.want){if(WANT.has(d.want))WANT.delete(d.want);else{WANT.add(d.want);FAV.add(d.want);toast("Aggiunto a Lo voglio e ai preferiti")}render(true);return}
 if(d.have){HAVE.has(d.have)?HAVE.delete(d.have):HAVE.add(d.have);render(true);return}
 if(d.brand){F.brands=new Set([d.brand]);go("home");return}
 if(d.lists!==undefined){SHEET="l";drawSheet();return}
 if(d.acct!==undefined){SHEET="u";drawSheet();return}
 if(d.login!==undefined&&SHEET==="u"){SHEET=null;drawSheet()}
 if(d.lt){LTAB=d.lt;drawSheet();return}
 if(d.ht){HTAB=d.ht;render(true);return}
 if(d.score!==undefined){SHEET="s";drawSheet();return}
 if(d.yr){YRS=+d.yr;render(true);return}
 if(t.id==="ckReset"){$("ck").hidden=false;document.body.classList.add("ckon");return}
 if(d.f){const on=!FAV.has(d.f);if(on){FAV.add(d.f);toast(USER?"Salvato nei preferiti":"Salvato su questo dispositivo. Accedi per averlo ovunque")}else FAV.delete(d.f);if(USER)api("preferiti",{method:"POST",body:JSON.stringify({k:fk(d.f),on})});render(true);return}
 if(d.soon){toast(d.soon+": in arrivo presto");return}
 if(d.ro!==undefined){revOpen=true;render(true);return}
 if(d.ra){const a=ALERTS.splice(+d.ra,1)[0];if(a&&USER)api("avvisi?k="+encodeURIComponent(a.k),{method:"DELETE"});render(true);return}
 if(d.th!==undefined){const r=document.documentElement,n=r.dataset.kp==="dark"?"light":"dark";r.dataset.kp=n;try{localStorage.setItem("kp-theme",n)}catch(x){}render(true);return}
 if(t.id==="openF"){SHEET="f";drawSheet();return}
 if(d.close!==undefined){SHEET=null;drawSheet();return}
 if(d.share!==undefined){const u=new URL(d.share||location.pathname,location.origin).href,ti=d.st||document.title,ok=$("shok"),say=m=>{if(ok)ok.textContent=m;else toast(m)};if(navigator.share){navigator.share({title:ti,text:ti,url:u}).catch(()=>{});return}try{navigator.clipboard.writeText(u).then(()=>say("Link copiato"),()=>say("Copia: "+u))}catch(x){say("Copia: "+u)}return}
 if(d.login!==undefined){openLogin(d.login?{k:d.lk,v:+d.login}:null);return}
 if(d.lgx!==undefined){closeLogin();return}
 if(d.logout!==undefined){api("logout",{method:"POST"}).then(()=>{USER=null;FAV.clear();ALERTS.length=0;toast("Sei uscito");render(true)});return}
 if(d.b){F.brands.has(d.b)?F.brands.delete(d.b):F.brands.add(d.b)}
 else if(d.ram!==undefined)F.ram=+d.ram;else if(d.sort)F.sort=d.sort;else if(d.ita!==undefined)F.ita=d.ita==="1";
 else if(d.c){if(cmp.has(d.c))cmp.delete(d.c);else if(cmp.size<3)cmp.add(d.c);else{toast("Puoi confrontare al massimo 3 telefoni");return}}
 else if(d.t){T.a[d.t]=d.v;T.step++}
 else if(d.restart!==undefined)T={step:0,a:{}};
 else if(d.back!==undefined)T.step=Math.max(0,T.step-1);
 else if(d.ac)AF=d.ac;
 else if(d.ofk)OFK=d.ofk;
 else if(d.simop)SIMOP=d.simop;
 else if(d.simf)SIMF=d.simf;
 else if(d.sims)SIMS=d.sims;
 else return;
 render(true)});
document.addEventListener("change",e=>{if(e.target.id!=="wallf")return;const f=e.target.files&&e.target.files[0];if(!f)return;const u=URL.createObjectURL(f),inch=e.target.dataset.in;
 $("wall").innerHTML=`<div class="wst" id="wst"><img id="wimg" src="${u}" alt="La tua parete"><div class="a4" id="a4" data-drag><span>A4</span></div><div class="tvov" id="tvov" data-drag data-in="${esc(inch)}"><span>${esc(inch)}"</span></div></div><label class="st" for="a4s" style="display:block;margin-top:10px">Allarga o stringi il riquadro A4 finché copre il tuo foglio</label><input type="range" id="a4s" min="16" max="220" value="60"><p class="st" style="margin:4px 0 0">Poi trascina il riquadro A4 sopra il foglio e la TV dove la vuoi.</p>`;
 $("wimg").onload=()=>placeWall(true)});
let DRG=null;
document.addEventListener("pointerdown",e=>{const el=e.target.closest("[data-drag]");if(!el)return;const r=el.getBoundingClientRect();DRG={el,dx:e.clientX-r.left,dy:e.clientY-r.top};el.setPointerCapture(e.pointerId);e.preventDefault()});
document.addEventListener("pointermove",e=>{if(!DRG)return;const w=$("wst").getBoundingClientRect();DRG.el.style.left=(e.clientX-w.left-DRG.dx)+"px";DRG.el.style.top=(e.clientY-w.top-DRG.dy)+"px"});
document.addEventListener("pointerup",()=>{DRG=null});
document.addEventListener("submit",e=>{e.preventDefault();

 if(e.target.id==="rvf"){const c=e.target.querySelector("input[name=s]:checked"),s=c?+c.value:5,tx=$("rvt").value.trim();if(tx.length<10){toast("Scrivi almeno 10 caratteri");return}const id=R().slice(2);
  api("opinioni",{method:"POST",body:JSON.stringify({k:fk(id),s,t:tx})}).then(j=>{if(j.__s!==200){toast("Opinione non pubblicata, riprova");return}REV[id]=(REV[id]||[]).filter(r=>r.u!==USER);REV[id].unshift({s,t:tx,u:USER});revOpen=false;toast("Opinione pubblicata");render(true)});return}
 if(e.target.id!=="al")return;const v=Math.round(+$("alv").value),k=e.target.dataset.k;if(!(v>0))return;
 if(USER){api("avvisi",{method:"POST",body:JSON.stringify({k,v})}).then(j=>{if(j.__s!==200){toast("Avviso non salvato, riprova");return}const i=ALERTS.findIndex(a=>a.k===k);if(i>=0)ALERTS.splice(i,1);ALERTS.unshift({k,v});$("alok").innerHTML=`<p class="ok">Avviso salvato (sotto ${v} €): lo trovi nel tuo profilo.</p>`});return}
 $("alok").innerHTML=`<div class="login"><b>Accedi per ricevere l'avviso</b><p class="st" style="margin:4px 0 10px">Un tocco con il tuo account Google, senza password.</p><button class="btn" data-login="${v}" data-lk="${esc(k)}">Continua con Google</button></div>`});
try{const s=localStorage.getItem("kp-theme");if(s)document.documentElement.dataset.kp=s}catch(x){}
{let c=null;try{c=localStorage.getItem("kp-ck")}catch(x){}if(!c){$("ck").hidden=false;document.body.classList.add("ckon")}}
render();
api("me").then(j=>{if(setMe(j))render(true)});
}
