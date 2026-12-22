# Décisions de pile technique — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `nfr-requirements-questions.md`.
- Amont : `requirements`, `rules`, `functional-spec`, `contract-summary`.

## Décisions

- **NFR8.1** Le code est écrit en TypeScript sur Node.js, développé en TDD, avec 80 % de couverture de lignes exécutée en CI avant fusion. `requirements` [scope]
- **NFR8.2** Prettier, ESLint et `terraform fmt` sont appliqués avant fusion. `team-practices`
- **NFR5.5** Fonctions : AWS Lambda (Node.js, 256 Mo, délai 5 s) derrière Amazon API Gateway (`POST /votes`, `GET /resultats`). [Q2] `contract-summary`
- **NFR5.6** Stockage : Amazon DynamoDB en mode à la demande, une ligne par département, clé `codeDepartement`, récupération à un instant donné activée. `rules` [Q2] [Q3]
- **NFR5.7** Région : `eu-west-3` (Paris). Bedrock est utilisé par `u3-argumentaire` ; sa disponibilité dans cette région reste à confirmer. [Q1] [assumption]
- **NFR5.8** Infrastructure décrite en Terraform, limitée à S3, CloudFront, API Gateway, Lambda, DynamoDB et Bedrock, hors CloudWatch Logs implicite (NFR4.6). [desc]
- **NFR4.6** Journalisation : Amazon CloudWatch Logs, puits implicite de Lambda et d'API Gateway (exception validée au gate), conservation de 14 jours. [Q4] [assumption]

## Assumptions & Open Questions

- [assumption] Node.js est la version LTS disponible sur Lambda au moment de la génération du code.
- Question ouverte : la disponibilité des modèles Bedrock en `eu-west-3` est à vérifier par `u3-argumentaire` ; elle n'affecte pas u1.
