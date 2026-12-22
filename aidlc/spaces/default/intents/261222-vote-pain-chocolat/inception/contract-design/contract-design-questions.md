# Contract Design — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Architecture] Forme de l'API publique

Contexte : le site (navigateur) appelle l'API pour voter (U1), lire les résultats (U1, consommés par U2) et lire l'argumentaire (U3). Une seule API Gateway est prévue (un seul déploiement Terraform).

- A. Une seule API REST/JSON derrière API Gateway et CloudFront (même domaine), décrite par un seul document OpenAPI
- B. Une API REST par unité, chacune avec son propre document OpenAPI
- C. GraphQL
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Architecture] Propriété des contrats

Contexte : U1 porte le socle, U2 consomme les résultats, U3 expose l'argumentaire. U2 et U3 sont développées en parallèle.

- A. Chaque unité fournisseuse possède ses routes dans le document OpenAPI commun (U1 : vote et résultats, U3 : argumentaire) ; U1 possède le fichier
- B. U1 possède tout le document OpenAPI
- C. Le consommateur (Site) possède les contrats
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Architecture] Versionnement et changements incompatibles

Contexte : application simple, un seul consommateur (le site), déployée en une seule fois.

- A. Préfixe `/v1` dans les chemins ; seuls les changements additifs sont permis, les consommateurs ignorent les champs inconnus
- B. Pas de versionnement ; le site et l'API évoluent ensemble
- C. Versionnement par en-tête HTTP
- D. Not yet defined
- X. Other (please specify)

[Answer]: C

## Q4. [Architecture] Erreurs, délais et nouvelles tentatives

Contexte : exigences de HTTP 400 (données invalides), HTTP 429 (trop d'envois), repli de l'argumentaire sur le cache, indisponibilité à signaler sans bloquer le reste.

- A. Erreurs au format JSON commun (`code`, `message`) ; délai de 10 secondes côté site ; aucune nouvelle tentative automatique pour un vote, une nouvelle tentative pour les lectures
- B. Erreurs en texte brut, sans nouvelle tentative
- C. Nouvelles tentatives automatiques pour toutes les requêtes, vote compris
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
