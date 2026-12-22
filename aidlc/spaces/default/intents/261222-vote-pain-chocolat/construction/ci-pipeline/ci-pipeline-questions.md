# CI Pipeline — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `build-and-test-summary` (cible T-26 : exécuter les tests en CI avant fusion, propriétaire `ci-pipeline`), `test-results`, `team-practices` (pull request vers `main`, plancher de 80 % « exécuté en CI avant fusion »), `cicd-pipeline` de u1, u3 et u4 (script local `scripts/verifier.sh`, « sans CI hébergée », écart avec `team.md` à confirmer).
- Repris sans nouvelle question : branche d'intégration `main`, changements par pull request, fusion en squash, déploiement manuel (`terraform apply` par la personne), un seul environnement, aucun `terraform apply` ni identifiants AWS en CI.

## Q1. [Livraison] Quel outil de CI exécute les vérifications avant fusion ?

Contexte : `team.md` demande que les tests et le plancher de 80 % s'exécutent « en CI avant fusion », mais les unités ont livré un script local, `scripts/verifier.sh`, sans CI hébergée. Un workflow GitHub Actions n'est pas un service déployé sur AWS : il ne touche pas à la liste des six services autorisés. CodePipeline et CodeBuild n'en font pas partie et sont écartés.

- A. GitHub Actions : un workflow sur chaque pull request vers `main`, qui lance les mêmes vérifications que `verifier.sh` sans identifiants AWS et sans `terraform plan`
- B. Pas de CI hébergée : `scripts/verifier.sh` lancé à la main avant chaque fusion (on consigne l'écart avec `team.md`)
- C. Not yet defined
- X. Other (please specify)

[Answer]: B

## Q2. [Livraison] Quelles barrières bloquent la fusion ?

Contexte : le workflow ou le script reprend les barrières de `verifier.sh`. Choisissez celles qui bloquent la fusion (plusieurs réponses possibles).

(select all that apply)

- A. Formatage et analyse : Prettier, ESLint, `terraform fmt -check`
- B. Construction : `npm run build` (dont le plafond de 300 Ko compressé du site)
- C. Tests avec couverture de lignes d'au moins 80 % (dont `axe-core` et les tests Terraform)
- D. `terraform init` puis `terraform validate` (sans `plan`, qui exige des identifiants AWS)
- E. Contrôle du dépôt : aucun `*.tfstate` ni `*.tfvars` suivi par Git
- X. Other (please specify)

[Answer]: A, B, C, D, E

## Q3. [Livraison] Où conserver les artefacts de construction ?

Contexte : le déploiement est manuel, depuis le poste de la personne (`bash scripts/build.sh` puis `terraform apply`). Aucun dépôt d'images ou de paquets n'est nécessaire pour ce projet jetable.

- A. Aucun dépôt d'artefacts : `dist/` est reconstruit à chaque déploiement et n'est pas versionné
- B. Comme A, plus `dist/` téléversé comme artefact du workflow GitHub Actions (conservé 7 jours) pour inspection (seulement si Q1 = A)
- C. Not yet defined
- X. Other (please specify)

[Answer]: A (déduit de Q1 = B : pas de CI hébergée, donc aucun artefact de workflow)
