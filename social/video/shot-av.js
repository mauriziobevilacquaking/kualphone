const {chromium}=require("playwright");
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto("file://"+require("path").resolve(process.argv[2]));await p.waitForTimeout(500);
for(const [i,t] of JSON.parse(process.argv[3])){await p.evaluate(([i,t])=>frame(i,t,t),[i,t]);await p.waitForTimeout(80);await p.screenshot({path:`/home/claude/work/f_${process.argv[2].replace(".html","")}_${i}.jpg`,type:"jpeg",quality:80})}
await b.close()})();
