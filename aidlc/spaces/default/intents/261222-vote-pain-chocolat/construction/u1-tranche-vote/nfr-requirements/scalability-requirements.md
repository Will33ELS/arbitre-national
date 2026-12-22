# Exigences de montée en charge — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `nfr-requirements-questions.md`.
- Amont : `requirements`, `rules`, `functional-spec`, `contract-summary`.

## Exigences

- **NFR1.1** L'application supporte quelques centaines de visiteurs par jour sans dégradation ; la charge de référence est de 500 votes par jour. `requirements` [assumption]
- **NFR1.2** DynamoDB est en mode à la demande, sans capacité à dimensionner. [Q2]
- **NFR1.3** Lambda monte en charge automatiquement, sans concurrence réservée ; la limite de débit de `u4-durcissement` (5 requêtes par seconde, pointes à 10) borne la charge maximale. [Q2] `requirements`
- **NFR1.4** La croissance des données est bornée : une ligne par département, soit 101 lignes au plus, quel que soit le nombre de votes (BR1.7). `rules`
- **NFR1.5** Les votes simultanés sur un même département sont additionnés sans perte grâce à l'incrément atomique (BR1.4). `rules` [Q2]

## Assumptions & Open Questions

- [assumption] La charge de référence de 500 votes par jour est une borne haute proposée pour « quelques centaines de visiteurs ».
- Question ouverte : None.
