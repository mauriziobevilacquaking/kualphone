// Chi è collegato, con i suoi avvisi e preferiti.
import { json, user } from "./_lib.js";
export async function onRequestGet({ request, env }) {
  const u = await user(env, request);
  if (!u) return json({ user: null });
  const a = await env.DB.prepare("SELECT prodotto AS k, soglia AS v FROM avvisi WHERE email = ? ORDER BY creato DESC").bind(u.email).all();
  const f = await env.DB.prepare("SELECT prodotto AS k FROM preferiti WHERE email = ? ORDER BY creato DESC").bind(u.email).all();
  return json({ user: { nome: u.nome, foto: u.foto }, avvisi: a.results, preferiti: f.results.map(x => x.k) });
}
