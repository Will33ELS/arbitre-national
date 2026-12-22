# Spécification de l'infrastructure — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q3] : réponses de `infrastructure-design-questions.md` (A, A, A).
- Amont : `performance-design`, `security-design`, `scalability-design`, `reliability-design`, `observability-design`, `logical-components`, `components`, `functional-spec`, `contract-summary`.

## Deployment

| Facet | Choix | Justification |
|---|---|---|
| Modèle de calcul | Serverless : une Lambda Node.js d'argumentaire (lecture, génération, administration), 256 Mo, délai 25 s, en `eu-west-1` | `performance-design` `logical-components` |
| Réseau | Pas de VPC ; seconde API HTTP en `eu-west-1`, étape `prod` (URL d'appel contenant `/prod`, donc chemin d'origine `/prod` côté CloudFront) | `logical-components` |
| Stockage | Table DynamoDB à la demande propre à u3 en `eu-west-1` (ligne d'argumentaire et ligne de verrou) ; la table `table_argumentaire` de u1 en `eu-west-3` n'est plus utilisée et sera supprimée par u1 [Q1] | `scalability-design` [Q1] |
| Environnements | Un seul : production, déploiement manuel | `team-practices` |
| Infrastructure as code | Terraform avec deux fournisseurs AWS : `eu-west-3` (existant) et un alias `eu-west-1` ; mêmes état local et dossier `terraform/` que u1 | `contract-summary` |
| Région | Fonction, table et API en `eu-west-1` ; appel Bedrock via le profil d'inférence UE, traitement dans l'UE ; le reste de l'application reste en `eu-west-3` | `security-design` |
| Clé d'administration | Variable Terraform `sensitive` `cle_administration` avec validation d'au moins 32 caractères (le déploiement échoue sinon), fournie par la variable d'environnement `TF_VAR_cle_administration` au moment du déploiement, jamais dans un fichier ; passée à la Lambda comme variable d'environnement chiffrée au repos [Q2] | `security-design` [Q2] |
| Dimensionnement | Lambda 256 Mo, 25 s ; DynamoDB à la demande ; aucune concurrence réservée | `performance-design` `scalability-design` |
| Prérequis Bedrock | Accès au modèle Claude Haiku et profil d'inférence UE actifs dans le compte, pour `eu-west-1` et les régions du profil ; un script de vérification livré avec u3 les contrôle avant `terraform apply` [Q3] | [Q3] |

## Infrastructure Services

| Service | Rôle | Configuration | Notes |
|---|---|---|---|
| API Gateway (HTTP API, `eu-west-1`) | API de l'argumentaire | Étape `prod` ; routes exactes `GET /api/argumentaire` et `POST /api/argumentaire/regeneration` ; limitation de 1 req/s (débit et pointe) sur la route d'administration ; journaux d'accès sans IP, rétention 14 jours | `security-design` `observability-design` |
| Lambda d'argumentaire | Calcul | Node.js, 256 Mo, 25 s, sans concurrence réservée ; variables d'environnement : nom de la table, identifiant du profil d'inférence, clé d'administration | `performance-design` |
| Rôle IAM de la Lambda | Moindre privilège | `bedrock:InvokeModel` sur le profil d'inférence UE et sur le modèle de base dans chacune des régions UE de destination ; `GetItem`, `PutItem`, `UpdateItem`, `DeleteItem` sur la table de u3 ; écriture du seul groupe de journaux de la fonction | `security-design` |
| DynamoDB — table de l'argumentaire (`eu-west-1`) | Cache et verrou | À la demande ; clé de partition `cle` (ligne `argumentaire` et ligne `verrou`) ; chiffrement au repos géré par AWS ; récupération à un instant donné ; expiration du verrou gérée par le code (pas de TTL) | `scalability-design` `reliability-design` |
| Bedrock | Génération du texte | Modèle Claude Haiku par un profil d'inférence UE ; aucune ressource Terraform, seul l'accès IAM et le prérequis [Q3] | `security-design` |
| CloudFront — origine `eu-west-1` | Origine supplémentaire de la distribution de u1 | Domaine de l'API d'`eu-west-1`, chemin d'origine `/prod`, HTTPS seul | `logical-components` |
| CloudFront — comportement `/api/argumentaire/regeneration` | Administration | Motif exact, évalué avant `/api/argumentaire` ; méthodes autorisées : GET, HEAD, OPTIONS, POST, PUT, PATCH, DELETE, restreintes aux méthodes de la route (POST) côté API ; aucun cache (TTL 0) ; politique de requête d'origine transmettant `X-Cle-Administration` et `X-Api-Version`, pas `Host` | `security-design` |
| CloudFront — comportement `/api/argumentaire` | Lecture | Motif exact, évalué avant `/api/*` ; méthodes GET, HEAD, OPTIONS ; origine `eu-west-1` ; cache de 60 s des réponses 200 ; `X-Api-Version` dans la clé de cache ; chaînes de requête exclues de la clé de cache et non transmises (une valeur distincte ne contourne pas le cache) ; `Host` non transmis | `performance-design` |
| CloudFront — réponse d'erreur personnalisée 503 | Absence de cache des erreurs | Une règle de la distribution (partagée avec u1) pour le code 503 avec durée minimale de cache de 0 s, sans remplacement du corps de la réponse | `performance-design` |
| Sorties Terraform (C4) | Contrat avec les autres unités | Ajout de `api_argumentaire_id`, `api_argumentaire_url`, `nom_stage_api_argumentaire`, `nom_lambda_argumentaire`, `table_argumentaire_eu_west_1` (table de u3 en `eu-west-1`) ; retrait de l'ancienne `table_argumentaire` de u1 [Q1] | `contract-summary` |
| CloudWatch Logs et IAM (implicites) | Journaux et rôles | Groupes de journaux de la Lambda et de l'API créés par Terraform, rétention 14 jours ; même exception que u1, à confirmer | `observability-design` |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Distribution CloudFront et bucket du site | `u1-tranche-vote` | `u2-carte`, `u3-argumentaire` (origine, comportements, règle 503), `u4-durcissement` | Déploiement Terraform manuel ; u3 réoriente le comportement exact `/api/argumentaire` de u1 (60 s, GET/HEAD/OPTIONS) de l'origine `eu-west-3` vers l'origine `eu-west-1` (même motif, aucun doublon), et ajoute le comportement `/api/argumentaire/regeneration` avant lui |
| Contrat de sorties C4 | `u1-tranche-vote` | `u3-argumentaire`, `u4-durcissement` | u3 ajoute des sorties ; la sortie `table_argumentaire` est renommée `table_argumentaire_eu_west_1` pour éviter toute confusion avec l'ancienne ; u1 retire l'ancienne table et sa sortie `table_argumentaire` ; u4 n'en dépend pas. Ordre de déploiement : la nouvelle table est créée dans le même `apply` que le retrait de l'ancienne (aucune donnée à migrer : le cache se régénère) ; accord de u1 et de u4 consigné par la validation humaine de cette étape |
| Seconde API d'`eu-west-1` | `u3-argumentaire` | `u4-durcissement` | La limite globale de u4 (5 req/s, pointes à 10) s'applique aussi à cette API |

## Actions à mener dans les autres unités

- u1 (propriétaire de C4 et de la distribution) : retirer la table `table_argumentaire` d'`eu-west-3` et sa sortie ; ajouter la règle 503 ; adapter `openapi.yaml`. Ces changements sont faits pendant la génération du code de u3 dans le même dossier Terraform.
- u4 : appliquer la limite globale à la seconde API ; durcissement des deux points d'entrée par défaut.

## Assumptions & Open Questions

- [assumption] L'identifiant exact du modèle Haiku, du profil d'inférence UE et de ses régions de destination est fixé en génération du code à partir de la sortie du script de vérification, puis inscrit dans le rôle IAM ; la région `eu-west-1` est un point de départ, pas une garantie.
- [assumption] Les erreurs 500, 502 et 504 gardent le cache d'erreur par défaut de CloudFront (10 s) ; seul le 503 est exclu du cache.
- [assumption] Coût : Bedrock n'est appelé qu'à la génération (cache 60 s puis table) donc le coût attendu est négligeable à l'échelle du MVP ; reprise : en cas de panne d'`eu-west-1`, l'argumentaire est indisponible (le reste du site fonctionne), sans objectif de reprise formel pour ce MVP.
- [assumption] Le point d'entrée par défaut de l'API d'`eu-west-1` reste joignable sans CloudFront, comme pour u1 ; seule la limite de u4 s'y applique ; risque accepté pour le MVP.
- [assumption] Les méthodes autorisées du comportement d'administration sont larges côté CloudFront mais l'API ne déclare que `POST` : les autres méthodes reçoivent une erreur de l'API ; un test de non-régression le vérifie en génération du code.
- [assumption] Le chemin d'origine `/prod` et le préfixe `/api` donnent `/prod/api/argumentaire` côté API, comme pour u1.
- [assumption] CloudWatch Logs et IAM restent des exceptions implicites déjà signalées par u1 ; l'humain les confirme à la validation de l'étape.
- [assumption] L'état Terraform local suppose un seul poste de déploiement (risque accepté par u1).
- Question ouverte : None.
