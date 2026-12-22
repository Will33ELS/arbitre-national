# User Stories — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Product] Quelles personas faut-il décrire ?

Contexte : le périmètre ne prévoit ni compte ni administration, mais la régénération manuelle de l'argumentaire suppose une personne qui la déclenche.

- A. Une seule : le visiteur (il vote, consulte la carte, lit l'argumentaire)
- B. Deux : le visiteur et l'administrateur (qui régénère l'argumentaire)
- C. Trois : le visiteur curieux (lecture seule), le visiteur votant et l'administrateur
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Product] Comment découper les stories ?

Contexte : les stories doivent être des tranches verticales, testables séparément.

- A. Par fonctionnalité (vote, carte, argumentaire, déploiement)
- B. Par parcours visiteur (arriver, voter, voir le résultat, lire l'argumentaire)
- C. Par fonctionnalité, avec une story de socle bout en bout en premier (tranche fine)
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Product] Quelle granularité pour les stories ?

Contexte : un grain plus fin donne plus de stories à tester ; un grain plus gros en donne moins.

- A. Fine : une story par comportement (par exemple « déjà voté », « égalité », « erreur d'envoi »)
- B. Moyenne : une story par fonctionnalité avec les cas limites en critères d'acceptation
- C. Grosse : une story par fonctionnalité principale
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q4. [Product] Comment prioriser les stories ?

Contexte : la priorité MoSCoW informe la planification de livraison (le périmètre du MVP y est décidé).

- A. Vote, carte et déploiement en Must Have ; argumentaire IA en Should Have
- B. Vote, carte, argumentaire et déploiement tous en Must Have
- C. Laisser le produit proposer, vous validez au point d'approbation
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
