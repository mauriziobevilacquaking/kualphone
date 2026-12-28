// Video "stesso prodotto, prezzi diversi" (1080x1920, 30 fps, senza foto di terzi). Prezzi in dati.json: rileggerli SEMPRE da public/data/prezzi.js prima di rifarlo, stessa versione nei due negozi, consegna compresa.
// Uso: node social/video/divario/divario.js uscita.mp4 cartella-temporanea
const fs=require("fs"),path=require("path"),{chromium}=require("playwright"),{spawn,execFileSync}=require("child_process"),[out,tmp]=process.argv.slice(2);
(async()=>{const D=JSON.parse(fs.readFileSync(path.join(__dirname,"dati.json")));D.logo="data:image/webp;base64,"+fs.readFileSync(path.join(__dirname,"../../../public/img/logo-k.webp")).toString("base64");const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});await p.addInitScript(d=>{window.DATI=d},D);
await p.goto("file://"+path.join(__dirname,"divario.html"));const dur=await p.evaluate(()=>DUR),wav=path.join(tmp,"m.wav");execFileSync("python3",[path.join(__dirname,"../musica.py"),String(dur),wav]);
const f=spawn("ffmpeg",["-y","-loglevel","error","-f","image2pipe","-framerate","30","-c:v","mjpeg","-i","-","-i",wav,"-c:v","libx264","-pix_fmt","yuv420p","-crf","20","-c:a","aac","-shortest","-movflags","+faststart",out],{stdio:["pipe","inherit","inherit"]});
for(let i=0;i<dur*30;i++){await p.evaluate(t=>vai(t),i/30);const j=await p.screenshot({type:"jpeg",quality:92});if(!f.stdin.write(j))await new Promise(r=>f.stdin.once("drain",r))}
f.stdin.end();await new Promise(r=>f.on("close",r));await b.close();console.log("ok",dur,"s")})();
