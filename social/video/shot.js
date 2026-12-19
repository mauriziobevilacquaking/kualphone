const {chromium}=require("playwright");
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto("file://"+__dirname+"/video.html");await p.waitForTimeout(500);
const pts=JSON.parse(process.argv[2]);
for(const [i,t] of pts){await p.evaluate(([i,t])=>frame(i,t,t),[i,t]);await p.waitForTimeout(80);await p.screenshot({path:`f${i}_${t}.jpg`,type:"jpeg",quality:80})}
await b.close()})();
