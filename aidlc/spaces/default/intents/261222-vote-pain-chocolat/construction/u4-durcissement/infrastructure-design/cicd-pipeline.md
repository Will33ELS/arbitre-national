# Chaîne de livraison — u4-durcissement

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `security-design` (NFR5.2, NFR6.2, NFR8.9, NFR8.10), `cicd-pipeline` de `u1` et de `u3`, `team-practices`.

## Principe

La chaîne de `u1` et `u3` est reprise : un script local unique (`scripts/verifier.sh`) avant tout déploiement, sans CI hébergée. `u4` y ajoute les tests du Terraform, les contrôles d'accessibilité et le test de fumée. `team-practices`

## Étapes

1. **Formatage et analyse** : Prettier, ESLint et `terraform fmt -check`.
2. **Tests** : TDD ; couverture de lignes d'au moins 80 %. Ils couvrent les limites du Terraform (5 et 10 sur `POST /api/votes`, 1 sur l'administration), la conservation de 14 jours, l'absence d'adresse IP dans les formats d'accès, et `axe-core` sur tous les écrans et états du site. NFR6.1, NFR8.9
3. **Contrôle du dépôt** : aucun fichier `*.tfstate` ou `terraform.tfvars` suivi par Git (étape déjà présente). NFR5.2
4. **Vérification Bedrock** : `scripts/verifier-bedrock.sh` de `u3`, avant `terraform apply` (identifiants AWS requis).
5. **Validation Terraform** : `terraform validate` puis `terraform plan`, relu par l'humain.
6. **Sauvegarde de l'état** : copie manuelle de l'état local avant chaque `terraform apply`. NFR5.2
7. **Déploiement manuel** : `terraform apply` lancé par l'humain, variable de clé d'administration définie dans le terminal. NFR8.10
8. **Test de fumée** : `scripts/test-fumee.sh <url CloudFront>` : `POST /api/votes` abouti, `GET /api/resultats` répond 200, `GET /api/argumentaire` répond 200 ou 503 `argumentaire_indisponible`. NFR8.10
9. **Liste de contrôle d'accessibilité** : passée à la main avant la mise en production, résultats consignés. NFR6.2, NFR6.3

## Correspondance étapes et barrières

| Étape | Barrière | Bloque |
|---|---|---|
| 1 | Aucune erreur de format ou d'analyse | Étapes suivantes |
| 2 | Tests verts, couverture d'au moins 80 %, aucune violation `axe-core` A ou AA | Déploiement |
| 3 | Aucun fichier d'état ni de variables suivi | Déploiement |
| 5 | Plan relu et validé | `terraform apply` |
| 6 | Copie de l'état faite | `terraform apply` |
| 8 | Vote, résultats et argumentaire répondent comme attendu | Fin du déploiement |
| 9 | Liste de contrôle passée | Mise en production |

## Stratégie de déploiement et retour arrière

- Un seul environnement : mise à jour en place. `team-practices`
- Aucun retour arrière formel : exercice jetable ; en cas de problème, redéploiement depuis Git ou `terraform destroy`. NFR8.10

## Secrets et accès

- La clé d'administration reste une variable d'environnement du terminal de déploiement, jamais écrite dans un fichier du dépôt ; elle se trouve dans l'état local, exclu du dépôt. NFR5.2
- Le test de fumée n'utilise aucune clé d'administration.

## Assumptions & Open Questions

- [assumption] Même écart que `u1` et `u3` avec `team.md` (pas de CI hébergée) ; à confirmer à la validation de l'étape.
- Question ouverte : None.
