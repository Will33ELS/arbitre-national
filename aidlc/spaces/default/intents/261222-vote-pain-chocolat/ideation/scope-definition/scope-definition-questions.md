# Scope Definition — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Produit] Quel est le périmètre minimal de la première version ?

Contexte : le vote, la carte et l'argumentaire IA sont dans la description ; il s'agit de savoir ce qui est indispensable pour une première mise en ligne.

- A. Vote + carte de France par département + argumentaire IA (les trois)
- B. Vote + carte uniquement ; l'argumentaire IA vient dans un second temps
- C. Vote + argumentaire IA uniquement ; la carte vient dans un second temps
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Produit] Quel est le comportement de l'argumentaire IA ?

Contexte : cela détermine le coût Bedrock (budget minimal) et la fraîcheur du contenu.

- A. Un seul argumentaire neutre, généré une fois et mis en cache (coût minimal)
- B. Régénéré périodiquement (par exemple chaque jour), en tenant compte des résultats du vote
- C. Généré à la demande à chaque visite
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Produit] Que montre la carte, en plus des votes ?

Contexte : cela fixe le niveau de détail de la carte dans la première version.

- A. Pour chaque département, le camp majoritaire (couleur) et les pourcentages au survol
- B. Seulement le camp majoritaire par département, sans pourcentages
- C. Un résultat national global en plus de la carte
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q4. [Produit] Quels éléments sont explicitement hors de la première version ?

Contexte : cela évite que le périmètre grossisse ; les comptes et l'authentification sont déjà exclus.

- A. Partage sur les réseaux sociaux, classements et statistiques avancées exclus
- B. Partage sur les réseaux sociaux inclus, le reste exclu
- C. Rien d'autre à exclure
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q5. [Pilotage] Quel ordre de réalisation privilégier ?

Contexte : le délai est court ; l'ordre aide à décider ce qui est livré en premier.

- A. Risque d'abord (par exemple Bedrock, qui n'est pas encore activé)
- B. Valeur d'abord (le vote et la carte, qui sont au cœur de l'application)
- C. Dépendances d'abord (socle Terraform, puis API, puis site)
- D. Not yet defined
- X. Other (please specify)

[Answer]: B

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
