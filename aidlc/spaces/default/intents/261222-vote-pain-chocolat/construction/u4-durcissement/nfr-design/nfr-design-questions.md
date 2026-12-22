# NFR Design — u4-durcissement — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `security-requirements` (NFR3, NFR4, NFR5, NFR6, NFR8.9, NFR8.10), `tech-stack-decisions`, `contract-summary` (réponse 429, sorties C4).
- Constat sur le Terraform existant : les deux API sont des API HTTP (`aws_apigatewayv2_*`) ; `u1` et `u3` créent déjà des journaux d'accès API Gateway sans adresse IP (`/aws/apigateway/<projet>-acces`, 14 jours). La limite de la route d'administration est déjà posée par `route_settings` sur le stage de l'API de l'argumentaire.
- Cette unité est de type `packaging` : seul `security-design.md` est produit (avec `traceability.json`).

## Q1. [Security] Comment traiter le corps de la réponse 429 ?

Contexte : NFR3.3 prévoit une réponse de passerelle personnalisée au format `Erreur` (code `trop_de_requetes`). Or les API HTTP d'API Gateway ne permettent pas de personnaliser leurs réponses de passerelle (cette possibilité n'existe que pour les API REST) : le refus renvoie le corps par défaut `{"message":"Too Many Requests"}`. Le site (`site/vote.js`) ne lit que le statut HTTP 429 pour afficher son message, et il appelle l'API par la même origine via CloudFront, sans CORS. Passer aux API REST obligerait à reprendre le Terraform de `u1` et `u3`.

- A. Garder les API HTTP : le refus 429 garde le corps par défaut d'API Gateway ; le site se fie au statut 429 ; l'écart avec `contract-summary` (corps `Erreur`) est consigné et NFR3.3 est corrigée en conséquence
- B. Migrer les deux API vers des API REST pour disposer de la réponse de passerelle personnalisée au format `Erreur`
- C. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Quality] Comment vérifier les contrôles Terraform (limite de débit, journaux) ?

Contexte : NFR8.9 exige un test du Terraform pour la limite de 5 requêtes par seconde (pointes à 10). `u3-argumentaire` a déjà testé son Terraform par des tests Vitest qui lisent les fichiers `.tf` ; `terraform validate` tourne déjà dans `scripts/verifier.sh`. Aucun déploiement réel n'a lieu pendant la construction.

- A. Tests Vitest qui lisent le `.tf` (même approche que `u3`) pour vérifier valeurs et routes, en plus de `terraform validate`
- B. Uniquement `terraform validate` et `terraform fmt -check`, sans test dédié
- C. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Reliability] Sous quelle forme livrer le test de fumée après déploiement (NFR8.10) ?

Contexte : le test de fumée vérifie un vote, la lecture des résultats et celle de l'argumentaire sur l'URL CloudFront déployée. Il ne peut pas tourner pendant la construction, car aucun déploiement n'a lieu ; il est lancé à la main après `terraform apply`.

- A. Script shell `scripts/test-fumee.sh` fondé sur `curl`, prenant l'URL CloudFront en argument (sortie de Terraform), documenté dans la procédure de déploiement
- B. Liste de commandes `curl` dans la documentation seulement, sans script
- C. Not yet defined
- X. Other (please specify)

[Answer]: A
