# Instructions de construction

## Prérequis
- Node.js et npm (les dépendances sont dans `package-lock.json`), Terraform (version du dossier `terraform/`), bash.
- Aucun identifiant AWS n'est nécessaire pour construire, tester et valider. Seul `terraform plan` en demande.

## Étapes
1. Installer : `npm ci`
2. Construire : `npm run build` (appelle `bash scripts/build.sh` : un fichier minimal par Lambda dans `dist/vote`, `dist/resultats`, `dist/argumentaire`, puis le site dans `dist/site`, plafond de 300 Ko compressé).
3. Formatage et analyse : `npm run format:check`, `npm run lint`, `terraform -chdir=terraform fmt -check -recursive`.
4. Terraform : `terraform -chdir=terraform init -input=false` puis `terraform -chdir=terraform validate`.
5. Tout d'un coup : `VERIFIER_SANS_PLAN=1 bash scripts/verifier.sh` (sans identifiants AWS) ou `bash scripts/verifier.sh` (avec plan, à relire avant `terraform apply`).

Jamais de `terraform apply` depuis ces étapes : le déploiement est manuel (voir `docs/deploiement.md`).

## Dépannage
- `terraform validate` échoue sur des fournisseurs manquants : lancer `terraform init` d'abord.
- Le build échoue sur le plafond de 300 Ko : vérifier les ressources ajoutées dans `site/`.
- `verifier.sh` s'arrête au premier échec : relancer l'étape nommée dans la ligne `== n/4`.
