# Conception de la performance — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q3] : réponses de `nfr-design-questions.md`.
- Amont : `performance-requirements`, `scalability-requirements`, `functional-spec`, `contract-summary`.

## Conception

- **Ressources de la fonction (NFR1.1)** : 256 Mo, délai de 25 s, sans concurrence réservée ; clients DynamoDB et Bedrock créés hors du gestionnaire pour être réutilisés entre appels. `performance-requirements`
- **Lecture en cache (NFR1.2)** : une seule lecture de la ligne d'argumentaire (`GetItem`, lecture cohérente), aucun appel à Bedrock ; budget visé sous 1 s à 95 % hors démarrage à froid (Lambda moins de 300 ms, DynamoDB moins de 20 ms). `performance-requirements` [assumption]
- **Première génération (NFR1.3)** : budget de temps calculé à partir du délai restant de la fonction ; appel Bedrock limité à 10 s, nouvelle tentative seulement s'il reste au moins 10 s (BR6.5, BR6.17). `functional-spec`
- **Cache CloudFront (NFR1.4)** : une réponse 200 de `GET /api/argumentaire` porte `Cache-Control: public, max-age=60` ; la distribution applique cette durée via un comportement dédié à cette route. `contract-summary` [Q2]
- **Réponse 503 (NFR1.4, remplace la tolérance de 5 s)** : la réponse 503 porte `Cache-Control: no-store`. Dans CloudFront, la durée minimale de mise en cache des erreurs se règle par code d'erreur pour toute la distribution, pas par route : la distribution (propriété de u1, partagée) reçoit donc une réponse d'erreur personnalisée pour le code 503 avec `error_caching_min_ttl = 0`, sans page de remplacement. Cela touche aussi les 503 éventuels des autres routes, sans effet gênant (u1 ne répond qu'en 500 et 429). Cette modification est à porter dans le Terraform et la sortie C4 par Infrastructure Design. Elle aligne la conception sur BR6.11 ; NFR1.4 admettait jusqu'à 5 s : la présente décision prévaut. [Q2]
- **Lecture pendant une génération (NFR1.5)** : si le cache est vide et qu'un verrou est actif, la réponse est un 503 immédiat avec `Retry-After: 5` ; la fonction n'attend pas. Le site attend 5 s puis réessaie une fois, puis affiche « indisponible » (BR6.13 amendée pour couvrir le 503, comme le contrat C3). [Q3]
- **Démarrage à froid** : accepté, sans concurrence provisionnée ; code compilé en un seul fichier minimal. `performance-requirements` [assumption]
- **Mesure** : les métriques standard de Lambda et d'API Gateway servent de mesure ; la durée de chaque génération est journalisée (voir `observability-design`).

## Assumptions & Open Questions

- [assumption] Le découpage du budget de 1 s est une proposition d'architecte, à confirmer à la validation.
- Question ouverte : None.
