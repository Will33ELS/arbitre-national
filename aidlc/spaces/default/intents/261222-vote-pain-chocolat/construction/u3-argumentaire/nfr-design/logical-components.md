# Composants logiques — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q3] : réponses de `nfr-design-questions.md`.
- Amont : `performance-requirements`, `security-requirements`, `scalability-requirements`, `reliability-requirements`, `observability-requirements`, `tech-stack-decisions`, `functional-spec`, `contract-summary`.

## Inventaire logique

| Composant | Rôle | Domaine de panne | Motifs appliqués |
|---|---|---|---|
| Distribution CloudFront (partagée) | origine supplémentaire `eu-west-1` pour `/api/argumentaire*`, cache 60 s des 200, aucun cache des 503, transmission de `X-Cle-Administration` | global | Q1 A, Q2 A |
| API HTTP d'`eu-west-1` | routes `GET /api/argumentaire` et `POST /api/argumentaire/regeneration`, limitation de 1 req/s sur la seconde | `eu-west-1` | Q1 A |
| Lambda d'argumentaire | lecture du cache, verrou, génération Bedrock, contrôle du texte, administration | `eu-west-1` | 256 Mo, 25 s, rôle minimal, échec fermé |
| Table DynamoDB de l'argumentaire | ligne d'argumentaire et ligne de verrou, à la demande | `eu-west-1` | récupération à un instant donné, écriture atomique |
| Bedrock (profil d'inférence UE, Claude Haiku) | génération du texte | UE | dépendance externe bornée à 10 s par appel |
| Journaux (CloudWatch Logs) | journaux JSON, 14 jours | `eu-west-1` | structure JSON |

## Rayon d'impact

- Panne de Bedrock : un texte déjà en cache continue d'être servi ; cache vide, 503 `argumentaire_indisponible` et le reste du site reste utilisable. `functional-spec`
- Panne de la région `eu-west-1` : l'argumentaire est indisponible (le cache CloudFront de 60 s s'épuise) ; le vote, la carte et les résultats en `eu-west-3` ne sont pas touchés. [assumption]
- Panne de CloudFront : tout le site est inaccessible. `contract-summary`

## Ressources partagées

- Distribution CloudFront partagée par les quatre unités ; u3 y ajoute une origine et deux comportements.
- L'API d'`eu-west-1` et la table sont propres à u3 ; u3 ne touche pas à la table des votes de u1. `contract-summary`

## Passage vers la conception de l'infrastructure

- Q1 A modifie le contrat C4 : une seconde URL d'API (`eu-west-1`) vient s'ajouter ; Infrastructure Design en décrit les nouvelles sorties (URL, nom de stage, groupes de journaux) et le Terraform et `openapi.yaml` de u1 et u4 sont à adapter. L'accord de u1 (propriétaire de C4) et de u4 est obtenu par le biais de cette étape et de la revue du contrat ; la limite globale de u4 (5 req/s, pointes à 10) doit s'appliquer aussi à la seconde API.
- Comportements CloudFront de la distribution : `/api/argumentaire/regeneration` (POST autorisé, aucun cache, `X-Cle-Administration` transmis) évalué avant `/api/argumentaire` (GET et HEAD, cache 60 s), tous deux avant `/api/*` vers `eu-west-3` ; `X-Api-Version` est transmis aux deux origines ; le stage de la seconde API s'appelle `prod`, comme la première.
- Réponse d'erreur personnalisée pour le code 503 avec durée minimale de cache de 0 s, valable pour toute la distribution (voir `performance-design`).
- Prérequis sans propriétaire : disponibilité du profil d'inférence Claude Haiku et activation de l'accès au modèle dans le compte pour `eu-west-1` et les régions UE du profil.
- Le dimensionnement (256 Mo, 25 s, à la demande, 14 jours) et les rôles minimaux fixés ici sont repris tels quels par Terraform. `tech-stack-decisions`

## Assumptions & Open Questions

- [assumption] Une seule Lambda couvre les deux routes ; la clé d'administration n'est lue que par le chemin d'administration.
- Question ouverte : None.
