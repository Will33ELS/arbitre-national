# Domain Design — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Architecture] Quels blocs logiques distinguer ?

Contexte : un composant est du code que vous écrivez, pas de l'infrastructure. Le site statique, le vote, la lecture des résultats et l'argumentaire sont les candidats. Le déploiement (une ou plusieurs Lambdas) sera décidé à l'étape suivante.

- A. Quatre composants : Site (interface), Vote, Résultats, Argumentaire
- B. Trois composants : Site, Vote et Résultats fusionnés (« Scrutin »), Argumentaire
- C. Deux composants : Site et API (vote, résultats et argumentaire ensemble)
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Architecture] Que stocke-t-on pour les votes ?

Contexte : le périmètre ne conserve aucune donnée personnelle (NFR5) et exige une lecture cohérente après un vote (NFR2).

- A. Un compteur par département et par camp (entité Résultat par département), incrémenté à chaque vote
- B. Un enregistrement par vote (entité Vote), agrégé à la lecture
- C. Les deux : enregistrement par vote et compteurs par département
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Architecture] Où vit l'argumentaire en cache ?

Contexte : il est généré une fois, jamais régénéré automatiquement, relu par tous les visiteurs, et remplacé à la demande de l'équipe.

- A. Entité Argumentaire possédée par le composant Argumentaire (stockée en base)
- B. Document statique publié avec le site, remplacé lors d'une régénération
- C. Entité possédée par le composant Résultats, qui le sert avec les chiffres
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q4. [Architecture] Qui possède la liste des départements ?

Contexte : le vote valide le département (HTTP 400 si invalide) et la carte, le sélecteur et le tableau l'utilisent aussi.

- A. Un composant Référentiel des départements, partagé et en lecture seule, utilisé par Vote, Résultats et Site
- B. Possédée par Vote ; les autres composants la reçoivent de lui
- C. Dupliquée côté Site et côté Vote, sans composant dédié
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
