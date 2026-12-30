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
// 27/12: link del piè di pagina già come indirizzi veri (prima "#info-…": senza eseguire l'app Google non trovava quelle pagine)
const PIEDE=BODY.replace(/href="#(blog|info-([a-z]+))"/g,(_,a,b)=>`href="${b?"/info/"+b:"/blog"}/"`);
// 29/12: i link Kelkoo si pagano a clic e i robot seguono quelli scritti nell'HTML (46 clic il 27/12 contro 1 vero): nella pagina stampata stanno in data-k, senza href. Li rimette app.js all'avvio.
const noKk=h=>String(h||"").replace(/href="https:\/\/it-go\.kelkoogroup\.net\//g,'data-k="');
function shell({title,desc,canon,noindex,tutti,app="",fab="",head="",ogimg="",ogtype="website"}){
 return `<!doctype html><html lang="${EN?"en":"it"}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<meta name="google-adsense-account" content="ca-pub-5237390448281733">
<meta name="tdm-reservation" content="1">
<link rel="canonical" href="${CFG.site}${canon}">${noindex?`\n<meta name="robots" content="${noindex===true?"noindex":noindex}">`:""}${head}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${CFG.site}${canon}"><meta property="og:type" content="${ogtype}"><meta property="og:image" content="${esc(ogimg||CFG.site+"/img/logo.jpg")}"><meta name="twitter:card" content="${ogimg?"summary_large_image":"summary"}"><meta property="og:locale" content="${EN?"en_GB":"it_IT"}">${HREF(canon)}
<meta name="theme-color" content="#4a43b8"><link rel="icon" href="/img/logo.jpg"><link rel="manifest" href="/manifest.webmanifest">
<link rel="preconnect" href="https://images.icecat.biz"><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/app.css?v=${ver("app.css")}"></head><body>
${CFG.demo?`<div class="demo">${esc(CFG.demoText)}</div>`:""}
${PIEDE.replace('<div id="app"></div>',`<div id="app">${noKk(app)}</div>`).replace('<div class="fab" id="fab"></div>',`<div class="fab" id="fab">${noKk(fab)}</div>`)}
<script src="/data/prezzi${tutti?"":"-m"}.js?f=2"></script><script src="/data/sim.js"></script><script src="/data/foto.js"></script><script src="/app.js?v=${ver("app.js")}"></script></body></html>`}
// ---- schede prodotto: livelli A/B/C (sitemap e indicizzazione), titoli unici ----
const TIT=(()=>{try{return JSON.parse(fs.readFileSync(path.join(ROOT,"tools/slug/titoli.json"),"utf8"))}catch(e){return{}}})();
const PZ=(()=>{try{const s=fs.readFileSync(path.join(PUB,"data/prezzi.js"),"utf8");return JSON.parse(s.slice(s.indexOf("{"),s.lastIndexOf("}")+1))}catch(e){return{agg:"",p:{}}}})();
const PD={};for(const f of fs.readdirSync(path.join(PUB,"data/p")))for(const [id,p] of Object.entries(JSON.parse(fs.readFileSync(path.join(PUB,"data/p",f),"utf8")))){
 const n=(p.sp||[]).reduce((a,g)=>a+(Array.isArray(g[1])?g[1].length:1),0);PD[id]={feed:p.src==="feed",n:p.n,code:p.code||"",c:p.c,full:n>=30&&!!p.img,A:!!(PZ.p["scheda:"+id]&&PZ.p["scheda:"+id].o.length),b:p.b||"",y:p.y||0,hl:(p.hl||[]).filter(h=>Array.isArray(h)&&h[0]&&h[1]),ns:n,img:p.img||""}}
{const E={};for(const f of fs.readdirSync(path.join(PUB,"data/p")))for(const [id,p] of Object.entries(JSON.parse(fs.readFileSync(path.join(PUB,"data/p",f),"utf8"))))for(const g of [].concat(p.gtin||[])){const k=String(g).replace(/\D/g,"").replace(/^0+/,"");if(k.length>=8&&!E[k])E[k]=id}
 // codici aggiunti dai negozi (gtin-extra.json): senza questi la Scansiona non trovava nessun iPhone (25/12/2026)
 try{for(const [g,id] of Object.entries(JSON.parse(fs.readFileSync(path.join(ROOT,"tools/prezzi/gtin-extra.json"),"utf8")))){const k=String(g).replace(/\D/g,"").replace(/^0+/,"");if(k.length>=8&&!E[k]&&PD[id])E[k]=id}}catch(e){}
 fs.writeFileSync(path.join(PUB,"data/ean.json"),JSON.stringify(E))}   // codice a barre -> scheda, per la pagina Scansiona
const ACNT={};for(const x of Object.values(PD))if(x.A)ACNT[x.c]=(ACNT[x.c]||0)+1;
const {nomeBreve}=require("./slug/normalizza"),{conCodice}=require("./slug/codice");
// codice modello del costruttore (es. RH7937WE): la gente cerca quello. Lo aggiungiamo solo se il nome non ha già un modello e il codice è leggibile.
const modelWord=w=>/[A-Za-z]/.test(w)&&/\d/.test(w)&&w.length>=4;
const codeUsa=x=>{const c=String(x.code||"").trim();return c.length>=5&&c.length<=16&&/[A-Za-z]/.test(c)&&/\d/.test(c)&&!/\s/.test(c)&&!String(x.n).split(/\s+/).slice(0,8).some(modelWord)?c:""};
const RECENTI=(()=>{const S=new Set(Object.keys(PZ.r||{}));try{const da=new Date(Date.now()-21*864e5).toISOString().slice(0,10);for(const [k,v] of Object.entries(JSON.parse(fs.readFileSync(path.join(ROOT,"tools/prezzi/storico.json"),"utf8"))))if(Object.keys(v).some(d=>d>=da))S.add(k)}catch(e){}return S})();
// 28/12: chi non ha un prezzo (né oggi né negli ultimi 21 giorni) non lo promette nel titolo: "Scheda tecnica", che è anche quello che la gente scrive su Google
const conPrezzo=id=>RECENTI.has("scheda:"+id)||!!((PZ.p["scheda:"+id]||{}).o||[]).length,SUFST=[" — Scheda tecnica | KualPhone"];
// titolo scheda: nome breve (+ codice modello se serve a distinguerla) + " — Prezzo e scheda tecnica | KualPhone", mai oltre 65 caratteri, taglio a fine parola
function titolo(id){const x=PD[id];if(!x)return null;let code=TIT[id]&&x.code?" "+x.code:(codeUsa(x)?" "+codeUsa(x):"");if(code.length>22)code=" "+id.slice(-12);
 const dd=nb=>{const w=nb.split(" ");for(let k=1;k<w.length;k++)for(let L=Math.floor(w.length/2);L>=2;L--)if(k>=L&&w.slice(k-L,k).join(" ")===w.slice(k,k+L).join(" ")){w.splice(k,L);break}return w.join(" ")};
 const SUF=!conPrezzo(id)?[...SUFST," | KualPhone"]:[" — Prezzo e scheda tecnica | KualPhone"," — Prezzo e scheda | KualPhone"," — Prezzo | KualPhone"," | KualPhone"];
 for(const suf of SUF){const room=65-suf.length-code.length;if(room<12&&suf!==" | KualPhone")continue;
  const nb=nomeBreve(dd(nomeBreve(x.n,80)),Math.max(12,room)).replace(/[\s:;,–-]+$/,"");
  if(nb.length>=Math.min(suf===SUFST[0]?14:24,nomeBreve(x.n,80).length)||suf===" | KualPhone")return nb+code+suf}}
// titoli di tutte le schede, poi seconda passata: dove due titoli coincidono si usa nome più lungo + codice modello (o fine dell'id)
const TITOLI=(()=>{const T={},g={};for(const id in PD){T[id]=conCodice(PD[id].n,titolo(id),PD[id].c,65,conPrezzo(id)?null:SUFST);(g[T[id]]||=[]).push(id)}
 for(const L of Object.values(g))if(L.length>1)for(const id of L){const x=PD[id];const c=" "+(x.code&&x.code.length<=22?x.code:id.slice(-12));T[id]=nomeBreve(x.n,65-12-c.length)+c+" | KualPhone"}
 const g2={};for(const id in T)(g2[T[id]]||=[]).push(id);for(const L of Object.values(g2))if(L.length>1)for(const id of L){const c=" "+id.slice(-14);T[id]=nomeBreve(PD[id].n,65-12-c.length)+c+" | KualPhone"}
 return T})();
// 26/12: schede già viste su Google (Search Console) restano indicizzabili anche con pochi dati: toglierle da Google buttava via le visualizzazioni che avevano
const GSC=(()=>{try{return new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname,"seo/gsc-viste.json"),"utf8")).ids))}catch(e){return new Set()}})();
// 27/12 (approvato da Maurizio): senza prezzo e mai viste su Google = noindex (restano sul sito). Prima bastava la scheda completa: erano il 76% delle schede in sitemap.
// Chi ha avuto un prezzo negli ultimi 21 giorni o ha un ricondizionato resta: così una scheda non entra ed esce da Google a ogni giro prezzi.
// Per tornare indietro: rimettere if(x.full&&(ACNT[x.c]||0)>=20)return"B".
const livello=id=>{const x=PD[id];if(!x)return"C";if(x.A)return"A";if(GSC.has(id)||RECENTI.has("scheda:"+id))return"B";return"C"};

// ---- titoli e descrizioni per Google: le parole che la gente cerca, solo dati veri (nessun prezzo o voto inventato) ----
const cap=(s,n)=>{s=String(s).replace(/\s+/g," ").trim();return s.length<=n?s:s.slice(0,n-1).replace(/\s\S*$/,"")+"…"};
const TT=(...c)=>{for(const s of c)if(s.length<=65)return s;return cap(c[c.length-1],65)};
const lw=s=>/^[A-Z][a-zà-ù]/.test(s)?s.charAt(0).toLowerCase()+s.slice(1):s;
const eur=v=>v.toFixed(2).replace(".",",")+" €";
const prezzoMin=id=>{const pz=PZ.p["scheda:"+id],of=pz&&pz.o?pz.o.filter(o=>o.v>0):[];return of.length?Math.min(...of.map(o=>o.v)):0};
function descScheda(id,extra=""){const x=PD[id];if(!x)return"";const cu=codeUsa(x),nm=nomeBreve(x.n,extra?55:70)+(cu&&!extra?" "+cu:"")+extra,pr=prezzoMin(id);
 const fine=pr?` Prezzi nei negozi da ${eur(pr)}.`:" Confrontala con altri modelli.";
 let hl=x.hl.filter(h=>!/^(sì|si|no)$/i.test(String(h[1]).trim())).map(h=>`${h[0]}: ${h[1]}`).filter(t=>t.length<=40);
 for(let k=Math.min(3,hl.length);k>=0;k--){const s=`${nm}: ${k?hl.slice(0,k).join(", ")+". ":""}Scheda tecnica con ${x.ns||"tutte le"} caratteristiche.${fine}`.replace(/\s+/g," ");if(s.length<=158||k===0)return cap(s,158)}}
function seoPagina(x){
 const u=x.u,t=x.title.replace(/ [–|] KualPhone$/,""),d=x.desc||"",n=x.h1||t;let m;
 if(u==="/guide/"&&(m=d.match(/Domanda 1 di (\d+)/))){x.title=TT(`Quale smartphone scegliere? Test di ${m[1]} domande | KualPhone`);x.desc=`Rispondi a ${m[1]} domande e scopri lo smartphone giusto per te, con punteggio KQ qualità-prezzo. Gratis, senza registrarti.`}
 else if(/^\/guide\/[^/]+\/$/.test(u)&&(m=d.match(/Domanda 1 di (\d+)/))){const c=t.replace(/^Ti aiutiamo a scegliere: /,"");
  x.title=TT(`${c}: quale scegliere? Test di ${m[1]} domande | KualPhone`,`${c}: quale scegliere? Test | KualPhone`);
  x.desc=cap(`Rispondi a ${m[1]} domande: ti consigliamo cosa scegliere tra ${lw(c)}, in base a come li usi. Gratis, senza registrarti.`,158)}
 else if(/^\/(telefono|tv)\/[^/]+\/$/.test(u)||/^\/categoria\/[^/]+--[^/]+\/$/.test(u)){
  x.title=TT(`${n}: prezzo, scheda tecnica e KQ | KualPhone`,`${n}: prezzo e scheda tecnica | KualPhone`,`${n} | KualPhone`);
  x.desc=cap(`${n}: prezzi a confronto nei negozi italiani, punteggio KQ qualità-prezzo, caratteristiche, pro e contro e quanto vale nel tempo.`,158)}
 else if(/^\/categoria\/[^/]+\/$/.test(u)&&(m=d.match(/^(\d+) modelli a confronto/))){
  x.title=TT(`${t}: ${m[1]} modelli a confronto | KualPhone`,`${t}: modelli a confronto | KualPhone`);
  x.desc=cap(`I ${m[1]} modelli di ${lw(t)} che confrontiamo, dal migliore per punteggio KQ qualità-prezzo, con caratteristiche e prezzi nei negozi italiani.`,158)}
 else if(/^\/catalogo\/[^/]+\/$/.test(u)&&(m=d.match(/^(\d+) modelli con scheda/))){const pg=(t.match(/ – pagina (\d+)$/)||[])[1],c=t.replace(/ – pagina \d+$/,"");
  x.title=pg?TT(`${c}: schede tecniche e prezzi, pagina ${pg} | KualPhone`,`${c}, pagina ${pg} | KualPhone`):TT(`${c}: ${m[1]} schede tecniche e prezzi | KualPhone`,`${c}: schede tecniche e prezzi | KualPhone`);
  x.desc=cap(`${pg?`Pagina ${pg}. `:""}${m[1]} modelli di ${lw(c)} con scheda tecnica: confronta caratteristiche e prezzi nei negozi italiani, dal miglior punteggio KQ.`,158)}
 else if(/^\/marca\/[^/]+\/$/.test(u)&&(m=d.match(/^(\d+) modelli/))){const b=t.replace(/: modelli e prezzi$/,"");
  x.title=TT(`${b}: tutti i modelli, prezzi e schede tecniche | KualPhone`,`${b}: modelli e prezzi | KualPhone`);
  x.desc=cap(`${m[1]} modelli ${b} con scheda tecnica, punteggio KQ qualità-prezzo e prezzi nei negozi italiani.`,158)}
 else if(/^\/migliori\/[^/]+\/$/.test(u)&&(m=d.match(/^I (\d+) più recenti/))){const c=t.replace(/: i modelli più recenti$/,"");
  x.title=TT(`${c}: i ${m[1]} modelli più recenti | KualPhone`,`${c}: i modelli più recenti | KualPhone`);
  x.desc=cap(`I ${m[1]} modelli più recenti di ${lw(c)}, con scheda tecnica completa, punteggio KQ e prezzi nei negozi italiani.`,158)}
 else if(/^\/offerte\/[^/]+\/$/.test(u)&&(m=d.match(/^(\d+) prodotti/))){const c=t.replace(/^Offerte: /,"");
  x.title=TT(`Offerte ${lw(c)}: prezzi di oggi | KualPhone`,`Offerte ${lw(c)} | KualPhone`);
  x.desc=cap(`${c}: ${m[1]} prodotti con un prezzo vero oggi, in ordine di costo totale (spedizione compresa). Trova il più conveniente.`,158)}
 else if(u==="/offerte/"){x.title="Offerte di oggi: telefoni, TV ed elettronica | KualPhone";
  x.desc=cap(`${(d.match(/^(\d+) prodotti/)||[])[1]||"I"} prodotti con un prezzo vero oggi nei negozi italiani, in ordine di costo totale, spedizione compresa.`,158)}
 else if(/^\/migliori-sotto\/([a-z]+-)?\d+\/$/.test(u)){const dt=(d.match(/aggiornata il (.+?),/)||[])[1];
  x.title=/^I migliori /.test(t)?TT(`${t}: classifica e prezzi | KualPhone`,`${t}: classifica KQ | KualPhone`,`${t} | KualPhone`):TT(`${t} (classifica) | KualPhone`,`${t} | KualPhone`);
  x.desc=x.meta?cap(x.meta,158):cap(`${t}: classifica per punteggio KQ qualità-prezzo con i prezzi di listino${dt?`, aggiornata il ${dt}`:""}.`,158)}
 else if(/^\/migliori-per\/[^/]+\/$/.test(u)){x.title=TT(`${t}: classifica | KualPhone`,`${t} | KualPhone`);if(x.meta)x.desc=cap(x.meta,158)}
 else if(/^\/come-scegliere\/[^/]+\/$/.test(u)){x.title=TT(`${t} | KualPhone`,`${t}: la guida | KualPhone`);if(x.meta)x.desc=cap(x.meta,158)}
 else if(/^\/confronto\/[^/]+\/$/.test(u)&&x.meta){x.title=TT(`${t}: differenze e prezzi | KualPhone`,`${t}: differenze | KualPhone`,`${t} | KualPhone`);x.desc=cap(x.meta,158)}
 else if(/^\/confronto\/[^/]+\/$/.test(u)){x.title=TT(`${t}: confronto prezzi e caratteristiche | KualPhone`,`${t}: confronto | KualPhone`)}
 else if(u==="/schede-tecniche/"){x.title="Archivio schede tecniche: telefoni, TV e altro | KualPhone";x.desc="Schede tecniche complete di telefoni, TV, portatili ed elettrodomestici, divise per categoria e marca. Anche i modelli meno recenti."}
 else if(/^\/schede-tecniche\/[^/]+\/$/.test(u)){const pg=(t.match(/pagina (\d+)/)||[])[1],c=t.replace(/: schede tecniche.*/,"");x.title=TT(`${c}: archivio schede tecniche${pg?", pagina "+pg:""} | KualPhone`,`${c}: schede tecniche${pg?", pag. "+pg:""} | KualPhone`);x.desc=cap(`${c}: elenco delle schede tecniche complete in ordine di marca${pg?", pagina "+pg:""}. Apri il modello che cerchi e trova misure, consumi e caratteristiche.`,158)}
 else if(u==="/blog/"){x.title="Blog KualPhone: articoli su telefoni, TV e SIM";if(x.meta)x.desc=cap(x.meta,158)}
 else if(u==="/sim/"){x.title="Offerte SIM ed eSIM: giga, 5G e prezzo | KualPhone"}
 else if(u==="/esim/"){x.title="eSIM per viaggiare: prezzi e giga a confronto | KualPhone";if(x.meta)x.desc=cap(x.meta,158)}
}
const DESCR=(()=>{const D={},g={};for(const id in PD){D[id]=descScheda(id);(g[D[id]]||=[]).push(id)}
 for(const L of Object.values(g))if(L.length>1)for(const id of L){const x=PD[id],c=x.code&&x.code.length<=22?x.code:id.slice(-12);D[id]=descScheda(id,` (${c})`)}
 return D})();
const GD=(()=>{try{return JSON.parse(fs.readFileSync(path.join(ROOT,"src/guide-date.json"),"utf8"))}catch(e){return{}}})();
const write=(p,html)=>{const f=path.join(PUB,p==="/"?"":p,"index.html");fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,html)};
try{require("child_process").execSync("node "+JSON.stringify(path.join(__dirname,"confronti.js")),{stdio:"inherit"})}catch(e){console.log("confronti.js non riuscito:",e.message)}
try{require("child_process").execSync("node "+JSON.stringify(path.join(__dirname,"liste.js")),{stdio:"inherit"})}catch(e){console.log("liste.js non riuscito:",e.message)}
// 26/12: archivio /schede-tecniche/: le schede indicizzabili che nessun elenco mostra (senza prezzo). Prima Google le trovava solo nella sitemap.
try{const C=JSON.parse(fs.readFileSync(path.join(PUB,"data/catalogo.json"),"utf8")).cats,hub=[];
 for(const c of C){const inl=new Set(JSON.parse(fs.readFileSync(path.join(PUB,"data/cat",c.k+".json"),"utf8")).map(x=>x.id));
  const l=Object.keys(PD).filter(id=>PD[id].c===c.k&&!PD[id].feed&&!inl.has(id)&&livello(id)!=="C").map(id=>[id,(nomeBreve(PD[id].n,70)+(codeUsa(PD[id])?" "+codeUsa(PD[id]):"")).trim(),PD[id].b]).sort((a,b)=>a[2].localeCompare(b[2],"it")||a[1].localeCompare(b[1],"it",{numeric:true}));
  const f=path.join(PUB,"data/schede-"+c.k+".json");if(l.length){fs.writeFileSync(f,JSON.stringify({n:c.n,l}));hub.push({k:c.k,n:c.n,t:l.length})}else fs.rmSync(f,{force:true})}
 fs.writeFileSync(path.join(PUB,"data/schede.json"),JSON.stringify(hub));console.log("archivio schede:",hub.reduce((a,x)=>a+x.t,0),"modelli in",hub.length,"categorie")}catch(e){console.log("archivio schede non riuscito:",e.message)}
// un solo indirizzo per coppia: "B vs A" rimanda a "A vs B"
function confrontiInvertiti(pages){return pages.map(x=>{const m=x.u.match(/^\/confronto\/(.+?)-vs-(.+?)\/$/);return m&&!m[2].includes("-vs-")?`/confronto/${m[2]}-vs-${m[1]}/ ${x.u} 301\n`:""}).join("")}
(async()=>{
 // pagina base per il server di prova
 write("/",shell({title:"KualPhone",desc:"",canon:"/",noindex:true,tutti:true}));
 const srv=http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split("?")[0]);let f=path.join(PUB,u);
  if(!fs.existsSync(f)||fs.statSync(f).isDirectory())f=fs.existsSync(path.join(f,"index.html"))&&u!=="/"?path.join(f,"index.html"):path.join(PUB,"index.html");
  const ext=path.extname(f);s.writeHead(200,{"content-type":{".js":"text/javascript",".css":"text/css",".jpg":"image/jpeg",".webp":"image/webp"}[ext]||"text/html"});fs.createReadStream(f).pipe(s)}).listen(8787);
 const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:390,height:860}});
 if(process.env.KP_OFF)await ctx.route(/^https:/,r=>r.abort());await ctx.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
 const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto("http://localhost:8787/");await p.waitForTimeout(400);
 // 27/12: prezzi leggeri. prezzi-m.js = minimi per le liste (offerte intere solo per i prodotti delle nostre pagine); data/pz/<0-63>.json = offerte intere, a pezzi.
 const DOPPIE=await p.evaluate(()=>KP_PAG.doppie());
 {const bk=id=>{let h=5381;for(let i=0;i<id.length;i++)h=((h*33)^id.charCodeAt(i))>>>0;return h%512%64},INT=new Set(DOPPIE.map(x=>x[0])),sch=k=>k.startsWith("scheda:"),
   m={agg:PZ.agg,m:1,p:{},r:{}},B=Array.from({length:64},()=>({p:{},r:{}})),magro=o=>({s:o.s,v:o.v,...(o.sp?{sp:o.sp}:{}),...(o.hc?{hc:o.hc,hv:o.hv,hf:o.hf,hu:o.u,ti:o.ti}:{})});   // hu e non u: "u" sul primo negozio direbbe che le offerte sono intere (kpMag)
  for(const [k,e] of Object.entries(PZ.p)){m.p[k]=!sch(k)||INT.has(k)?e:{o:(e.o||[]).map(magro)};if(sch(k))B[bk(k.slice(7))].p[k]=e}
  for(const [k,r] of Object.entries(PZ.r||{})){m.r[k]=!sch(k)||INT.has(k)?r:r.map(magro);if(sch(k))B[bk(k.slice(7))].r[k]=r}
  fs.writeFileSync(path.join(PUB,"data/prezzi-m.js"),"window.KP_PREZZI="+JSON.stringify(m)+";\n");fs.mkdirSync(path.join(PUB,"data/pz"),{recursive:true});B.forEach((x,i)=>fs.writeFileSync(path.join(PUB,"data/pz",i+".json"),JSON.stringify(x)))}
 write("/",shell({title:"KualPhone",desc:"",canon:"/",noindex:true}));await p.goto("http://localhost:8787/");await p.waitForTimeout(400);
 // telefoni con due pagine: la principale è /telefono/, la scheda gemella /prodotto/ la indica come originale ed esce dalla sitemap
 const GEM={"motorola-edge-60-neo":"/telefono/moto-edge-60-neo/","honor-400":"/telefono/honor-400/","honor-magic7-lite":"/telefono/honor-magic7-lite/"};for(const [k,u] of DOPPIE)if(PD[k.slice(7)]&&!PD[k.slice(7)].feed)GEM[k.slice(7)]=u;
 // elenco prodotti per l'aggiornamento automatico dei prezzi (tools/prezzi/aggiorna.js)
 const cat=await p.evaluate(()=>window.KP_CAT());
 if(!EN)fs.writeFileSync(path.join(ROOT,"tools/prezzi/catalogo.json"),JSON.stringify(cat,null,0).replace(/\},\{/g,"},\n{"));
 // schede nate dai negozi (tools/prezzi/feed-kelkoo.js): migliaia, cambiano ogni giorno. Niente file: la pagina la fa functions/prodotto/[[path]].js.
 const FEED=new Set(),FEEDMAP=[],daGoogle=new Function(fs.readFileSync(path.join(ROOT,"functions/_indice.js"),"utf8").replace(/export function/g,"function")+";return daGoogle")();
 for(const f of fs.readdirSync(path.join(PUB,"data/p")))for(const [id,p] of Object.entries(JSON.parse(fs.readFileSync(path.join(PUB,"data/p",f),"utf8"))))if(p.src==="feed"){FEED.add("/prodotto/"+id+"/");if(daGoogle(id,p))FEEDMAP.push({u:"/prodotto/"+id+"/",d:p.vis||""})}   // in sitemap solo se la regola di functions/_indice.js dice sì (dal 29/12 solo le poche di TIENI)
 // 23/12: ogni prodotto del catalogo ha sempre la sua pagina, anche senza prezzo e anche se nessun link porta lì.
 // Dal 19/12 si creavano solo le pagine raggiunte dai link: migliaia di indirizzi già su Google mostravano la home.
 const CATIDS=[];
 for(const f of fs.readdirSync(path.join(PUB,"data/p")))for(const [id,p] of Object.entries(JSON.parse(fs.readFileSync(path.join(PUB,"data/p",f),"utf8"))))if(p.src!=="feed")CATIDS.push(id);
 const TUTTE=await p.evaluate(ids=>ids.sort().map(id=>toPath("sc-"+id)),CATIDS);
 const seen=new Set(),queue=["/",...TUTTE],pages=[];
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
   document.querySelectorAll(".kqnum[data-v]").forEach(el=>el.textContent=(+el.dataset.v).toFixed(1).replace(".",","));   // Google legge il voto finale, non lo 0,0 dell'animazione
   // offerte vere mostrate nella pagina (telefono, TV, categoria): servono ai dati Product
   const pro=KP_PAG.offerte(R());if(pro){pro.n=n;pro.im=[...document.querySelectorAll("#app img")].map(i=>i.src).find(s=>/^https:/.test(s)&&!/bollo|logo|kq-/.test(s))||""}
   return {pro,faq:[...document.querySelectorAll("#app [data-faq]")].map(e=>[e.querySelector("summary").textContent.trim(),e.querySelector(".faqa").textContent.trim()]),meta:(document.querySelector("#app [data-meta]")||{getAttribute(){return""}}).getAttribute("data-meta"),noidx:!!document.querySelector("#app [data-noindex]"),rt:R(),crumb:cr,h1:n,title:document.title,desc:d,
    app:document.getElementById("app").innerHTML,fab:document.getElementById("fab").innerHTML,
    links:[...document.querySelectorAll('a[href^="/"]')].map(a=>a.getAttribute("href").split("?")[0])}},[u,EN]);
  pages.push({u,...r});
  for(const l of r.links)if(!FEED.has(l)&&!seen.has(l)&&!queue.includes(l)&&!l.startsWith("/vai/")&&!/^\/(en|es|fr|de)\//.test(l)&&l.endsWith("/"))queue.push(l)}
 await b.close();srv.close();
 // 22/12: un link a un prodotto appena sparito dai negozi non deve fermare i prezzi: la pagina vuota si salta
 {const via=pages.filter(x=>x.rt&&x.rt.startsWith("sc-")&&/^Scheda non trovata/.test(x.title));
  if(via.length){console.log("schede sparite, saltate:",via.length,via.slice(0,5).map(x=>x.u).join(" "));for(const x of via)pages.splice(pages.indexOf(x),1)}}
 // marche senza più modelli: la pagina vecchia restava per sempre. Ora rimanda all'elenco delle marche.
 const MTF=path.join(ROOT,"tools/slug/marche-tolte.json");let MT=[];try{MT=JSON.parse(fs.readFileSync(MTF,"utf8"))}catch(e){}
 {const vive=new Set(pages.map(x=>x.u));try{MT=MT.concat(fs.readdirSync(path.join(PUB,"marca")))}catch(e){}MT=[...new Set(MT)].filter(k=>/^[a-z0-9-]+$/.test(k)&&!vive.has("/marca/"+k+"/")).sort();if(!process.env.KP_MAX)fs.writeFileSync(MTF,JSON.stringify(MT))}
 // tolgo le pagine dei prodotti che non esistono più (altrimenti restano per sempre e superano il limite di 20.000 file)
 for(const d of ["scheda","catalogo","prodotto","confronto","aiuto","guida","guide","migliori-sotto","schede-tecniche","categoria","marca"])fs.rmSync(path.join(PUB,d),{recursive:true,force:true});
 const tdup={};
 for(const x of pages){
  let head="",noindex=CFG.demo||/^\/(profilo|scan)\/$/.test(x.u);
  if(x.rt&&x.rt.startsWith("sc-")){x.id=x.rt.slice(3);x.liv=livello(x.id);if(x.liv==="C"&&!noindex)noindex="noindex,follow";
   x.title=TITOLI[x.id]||x.title;x.desc=DESCR[x.id]||x.desc;x.ogimg=PD[x.id]&&PD[x.id].img||"";
   head+=`\n<meta name="kp-id" content="${esc(x.id)}">`;(tdup[x.title]||=[]).push(x.u)}
  if(x.noidx&&!noindex){noindex="noindex,follow";x.liv="C"}
  if(!x.id)seoPagina(x);
  if(x.id&&GEM[x.id]&&x.liv!=="C")x.canon=GEM[x.id];
  // 27/12: Product anche per le pagine /telefono/, /tv/ e /categoria/ con prezzi veri (mai con il listino)
  if(x.pro){const v=x.pro.o.map(o=>o[1]);head+=`\n<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"Product",name:x.pro.n,url:CFG.site+x.u,...(x.pro.b?{brand:{"@type":"Brand",name:x.pro.b}}:{}),...(x.pro.im?{image:[x.pro.im]}:{}),offers:{"@type":"AggregateOffer",priceCurrency:"EUR",lowPrice:Math.min(...v),highPrice:Math.max(...v),offerCount:v.length,offers:x.pro.o.map(([s,t])=>({"@type":"Offer",priceCurrency:"EUR",price:t,seller:{"@type":"Organization",name:s}}))}}).replace(/</g,"\\u003c")}</script>`}
  // guide scritte: Article con autore (il sito, nessun nome di persona) e data vera quando c'è. "tv" esclusa: quella data è del test, non della guida.
  {const g=(x.u.match(/^\/come-scegliere\/([^/]+)\/$/)||[])[1];if(g){const d=g!=="tv"&&GD[g]||"",org={"@type":"Organization",name:"KualPhone",url:CFG.site+"/"};
   head+=`\n<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"Article",headline:x.h1||x.title,description:x.desc,image:CFG.site+"/img/logo.jpg",inLanguage:"it",mainEntityOfPage:CFG.site+x.u,author:org,publisher:{...org,logo:{"@type":"ImageObject",url:CFG.site+"/img/logo.jpg"}},...(d?{dateModified:d}:{})}).replace(/</g,"\\u003c")}</script>`}}
  if(x.u==="/"){const j=o=>`\n<script type="application/ld+json">${JSON.stringify(o).replace(/</g,"\\u003c")}</script>`;
   head+=j({"@context":"https://schema.org","@type":"WebSite",name:"KualPhone",url:CFG.site+"/",inLanguage:EN?"en":"it"});
   head+=j({"@context":"https://schema.org","@type":"Organization",name:"KualPhone",url:CFG.site+"/",logo:CFG.site+"/img/logo.jpg",sameAs:["https://www.instagram.com/kualphone/","https://t.me/kualphoneofferte"]})}
  if(x.faq&&x.faq.length&&!x.id)head+=`\n<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"FAQPage",mainEntity:x.faq.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}}))}).replace(/</g,"\\u003c")}</script>`;
  if(x.crumb&&x.crumb.length){const it=[...x.crumb,[x.h1||x.title,x.u]].map(([n,h],i)=>({"@type":"ListItem",position:i+1,name:n,item:CFG.site+h}));
   head+=`\n<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:it}).replace(/</g,"\\u003c")}</script>`}
  // Product + AggregateOffer solo per schede con prezzo vero (nessuna disponibilità, nessuna valutazione inventata)
  if(x.id&&x.liv!=="C"){const pz=PZ.p["scheda:"+x.id],of=pz&&pz.o?pz.o.filter(o=>o.v>0):[];
   if(of.length){const tot=of.map(o=>+(o.v+(o.sp||0)).toFixed(2)),im=(x.app.match(/class="icgi" src="([^"]+)"/)||[])[1];
    const pr={"@context":"https://schema.org","@type":"Product",name:x.h1||x.title,url:CFG.site+x.u,...(im?{image:[im]}:{}),
     offers:{"@type":"AggregateOffer",priceCurrency:"EUR",lowPrice:Math.min(...tot),highPrice:Math.max(...tot),offerCount:of.length,offers:of.map(o=>({"@type":"Offer",priceCurrency:"EUR",price:+(o.v+(o.sp||0)).toFixed(2),seller:{"@type":"Organization",name:o.s}}))}};
    head+=`\n<script type="application/ld+json">${JSON.stringify(pr).replace(/</g,"\\u003c")}</script>`}}
  write(x.u,shell({title:x.title,desc:x.desc,canon:x.canon||x.u,noindex,app:x.app,fab:x.fab,head,ogimg:x.ogimg||"",ogtype:x.id?"product":"website"}))}
 {const ix=pages.filter(x=>x.liv!=="C"&&!x.noidx&&!/^\/(profilo|scan)\/$/.test(x.u)),cnt=(k)=>{const g={};for(const x of ix)(g[x[k]]||=[]).push(x.u);return Object.entries(g).filter(([,v])=>v.length>1)};
  const dt=cnt("title"),dd=cnt("desc");console.log("SEO: titoli uguali:",dt.length,"| descrizioni uguali:",dd.length,"| titoli >65:",ix.filter(x=>x.title.length>65).length,"| descrizioni <60:",ix.filter(x=>(x.desc||"").length<60).length);
  for(const [k,v] of [...dt,...dd].slice(0,6))console.log("  uguale:",k.slice(0,70),"→",v.slice(0,3).join(" "))}
 const dup=Object.entries(tdup).filter(([,v])=>v.length>1);
 if(dup.length){console.error("BLOCCO: titoli uguali tra schede:",dup.slice(0,5));process.exitCode=1}
 // redirect semplici (le schede /scheda/* sono gestite da functions/scheda/[[path]].js)
 fs.writeFileSync(path.join(PUB,"_redirects"),MT.map(k=>`/marca/${k} /marche/ 301\n/marca/${k}/ /marche/ 301\n`).join("")+"/guida /guide/ 301\n/guida/ /guide/ 301\n/tv /catalogo/tv/ 301\n/tv/ /catalogo/tv/ 301\n/categoria/caffe /catalogo/caffe/ 301\n/categoria/caffe/ /catalogo/caffe/ 301\n/categoria/friggitrice /catalogo/friggitrici/ 301\n/categoria/friggitrice/ /catalogo/friggitrici/ 301\n/categoria/lavatrice /catalogo/lavatrici/ 301\n/categoria/lavatrice/ /catalogo/lavatrici/ 301\n/categoria/frigo /catalogo/frigoriferi/ 301\n/categoria/frigo/ /catalogo/frigoriferi/ 301\n/categoria/lavastoviglie /catalogo/lavastoviglie/ 301\n/categoria/lavastoviglie/ /catalogo/lavastoviglie/ 301\n/categoria/foto /catalogo/fotocamere/ 301\n/categoria/foto/ /catalogo/fotocamere/ 301\n/categoria/casse /catalogo/altoparlanti/ 301\n/categoria/casse/ /catalogo/altoparlanti/ 301\n/categoria/watch /catalogo/smartwatch/ 301\n/categoria/watch/ /catalogo/smartwatch/ 301\n/categoria/buds /catalogo/cuffie/ 301\n/categoria/buds/ /catalogo/cuffie/ 301\n/categoria/tablet /catalogo/tablet/ 301\n/categoria/tablet/ /catalogo/tablet/ 301\n/categoria/laptop /catalogo/portatili/ 301\n/categoria/laptop/ /catalogo/portatili/ 301\n/categoria/console /catalogo/console/ 301\n/categoria/console/ /catalogo/console/ 301\n/categoria/monitor /catalogo/monitor/ 301\n/categoria/monitor/ /catalogo/monitor/ 301\n/categoria/robot /catalogo/aspirapolvere/ 301\n/categoria/robot/ /catalogo/aspirapolvere/ 301\n/categoria/scopa /catalogo/aspirapolvere/ 301\n/categoria/scopa/ /catalogo/aspirapolvere/ 301\n/aiuto/:k/ /guide/:k/ 301\n/aiuto/:k /guide/:k/ 301\n"+(pages.some(x=>x.u==="/migliori-sotto/200/")?"":"/migliori-sotto/200 /migliori-sotto/300/ 301\n/migliori-sotto/200/ /migliori-sotto/300/ 301\n")+"/scheda/:k/ /prodotto/:k/ 301\n/scheda/:k /prodotto/:k/ 301\n"+confrontiInvertiti(pages));
 const today=new Date().toISOString().slice(0,10);
 // sitemap divise per tipo; lastmod solo quando è una data vera (prezzi per le schede A, modifica per le guide)
 const pagg=(PZ.agg||"").slice(0,10),U=x=>{const lm=x.liv==="A"?pagg:/^\/(guide|come-scegliere)\//.test(x.u)?(GD[x.u==="/guide/"?"_test":x.u.split("/")[2]]||""):"";return `<url><loc>${CFG.site}${x.u}</loc>${lm?`<lastmod>${lm}</lastmod>`:""}${x.liv==="A"?"<priority>0.9</priority>":""}</url>`};
 // 27/12: le lingue restano sul sito ma fuori dalla sitemap principale, finché l'italiano non riprende (per rimetterle: aggiungere "lingue" all'elenco sotto)
 const ok=pages.filter(x=>!/^\/(profilo|scan)\/$/.test(x.u)&&x.liv!=="C"&&!x.canon),grp={prodotti:ok.filter(x=>x.id),categorie:ok.filter(x=>/^\/(catalogo|categoria|categorie|marche|marca|migliori|offerte|confronti-popolari|schede-tecniche)\//.test(x.u)),guide:ok.filter(x=>/^\/guide\//.test(x.u))};
 grp.pagine=ok.filter(x=>!grp.prodotti.includes(x)&&!grp.categorie.includes(x)&&!grp.guide.includes(x));
 for(const f of fs.readdirSync(PUB))if(/^sitemap.*\.xml$/.test(f))fs.rmSync(path.join(PUB,f));
 for(const [k,L] of Object.entries(grp))fs.writeFileSync(path.join(PUB,`sitemap-${k}.xml`),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${L.map(U).join("\n")}\n</urlset>\n`);
 if(FEEDMAP.length){grp.vetrina=[];fs.writeFileSync(path.join(PUB,"sitemap-vetrina.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${FEEDMAP.sort((a,b)=>a.u<b.u?-1:1).map(x=>`<url><loc>${CFG.site}${x.u}</loc></url>`).join("\n")}\n</urlset>\n`);console.log("schede dai negozi:",FEED.size,"- in sitemap:",FEEDMAP.length)}
 // 26/12: vecchi indirizzi /scheda/ che Google mostra ancora (non li rilegge dal 12/12): messi in una sitemap a parte perché passi, trovi il 301 e porti tutto sul nuovo /prodotto/.
 // Il nome non comincia con "sitemap-" apposta: test.js, controllo-live.js e indexnow.py non devono provarli. Da togliere (svuotare il file) quando Google li ha ripassati, verso fine gennaio.
 const VECCHI=EN?[]:(()=>{try{return JSON.parse(fs.readFileSync(path.join(__dirname,"seo/vecchi-indirizzi.json"),"utf8"))}catch(e){return[]}})();
 if(VECCHI.length)fs.writeFileSync(path.join(PUB,"vecchi-indirizzi.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${VECCHI.map(u=>`<url><loc>${CFG.site}${u}</loc><lastmod>2026-12-23</lastmod></url>`).join("\n")}\n</urlset>\n`);else fs.rmSync(path.join(PUB,"vecchi-indirizzi.xml"),{force:true});
 fs.writeFileSync(path.join(PUB,"sitemap.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(grp).map(k=>`<sitemap><loc>${CFG.site}/sitemap-${k}.xml</loc></sitemap>`).join("\n")}${VECCHI.length?`\n<sitemap><loc>${CFG.site}/vecchi-indirizzi.xml</loc></sitemap>`:""}\n</sitemapindex>\n`);
 if(!EN)require("child_process").execSync("python3 "+JSON.stringify(path.join(ROOT,"tools/lang/i18n-build.py")),{stdio:"inherit"});   // /en /es /fr /de: dizionari e sitemap
 // controllo: nessuna pagina C o lista vuota in sitemap (blocca la costruzione)
 {const bad=Object.values(grp).flat().filter(x=>x.liv==="C"||x.noidx);console.log("controllo sitemap: pagine C o vuote in sitemap =",bad.length);if(bad.length){console.error("BLOCCO:",bad.slice(0,5).map(x=>x.u));process.exitCode=1}}
 const lv={A:0,B:0,C:0};for(const x of pages)if(x.liv)lv[x.liv]++;console.log("schede per livello:",JSON.stringify(lv),"| sitemap:",Object.entries(grp).map(([k,L])=>k+" "+L.length).join(", "));
 const AIB=["SemrushBot","Reflectionbot","GPTBot","ChatGPT-User","CCBot","ClaudeBot","anthropic-ai","Google-Extended","PerplexityBot","Bytespider","Amazonbot","Applebot-Extended","meta-externalagent","Diffbot","Omgilibot","ImagesiftBot","Claude-Web","cohere-ai","cohere-training-data-crawler","FacebookBot","Meta-ExternalFetcher","PetalBot","Timpibot","AI2Bot","Ai2Bot-Dolma","img2dataset","DuckAssistBot","MistralAI-User","YouBot","GoogleOther","Google-CloudVertexBot","Scrapy","Webzio-Extended","PanguBot","Kangaroo Bot"];
 fs.mkdirSync(path.join(PUB,".well-known"),{recursive:true});fs.writeFileSync(path.join(PUB,".well-known","tdmrep.json"),JSON.stringify([{location:"/*","tdm-reservation":1}]));
 fs.writeFileSync(path.join(PUB,"robots.txt"),`User-agent: *\nDisallow: /vai/\nDisallow: /api/\nDisallow: /cdn-cgi/\n\n${AIB.map(b=>`User-agent: ${b}\nDisallow: /`).join("\n\n")}\n\nSitemap: ${CFG.site}/sitemap.xml\n`);
 if(!EN)try{require("./telegram/indice.js").crea()}catch(e){console.log("Bot Telegram: elenco non creato",e.message)}
 console.log("pagine:",pages.length,"errori JS:",errs.length?errs.slice(0,5):"nessuno");
})();
