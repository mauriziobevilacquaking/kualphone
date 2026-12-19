const {chromium}=require("playwright");const {spawn}=require("child_process");const fs=require("fs");
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto("file://"+__dirname+"/video.html");await p.waitForTimeout(800);
const D=await p.evaluate(()=>SCENES);let T0=0;const list=[];
for(let i=0;i<D.length;i++){const n=Math.round(D[i]*30),tmp=`s${i}.tmp.mp4`;
 const ff=spawn("ffmpeg",["-v","error","-y","-f","image2pipe","-framerate","30","-c:v","mjpeg","-i","-","-c:v","libx264","-preset","veryfast","-crf","18","-pix_fmt","yuv420p","-r","30","-f","mp4",tmp]);
 for(let f=0;f<n;f++){const t=f/30;await p.evaluate(([i,t,T])=>frame(i,t,T),[i,t,T0+t]);const buf=await p.screenshot({type:"jpeg",quality:92});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once("drain",r))}
 ff.stdin.end();const code=await new Promise(r=>ff.on("close",r));if(code)throw new Error("ffmpeg "+i);fs.renameSync(tmp,`s${i}.mp4`);list.push(`file 's${i}.mp4'`);T0+=n/30;console.log("scena",i,n)}
fs.writeFileSync("list.txt",list.join("\n"));fs.writeFileSync("dur.json",JSON.stringify(D.map(d=>Math.round(d*30)/30)));await b.close()})();
