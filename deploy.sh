#!/bin/bash
# Rebuild the Phrase static bundle from the live app + edits and push to GitHub Pages.
# Run after any edits.json change:  ./deploy.sh
set -e
SRC="$HOME/.hermes/workspace/phrase"
SITE="$HOME/.hermes/workspace/phrase-site"
cd "$SRC" && env -u PYTHONPATH /usr/bin/python3 -c "import start; start.build()"
cp app/index.html app/main.js app/abc.js app/data.js app/personal.js "$SITE/"
cd "$SITE"
git add -A
if git diff --cached --quiet; then echo "no changes"; else
  git commit -qm "redeploy $(date +%F_%H%M)"
  git push -q origin main
  echo "pushed; Pages rebuilds in ~1 min"
fi