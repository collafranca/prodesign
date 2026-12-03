#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# deploy.sh — publica el contingut de web/ al repositori de GitHub.
#
# AQUEST SCRIPT NO S'EXECUTA SOL. És opcional: GitHub Pages funciona igual
# pujant els fitxers a mà o amb els comandaments del README.
#
# Què fa:
#   1. Comprova que ets dins d'un repositori git amb un remote configurat.
#   2. Comprova que no s'hagi colat cap URL externa.
#   3. Fa git add, commit i push de la branca actual.
#
# Ús:
#   cd web
#   ./deploy.sh --si
#
# Requisits: git i un remote 'origin' ja configurat
#   git remote add origin git@github.com:USUARI/REPO.git
# ---------------------------------------------------------------------------

set -euo pipefail

# --- Confirmació explícita: sense --si no fa res ---------------------------
if [ "${1:-}" != "--si" ]; then
  echo "Aquest script fa commit i push del contingut de web/."
  echo "Si vols continuar, torna a executar-lo així:"
  echo
  echo "  ./deploy.sh --si"
  exit 0
fi

cd "$(dirname "$0")"

# --- Comprovacions prèvies -------------------------------------------------
command -v git >/dev/null 2>&1 || { echo "Error: git no està instal·lat."; exit 1; }

if [ ! -d .git ]; then
  echo "Error: aquesta carpeta no és un repositori git."
  echo "Segueix el pas 1 del README (git init, remote add...)."
  exit 1
fi

if ! git remote get-url origin >/dev/null 2>&1; then
  echo "Error: no hi ha cap remote 'origin' configurat."
  echo "  git remote add origin git@github.com:USUARI/REPO.git"
  exit 1
fi

if grep -RniE "https?://" . \
     --include="*.html" --include="*.css" --include="*.js" \
     | grep -v 'xmlns' ; then
  echo
  echo "Avís: hi ha URLs externes al projecte (a dalt). Revisa-les abans de publicar."
  echo "Prem Ctrl+C per aturar-te o Enter per continuar."
  read -r _
fi

# --- Publicació ------------------------------------------------------------
BRANCA="$(git rev-parse --abbrev-ref HEAD)"
MISSATGE="${2:-Actualitza la web de la delegació de la Garrotxa}"

echo "Branca: ${BRANCA}"
git add -A .
git status --short -- .

if git diff --cached --quiet -- .; then
  echo "No hi ha canvis per publicar."
  exit 0
fi

git commit -m "${MISSATGE}"
git push origin "${BRANCA}"

echo
echo "Fet. Recorda que GitHub Pages publica des de:"
echo "  Settings → Pages → Deploy from a branch → ${BRANCA} / (root)"
