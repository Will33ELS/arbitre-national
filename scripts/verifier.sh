#!/usr/bin/env bash
# Vérifications locales avant fusion et avant tout déploiement (cicd-pipeline, étapes 1 à 4).
# Aucune CI hébergée : ce script la remplace. Il ne lance JAMAIS `terraform apply`.
#
#   1. Formatage et analyse : Prettier, ESLint, terraform fmt -check
#   2. Compilation : TypeScript, un fichier minimal par Lambda, puis le site (empreintes dans les
#      noms, Pico.css auto-hébergé, aucun script ou style en ligne, plafond de 300 Ko compressé)
#   3. Tests : couverture de lignes d'au moins 80 % (sinon échec)
#   4. Terraform : validate puis plan (à relire par l'humain avant `terraform apply`)
#
# VERIFIER_SANS_PLAN=1 saute le plan (par exemple sans identifiants AWS).
set -euo pipefail

cd "$(dirname "$0")/.."

echo "== 1/4 Formatage et analyse"
npm run format:check
npm run lint
terraform -chdir=terraform fmt -check -recursive

echo "== 2/4 Compilation"
# Test de fumée (u4-durcissement) : présence et syntaxe seulement, il exige un déploiement pour tourner.
test -f scripts/test-fumee.sh
bash -n scripts/test-fumee.sh
npm run build
# Contrôles du site construit (u2-carte) : noms à empreinte, Pico.css auto-hébergé, fond de carte.
ls dist/site/carte.*.js dist/site/carte.*.css dist/site/pico.min.css > /dev/null
if grep -Eq '(src|href)="carte\.(js|css)"' dist/site/index.html; then
  echo "ERREUR : index.html référence carte.js ou carte.css sans empreinte" >&2
  exit 1
fi
if ! grep -q 'fond-carte:debut' dist/site/index.html; then
  echo "ERREUR : fond de carte absent de dist/site/index.html" >&2
  exit 1
fi
# Contrôles de u3-argumentaire : archive de la Lambda, empreinte du panneau, clé hors du dépôt.
test -s dist/argumentaire/index.js
ls dist/site/argumentaire.*.js > /dev/null
if grep -Eq 'src="argumentaire\.js"' dist/site/index.html; then
  echo "ERREUR : index.html référence argumentaire.js sans empreinte" >&2
  exit 1
fi
for motif in '*.tfstate*' '*.tfvars'; do
  if ! grep -Fxq "$motif" .gitignore; then
    echo "ERREUR : .gitignore ne couvre pas ${motif} (la clé d'administration doit rester hors du dépôt)" >&2
    exit 1
  fi
done

echo "== 3/4 Tests et couverture (seuil de lignes : 80 %)"
npm run test:coverage

echo "== 4/4 Terraform"
terraform -chdir=terraform init -input=false
terraform -chdir=terraform validate
if [ "${VERIFIER_SANS_PLAN:-0}" = "1" ]; then
  echo "Plan sauté (VERIFIER_SANS_PLAN=1)."
else
  terraform -chdir=terraform plan -input=false
fi

echo "Vérifications terminées. Le déploiement (terraform apply) reste manuel."
