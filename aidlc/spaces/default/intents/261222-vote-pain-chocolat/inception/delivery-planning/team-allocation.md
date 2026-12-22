# Allocation des équipes

Un Bolt est une passe de construction sur une partie du travail ; une mob est le groupe (ici un agent d'IA) qui la construit.

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q4] : `delivery-planning-questions.md`.
- Amont : `requirements`, `stories`, `mockups`, `components`, `unit-of-work`, `unit-of-work-dependency`, `unit-of-work-story-map`, `contract-summary`, `team-practices`.

## Affectation

La formation d'équipe n'a pas été exécutée (plan `mvp`) : l'agent `aidlc-developer-agent` (IA) construit tous les Bolts. [scope]

| Bolt | Mob | Mode |
|---|---|---|
| B1 | aidlc-developer-agent | Seul, en premier |
| B2 | aidlc-developer-agent | En parallèle de B3 |
| B3 | aidlc-developer-agent | En parallèle de B2 |
| B4 | aidlc-developer-agent | Après B2 et B3 |

- Chaque Bolt passe par une pull request vers `main`, fusion par squash. `team-practices`
- B2 et B3 sont en parallèle : les conflits éventuels (page d'accueil, Terraform) sont réglés à la fusion. [Q4] `unit-of-work-dependency`

## Assumptions & Open Questions

- [assumption] Une seule équipe : pas de tableau de programme multi-équipes.
- Question ouverte : None.
