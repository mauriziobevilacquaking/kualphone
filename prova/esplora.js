const fs=require("fs");const T=process.env.KELKOO_TOKEN,B="https://api.kelkoogroup.net/publisher/shopping/v2/feeds/";
const g=async u=>{const r=await fetch(B+u,{headers:{Authorization:"Bearer "+T,"Accept-Encoding":"gzip"}});console.log(u.slice(0,120),r.status,r.headers.get("x-quota-limit"),r.headers.get("x-quota-remaining"));if(!r.ok){console.log((await r.text()).slice(0,300));return null}return r.json()};
(async()=>{const c=await g("category-list?country=it&format=json");fs.writeFileSync("prova/categorie.json",JSON.stringify(c));
const m=await g("merchants?country=it&format=json&offerMatch=any&merchantMatch=any");
fs.writeFileSync("prova/negozi.json",JSON.stringify((m||[]).map(x=>({id:x.id,n:x.name,c:(x.categories||[]).map(y=>[y.id,y.name,y.numberOfOffers])}))));
console.log((c||[]).length,(m||[]).length)})()
