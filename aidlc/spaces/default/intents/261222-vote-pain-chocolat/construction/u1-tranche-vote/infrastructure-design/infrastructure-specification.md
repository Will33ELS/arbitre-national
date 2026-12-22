# Spécification de l'infrastructure — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `infrastructure-design-questions.md` (C, A, C, A).
- Amont : `performance-design`, `security-design`, `scalability-design`, `reliability-design`, `observability-design`, `logical-components`, `components`, `functional-spec`, `contract-summary`.

## Deployment

| Facet | Choix | Justification |
|---|---|---|
| Modèle de calcul | Serverless : deux Lambdas Node.js (vote, résultats), 256 Mo, délai 5 s | `performance-design` `logical-components` |
| Réseau | Pas de VPC ; CloudFront en entrée unique, route `/api/*` vers l'API HTTP, le reste vers S3 | `logical-components` `contract-summary` |
| Stockage | Table DynamoDB à la demande ; bucket S3 privé pour le site, lu par CloudFront seul | `scalability-design` `security-design` |
| Environnements | Un seul : production, déploiement manuel | `team-practices` |
| Infrastructure as code | Terraform, état local non versionné dans le dépôt ; la perte du poste imposerait de réimporter les ressources [Q1] | [Q1] [desc] |
| Région | `eu-west-3` ; la distribution CloudFront est globale | `security-design` |
| Domaine | Domaine CloudFront par défaut, HTTPS inclus ; ni Route 53 ni ACM [Q2] | [Q2] |
| Dimensionnement | Lambda 256 Mo, 5 s ; DynamoDB à la demande ; aucune concurrence réservée | `performance-design` `scalability-design` |

## Infrastructure Services

| Service | Rôle | Configuration | Notes |
|---|---|---|---|
| S3 | Site statique | Bucket privé, chiffrement par défaut, accès par contrôle d'origine CloudFront seulement | `security-design` |
| CloudFront | CDN et point d'entrée | Redirection HTTP vers HTTPS ; politique d'en-têtes de sécurité (HSTS, `nosniff`, cadre interdit, CSP) ; comportements dédiés pour `/api/resultats` (sans cache) et `/api/argumentaire` (60 s au plus), détaillés ci-dessous ; en-tête `X-Api-Version` transmis | `security-design` `contract-summary` |
| API Gateway (HTTP API) | API publique | Étape nommée `prod` (et non `$default`) ; clés de routes exactes `POST /api/votes` et `GET /api/resultats` ; l'URL d'appel de l'étape contient `/prod`, donc l'origine CloudFront de l'API porte le chemin d'origine `/prod` : la requête `/api/votes` du visiteur devient `/prod/api/votes` côté API ; limite de débit posée par `u4-durcissement` sur cette étape ; journaux d'accès sans IP (NFR4.5) dans un groupe dédié, rétention 14 jours | `observability-design` `contract-summary` |
| CloudFront — comportement `/api/resultats` | Résultats en direct | Motif de chemin exact, évalué avant `/api/*` ; méthodes autorisées : GET, HEAD, OPTIONS ; politique de cache désactivée (TTL 0) ; politique de requête d'origine transmettant les chaînes de requête et `X-Api-Version`, pas `Host` | `contract-summary` `security-design` |
| CloudFront — comportement `/api/argumentaire` | Argumentaire en cache | Motif de chemin exact, évalué avant `/api/*` ; méthodes autorisées : GET, HEAD, OPTIONS ; TTL 60 s au plus ; l'en-tête `X-Api-Version` fait partie de la clé de cache ; `Host` non transmis | `contract-summary` `security-design` |
| CloudFront — comportement `/api/*` | Autres routes de l'API (dont `POST /api/votes`) | Évalué en dernier parmi les comportements d'API ; méthodes autorisées : GET, HEAD, OPTIONS, POST ; politique de cache désactivée ; politique de requête d'origine transmettant les chaînes de requête et `X-Api-Version`, pas `Host` ; comportement par défaut de la distribution : bucket S3 | `contract-summary` `security-design` |
| DynamoDB — table de l'argumentaire | Cache de l'argumentaire | Table à la demande créée par u1 et exposée en sortie `table_argumentaire` ; utilisée par `u3-argumentaire` | `contract-summary` |
| S3 — accès par CloudFront | Origine du site | Politique de bucket limitée à l'ARN de la distribution (contrôle d'accès à l'origine) ; objet racine par défaut `index.html` ; les erreurs 403 et 404 de S3 renvoient `index.html` avec le code 404, au niveau du comportement par défaut seulement : les réponses d'erreur de l'API (`/api/*`) ne sont jamais remplacées | `security-design` |
| Sorties Terraform (C4) | Contrat avec les autres unités | `api_id`, `table_resultats`, `table_argumentaire`, `bucket_site`, `distribution_cloudfront`, `nom_stage_api`, `noms_lambdas` | `contract-summary` |
| Lambda de vote | Écriture | Une tentative DynamoDB, délai client 2 s ; rôle limité à `UpdateItem` sur la table | `reliability-design` `security-design` |
| Lambda de résultats | Lecture | `Scan` fortement cohérent, 3 essais, délai client 1 s ; rôle limité à `Scan` | `reliability-design` |
| DynamoDB | Compteurs | Clé `codeDepartement`, 101 lignes, chiffrement au repos géré par AWS, récupération à un instant donné | `scalability-design` `reliability-design` |
| CloudWatch Logs et IAM (implicites) | Journaux et rôles | Un groupe par Lambda, rétention 14 jours ; rôles IAM par Lambda et identité de contrôle d'origine CloudFront ; exception à la liste autorisée, à valider par l'humain | `observability-design` `security-design` |
| Bedrock | Argumentaire | Hors u1 : configuré par `u3-argumentaire` | `contract-summary` |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Table DynamoDB des compteurs | `u1-tranche-vote` | `u2-carte`, `u3-argumentaire` (via l'API de résultats) | Accès direct par les seules Lambdas de u1 |
| Distribution CloudFront et bucket du site | `u1-tranche-vote` | `u2-carte`, `u4-durcissement` | Déploiement Terraform manuel |
| API HTTP | `u1-tranche-vote` | `u3-argumentaire` (route ajoutée), `u4-durcissement` (limite de débit) | Routes déclarées en Terraform |

## Assumptions & Open Questions

- [assumption] L'état Terraform local suppose un seul poste de déploiement ; aucune sauvegarde n'est prévue dans cette unité.
- [assumption] CloudWatch Logs (NFR4.6, déjà validé au gate des exigences) et IAM (rôles et identité de contrôle d'origine, inhérents à Lambda et CloudFront) restent des exceptions implicites ; l'humain les confirme à la validation de l'étape.
- [assumption] Le point d'entrée par défaut de l'API HTTP reste joignable sans CloudFront (il échappe aux en-têtes de sécurité) ; risque accepté pour le MVP, seule la limite de débit de `u4-durcissement` s'y applique.
- [assumption] Restauration DynamoDB : la table restaurée a un nouveau nom ; elle est rattachée à Terraform par `terraform import` (procédure manuelle).
- [assumption] La perte du poste avec l'état Terraform local impose de réimporter les ressources ; risque accepté par [Q1].
- Question ouverte : None.
