# Chaîne de livraison — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] [Q3] : état Terraform local, scripts locaux sans CI hébergée.
- Amont : `team-practices`, `security-design`, `reliability-design`, `logical-components`.

## Principe

Il n'y a pas de CI hébergée [Q3]. Un script local unique reproduit les vérifications que la pratique d'équipe place avant fusion, et le même script s'exécute avant tout déploiement. `team-practices`

## Étapes

1. **Formatage et analyse** : Prettier, ESLint et `terraform fmt -check`. `team-practices`
2. **Compilation** : TypeScript vers un fichier minimal par Lambda.
3. **Tests** : exécution TDD avec DynamoDB simulé ; la couverture de lignes doit être d'au moins 80 %, sinon le script échoue. `team-practices`
4. **Validation Terraform** : `terraform validate` puis `terraform plan`, relu par l'humain.
5. **Déploiement manuel** : `terraform apply` lancé par l'humain depuis son poste, sans automatisation ; état local non versionné [Q1].
6. **Test de fumée** : exécuté contre le domaine CloudFront (`distribution_cloudfront`) après l'`apply`, jamais avant : un `POST /api/votes` au corps volontairement invalide, qui doit répondre 400, puis `GET /api/resultats`, qui doit répondre 200 ; aucune écriture dans la table de production. [assumption]

## Correspondance étapes et barrières

| Étape | Barrière | Bloque |
|---|---|---|
| 1 | Aucune erreur de format ou d'analyse | Étapes suivantes |
| 3 | Tests verts et couverture d'au moins 80 % | Déploiement |
| 4 | Plan relu et validé par l'humain | `terraform apply` |
| 6 | 400 attendu sur le vote invalide, 200 sur les résultats | Fin du déploiement |

## Stratégie de déploiement et retour arrière

- Un seul environnement : mise à jour en place (les Lambdas et le site sont remplacés par l'`apply`). `team-practices`
- Retour arrière : relancer le script sur la version précédente du code, puis `terraform apply` ; restauration de la table à un instant donné pour les données. `reliability-design`

## Secrets et accès

- Aucun secret dans le code ni dans l'infrastructure : les rôles IAM remplacent les clés. Le poste de déploiement utilise les identifiants AWS de l'humain, jamais écrits dans le dépôt. `security-design`

## Assumptions & Open Questions

- [assumption] Écart avec `team.md` : sans CI hébergée [Q3], la couverture « en CI avant fusion » et la revue par pull request ne sont appliquées que si l'humain lance le script avant chaque fusion et déploiement. L'humain a choisi ce compromis en [Q3] ; `team.md` reste inchangé et l'écart est à confirmer à la validation de l'étape.
- [assumption] Le script est versionné avec le code (`scripts/verifier.sh`) et peut être lancé en hook pre-push si un dépôt Git est créé ; le projet n'en a pas aujourd'hui, donc aucune protection de branche ne s'applique pour l'instant.
- Question ouverte : None.
