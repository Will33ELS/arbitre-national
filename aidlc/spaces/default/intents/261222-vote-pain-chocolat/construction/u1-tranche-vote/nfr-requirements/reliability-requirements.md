# Exigences de fiabilité — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `nfr-requirements-questions.md`.
- Amont : `requirements`, `rules`, `functional-spec`, `contract-summary`.

## Exigences

- **NFR2.1** Une lecture des résultats effectuée après un vote confirmé inclut ce vote : la lecture DynamoDB est fortement cohérente et n'est jamais mise en cache (BR1.5). `requirements` `rules`
- **NFR2.2** La récupération à un instant donné est activée sur la table des compteurs afin de pouvoir restaurer les résultats après une erreur. [Q3]
- **NFR2.3** Une écriture en échec renvoie HTTP 500 `erreur_interne` et ne compte aucun vote ; une lecture en échec renvoie HTTP 500 `erreur_interne` (BR1.4, BR1.7). `rules`
- **NFR1.6** La disponibilité visée pour l'API de vote et de résultats est de 99,9 % par mois, soit environ 43 minutes d'indisponibilité tolérée. [Q3]
- **NFR1.7** Il n'y a pas de plan de reprise multirégion ni d'environnement de secours ; un seul environnement de production. [Q3] [assumption]
- **NFR1.8** Le site ne réessaie pas automatiquement : l'utilisateur relance (BR2.3), ce qui évite les doubles comptes automatiques. `rules`

## Assumptions & Open Questions

- [assumption] L'objectif de 99,9 % s'appuie sur les engagements des services managés AWS ; il n'est pas mesuré par une sonde dans cette version (aucune alarme requise, voir NFR4).
- Question ouverte : None.
