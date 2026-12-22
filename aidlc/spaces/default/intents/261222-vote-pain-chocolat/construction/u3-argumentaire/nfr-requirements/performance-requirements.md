# Exigences de performance — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `nfr-requirements-questions.md`.
- Amont : `requirements`, `rules`, `functional-spec`, `contract-summary`.

## Exigences

- **NFR1.1** La fonction d'argumentaire dispose de 256 Mo et d'un délai maximal de 25 secondes, sans concurrence réservée (BR6.17). [Q2] `rules`
- **NFR1.2** La lecture d'un argumentaire déjà en cache ne fait aucun appel à Bedrock : une seule lecture de table, réponse visée sous 1 seconde dans 95 % des cas hors démarrage à froid. [assumption] `rules`
- **NFR1.3** La première génération (cache vide) est bornée par le budget de 25 secondes : 10 secondes par appel Bedrock, une nouvelle tentative seulement s'il reste au moins 10 secondes (BR6.5, BR6.17). `rules`
- **NFR1.4** La réponse `GET /argumentaire` peut être mise en cache par CloudFront jusqu'à 60 secondes ; une réponse 503 n'est pas mise en cache plus de 5 secondes (BR6.11, contrat C3). `contract-summary` [assumption]
- **NFR1.5** Le site attend la réponse pendant 10 secondes avant d'afficher « indisponible » ; une première génération plus longue peut donc afficher l'indisponibilité au premier visiteur, risque accepté. `rules` [assumption]

## Assumptions & Open Questions

- [assumption] Les seuils de NFR1.2 et NFR1.5 sont proposés, non fournis par l'humain.
- Question ouverte : None.
