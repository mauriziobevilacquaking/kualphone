// Dopo ogni giro prezzi chiede al sito di salvare i minimi di oggi su D1 (nessuna chiave: il sito legge il proprio file).
// Usa kualphone.pages.dev perché kualphone.com blocca i server di GitHub (403 anti-robot). Mai blocca il giro prezzi.
"use strict";
(async () => {
  try { const r = await fetch(process.env.STORICO_URL || "https://kualphone.pages.dev/api/storico", { method: "POST" }); console.log("Storico D1:", r.status, (await r.text()).slice(0, 200)); }
  catch (e) { console.log("Storico D1: non raggiunto", e.message); }
})();
