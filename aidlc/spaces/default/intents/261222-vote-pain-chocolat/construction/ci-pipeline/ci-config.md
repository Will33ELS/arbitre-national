# Configuration de la CI

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] Pas de CI hébergée : `scripts/verifier.sh` est le contrôle avant fusion.
- [Q2] Les cinq barrières de `verifier.sh` bloquent la fusion.
- [Q3] Aucun dépôt d'artefacts : `dist/` est reconstruit à chaque déploiement.
- Amont : `code-summary` de u1 à u4, `build-and-test-summary`, `test-results` (commandes et seuils enregistrés par Build and Test).

## Outil et déclenchement

Aucun service de CI : le contrôle est le script local `scripts/verifier.sh`, lancé à la main par la personne qui ouvre la pull request vers `main`, avant la fusion en squash. Il ne lance jamais `terraform apply`. [Q1]

Écart assumé avec `team.md` (« plancher de 80 % exécuté en CI avant fusion ») : la personne a choisi de ne pas héberger de CI. Le même contrôle s'exécute, mais c'est une discipline manuelle, pas une barrière automatique. [Q1]

## Commandes

| Ordre | Commande | Étape de `verifier.sh` |
|---|---|---|
| 1 | `npm run format:check`, `npm run lint`, `terraform -chdir=terraform fmt -check -recursive` | 1/4 |
| 2 | `npm run build` puis contrôles de `dist/` (empreintes, Pico.css auto-hébergé, fond de carte, plafond de 300 Ko) | 2/4 |
| 3 | Contrôle du dépôt : `.gitignore` couvre `*.tfstate*` et `*.tfvars` | 2/4 |
| 4 | `npm run test:coverage` (seuil de lignes 80 %, dont `axe-core` et les tests Terraform) | 3/4 |
| 5 | `terraform init -input=false` puis `terraform validate` ; `plan` sauté avec `VERIFIER_SANS_PLAN=1` | 4/4 |

Commande à lancer avant chaque fusion : `VERIFIER_SANS_PLAN=1 bash scripts/verifier.sh` (sans identifiants AWS). Avant un déploiement : `bash scripts/verifier.sh` (avec `plan`, relu par l'humain).

## Artefacts

Aucun dépôt d'artefacts. `dist/` (ignoré par Git) est reconstruit par `bash scripts/build.sh` à chaque déploiement. [Q3]

## Assumptions & Open Questions

- [assumption] Le contrôle manuel est passé avant chaque fusion ; rien ne l'impose techniquement.
- Question ouverte : None.
