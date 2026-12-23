// Foglio di controllo a vista: per ogni prodotto del catalogo base la foto di oggi + candidate eBay (prezzo da prodotto intero).
const fs=require("fs"),env=process.env,{execFileSync}=require("child_process");
const norm=s=>String(s).replace(/([a-z0-9])\+(?=\W|$)/gi,"$1 plus ").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const load=f=>{const s=fs.readFileSync(f,"utf8");return JSON.parse(s.slice(s.indexOf("{"),s.lastIndexOf("}")+1))};
const old=JSON.parse(fs.readFileSync("tools/prezzi/catalogo.json")),foto=load("public/data/foto.js"),P=load("public/data/prezzi.js").p;
const NO=/\b(cover|custodia|case|pellicola|vetro|protezione|ricambi?o?|batteria per|cinturino|strap|filtr[oi]|spazzol[ae]|sacchett[oi]|telecomando|staffa|supporto|caricatore|cavo|adattatore|guarnizione|usato|ricondizionat\w*|difettos\w*|compatibile|display|lcd|schermo per|motore|scheda (madre|elettronica)|cestello|paletta|cerniera|kit|ugello|hotend|piatto|dummy|refurbished|solo scatola|scatola vuota)\b/i;
const ok=(w,tt,ts)=>ts.has(w)||(w.length>=5&&/\d/.test(w)&&tt.some(x=>x.startsWith(w)));
const kImg=u=>{const p=u.slice(1).split("|");return "https://r.kelkoo.com/resize.php?country=it&merchantId="+p[0]+"&categoryId="+p[1]+"&trackingId=97066533&width=300&height=300&image="+p.slice(3).join("|")+"&sign="+p[2]};
const U=u=>u[0]==="~"?"https://images.icecat.biz/img/"+u.slice(1):u[0]==="^"?kImg(u):u;
const MAP={telefono:["telefoni"],tv:["tv"],buds:["cuffie"],casse:["altoparlanti"],watch:["smartwatch"],caffe:["caffe"],friggitrice:["friggitrici"],scopa:["aspirapolvere"],robot:["aspirapolvere"],lavatrice:["lavatrici"],frigo:["frigoriferi"],lavastoviglie:["lavastoviglie"],foto:["fotocamere"],tablet:["tablet"],laptop:["portatili"],console:["console"],monitor:["monitor"]};
const V=/^(pro|max|mini|plus|ultra|lite|fe|neo|se|air|digital|active|fs|classic|edge|ii|iii)$/;
const CAT={};for(const l of Object.values(MAP))for(const c of l)if(!CAT[c]){CAT[c]=[];for(const f of [`public/data/cat/${c}.json`,`tools/icecat/cat-completo/${c}.json`])try{CAT[c].push(...JSON.parse(fs.readFileSync(f)))}catch(e){}}
const catFoto=(o,b,ot)=>{const s=new Set(),r=[];for(const c of MAP[o.k.split(":")[0]]||[])for(const t of CAT[c]){if(!t.img||s.has(t.img))continue;const tt=norm(t.n).split(" "),ts=new Set(tt);if(!ts.has(b)||!ot.every(w=>ok(w,tt,ts))||tt.some(w=>V.test(w)&&!ot.includes(w)))continue;s.add(t.img);r.push({u:U(t.img),raw:t.img,t:"CAT "+t.n})}return r.slice(0,3)};
const SEMPRE=new Set(["telefono:oppo-reno-15-f"]);
(async()=>{const out={};let H=null;
 const tr=await fetch("https://api.ebay.com/identity/v1/oauth2/token",{method:"POST",headers:{Authorization:"Basic "+Buffer.from(env.EBAY_CLIENT_ID.trim()+":"+env.EBAY_CLIENT_SECRET.trim()).toString("base64"),"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials&scope="+encodeURIComponent("https://api.ebay.com/oauth/api_scope")});
 if(tr.ok)H={Authorization:"Bearer "+(await tr.json()).access_token,"X-EBAY-C-MARKETPLACE-ID":"EBAY_IT"};else console.log("ebay",tr.status);
 for(const o of old){const cur=foto[o.k]||((P[o.k]||{}).o||[]).map(x=>x.im).filter(Boolean).slice(0,1);const r=out[o.k]={n:o.n,pr:o.pr,l:[]};if(cur&&cur[0])r.l.push({u:U(cur[0]),t:"ORA"});
  const b=norm(o.b).split(" ")[0],ot=norm(o.n).split(" ").filter(w=>w!==b&&w!=="5g"&&w!=="4g");
  r.l.push(...catFoto(o,b,ot));
  if(H&&(!cur||!cur[0]||/ebayimg|aliexpress|productserve|^\^/.test(cur[0])||SEMPRE.has(o.k))){const q=new URLSearchParams({q:(o.n.toLowerCase().includes(o.b.toLowerCase())?"":o.b+" ")+o.n.replace(/["”]/g,""),limit:"100",filter:`buyingOptions:{FIXED_PRICE},conditionIds:{1000|1500},priceCurrency:EUR,deliveryCountry:IT,price:[${Math.round((o.pr||100)*.45)}..${Math.round((o.pr||500)*3)}]`});
   const z=await fetch("https://api.ebay.com/buy/browse/v1/item_summary/search?"+q,{headers:H});if(!z.ok){console.log(z.status,o.k);if(z.status===429)H=null;continue}
   const seen=new Set();for(const it of (await z.json()).itemSummaries||[]){const ti=it.title||"",tt=norm(ti).split(" "),ts=new Set(tt);if(NO.test(ti)||!ot.every(w=>ok(w,tt,ts))||tt.some(w=>V.test(w)&&!ot.includes(w)))continue;const u=it.image&&it.image.imageUrl;if(!u||seen.has(u))continue;seen.add(u);r.l.push({u:u.replace(/s-l\d+\./,"s-l500."),t:ti});if(r.l.length>7)break}
   await new Promise(z=>setTimeout(z,120))}}
 fs.mkdirSync("ctl",{recursive:true});fs.mkdirSync("/tmp/i",{recursive:true});let n=0;const rows=[];
 for(const k in out){let j=0;const f=[];for(const c of out[k].l){const p=`/tmp/i/${n}_${j}`;try{const z=await fetch(c.u,{headers:{"user-agent":"Mozilla/5.0"}});if(!z.ok)throw z.status;fs.writeFileSync(p,Buffer.from(await z.arrayBuffer()));execFileSync("convert",[p+"[0]","-background","white","-flatten","-resize","150x150","-gravity","center","-extent","156x156",p+".png"])}catch(e){execFileSync("convert",["-size","156x156","xc:gray",p+".png"]);c.err=String(e).slice(0,80)}f.push(p+".png");j++}
  while(f.length<8){f.push("/tmp/i/v.png")}rows.push([k,f]);n++}
 execFileSync("convert",["-size","156x156","xc:white","/tmp/i/v.png"]);
 rows.forEach(([k,f],i)=>{execFileSync("convert",["(","-size","180x156","-gravity","center","-pointsize","13","caption:"+i+" "+k,")",...f,"+append",`/tmp/i/r${i}.png`])});
 for(let i=0;i<rows.length;i+=9)execFileSync("convert",[...rows.slice(i,i+9).map((_,j)=>`/tmp/i/r${i+j}.png`),"-append","-quality","80",`ctl/${String(i/9).padStart(2,"0")}.jpg`]);
 fs.writeFileSync("ctl/c.json",JSON.stringify(out,null,1))})();
// giro 1798013555
