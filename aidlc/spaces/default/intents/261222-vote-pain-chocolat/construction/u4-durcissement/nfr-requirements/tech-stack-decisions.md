# Décisions de pile technique — u4-durcissement

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q5] : réponses de `nfr-requirements-questions.md`.
- Amont : `requirements`, `contract-summary`, `unit-of-work`.

## Décisions

- **NFR8.1** Le code et les tests restent en TypeScript sur Node.js, TDD, avec 80 % de couverture de lignes, Prettier, ESLint et `terraform fmt`, comme `u1` à `u3`. [scope] `team-practices`
- **NFR8.2** Limitation de débit : bloc `route_settings` du stage de l'API HTTP (`aws_apigatewayv2_stage`) décrit en Terraform, sans WAF ni plan d'usage. [Q1] [desc]
- **NFR8.3** Réponse 429 : corps par défaut d'API Gateway (les API HTTP n'offrent pas de réponse de passerelle personnalisée) ; le site se fonde sur le statut 429. [Q1 de nfr-design] `contract-summary`
- **NFR8.4** Journaux : groupes CloudWatch Logs existants, conservation 14 jours ; aucune nouvelle ressource d'observabilité (ni tableau de bord, ni alarme). [Q2] `requirements`
- **NFR8.5** État Terraform local hors du dépôt, sauvegarde manuelle avant chaque déploiement ; pas de backend S3 ni de verrou. [Q3]
- **NFR8.6** Accessibilité : bibliothèque `axe-core` en dépendance de développement, exécutée dans Vitest avec jsdom ; pas de navigateur réel (pas de Playwright). [Q4]
- **NFR8.7** Aucun nouveau service AWS : seuls S3, CloudFront, API Gateway, Lambda, DynamoDB et Bedrock sont utilisés, hors CloudWatch Logs implicite (NFR4.2). [desc]
- **NFR8.8** Pas de retour arrière formel : exercice jetable ; redéploiement depuis Git ou `terraform destroy`. [Q5b]

## Assumptions & Open Questions

- [assumption] La version de `axe-core` compatible avec jsdom est choisie à la génération du code.
- Question ouverte : None.
