// Crea una pagina HTML vera per ogni indirizzo (Google la legge subito), più sitemap e robots.
// Uso: node tools/prerender.js
const http=require("http"),fs=require("fs"),path=require("path"),crypto=require("crypto");
const {chromium}=require("playwright");
const ROOT=path.join(__dirname,".."),EN=process.env.KP_LANG==="en",PUB=process.env.KP_OUT||path.join(ROOT,"public"),SRC=process.env.KP_SRC||path.join(ROOT,"src");
const CFG=JSON.parse(fs.readFileSync(path.join(ROOT,"config.json"),"utf8"));
if(EN)CFG.site=process.env.KP_SITE||"https://en.kualphone.com";
const SITE_IT=JSON.parse(fs.readFileSync(path.join(ROOT,"config.json"),"utf8")).site;
const BODY=fs.readFileSync(path.join(SRC,"body.html"),"utf8");
const ver=f=>crypto.createHash("md5").update(fs.readFileSync(path.join(PUB,f))).digest("hex").slice(0,8);
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const HREF=c=>(EN||process.env.KP_SITE_EN)?`\n<link rel="alternate" hreflang="${EN?"en-GB":"it"}" href="${CFG.site}${c}"><link rel="alternate" hreflang="${EN?"it":"en-GB"}" href="${EN?SITE_IT:process.env.KP_SITE_EN}${c}">`:"";
function shell({title,desc,canon,noindex,app="",fab="",head=""}){
 return `<!doctype html><html lang="${EN?"en":"it"}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<meta name="tdm-reservation" content="1">
<link rel="canonical" href="${CFG.site}${canon}">${noindex?`\n<meta name="robots" content="${noindex===true?"noindex":noindex}">`:""}${head}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${CFG.site}${canon}"><meta property="og:image" content="${CFG.site}/img/logo.jpg"><meta property="og:locale" content="${EN?"en_GB":"it_IT"}">${HREF(canon)}
<meta name="theme-color" content="#4a43b8"><link rel="icon" href="/img/logo.jpg"><link rel="manifest" href="/manifest.webmanifest">
<link rel="preconnect" href="https://images.icecat.biz"><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/app.css?v=${ver("app.css")}"></head><body>
${CFG.demo?`<div class="demo">${esc(CFG.demoText)}</div>`:""}
${BODY.replace('<div id="app"></div>',`<div id="app">${app}</div>`).replace('<div class="fab" id="fab"></div>',`<div class="fab" id="fab">${fab}</div>`)}
<script src="/data/prezzi.js"></script><script src="/data/sim.js"></script><script src="/app.js?v=${ver("app.js")}"></script></body></html>`}
// ---- schede prodotto: livelli A/B/C (sitemap e indicizzazione), titoli unici ----
const TIT=(()=>{try{return JSON.parse(fs.readFileSync(path.join(ROOT,"tools/slug/titoli.json"),"utf8"))}catch(e){return{}}})();
const PZ=(()=>{try{const s=fs.readFileSync(path.join(PUB,"data/prezzi.js"),"utf8");return JSON.parse(s.slice(s.indexOf("{"),s.lastIndexOf("}")+1))}catch(e){return{agg:"",p:{}}}})();
const PD={};for(const f of fs.readdirSync(path.join(PUB,"data/p")))for(const [id,p] of Object.entries(JSON.parse(fs.readFileSync(path.join(PUB,"data/p",f),"utf8")))){
 const n=(p.sp||[]).reduce((a,g)=>a+(Array.isArray(g[1])?g[1].length:1),0);PD[id]={n:p.n,code:p.code||"",c:p.c,full:n>=30&&!!p.img,A:!!(PZ.p["scheda:"+id]&&PZ.p["scheda:"+id].o.length)}}
const ACNT={};for(const x of Object.values(PD))if(x.A)ACNT[x.c]=(ACNT[x.c]||0)+1;
const {nomeBreve}=require("./slug/normalizza");
// titolo scheda: nome breve (+ codice modello se serve a distinguerla) + " — Prezzo e scheda tecnica | KualPhone", mai oltre 65 caratteri, taglio a fine parola
function titolo(id){const x=PD[id];if(!x)return null;let code=TIT[id]&&x.code?" "+x.code:"";if(code.length>22)code=" "+id.slice(-12);
 const dd=nb=>{const w=nb.split(" ");for(let k=1;k<w.length;k++)for(let L=Math.floor(w.length/2);L>=2;L--)if(k>=L&&w.slice(k-L,k).join(" ")===w.slice(k,k+L).join(" ")){w.splice(k,L);break}return w.join(" ")};
 const SUF=[" — Prezzo e scheda tecnica | KualPhone"," — Prezzo e scheda | KualPhone"," — Prezzo | KualPhone"," | KualPhone"];
 for(const suf of SUF){const room=65-suf.length-code.length;if(room<12&&suf!==" | KualPhone")continue;
  const nb=nomeBreve(dd(nomeBreve(x.n,80)),Math.max(12,room));
  if(nb.length>=Math.min(24,nomeBreve(x.n,80).length)||suf===" | KualPhone")return nb+code+suf}}
// titoli di tutte le schede, poi seconda passata: dove due titoli coincidono si usa nome più lungo + codice modello (o fine dell'id)
const TITOLI=(()=>{const T={},g={};for(const id in PD){T[id]=titolo(id);(g[T[id]]||=[]).push(id)}
 for(const L of Object.values(g))if(L.length>1)for(const id of L){const x=PD[id];const c=" "+(x.code&&x.code.length<=22?x.code:id.slice(-12));T[id]=nomeBreve(x.n,65-12-c.length)+c+" | KualPhone"}
 const g2={};for(const id in T)(g2[T[id]]||=[]).push(id);for(const L of Object.values(g2))if(L.length>1)for(const id of L){const c=" "+id.slice(-14);T[id]=nomeBreve(PD[id].n,65-12-c.length)+c+" | KualPhone"}
 return T})();
const livello=id=>{const x=PD[id];if(!x)return"C";if(x.A)return"A";if(x.full&&(ACNT[x.c]||0)>=20)return"B";return"C"};
const GD=(()=>{try{return JSON.parse(fs.readFileSync(path.join(ROOT,"src/guide-date.json"),"utf8"))}catch(e){return{}}})();
const write=(p,html)=>{const f=path.join(PUB,p==="/"?"":p,"index.html");fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,html)};
try{require("child_process").execSync("node "+JSON.stringify(path.join(__dirname,"liste.js")),{stdio:"inherit"})}catch(e){console.log("liste.js non riuscito:",e.message)}
(async()=>{
 // pagina base per il server di prova
 write("/",shell({title:"KualPhone",desc:"",canon:"/",noindex:true}));
 const srv=http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split("?")[0]);let f=path.join(PUB,u);
  if(!fs.existsSync(f)||fs.statSync(f).isDirectory())f=fs.existsSync(path.join(f,"index.html"))&&u!=="/"?path.join(f,"index.html"):path.join(PUB,"index.html");
  const ext=path.extname(f);s.writeHead(200,{"content-type":{".js":"text/javascript",".css":"text/css",".jpg":"image/jpeg",".webp":"image/webp"}[ext]||"text/html"});fs.createReadStream(f).pipe(s)}).listen(8787);
 const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:390,height:860}});
 await ctx.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
 const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto("http://localhost:8787/");await p.waitForTimeout(400);
 // elenco prodotti per l'aggiornamento automatico dei prezzi (tools/prezzi/aggiorna.js)
 const cat=await p.evaluate(()=>window.KP_CAT());
 if(!EN)fs.writeFileSync(path.join(ROOT,"tools/prezzi/catalogo.json"),JSON.stringify(cat,null,0).replace(/\},\{/g,"},\n{"));
 const seen=new Set(),queue=["/"],pages=[];
 while(queue.length){if(process.env.KP_MAX&&pages.length>=+process.env.KP_MAX)break;const u=queue.shift();if(seen.has(u))continue;seen.add(u);
  await p.evaluate(u=>go(toRoute(u)),u);await p.waitForTimeout(40);
  try{await p.waitForFunction(()=>!document.querySelector("#app .kload"),null,{timeout:5000})}catch(e){console.log("ancora in caricamento:",u)}
  const r=await p.evaluate(([u,EN])=>{const h1=document.querySelector("#app h1"),n=h1?h1.textContent.trim():"";
   const hp=h1&&h1.nextElementSibling&&h1.nextElementSibling.tagName==="P"?h1.nextElementSibling.textContent.trim():"";
   const ps=[...document.querySelectorAll("main p")].map(x=>x.textContent.trim()).filter(t=>t.length>40);
   let d=u==="/"?(EN?"Compare phone prices across UK shops, see the KQ score and find the right smartphone for you in 1 minute.":"Confronta i prezzi dei telefoni nei negozi italiani, scopri il punteggio KQ e trova lo smartphone giusto per te in 1 minuto."):
    /^\/(telefono\/|tv\/.|categoria\/[a-z]+--)/.test(u)?(EN?`${n}: prices compared across UK shops, KQ score, specifications, pros and cons and how it holds its value.`:`${n}: prezzi a confronto nei negozi italiani, punteggio KQ, caratteristiche, pro e contro e quanto vale nel tempo.`):
    /^\/scheda\//.test(u)?(EN?`${n}: full data sheet with specifications. Compare and choose on KualPhone.`:`${n}: scheda tecnica completa con le caratteristiche. Confronta e scegli su KualPhone.`):/^\/confronto\//.test(u)?(EN?`${n}: full comparison of prices, KQ score, performance, battery and camera. Find out which is better value.`:`${n}: confronto completo di prezzi, punteggio KQ, prestazioni, batteria e fotocamera. Scopri quale conviene.`):(hp||ps[0]||n);
   d=d.replace(/\s+/g," ");if(d.length>158)d=d.slice(0,155).replace(/\s\S*$/,"")+"…";
   const cr=[...document.querySelectorAll("#app .crumb a")].map(a=>[a.textContent.trim(),a.getAttribute("href")]).filter(x=>x[0]&&x[1]&&x[1].startsWith("/"));
   return {noidx:!!document.querySelector("#app [data-noindex]"),rt:R(),crumb:cr,h1:n,title:document.title,desc:d,
    app:document.getElementById("app").innerHTML,fab:document.getElementById("fab").innerHTML,
    links:[...document.querySelectorAll('a[href^="/"]')].map(a=>a.getAttribute("href").split("?")[0])}},[u,EN]);
  pages.push({u,...r});
  for(const l of r.links)if(!seen.has(l)&&!queue.includes(l)&&!l.startsWith("/vai/")&&l.endsWith("/"))queue.push(l)}
 await b.close();srv.close();
 // tolgo le pagine dei prodotti che non esistono più (altrimenti restano per sempre e superano il limite di 20.000 file)
 for(const d of ["scheda","catalogo","prodotto","aiuto","guida","guide"])fs.rmSync(path.join(PUB,d),{recursive:true,force:true});
 const tdup={};
 for(const x of pages){
  let head="",noindex=CFG.demo||x.u==="/profilo/";
  if(x.rt&&x.rt.startsWith("sc-")){x.id=x.rt.slice(3);x.liv=livello(x.id);if(x.liv==="C"&&!noindex)noindex="noindex,follow";
   x.title=TITOLI[x.id]||x.title
   head+=`\n<meta name="kp-id" content="${esc(x.id)}">`;(tdup[x.title]||=[]).push(x.u)}
  if(x.noidx&&!noindex){noindex="noindex,follow";x.liv="C"}
  if(x.crumb&&x.crumb.length){const it=[...x.crumb,[x.h1||x.title,x.u]].map(([n,h],i)=>({"@type":"ListItem",position:i+1,name:n,item:CFG.site+h}));
   head+=`\n<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:it}).replace(/</g,"\\u003c")}</script>`}
  // Product + AggregateOffer solo per schede con prezzo vero (nessuna disponibilità, nessuna valutazione inventata)
  if(x.id&&x.liv!=="C"){const pz=PZ.p["scheda:"+x.id],of=pz&&pz.o?pz.o.filter(o=>o.v>0):[];
   if(of.length){const tot=of.map(o=>+(o.v+(o.sp||0)).toFixed(2)),im=(x.app.match(/class="icgi" src="([^"]+)"/)||[])[1];
    const pr={"@context":"https://schema.org","@type":"Product",name:x.h1||x.title,url:CFG.site+x.u,...(im?{image:[im]}:{}),
     offers:{"@type":"AggregateOffer",priceCurrency:"EUR",lowPrice:Math.min(...tot),highPrice:Math.max(...tot),offerCount:of.length,offers:of.map(o=>({"@type":"Offer",priceCurrency:"EUR",price:+(o.v+(o.sp||0)).toFixed(2),seller:{"@type":"Organization",name:o.s}}))}};
    head+=`\n<script type="application/ld+json">${JSON.stringify(pr).replace(/</g,"\\u003c")}</script>`}}
  write(x.u,shell({title:x.title,desc:x.desc,canon:x.u,noindex,app:x.app,fab:x.fab,head}))}
 const dup=Object.entries(tdup).filter(([,v])=>v.length>1);
 if(dup.length){console.error("BLOCCO: titoli uguali tra schede:",dup.slice(0,5));process.exitCode=1}
 // redirect semplici (le schede /scheda/* sono gestite da functions/scheda/[[path]].js)
 fs.writeFileSync(path.join(PUB,"_redirects"),"/guida /guide/ 301\n/guida/ /guide/ 301\n/aiuto/:k/ /guide/:k/ 301\n/aiuto/:k /guide/:k/ 301\n");
 const today=new Date().toISOString().slice(0,10);
 // sitemap divise per tipo; lastmod solo quando è una data vera (prezzi per le schede A, modifica per le guide)
 const pagg=(PZ.agg||"").slice(0,10),U=x=>{const lm=x.liv==="A"?pagg:/^\/guide\//.test(x.u)?(GD[x.u==="/guide/"?"_test":x.u.split("/")[2]]||""):"";return `<url><loc>${CFG.site}${x.u}</loc>${lm?`<lastmod>${lm}</lastmod>`:""}${x.liv==="A"?"<priority>0.9</priority>":""}</url>`};
 const ok=pages.filter(x=>x.u!=="/profilo/"&&x.liv!=="C"),grp={prodotti:ok.filter(x=>x.id),categorie:ok.filter(x=>/^\/(catalogo|categoria|categorie|marche|marca|migliori|offerte|confronti-popolari)\//.test(x.u)),guide:ok.filter(x=>/^\/guide\//.test(x.u))};
 grp.pagine=ok.filter(x=>!grp.prodotti.includes(x)&&!grp.categorie.includes(x)&&!grp.guide.includes(x));
 for(const f of fs.readdirSync(PUB))if(/^sitemap.*\.xml$/.test(f))fs.rmSync(path.join(PUB,f));
 for(const [k,L] of Object.entries(grp))fs.writeFileSync(path.join(PUB,`sitemap-${k}.xml`),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${L.map(U).join("\n")}\n</urlset>\n`);
 fs.writeFileSync(path.join(PUB,"sitemap.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(grp).map(k=>`<sitemap><loc>${CFG.site}/sitemap-${k}.xml</loc></sitemap>`).join("\n")}\n</sitemapindex>\n`);
 // controllo: nessuna pagina C o lista vuota in sitemap (blocca la costruzione)
 {const bad=Object.values(grp).flat().filter(x=>x.liv==="C"||x.noidx);console.log("controllo sitemap: pagine C o vuote in sitemap =",bad.length);if(bad.length){console.error("BLOCCO:",bad.slice(0,5).map(x=>x.u));process.exitCode=1}}
 const lv={A:0,B:0,C:0};for(const x of pages)if(x.liv)lv[x.liv]++;console.log("schede per livello:",JSON.stringify(lv),"| sitemap:",Object.entries(grp).map(([k,L])=>k+" "+L.length).join(", "));
 const AIB=["GPTBot","ChatGPT-User","CCBot","ClaudeBot","anthropic-ai","Google-Extended","PerplexityBot","Bytespider","Amazonbot","Applebot-Extended","meta-externalagent","Diffbot","Omgilibot","ImagesiftBot","Claude-Web","cohere-ai","cohere-training-data-crawler","FacebookBot","Meta-ExternalFetcher","PetalBot","Timpibot","AI2Bot","Ai2Bot-Dolma","img2dataset","DuckAssistBot","MistralAI-User","YouBot","GoogleOther","Google-CloudVertexBot","Scrapy","Webzio-Extended","PanguBot","Kangaroo Bot"];
 fs.mkdirSync(path.join(PUB,".well-known"),{recursive:true});fs.writeFileSync(path.join(PUB,".well-known","tdmrep.json"),JSON.stringify([{location:"/*","tdm-reservation":1}]));
 fs.writeFileSync(path.join(PUB,"robots.txt"),`User-agent: *\nDisallow: /vai/\nDisallow: /api/\n\n${AIB.map(b=>`User-agent: ${b}\nDisallow: /`).join("\n\n")}\n\nSitemap: ${CFG.site}/sitemap.xml\n`);
 console.log("pagine:",pages.length,"errori JS:",errs.length?errs.slice(0,5):"nessuno");
})();
