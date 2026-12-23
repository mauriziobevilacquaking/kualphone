// generato da tools/lang/i18n-build.py
// Traduttore condiviso (server e browser). D: frasi esatte con i numeri sostituiti da "#"; P: modelli con parti variabili.
function kpMake(D,P,en){
 const NUM=/\d+(?:[.,]\d+)*/g;
 const rx=P.map(([k,v])=>[new RegExp("^"+k.split("{*}").map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/#/g,"(\\d+(?:[.,]\\d+)*)")).join("(.+?)")+"$"),v,(k.match(/#|\{\*\}/g)||[])]);
 const num=n=>en?n.replace(/[.,]/g,c=>c==="."?",":"."):n;
 const memo=new Map();
 function one(t,depth){
  const nums=[],key=t.replace(NUM,m=>{nums.push(m);return"#"});
  const e=D[key];
  if(e!==undefined)return e.replace(/\{(\d)\}/g,(_,i)=>num(nums[i-1]??""));
  for(const [r,v,kinds] of rx){const m=r.exec(t);if(!m)continue;const n=[],w=[];kinds.forEach((k,i)=>(k==="#"?n:w).push(m[i+1]));
   return v.replace(/\{(\d)\}/g,(_,i)=>num(n[i-1]??"")).replace(/\[(\d)\]/g,(_,i)=>depth<3?tr(w[i-1]??"",depth+1):w[i-1])}
  if(depth<3)for(const sep of[" · ",". "," | "," – "," — ",": ",", "]){if(!t.includes(sep))continue;const a=t.split(sep),b=a.map(x=>tr(x,depth+1));if(b.some((x,i)=>x!==a[i]))return b.join(sep)}
  const m=/^([^\p{L}\p{N}]+\s*)(.*?)(\s*[›‹→:?!.]*)$/u.exec(t);
  if(depth<3&&m&&m[2]&&m[2]!==t){const x=tr(m[2],depth+1);if(x!==m[2])return m[1]+x+m[3]}
  const z=/^(.*?\S)(\s*[›‹→:]+)$/u.exec(t);
  if(depth<3&&z){const x=tr(z[1],depth+1);if(x!==z[1])return x+z[2]}
  return t}
 function tr(s,depth=0){
  if(!s||s.length>900)return s;
  const a=/^\s*/.exec(s)[0],z=/\s*$/.exec(s)[0],t=s.slice(a.length,s.length-z.length).replace(/\s+/g," ");
  if(!/\p{L}{2}| e \d/u.test(t))return s;
  let r=memo.get(t);if(r===undefined){r=one(t,depth);if(memo.size<20000)memo.set(t,r)}
  return r===t?s:a+r+z}
 return tr}
export { kpMake };
export const KPVER = "b7c37dfe";
