// Uso: node render-av.js <pagina.html> <cartella-frame-avatar> [prefisso]
// Pagina con SCENES e frame(i,t,T); frame avatar JPG a 30 fps (00001.jpg...) già allineati all'audio.
const {chromium}=require("playwright");const {spawn}=require("child_process");const fs=require("fs");const path=require("path");
const [html,avdir,pre="s"]=process.argv.slice(2);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto("file://"+path.resolve(html));await p.waitForTimeout(800);
const D=await p.evaluate(()=>SCENES);let T0=0,g=0;const list=[];
for(let i=0;i<D.length;i++){const n=Math.round(D[i]*30),tmp=`${pre}${i}.tmp.mp4`;
 const ff=spawn("ffmpeg",["-v","error","-y","-f","image2pipe","-framerate","30","-c:v","mjpeg","-i","-","-c:v","libx264","-preset","veryfast","-crf","18","-pix_fmt","yuv420p","-r","30","-f","mp4",tmp]);
 for(let f=0;f<n;f++){const t=f/30;g++;const fr=path.resolve(avdir,String(Math.min(g,fs.readdirSync(avdir).length)).padStart(5,"0")+".jpg");
  await p.evaluate(async src=>{const im=document.getElementById("avi");if(im.dataset.s===src)return;await new Promise(r=>{im.onload=r;im.onerror=r;im.src="file://"+src;im.dataset.s=src})},fr);
  await p.evaluate(([i,t,T])=>frame(i,t,T),[i,t,T0+t]);const buf=await p.screenshot({type:"jpeg",quality:92});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once("drain",r))}
 ff.stdin.end();const code=await new Promise(r=>ff.on("close",r));if(code)throw new Error("ffmpeg "+i);fs.renameSync(tmp,`${pre}${i}.mp4`);list.push(`file '${pre}${i}.mp4'`);T0+=n/30;console.log("scena",i,n)}
fs.writeFileSync(`${pre}list.txt`,list.join("\n"));await b.close()})();
