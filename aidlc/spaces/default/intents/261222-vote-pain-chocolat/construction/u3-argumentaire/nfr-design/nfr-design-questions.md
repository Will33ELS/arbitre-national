# NFR Design — u3-argumentaire — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `nfr-requirements` (Q1 B : fonction, table et routes de u3 en `eu-west-1`), `rules` (BR6.9, BR6.11), `contract-summary` (C4).

## Q1. [Logical components] Comment exposer les routes de u3 situées en `eu-west-1` ?

Contexte : une API Gateway est régionale et une Lambda ne se branche que sur une API de sa région. La sortie C4 de u1 ne prévoit aujourd'hui qu'une seule API en `eu-west-3`. La revue de l'étape précédente a relevé ce point.

- A. Deux API (une par région) derrière une seule distribution CloudFront à deux origines : `/api/argumentaire*` vers `eu-west-1`, le reste vers `eu-west-3` (même domaine, pas de CORS ; C4 et le Terraform de u1 et u4 à adapter)
- B. Fonction et table de u3 restent en `eu-west-3`, avec l'API unique ; seul l'appel à Bedrock part vers `eu-west-1` (revient en partie sur Q1 B de l'étape précédente ; aucun changement de C4)
- C. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Performance] Que faire d'une réponse 503 `argumentaire_indisponible` côté CloudFront ?

Contexte : BR6.11 dit qu'un 503 n'est pas mis en cache, mais CloudFront met par défaut les erreurs 5xx en cache quelques secondes. La revue a relevé la contradiction avec NFR1.4 (jusqu'à 5 s).

- A. Aucune mise en cache du 503 (en-tête `Cache-Control: no-store`, durée minimale d'erreur à 0 s) ; seul un 200 est mis en cache 60 s
- B. 503 mis en cache 5 s (limite les nouvelles tentatives de génération pendant une panne ; BR6.11 à corriger)
- C. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Reliability] Que répond une lecture qui trouve le cache vide et un verrou de génération actif ?

Contexte : au premier visiteur, la génération peut durer jusqu'à 25 s alors que le site n'attend que 10 s ; un second visiteur pendant ce temps trouve le verrou posé (BR6.9).

- A. 503 immédiat avec `Retry-After: 5` ; le site réessaie une fois (simple, aucune attente dans la fonction)
- B. La fonction attend jusqu'à 10 s en relisant le cache chaque seconde, puis répond 200 ou 503 (meilleure chance d'afficher le texte, mais occupe la fonction)
- C. Not yet defined
- X. Other (please specify)

[Answer]: A
