# Spécification d'infrastructure — u4-durcissement

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `security-design`, `contract-summary` (sorties C4), `components`. Les artefacts `performance-design`, `scalability-design`, `reliability-design`, `observability-design`, `logical-components` et `functional-spec` n'existent pas pour cette unité de type `packaging` ; leur contenu n'a pas été inventé.
- Aucune question posée : les choix de cette étape découlent de `security-design` (réponses A, A, A) et de la chaîne de livraison de `u1` et `u3`.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modèle de calcul | Inchangé : Lambda sans serveur ; `u4` ne crée aucune fonction | `u4` durcit l'existant `security-design` |
| Réseau | Inchangé : CloudFront, puis API Gateway par la même origine (`/api/*`) | Pas de CORS ni de VPC `security-design` |
| Stockage | Aucun ajout | NFR5.1 `security-design` |
| Environnements | Un seul : la production, régions `eu-west-3` (vote, résultats) et `eu-west-1` (argumentaire) | Pratiques d'équipe `team-practices` |
| IaC | Terraform existant, modifié en place : `terraform/apigw.tf` (bloc `route_settings` sur `aws_apigatewayv2_stage.prod`, route `POST /api/votes`, limite 5, pointe 10) et `terraform/variables.tf` (deux variables : débit et pointe) | NFR3.1 `security-design` |
| Dimensionnement | Sans objet : limites de débit seulement | NFR3.1 |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| API Gateway (API HTTP, `eu-west-3`) | Ingress de vote et de résultats | `route_settings` : `POST /api/votes` à 5 requêtes par seconde, pointe 10 | Corps 429 par défaut ; limite globale par route (NFR3.3, NFR3.4) |
| API Gateway (API HTTP, `eu-west-1`) | Ingress de l'argumentaire | Inchangé : `POST /api/argumentaire/regeneration` à 1 par seconde (`u3`) | Hors modification |
| CloudFront | Cache de l'argumentaire | Inchangé : `/api/argumentaire` en cache 60 s ; `/api/resultats` jamais en cache (`Managed-CachingDisabled`, `terraform/cloudfront.tf`) | Seul l'argumentaire est protégé par le cache ; `GET /api/resultats` n'a ni cache ni limite : risque accepté (exercice jetable, DynamoDB à la demande), écart avec NFR3.2 de `security-design` consigné |
| CloudWatch Logs | Journaux | Inchangé : groupes Lambda et d'accès, 14 jours, sans adresse IP | Dépendance implicite (NFR4.2) |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Stage `prod` de l'API de vote (`nom_stage_api`) | `u1-tranche-vote` | `u4-durcissement` (ajoute `route_settings`) | Même fichier Terraform ; aucune nouvelle ressource |
| Stage de l'API d'argumentaire (`nom_stage_api_argumentaire`) | `u3-argumentaire` | `u4-durcissement` (lecture seule) | Aucune modification |

## Livrables hors Terraform

| Livrable | Contenu | Raison |
|---|---|---|
| `scripts/test-fumee.sh` | Test de fumée par `curl` : un `POST /api/votes`, un `GET /api/resultats`, un `GET /api/argumentaire`, sur l'URL CloudFront passée en argument | NFR8.10 `security-design` |
| Documentation de déploiement | Prérequis (Bedrock, clé d'administration), sauvegarde de l'état, `terraform apply`, test de fumée, liste de contrôle d'accessibilité | NFR5.2, NFR6.2, NFR8.10 |
| Tests Vitest du Terraform | Lisent `terraform/*.tf` et vérifient les limites, la conservation et les formats d'accès | NFR8.9 |

## Assumptions & Open Questions

- Les fichiers `terraform/variables.tf` et `terraform/apigw.tf` existent ; le stage `prod` n'a pas encore de `route_settings`, `u4` l'ajoute.
- [assumption] Le test de fumée envoie un vrai vote en production : il compte dans les résultats à chaque déploiement ; accepté pour un exercice jetable.
- Question ouverte : None.
