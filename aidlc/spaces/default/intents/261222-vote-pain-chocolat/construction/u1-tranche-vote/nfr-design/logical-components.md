# Composants logiques — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `nfr-design-questions.md`.
- Amont : `performance-requirements`, `security-requirements`, `scalability-requirements`, `reliability-requirements`, `observability-requirements`, `tech-stack-decisions`, `functional-spec`, `contract-summary`.

## Inventaire logique

| Composant | Rôle | Domaine de panne | Motifs appliqués |
|---|---|---|---|
| Site statique (S3 derrière CloudFront) | formulaire de vote, en-têtes de sécurité | CloudFront, S3 | en-têtes de réponse [Q3], aucune mise en cache de l'API |
| Distribution CloudFront | point d'entrée unique, route `/api/*` vers l'API | global | redirection HTTPS, durée de cache nulle pour les résultats `contract-summary` |
| API HTTP (API Gateway) | routes `POST /api/votes` et `GET /api/resultats`, limitation posée par u4 | `eu-west-3` | type d'API [Q4], journaux d'accès sans IP |
| Lambda de vote | validation, écriture atomique | `eu-west-3` | une tentative d'écriture [Q1], rôle minimal |
| Lambda de résultats | `Scan` fortement cohérent de la table, calcul des pourcentages | `eu-west-3` | trois essais en lecture [Q1], rôle minimal |
| Table DynamoDB des compteurs | 101 lignes, clé `codeDepartement` | `eu-west-3` | à la demande, récupération à un instant donné |
| Journaux (CloudWatch Logs, implicite) | journaux JSON, rétention de 14 jours | `eu-west-3` | structure [Q2] |

## Rayon d'impact

- Panne de DynamoDB : le vote et les résultats répondent 500 ; le site reste servi, affiche l'erreur et propose Réessayer. `functional-spec`
- Panne de la Lambda de vote seule : les résultats restent lisibles, le vote échoue ; les deux fonctions sont isolées l'une de l'autre. [assumption]
- Panne de CloudFront ou de S3 : le site et l'API deviennent inaccessibles par le domaine public. `contract-summary`

## Ressources partagées

- Table DynamoDB : partagée par u1 (écriture, lecture) et lue par `u2-carte` via l'API ; `u3-argumentaire` lit aussi les résultats par l'API et ne touche pas la table. `contract-summary`
- Distribution CloudFront et API HTTP : partagées par les quatre unités ; `u3-argumentaire` ajoute sa route `GET /api/argumentaire`. `contract-summary`

## Passage vers la conception de l'infrastructure

Le dimensionnement (256 Mo, 5 s, à la demande, 14 jours), la région `eu-west-3` et les rôles minimaux fixés ici sont repris tels quels par l'infrastructure Terraform. `tech-stack-decisions`

## Assumptions & Open Questions

- [assumption] Deux Lambdas distinctes (vote et résultats) sont préférées à une seule pour isoler les rôles et les pannes.
- Question ouverte : None.
