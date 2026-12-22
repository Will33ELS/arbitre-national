# Exigences de fiabilité — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `nfr-requirements-questions.md`.
- Amont : `requirements`, `rules`, `functional-spec`, `contract-summary`.

## Exigences

- **NFR1.9** La disponibilité visée pour la lecture de l'argumentaire est de 99,5 % par mois, sans plan de reprise ni environnement de secours. [Q4] [assumption]
- **NFR1.10** La récupération à un instant donné est activée sur la table de l'argumentaire. [Q4]
- **NFR2.1** Une génération échouée ou refusée par le contrôle ne modifie jamais le texte en cache ; une lecture reçoit 503 `argumentaire_indisponible` seulement si le cache est vide, et le reste du site reste utilisable (BR6.6). `rules`
- **NFR2.2** Un verrou de génération expire après 30 secondes, plus que le délai de 25 secondes de la fonction, pour qu'un plantage ne bloque pas la génération suivante (BR6.9). `rules`
- **NFR2.3** Le remplacement du texte est atomique : une lecture voit l'ancien ou le nouveau texte, jamais un état partiel (BR6.10). `rules`
- **NFR2.4** Un appel Bedrock échoué n'est réessayé qu'une fois et seulement si le budget de temps le permet (BR6.5, BR6.17). `rules`

## Assumptions & Open Questions

- [assumption] L'objectif de 99,5 % s'appuie sur les engagements des services managés AWS ; il n'est pas mesuré par une sonde (aucune alarme requise, voir NFR4).
- Question ouverte : None.
