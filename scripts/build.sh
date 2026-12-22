#!/usr/bin/env bash
# Construit les Lambdas et le site dans dist/ (jamais versionné).
#  - vérification de types TypeScript ;
#  - un fichier minimal par Lambda (dist/vote/index.js, dist/resultats/index.js,
#    dist/argumentaire/index.js), le SDK AWS v3 fourni par le runtime Node.js 22 restant externe ;
#  - copie du référentiel unique des départements dans dist/ et dans dist/site/ ;
#  - copie du site statique dans dist/site/, avec Pico.css auto-hébergé, carte.js, carte.css et
#    argumentaire.js renommés avec une empreinte, puis contrôles (aucun script ou style en ligne,
#    aucune ressource externe, plafond de 300 Ko compressé).
set -euo pipefail

cd "$(dirname "$0")/.."

rm -rf dist

npx tsc --noEmit -p .

for lambda in vote resultats argumentaire; do
  npx esbuild "src/${lambda}/handler.ts" \
    --bundle --minify --platform=node --target=node22 --format=cjs \
    --external:'@aws-sdk/*' \
    --outfile="dist/${lambda}/index.js"
done

mkdir -p dist/site
cp referentiel/departements.json dist/departements.json
cp referentiel/departements.json dist/site/departements.json
cp site/index.html site/vote.js site/style.css dist/site/
# Pico.css est auto-hébergé : la CSP CloudFront n'autorise aucune origine externe (security-design).
cp node_modules/@picocss/pico/css/pico.min.css dist/site/pico.min.css

# carte.js et carte.css portent une empreinte courte de leur contenu dans leur nom, et index.html
# est réécrit pour les référencer : un changement de contenu change l'URL (cicd-pipeline, étape 2).
empreinte() {
  node -e "process.stdout.write(require('node:crypto').createHash('sha256').update(require('node:fs').readFileSync(process.argv[1])).digest('hex').slice(0, 8))" "$1"
}
for fichier in carte.js carte.css argumentaire.js; do
  base="${fichier%.*}"
  extension="${fichier##*.}"
  nom="${base}.$(empreinte "site/${fichier}").${extension}"
  cp "site/${fichier}" "dist/site/${nom}"
  node -e "
    const fs = require('node:fs');
    const page = 'dist/site/index.html';
    const source = fs.readFileSync(page, 'utf8');
    const resultat = source.split('\"' + process.argv[1] + '\"').join('\"' + process.argv[2] + '\"');
    if (resultat === source) { console.error('référence absente de index.html : ' + process.argv[1]); process.exit(1); }
    fs.writeFileSync(page, resultat);
  " "${fichier}" "${nom}"
done

# Contrôles de la page construite (CSP : aucun script ni style en ligne, aucune ressource externe).
page=dist/site/index.html
if grep -Eiq '<style|[[:space:]]style[[:space:]]*=|[[:space:]]on[a-z]+[[:space:]]*=' "$page"; then
  echo "ERREUR : style ou gestionnaire d'événement en ligne dans ${page}" >&2
  exit 1
fi
if grep -Eiq '<script([^>]*)>' "$page" && grep -Ei '<script' "$page" | grep -vq 'src='; then
  echo "ERREUR : script en ligne dans ${page}" >&2
  exit 1
fi
if grep -Eiq '<(link|script)[^>]+(href|src)="(https?:)?//' "$page"; then
  echo "ERREUR : ressource externe dans ${page}" >&2
  exit 1
fi
poids=0
for fichier in dist/site/*; do
  poids=$((poids + $(gzip -9 -c "$fichier" | wc -c)))
done
if [ "$poids" -gt 307200 ]; then
  echo "ERREUR : site de ${poids} octets compressés, plafond de 307200 (300 Ko)" >&2
  exit 1
fi

echo "Build terminé : dist/vote, dist/resultats, dist/argumentaire, dist/site (${poids} octets compressés)"
