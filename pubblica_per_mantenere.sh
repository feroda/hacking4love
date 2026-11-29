#!/bin/sh
# Pubblica in modo STABILE una versione del sito presa da un tag git,
# in https://hacking4love.it/<tag>/ (sottocartella di gh-pages).
# Serve a lasciare online le versioni precedenti, così chi segue il progetto
# può confrontarle con il sito attuale.
#
# Uso:  ./pubblica_per_mantenere.sh [--prova] [--sovrascrivi] <tag>
#   --prova        compila e mostra cosa cambierebbe, senza committare né pushare
#   --sovrascrivi  ripubblica anche se la cartella <tag>/ esiste già
#   <tag>          un tag git esistente, es. v2 (diventa anche il nome della cartella)
#
# Cosa fa: compila il tag con Hugo, aggiunge noindex a tutte le pagine
# (le versioni archiviate si vedono con il link, ma non finiscono nei motori
# di ricerca), toglie CNAME/robots.txt/CV, mette il risultato in gh-pages/<tag>/,
# aggiunge «Disallow: /<tag>/» al robots.txt principale, committa e pusha gh-pages.
# Il resto di gh-pages non viene toccato.
# Nota: ./pubblica.sh ricrea gh-pages da zero e oggi cancella anche queste cartelle.
set -e
cd "$(dirname "$0")"

PROVA=""; SOVRASCRIVI=""
while [ $# -gt 0 ]; do
  case "$1" in
    --prova) PROVA=1; shift;;
    --sovrascrivi) SOVRASCRIVI=1; shift;;
    -*) echo "Opzione sconosciuta: $1" >&2; exit 1;;
    *) break;;
  esac
done
TAG="$1"
# un solo argomento dopo le opzioni: «v2 --prova» non deve diventare una pubblicazione vera
[ -n "$TAG" ] && [ $# -eq 1 ] || { echo "Uso: $0 [--prova] [--sovrascrivi] <tag>   (le opzioni vanno prima del tag)" >&2; exit 1; }
case "$TAG" in */*|.*) echo "Nome di tag non adatto a una cartella: $TAG" >&2; exit 1;; esac
git rev-parse -q --verify "refs/tags/$TAG" >/dev/null || { echo "Tag inesistente: $TAG (vedi: git tag -l)" >&2; exit 1; }
CARTELLA="$TAG"
BASE="https://hacking4love.it/$CARTELLA/"

# gh-pages: si parte sempre dalla versione su GitHub
git fetch -q origin gh-pages
if git rev-parse -q --verify refs/heads/gh-pages >/dev/null; then
  [ "$(git rev-parse gh-pages)" = "$(git rev-parse origin/gh-pages)" ] || {
    echo "Il gh-pages locale è diverso da quello su GitHub: allinealo prima di continuare." >&2; exit 1; }
else
  git branch -q gh-pages origin/gh-pages
fi
if [ -z "$SOVRASCRIVI" ] && git cat-file -e "gh-pages:$CARTELLA" 2>/dev/null; then
  echo "La cartella $CARTELLA/ esiste già in gh-pages. Usa --sovrascrivi per ripubblicarla." >&2; exit 1
fi

# Hugo installato come snap non può scrivere in /tmp né in cartelle nascoste: si lavora in ~
TMP="$HOME/h4l-mantieni-tmp-$$"
SRC="$TMP/sorgente"; OUT="$TMP/sito"; GHP="$TMP/gh-pages"
pulisci() {
  git worktree remove --force "$SRC" 2>/dev/null || true
  git worktree remove --force "$GHP" 2>/dev/null || true
  rm -rf "$TMP"
}
trap pulisci EXIT INT TERM
mkdir -p "$TMP"

echo "» Compilo il tag $TAG ($(git rev-parse --short "$TAG^{commit}")) per $BASE"
git worktree add -q --detach "$SRC" "$TAG"
hugo --gc --minify -s "$SRC" -d "$OUT" --baseURL "$BASE"

# niente dominio, robots o CV nella copia archiviata; i file privati (privato/, .contatti) non sono nel tag
rm -f "$OUT/CNAME" "$OUT/robots.txt" "$OUT"/documenti/cv-*.pdf
find "$OUT" -name '*.html' -exec sed -i 's|<head>|<head><meta name="robots" content="noindex,nofollow">|' {} +

echo "» Aggiorno gh-pages/$CARTELLA"
git worktree add -q "$GHP" gh-pages
rm -rf "$GHP/$CARTELLA"
cp -r "$OUT" "$GHP/$CARTELLA"
touch "$GHP/robots.txt"
grep -qx "Disallow: /$CARTELLA/" "$GHP/robots.txt" || {
  grep -qx "User-agent: \*" "$GHP/robots.txt" || printf 'User-agent: *\n' >> "$GHP/robots.txt"
  printf 'Disallow: /%s/\n' "$CARTELLA" >> "$GHP/robots.txt"
}

git -C "$GHP" add -A "$CARTELLA" robots.txt
if [ -n "$PROVA" ]; then
  echo "» Prova: ecco cosa cambierebbe in gh-pages (niente commit, niente push)"
  git -C "$GHP" diff --cached --stat | tail -15
elif git -C "$GHP" diff --cached --quiet; then
  echo "» Nessuna modifica: la versione $TAG è già pubblicata così."
else
  git -C "$GHP" commit -q -m "Versione archiviata $TAG ($(git rev-parse --short "$TAG^{commit}"))"
  git push origin gh-pages
  echo "» Fatto: $BASE (GitHub Pages ci mette 1-2 minuti)"
fi
