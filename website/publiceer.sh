#!/bin/bash
# Zet een geteste versie online: bash website/publiceer.sh map-met-uit websitemap "wat is er nieuw"
# map-met-uit is het artifact summer-body-android van GitHub Actions, met summer-body.apk en nummer.txt.
set -e
uit=$(cd "$1" && pwd); site=$(cd "$2" && pwd); nieuw=$3
cd "$(dirname "$0")/.."
versie=$(node -p "require('./package.json').version"); nummer=$(cat "$uit/nummer.txt")
npm run build
node website/maak.mjs "$site"
gh release create "v$versie" "$uit/summer-body.apk" -R lukasgys/summer_body --title "Summer Body $versie (testversie)" --notes "$nieuw"
# Pas als de app er staat: dit nummer laat oudere apps om de update vragen.
printf '{"nummer": %s}\n' "$nummer" > "$site/versie.json"
cd "$site"; git add -A; git commit -qm "Summer Body $versie"; git push -q
