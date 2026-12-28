#!/usr/bin/env bash
# Pubblica su main il lavoro di un compito automatico SENZA mai riportare indietro il lavoro di altri.
# Uso: tools/pubblica.sh "Messaggio del commit" percorso1 percorso2 ...
#
# Perché esiste (20/12/2026): il vecchio "git reset --soft origin/main" in caso di conflitto teneva TUTTI i file
# del compito, anche quelli vecchi presi all'inizio (es. prezzi.js). Così "Foto vere" ha cancellato i prezzi
# appena pubblicati da "Prezzi veri".
#
# Come funziona:
# 1) commit dei percorsi indicati;
# 2) prova a mettersi in cima a main (rebase) e a pubblicare;
# 3) se il rebase va in conflitto: riparte da main aggiornato e rimette SOLO i file di dati che questo compito
#    ha cambiato davvero (niente pagine .html, che vanno ricostruite), pubblica e chiede la ricostruzione del sito.
set -u
msg="$1"; shift
git config user.name "KualPhone bot"
git config user.email "info@kualphone.com"
base=$(git rev-parse HEAD)
git add -A "$@" 2>/dev/null
if git diff --cached --quiet; then echo "Niente da pubblicare"; exit 0; fi
git commit -qm "$msg"
mio=$(git rev-parse HEAD)

ricostruisci() {
  if [ -n "${GH_TOKEN:-}" ]; then
    gh api -X POST "repos/${GITHUB_REPOSITORY}/actions/workflows/sito.yml/dispatches" -f ref=main \
      && echo "Chiesta la ricostruzione del sito" || echo "ATTENZIONE: ricostruzione del sito non partita"
  fi
}

for i in 1 2 3 4 5; do
  git fetch -q origin main
  mosso=0; git merge-base --is-ancestor origin/main "$base" || mosso=1   # qualcun altro ha pubblicato nel frattempo?
  if git rebase -q -X theirs origin/main; then
    if git push -q origin HEAD:main; then
      echo "Pubblicato ($msg)"
      # le pagine .html di questo compito sono state fatte con la versione vecchia: le rifaccio con tutto aggiornato
      [ "$mosso" = 1 ] && ricostruisci
      exit 0
    fi
  else
    git rebase --abort 2>/dev/null || true
    echo "Conflitto con main: rimetto solo i dati di questo compito sopra la versione più nuova"
    mapfile -t dati < <(git diff --name-only "$base" "$mio" -- "$@" | grep -vE '\.html$|^public/sitemap-(prodotti|categorie|pagine|guide|lingue)\.xml$')   # 28/12: queste sitemap vanno insieme alle pagine .html (altrimenti elencano pagine ancora noindex): le rifà la ricostruzione
    git reset -q --hard origin/main
    for f in "${dati[@]}"; do
      if git cat-file -e "$mio:$f" 2>/dev/null; then git checkout "$mio" -- "$f"; else git rm -q --ignore-unmatch -- "$f"; fi
    done
    git add -A -- "${dati[@]}" 2>/dev/null
    if git diff --cached --quiet; then echo "Nessun dato nuovo rispetto a main"; exit 0; fi
    git commit -qm "$msg (solo dati, pagine da ricostruire)"
    if git push -q origin HEAD:main; then echo "Pubblicato solo dati ($msg)"; ricostruisci; exit 0; fi
    # main è cambiato di nuovo: riprovo da capo con questo commit di soli dati
    base=$(git rev-parse HEAD~1); mio=$(git rev-parse HEAD)
  fi
  sleep $((i * 10))
done
echo "ERRORE: non riesco a pubblicare dopo 5 tentativi"
exit 1
