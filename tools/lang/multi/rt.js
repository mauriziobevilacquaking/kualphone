// traduce anche quello che l'app disegna dopo
(()=>{const T=window.KPT,ATT=["placeholder","title","aria-label","alt"],SKIP=/^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT|TITLE)$/;
 // quello che abbiamo scritto noi non si ritraduce: altrimenti 1,5 ↔ 1.5 gira all'infinito e blocca la pagina
 const fatto=new WeakMap();
 const txt=n=>{if(n.parentNode&&SKIP.test(n.parentNode.nodeName))return;const v=n.nodeValue;if(fatto.get(n)===v)return;const x=T(v);if(x!==v){fatto.set(n,x);n.nodeValue=x}};
 const att=e=>{let m=fatto.get(e);for(const a of ATT){const v=e.getAttribute(a);if(v&&!(m&&m[a]===v)){const x=T(v);if(x!==v){if(!m)fatto.set(e,m={});m[a]=x;e.setAttribute(a,x)}}}};
 const walk=n=>{if(n.nodeType===3)return txt(n);if(n.nodeType!==1||SKIP.test(n.nodeName))return;att(n);for(const c of n.childNodes)walk(c)};
 new MutationObserver(L=>{for(const m of L){if(m.type==="characterData")txt(m.target);else if(m.type==="attributes")att(m.target);else for(const n of m.addedNodes)walk(n)}})
  .observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATT});
 // il testo già presente lo ha tradotto il server: qui solo quello che l'app disegna dopo
})();
