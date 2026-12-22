# Résumé du code — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `code-generation-plan`, `functional-spec`, `rules`, `infrastructure-specification`.

## Fichiers créés

- `src/argumentaire/` : `controle.ts` (neutralité), `demande.ts` (texte fixe sans vote), `cle.ts` (clé d'administration), `generation.ts` (Bedrock, une nouvelle tentative), `handler.ts` (GET et POST régénération).
- `src/repository/argumentaire.ts` : lecture, verrou conditionnel, remplacement atomique.
- `site/argumentaire.js` : panneau (Chargement, Affiche, Indisponible, nouvelle tentative après 503).
- `terraform/ouest.tf`, `terraform/argumentaire.tf` : second fournisseur en `eu-west-1`, table, Lambda, IAM, API HTTP.
- `scripts/verifier-bedrock.sh` : vérification Bedrock avant `terraform apply` (non lancée ici).
- Tests : `tests/argumentaire/`, `tests/repository/argumentaire.test.ts`, `tests/site/argumentaire.test.ts`, `tests/infra/argumentaire-terraform.test.ts`.

## Fichiers modifiés

- `src/shared/erreurs.ts` (trois codes), `site/index.html`, `site/style.css`.
- `terraform/cloudfront.tf`, `dynamodb.tf` (table d'`eu-west-3` retirée), `outputs.tf`, `variables.tf`.
- `scripts/build.sh`, `scripts/verifier.sh`, `openapi.yaml`, `package.json`, `package-lock.json`, `tests/site/build-site.test.ts`.
- `.gitignore` : `*.tfvars` seulement (action nommée au plan).
- `contract-summary.md` : C3 et C4.

## Décisions notables

- La clé d'administration est contrôlée avant tout verrou ou appel Bedrock ; un échec ne modifie pas le cache et laisse le verrou jusqu'à son expiration (temps de repos de 30 s).
- Chaque 503 porte `Retry-After: 5` ; le panneau retente après ce délai, 25 s au plus.
- Les droits Bedrock sont limités au profil d'inférence et au modèle de base dans `eu-west-1`, `eu-west-3` et `eu-central-1`.
- La détection des mots d'opinion normalise les accents et traite l'apostrophe comme séparateur.

## Couverture de tests

- Suite complète : 18 fichiers, 170 tests verts ; couverture de lignes du projet 96,28 % (seuil 80 % non modifié). `src/argumentaire` 97,94 %, dépôt 95 %, `site/argumentaire.js` 98 %.
- Prettier, ESLint, `terraform fmt -check`, `terraform validate` et `scripts/build.sh` passent.

## Écarts avec le plan

- Les réponses n'ajoutent pas `X-Api-Version` (le gestionnaire ne l'émet pas).
- `unit-test-instructions.md` et `vitest.config.ts` n'ont pas eu besoin de changer à l'étape 1.

## Tests écrits mais non exécutés

- `scripts/verifier-bedrock.sh` et le test de fumée après déploiement : ils exigent des identifiants AWS, hors de portée de cette étape.
- Aucun `terraform plan` ni `apply`.

## Assumptions & Open Questions

- [assumption] Les valeurs par défaut de `modele_bedrock` et `profil_inference_bedrock` (Claude 3 Haiku) sont à confirmer par l'humain au déploiement.
- Question ouverte : None.
