# Exigences de capacité — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `nfr-requirements-questions.md`.
- Amont : `requirements`, `rules`, `functional-spec`, `contract-summary`.

## Exigences

- **NFR1.6** Le service supporte quelques centaines de visiteurs par jour : une lecture de table par visite au plus, et l'essentiel des lectures est absorbé par le cache CloudFront de 60 secondes. `requirements` `contract-summary`
- **NFR1.7** La table de l'argumentaire est en DynamoDB à la demande ; elle ne contient qu'une ligne d'argumentaire et au plus une ligne de verrou (BR6.9). `rules`
- **NFR1.8** Au plus une génération Bedrock s'exécute à la fois, grâce au verrou ; le nombre d'appels au modèle ne dépend donc pas du nombre de visiteurs. `rules`

## Assumptions & Open Questions

- [assumption] Aucune concurrence réservée n'est configurée ; le quota de concurrence du compte suffit pour ce volume.
- Question ouverte : None.
