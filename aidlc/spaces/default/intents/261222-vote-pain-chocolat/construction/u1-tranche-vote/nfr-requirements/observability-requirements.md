# Exigences d'observabilité — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `nfr-requirements-questions.md`.
- Amont : `requirements`, `rules`, `functional-spec`, `contract-summary`.

## Exigences

- **NFR4.1** Les Lambdas de vote et de lecture des résultats écrivent des journaux de base : un journal par appel (résultat et durée) et un journal par erreur (BR3.1). `requirements` `rules`
- **NFR4.2** Les journaux de Lambda et d'API Gateway sont conservés 14 jours. Ils sont écrits dans Amazon CloudWatch Logs, puits de journaux implicite de ces deux services et seule exception à la liste des services autorisés. [Q4] [assumption]
- **NFR4.3** Les journaux ne contiennent aucune donnée personnelle : ni adresse IP, ni identifiant du visiteur, ni camp rattaché à une personne. `requirements` `rules`
- **NFR4.4** Aucune alarme ni aucun tableau de bord ne sont requis pour cette version. `requirements`
- **NFR4.5** Les journaux d'accès d'API Gateway ne consignent pas l'adresse IP de l'appelant. [assumption] `requirements`

## Assumptions & Open Questions

- [assumption] NFR4.5 prolonge NFR5 aux journaux d'accès de l'API.
- Question ouverte : None.
