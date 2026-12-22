# Units Generation — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Architecture] Stratégie de découpage en unités

Contexte : cinq composants (Site, Vote, Resultats, Argumentaire, ReferentielDepartements), l'infrastructure Terraform et une pratique d'équipe « tranche fine de bout en bout d'abord ».

- A. Par fonctionnalité, avec une première unité en tranche fine (site minimal + vote + compteurs, déployés), puis carte, argumentaire
- B. Par composant : une unité par composant, plus une unité d'infrastructure
- C. Par couche : infrastructure, API, site
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Architecture] Où placer l'infrastructure Terraform ?

Contexte : chaque unité a besoin de ressources AWS (S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock).

- A. Une unité d'infrastructure de base (socle commun), puis chaque unité fonctionnelle ajoute ses propres ressources Terraform
- B. Une seule unité d'infrastructure qui porte toutes les ressources Terraform
- C. Chaque unité porte son infrastructure, sans socle commun
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Architecture] Granularité

Contexte : projet de petite taille, développé en TDD, avec des revues par pull request.

- A. Grossière : environ 4 unités
- B. Moyenne : environ 6 unités
- C. Fine : 8 unités ou plus
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q4. [Architecture] Parallélisme entre unités indépendantes

Contexte : les unités sans dépendance entre elles peuvent être construites en même temps, chacune dans sa propre copie du projet.

- A. Autoriser le parallélisme dès qu'il n'y a pas de dépendance
- B. Ordre strictement séquentiel, une unité à la fois
- C. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q5. [Architecture] Modèle de déploiement

Contexte : un seul environnement de production, déploiement manuel contrôlé (pratiques d'équipe).

- A. Un déploiement Terraform unique pour l'ensemble, appliqué manuellement
- B. Déploiement indépendant par unité (une application Terraform par unité)
- C. Hybride : socle déployé à part, unités fonctionnelles ensemble
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
