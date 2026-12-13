const http=require("http"),fs=require("fs"),path=require("path");
const {chromium}=require("playwright");
const PUB="/home/claude/kualphone/public-en";
const srv=http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split("?")[0]);let f=path.join(PUB,u);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory())f=fs.existsSync(path.join(f,"index.html"))&&u!=="/"?path.join(f,"index.html"):path.join(PUB,"index.html");
 const ext=path.extname(f);s.writeHead(200,{"content-type":{".js":"text/javascript",".css":"text/css",".json":"application/json",".jpg":"image/jpeg",".webp":"image/webp"}[ext]||"text/html"});fs.createReadStream(f).pipe(s)}).listen(8799);
(async()=>{const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:390,height:860}});
 await ctx.route(/fonts\.|icecat|googleusercontent|accounts\.google/,r=>r.abort());
 const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 const routes=process.argv.slice(2);const IT=/\b(il|la|le|di|del|della|per|con|che|non|più|tuo|tua|sono|come|nel|nei|alla|una|dei|gli|anche|solo|tutti|ogni|vedi|scegli|prezzo|prezzi|negozi|telefono|telefoni|confronta|migliore|nuovo)\b|[àèéìòù]/i;
 const seen=new Set();
 for(const r of routes){await p.goto("http://localhost:8799"+r);await p.waitForTimeout(500);
  const t=await p.evaluate(()=>[...document.body.querySelectorAll("*")].filter(e=>!["SCRIPT","STYLE","svg","path"].includes(e.tagName)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1)).map(e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(" ")).concat([...document.querySelectorAll("[placeholder],[title],[aria-label],[alt]")].map(e=>e.getAttribute("placeholder")||e.title||e.getAttribute("aria-label")||e.alt)));
  const bad=t.filter(x=>IT.test(x)&&!seen.has(x));bad.forEach(x=>seen.add(x));
  }
 require("fs").writeFileSync("/tmp/left.json",JSON.stringify([...seen]));console.log("errori JS:",errs.slice(0,5));await b.close();srv.close()})();
