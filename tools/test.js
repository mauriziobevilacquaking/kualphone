// Controllo automatico: apre ogni pagina da zero (come Google e i visitatori), poi prova i clic e il tasto indietro.
const http=require("http"),fs=require("fs"),path=require("path"),{chromium}=require("playwright");
const PUB=process.env.KP_OUT||path.join(__dirname,"..","public");
const srv=http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split("?")[0]);let f=path.join(PUB,u);
 if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,"index.html");if(!fs.existsSync(f))f=path.join(PUB,"index.html");
 s.writeHead(200,{"content-type":{".js":"text/javascript",".css":"text/css",".jpg":"image/jpeg",".webp":"image/webp",".xml":"application/xml"}[path.extname(f)]||"text/html"});fs.createReadStream(f).pipe(s)}).listen(8788);
(async()=>{const b=await chromium.launch(),bad=[];
 let urls=fs.readdirSync(PUB).filter(f=>/^sitemap-.*\.xml$/.test(f)).flatMap(f=>fs.readFileSync(path.join(PUB,f),"utf8").match(/<loc>[^<]+/g)||[]).map(x=>x.replace(/<loc>https?:\/\/[^/]+/,""));
 // schede fuori sitemap (livello C): ci sono comunque, ne provo un campione
 urls=urls.concat(fs.existsSync(path.join(PUB,"prodotto"))?fs.readdirSync(path.join(PUB,"prodotto")).map(d=>"/prodotto/"+d+"/").filter(u=>!urls.includes(u)):[]);
 // pagine nelle altre lingue: le traduce il server (functions/_lang.js), qui in locale sarebbero solo la pagina italiana: ne provo un campione piccolo
 // (23/12: con 5.200 indirizzi lingua il controllo superava i 60 minuti e le pagine non uscivano)
 {const lg=urls.filter(u=>/^\/(en|es|fr|de)\//.test(u));urls=urls.filter(u=>!lg.includes(u)).concat(lg.filter((u,i)=>i%Math.max(1,Math.floor(lg.length/40))===0))}
 // schede del catalogo: ne provo un campione (sono migliaia)
 {const sc=urls.filter(u=>u.startsWith("/prodotto/")||/^\/catalogo\/.+--/.test(u)),st=Math.max(1,Math.floor(sc.length/150));urls=urls.filter(u=>!sc.includes(u)).concat(sc.filter((u,i)=>i%st===0))}
 for(const w of [390,1280]){const ctx=await b.newContext({viewport:{width:w,height:860}});await ctx.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());const p=await ctx.newPage();
  const errs=[];p.on("pageerror",e=>errs.push(e.message));
  for(const u of urls){await p.goto("http://localhost:8788"+u);await p.waitForTimeout(30);try{await p.waitForFunction(()=>!document.querySelector("#app .kload"),null,{timeout:4000})}catch(e){}
   const r=await p.evaluate(()=>{const t=document.body.innerText,o=[];if(/undefined|NaN|\[object/.test(t))o.push("testo rotto");
    if(document.documentElement.scrollWidth>innerWidth+1)o.push("esce dallo schermo");if(document.getElementById("app").innerText.trim().length<20)o.push("vuota");
    if(document.querySelector('a[href^="#"]:not([href="#"])'))o.push("link # rimasti");return o});
   if(r.length)bad.push(w+" "+u+": "+r.join(", "))}
  // clic, indietro, link vecchi con #
  await p.goto("http://localhost:8788/");await p.click('a[href^="/telefono/"] >> nth=0');await p.waitForTimeout(80);
  if(!(await p.evaluate(()=>location.pathname.startsWith("/telefono/")&&!!document.querySelector("#app h1"))))bad.push("clic su telefono non funziona");
  await p.goBack();await p.waitForTimeout(80);if(await p.evaluate(()=>location.pathname)!=="/")bad.push("indietro non torna alla home");
  await p.goto("http://localhost:8788/telefono/oppo-reno-14-f/");await p.click("a.logo");await p.waitForTimeout(80);if(await p.evaluate(()=>location.pathname)!=="/")bad.push("il logo non porta alla home");
  // niente prezzi finti: nessuna sezione offerte/aste e nessun negozio non affiliato nelle pagine
  for(const pg of ["/","/telefono/oppo-reno-14-f/","/catalogo/tv/"]){await p.goto("http://localhost:8788"+pg);const t=await p.evaluate(()=>document.getElementById("app").innerHTML);if(/MediaWorld|Unieuro|Euronics|Offerte lampo|Aste eBay|Flash deals|eBay auctions|KUAL\d/.test(t))bad.push(pg+" mostra negozi o offerte d'esempio")}
  await p.goto("http://localhost:8788/#tv");await p.waitForTimeout(80);if(await p.evaluate(()=>location.pathname)!=="/catalogo/tv/")bad.push("vecchio link #tv non convertito");
  if(errs.length)bad.push(w+" errori JS: "+[...new Set(errs)].slice(0,3).join(" | "));await ctx.close()}
 console.log("pagine provate:",urls.length,"x 2 schermi");console.log(bad.length?bad.join("\n"):"NESSUN PROBLEMA");await b.close();srv.close()})();
