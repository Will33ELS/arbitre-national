# Carte des dépendances extérieures

Un Bolt est une passe de construction sur une partie du travail.

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q5] : `delivery-planning-questions.md`.
- Amont : `requirements`, `stories`, `mockups`, `components`, `unit-of-work`, `unit-of-work-dependency`, `unit-of-work-story-map`, `contract-summary`, `team-practices`.

## Décision

Aucune dépendance extérieure n'est suivie formellement. [Q5] Trois points restent signalés pour mémoire, sans propriétaire, délai ni repli planifié.

## Points d'attention

| Point | Bolt concerné | Remarque |
|---|---|---|
| Activation de Bedrock sur le compte AWS | B3 | Non activé à ce jour. `requirements` |
| Licence du fond de carte SVG | B2 | À valider. [assumption] |
| Liste des départements d'outre-mer | B1 | Question ouverte du contrat. `contract-summary` |

## Assumptions & Open Questions

- [assumption] Ces points peuvent bloquer un Bolt s'ils ne sont pas réglés ; l'équipe a choisi de ne pas les suivre. [Q5]
- Question ouverte : None.
