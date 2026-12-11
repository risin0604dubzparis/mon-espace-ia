#!/bin/zsh
# =========================================================
# BOUTON "METTRE À JOUR LES ACTUS"
# Double-clique sur ce fichier pour lancer le robot :
# il va chercher les derniers articles, les épisodes de podcasts
# et les nouveaux cours,
# puis ouvre la page Actus.
# =========================================================

cd "$(dirname "$0")"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"

echo ""
echo "🤖 Mise à jour en cours, patiente une minute…"
echo ""

if ! command -v node >/dev/null 2>&1; then
  echo "❌ Node.js est introuvable. Demande de l'aide à Claude."
  read -k1 "?Appuie sur une touche pour fermer."
  exit 1
fi

node scripts/actualiser.mjs

echo ""
echo "✅ Terminé ! La page Actus va s'ouvrir."
echo "   Tu peux fermer cette fenêtre."
open actus.html
