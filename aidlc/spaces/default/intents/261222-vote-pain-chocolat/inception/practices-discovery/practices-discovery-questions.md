# Practices Discovery — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Way of Working] Comment les changements arrivent-ils sur la branche principale `main` ?

Contexte : le projet n'a pas encore de dépôt git ; cela fixe la façon de travailler au quotidien.

- A. Par pull request (une revue avant chaque fusion)
- B. Par push direct sur `main` (plus rapide pour un projet solo)
- C. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Walking Skeleton] Construire d'abord une tranche fine de bout en bout ? Un « walking skeleton » est une version minimale qui fonctionne de bout en bout, construite en premier pour prouver que les pièces s'assemblent avant d'ajouter les vraies fonctionnalités.

Contexte : ici, ce serait par exemple page statique → API → Lambda → DynamoDB.

- A. Oui, construire cette tranche en premier
- B. Non, construire les fonctionnalités directement
- C. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Testing] Quand écrire les tests par rapport au code ?

Contexte : la valeur par défaut est d'écrire chaque couche, puis ses tests ; le scope `mvp` ajoute un plancher de 80 % de couverture.

- A. Après le code, couche par couche (test-after, défaut)
- B. Avant le code (TDD : tests d'abord)
- C. Scénarios d'abord, tests unitaires après (mixte)
- D. Not yet defined
- X. Other (please specify)

[Answer]: B

## Q4. [Deployment] Combien d'environnements AWS et quelle validation avant la production ?

Contexte : budget minimal et délai court ; compte AWS existant.

- A. Un seul environnement (production), déploiement manuel contrôlé
- B. Un seul environnement, déploiement automatique à chaque fusion sur `main`
- C. Deux environnements (staging puis production avec approbation manuelle)
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q5. [Code Style] Quels outils de qualité de code imposer ?

Contexte : TypeScript/Node.js pour les Lambdas, HTML/JS statique pour le site, Terraform pour l'infrastructure.

- A. Prettier + ESLint pour TypeScript/JS et `terraform fmt` pour Terraform
- B. Seulement Prettier et `terraform fmt`, sans linter
- C. Not yet defined
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
