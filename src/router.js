// 26/12: il titolo scritto nella pagina (quello preparato per Google, tools/prerender.js) resta finché si è su quell'indirizzo.
// Prima l'app lo sostituiva all'apertura con "<nome> – KualPhone" e Google, che esegue l'app, leggeva quello povero.
const T0=(()=>{try{const c=document.querySelector('link[rel="canonical"]');return c&&document.title!=="KualPhone"&&new URL(c.href).pathname===location.pathname?{p:location.pathname,t:document.title}:null}catch(e){return null}})();
// Rotte con indirizzi veri (buoni per Google) al posto di #rotte.
const PRE={sc:"prodotto",ct:"catalogo",p:"telefono",cmp:"confronto",tv:"tv",c:"categoria",cx:"confronta",aiuto:"guide",mig:"migliori",off:"offerte",mq:"marca",top:"migliori-sotto",mper:"migliori-per",scegli:"come-scegliere",vai:"vai",info:"info",st:"schede-tecniche"};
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
 if(R().startsWith("sc-")&&h1){const nb=nomeBreve(t);nt=`${nb} — Prezzo e scheda tecnica | KualPhone`;if(nt.length>70)nt=`${nb} — Prezzo e scheda | KualPhone`}if(T0&&location.pathname===T0.p)nt=T0.t;else if(window.KPT)nt=KPT(nt);if(document.title!==nt)document.title=nt}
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
