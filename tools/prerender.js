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
function shell({title,desc,canon,noindex,app="",fab=""}){
 return `<!doctype html><html lang="${EN?"en":"it"}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${CFG.site}${canon}">${noindex?'\n<meta name="robots" content="noindex">':""}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${CFG.site}${canon}"><meta property="og:image" content="${CFG.site}/img/logo.jpg"><meta property="og:locale" content="${EN?"en_GB":"it_IT"}">${HREF(canon)}
<meta name="theme-color" content="#4a43b8"><link rel="icon" href="/img/logo.jpg"><link rel="manifest" href="/manifest.webmanifest">
<link rel="preconnect" href="https://images.icecat.biz"><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/app.css?v=${ver("app.css")}"></head><body>
${CFG.demo?`<div class="demo">${esc(CFG.demoText)}</div>`:""}
${BODY.replace('<div id="app"></div>',`<div id="app">${app}</div>`).replace('<div class="fab" id="fab"></div>',`<div class="fab" id="fab">${fab}</div>`)}
<script src="/data/prezzi.js"></script><script src="/data/sim.js"></script><script src="/app.js?v=${ver("app.js")}"></script></body></html>`}
const write=(p,html)=>{const f=path.join(PUB,p==="/"?"":p,"index.html");fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,html)};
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
    /^\/scheda\//.test(u)?(EN?`${n}: full data sheet with specifications and official photos. Compare and choose on KualPhone.`:`${n}: scheda tecnica completa con caratteristiche e foto ufficiali. Confronta e scegli su KualPhone.`):/^\/confronto\//.test(u)?(EN?`${n}: full comparison of prices, KQ score, performance, battery and camera. Find out which is better value.`:`${n}: confronto completo di prezzi, punteggio KQ, prestazioni, batteria e fotocamera. Scopri quale conviene.`):(hp||ps[0]||n);
   d=d.replace(/\s+/g," ");if(d.length>158)d=d.slice(0,155).replace(/\s\S*$/,"")+"…";
   return {title:document.title,desc:d,
    app:document.getElementById("app").innerHTML,fab:document.getElementById("fab").innerHTML,
    links:[...document.querySelectorAll('a[href^="/"]')].map(a=>a.getAttribute("href").split("?")[0])}},[u,EN]);
  pages.push({u,...r});
  for(const l of r.links)if(!seen.has(l)&&!queue.includes(l)&&!l.startsWith("/vai/")&&l.endsWith("/"))queue.push(l)}
 await b.close();srv.close();
 // tolgo le pagine dei prodotti che non esistono più (altrimenti restano per sempre e superano il limite di 20.000 file)
 for(const d of ["scheda","catalogo"])fs.rmSync(path.join(PUB,d),{recursive:true,force:true});
 for(const x of pages)write(x.u,shell({title:x.title,desc:x.desc,canon:x.u,noindex:CFG.demo||x.u==="/profilo/",app:x.app,fab:x.fab}));
 const today=new Date().toISOString().slice(0,10);
 fs.writeFileSync(path.join(PUB,"sitemap.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter(x=>x.u!=="/profilo/").map(x=>`<url><loc>${CFG.site}${x.u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}\n</urlset>\n`);
 const AIB=["GPTBot","ChatGPT-User","CCBot","ClaudeBot","anthropic-ai","Google-Extended","PerplexityBot","Bytespider","Amazonbot","Applebot-Extended","meta-externalagent","Diffbot","Omgilibot","ImagesiftBot"];
 fs.writeFileSync(path.join(PUB,"robots.txt"),`User-agent: *\nDisallow: /vai/\nDisallow: /api/\n\n${AIB.map(b=>`User-agent: ${b}\nDisallow: /`).join("\n\n")}\n\nSitemap: ${CFG.site}/sitemap.xml\n`);
 console.log("pagine:",pages.length,"errori JS:",errs.length?errs.slice(0,5):"nessuno");
})();
