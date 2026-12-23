// Bot Telegram @kualphone_offerte_bot: avvisi prezzo e ricerca. Risponde nel corpo della richiesta, quindi qui il token non serve.
// Chi chiama deve avere la parola segreta (Telegram la manda da sola, il lavoro su GitHub la ricava dal token).
// Dati salvati: numero della chat, prodotto, soglia, date. Niente nomi. /stop cancella tutto; dopo 180 giorni si cancella da solo.
import { IMPRONTA } from "../_tgkey.js";
const T = "CREATE TABLE IF NOT EXISTS avvisi_tg (chat INTEGER NOT NULL, cod TEXT NOT NULL, soglia REAL NOT NULL, creato INTEGER NOT NULL, ultimo REAL, ultimo_t INTEGER, PRIMARY KEY (chat, cod))";
const SITO = "https://kualphone.com", G = 864e5, MAX = 30;
const J = (d, st = 200) => new Response(JSON.stringify(d), { status: st, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const esc = s => String(s).replace(/[<&>]/g, c => ({ "<": "&lt;", "&": "&amp;", ">": "&gt;" }[c]));
const eu = v => (+v).toFixed(2).replace(".", ",").replace(",00", "") + " €";
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9+]+/g, " ").trim();
async function impronta(s) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("") }
async function elenco(env, req) { const r = await env.ASSETS.fetch(new URL("/data/tg.json", req.url)); return r.ok ? await r.json() : [] }
const AIUTO = `Scrivimi il nome di un prodotto, per esempio <b>Galaxy A57</b>, e ti dico dove costa meno.\n\nPuoi anche farti avvisare quando il prezzo scende: tocca la scritta azzurra sotto ogni risultato.\n\n/lista i tuoi avvisi\n/stop cancella tutto\n\n<i>I link portano a KualPhone. Se compri possiamo ricevere una commissione, senza costi per te.</i>`;
const righe = x => `<b>${esc(x[2])}</b>\nda <b>${eu(x[3])}</b> su ${esc(x[4])}, consegna inclusa${x[5] > 1 ? ` (${x[5]} negozi)` : ""}`;
const soglia5 = v => Math.max(1, Math.floor(v * .95));

export async function rispondi(env, req, m) {
  const chat = m.chat.id, txt = String(m.text || "").trim().slice(0, 200), DB = env.DB;
  const di = (text, tasti) => ({ method: "sendMessage", chat_id: chat, text, parse_mode: "HTML", link_preview_options: { is_disabled: true }, ...(tasti ? { reply_markup: { inline_keyboard: tasti } } : {}) });
  const salva = async (L, cod, s) => {
    const x = L.find(y => y[0] === cod); if (!x) return di("Questo prodotto ora non ha un prezzo nei negozi che controlliamo. Scrivimi il nome e cerco qualcosa di simile.");
    const n = await DB.prepare("SELECT COUNT(*) AS n FROM avvisi_tg WHERE chat = ? AND cod <> ?").bind(chat, cod).first();
    if (n.n >= MAX) return di(`Hai già ${MAX} avvisi, il massimo. Con /lista puoi toglierne qualcuno.`);
    s = s > 0 && s < 1e5 ? s : soglia5(x[3]);
    await DB.prepare("INSERT INTO avvisi_tg (chat, cod, soglia, creato) VALUES (?, ?, ?, ?) ON CONFLICT(chat, cod) DO UPDATE SET soglia = excluded.soglia, creato = excluded.creato, ultimo = NULL, ultimo_t = NULL").bind(chat, cod, s, Date.now()).run();
    return di(`Fatto. Ti scrivo quando <b>${esc(x[2])}</b> costa ${eu(s)} o meno, consegna inclusa.\n\nOggi parte da ${eu(x[3])} su ${esc(x[4])}.\n\nPer cambiare cifra scrivi, per esempio: <code>/prezzo_${cod} ${Math.max(1, Math.floor(s * .95))}</code>`, [[{ text: "Vedi tutti i prezzi", url: SITO + x[1] }]]);
  };
  let q;
  if ((q = txt.match(/^\/start\s+a_([a-z0-9]{1,8})_(\d{1,5})$/)) || (q = txt.match(/^\/prezzo_([a-z0-9]{1,8})(?:@\w+)?\s+(\d{1,5})/))) return salva(await elenco(env, req), q[1], +q[2]);
  if ((q = txt.match(/^\/avvisami_([a-z0-9]{1,8})/))) return salva(await elenco(env, req), q[1], 0);
  if ((q = txt.match(/^\/togli_([a-z0-9]{1,8})/))) { await DB.prepare("DELETE FROM avvisi_tg WHERE chat = ? AND cod = ?").bind(chat, q[1]).run(); return di("Avviso tolto.") }
  if (/^\/stop/.test(txt)) { await DB.prepare("DELETE FROM avvisi_tg WHERE chat = ?").bind(chat).run(); return di("Ho cancellato tutti i tuoi avvisi e i tuoi dati. Se cambi idea scrivimi il nome di un prodotto.") }
  if (/^\/lista/.test(txt)) {
    const r = (await DB.prepare("SELECT cod, soglia FROM avvisi_tg WHERE chat = ? ORDER BY creato DESC").bind(chat).all()).results; if (!r.length) return di("Non hai avvisi. Scrivimi il nome di un prodotto per crearne uno.");
    const L = Object.fromEntries((await elenco(env, req)).map(x => [x[0], x]));
    return di("<b>I tuoi avvisi</b>\n\n" + r.map(a => { const x = L[a.cod]; return `${x ? esc(x[2].slice(0, 60)) : "Prodotto ora senza prezzo"}\nsotto ${eu(a.soglia)}${x ? `, oggi ${eu(x[3])}` : ""}\n/togli_${a.cod}` }).join("\n\n"));
  }
  if (!txt || txt[0] === "/") return di(AIUTO, [[{ text: "Apri KualPhone", url: SITO }]]);
  const w = norm(txt).split(" ").filter(Boolean).slice(0, 8); if (!w.length || w.join("").length < 2) return di(AIUTO);
  const L = (await elenco(env, req)).map(x => [x, " " + norm(x[2]) + " "]).filter(([, n]) => w.every(t => /\d/.test(t) ? n.includes(" " + t + " ") || n.includes(" " + t) && t.length > 3 : n.includes(" " + t))).map(([x]) => x).sort((a, b) => a[2].length - b[2].length || b[5] - a[5]).slice(0, 3);
  if (!L.length) return di(`Non ho trovato un prezzo per «${esc(txt.slice(0, 60))}». Prova con meno parole, per esempio solo marca e modello.`, [[{ text: "Cerca sul sito", url: SITO }]]);
  return di(L.map(x => righe(x) + `\nAvvisami se scende: /avvisami_${x[0]}`).join("\n\n"), L.map(x => [{ text: "Prezzi: " + x[2].slice(0, 45), url: SITO + x[1] }]));
}
export async function daInviare(env, req) {
  const ora = Date.now(), L = Object.fromEntries((await elenco(env, req)).map(x => [x[0], x]));
  await env.DB.prepare("DELETE FROM avvisi_tg WHERE creato < ?").bind(ora - 180 * G).run();
  const r = (await env.DB.prepare("SELECT chat, cod, soglia, ultimo, ultimo_t FROM avvisi_tg LIMIT 20000").all()).results;
  return r.filter(a => { const x = L[a.cod]; return x && x[3] <= a.soglia && (!a.ultimo_t || (x[3] < a.ultimo * .97) || (ora - a.ultimo_t > 7 * G && x[3] < a.ultimo)) })
    .slice(0, 500).map(a => { const x = L[a.cod]; return { chat: a.chat, cod: a.cod, v: x[3], testo: `<b>${esc(x[2])}</b> è sceso a <b>${eu(x[3])}</b> su ${esc(x[4])}, consegna inclusa.\n\nAvevi chiesto ${eu(a.soglia)} o meno. Il prezzo può cambiare in qualsiasi momento.\n\nTogli questo avviso: /togli_${a.cod}\n<i>Se compri dai nostri link possiamo ricevere una commissione, senza costi per te.</i>`, url: SITO + x[1] } });
}
export async function onRequestPost({ request, env }) {
  const s = request.headers.get("x-telegram-bot-api-secret-token") || "";
  if (!IMPRONTA || !s || await impronta(s) !== IMPRONTA) return J({ err: "accesso" }, 403);
  let b; try { b = await request.json() } catch { return J({}) }
  await env.DB.prepare(T).run();
  if (b.lavoro === "da-inviare") return J({ avvisi: await daInviare(env, request) });
  if (b.lavoro === "fatto") {
    for (const a of (b.ok || []).slice(0, 500)) await env.DB.prepare("UPDATE avvisi_tg SET ultimo = ?, ultimo_t = ? WHERE chat = ? AND cod = ?").bind(a.v, Date.now(), a.chat, a.cod).run();
    for (const c of (b.via || []).slice(0, 500)) await env.DB.prepare("DELETE FROM avvisi_tg WHERE chat = ?").bind(c).run();   // chi ha bloccato il bot
    return J({ ok: true });
  }
  const m = b.message; if (!m || !m.chat || m.chat.type !== "private") return J({});
  try { return J(await rispondi(env, request, m)) } catch (e) { console.log("bot", e.message); return J({ method: "sendMessage", chat_id: m.chat.id, text: "C'è stato un problema. Riprova tra un minuto." }) }
}
export async function onRequest() { return J({ err: "metodo" }, 405) }
