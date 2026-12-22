# Décisions de pile technique — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `nfr-requirements-questions.md`.
- Amont : `requirements`, `rules`, `functional-spec`, `contract-summary`.

## Décisions

- **NFR8.1** Le code est écrit en TypeScript sur Node.js, développé en TDD, avec 80 % de couverture de lignes exécutée en CI avant fusion ; Bedrock et DynamoDB sont simulés dans les tests. `requirements` [scope]
- **NFR8.2** Prettier, ESLint et `terraform fmt` sont appliqués avant fusion. `team-practices`
- **NFR8.3** Fonction : AWS Lambda (Node.js, 256 Mo, délai 25 s) derrière Amazon API Gateway (`GET /argumentaire`, `POST /argumentaire/regeneration`). [Q2] `contract-summary`
- **NFR8.4** Modèle : Amazon Bedrock, famille Claude Haiku (Q2 de la conception fonctionnelle), appelé dans la région de la fonction. [Q1] `rules`
- **NFR8.5** Stockage : Amazon DynamoDB à la demande, table propre à l'argumentaire (une ligne de texte, une ligne de verrou), récupération à un instant donné activée. [Q4] `rules`
- **NFR8.6** Région : `eu-west-1` pour la fonction, la table et les routes de cette unité ; `eu-west-3` pour le reste. Les routes sont exposées par l'API et la distribution décrites en Terraform, avec une origine par région. [Q1]
- **NFR8.7** Infrastructure décrite en Terraform, limitée à S3, CloudFront, API Gateway, Lambda, DynamoDB et Bedrock, hors CloudWatch Logs implicite (NFR4.3). [desc]
- **NFR8.8** La clé d'administration est une variable Terraform sensible (NFR3.3). [Q3]

## Assumptions & Open Questions

- [assumption] Node.js est la version LTS disponible sur Lambda au moment de la génération du code.
- Question ouverte : la disponibilité du modèle Claude Haiku choisi dans `eu-west-1`, et son activation dans le compte AWS (prérequis sans propriétaire), sont à vérifier avant le déploiement.
- Question ouverte : une API ou deux (une par région) ? À trancher en conception d'infrastructure ; la sortie C4 de `u1` fixe aujourd'hui une seule URL d'API.
