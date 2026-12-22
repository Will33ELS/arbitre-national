# Barrières de qualité

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q2] Les cinq barrières ci-dessous bloquent la fusion.
- Amont : `build-and-test-summary` (cibles T-24 et T-25), `test-results` (commandes et seuils), `ci-config`.

## Barrières avant fusion

| Barrière | Commande | Seuil | Résultat enregistré par Build and Test |
|---|---|---|---|
| Formatage et analyse | `npm run format:check`, `npm run lint`, `terraform -chdir=terraform fmt -check -recursive` | Aucune erreur | Code 0 |
| Construction | `npm run build` | Code 0, site ≤ 300 Ko compressé | 60 750 octets |
| Tests et couverture | `npm run test:coverage` | Tous verts, lignes ≥ 80 % (sinon échec) | 189 sur 189, 96,28 % |
| Terraform | `terraform init -input=false`, `terraform validate` | Configuration valide | Valide |
| Contrôle du dépôt | `.gitignore` couvre `*.tfstate*` et `*.tfvars` | Motifs présents | Présents |

Les seuils ne sont jamais abaissés pour faire passer une fusion. Les tests `axe-core` (aucune violation A ou AA) et les tests Terraform (limites, journaux) font partie des tests.

## Barrières hors fusion

| Barrière | Quand | Qui |
|---|---|---|
| `terraform plan` relu | Avant `terraform apply` | L'humain, avec identifiants AWS |
| Sauvegarde de l'état local | Avant `terraform apply` | L'humain |
| Test de fumée `scripts/test-fumee.sh` | Après déploiement | L'humain |
| Liste de contrôle d'accessibilité manuelle | Avant la mise en production | L'humain |
| Revue de neutralité de l'argumentaire (AC3.1.3) | Avant la mise en production | L'humain |

## Application

Aucune application automatique : la personne lance `scripts/verifier.sh` avant de fusionner la pull request (voir `ci-config.md`). La cible T-26 de Build and Test est donc couverte par une discipline manuelle, avec l'écart consigné.

## Assumptions & Open Questions

- [assumption] Les barrières ci-dessus reprennent à l'identique celles de `scripts/verifier.sh`.
- Question ouverte : None.
