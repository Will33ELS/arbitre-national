# Personas

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] Une seule persona : le visiteur.
- Amont : `requirements`, `team-practices`.

## Persona 1 — Camille, la visiteuse

- **Rôle** : visiteuse anonyme, sans compte. [scope]
- **Objectifs** : donner son camp (pain au chocolat ou chocolatine), voir où se situe son département sur la carte, lire un argumentaire neutre. [desc]
- **Frustrations** : devoir créer un compte, ne pas voir l'effet de son vote, un argumentaire qui prend parti. [assumption]
- **Contexte d'usage** : surtout sur mobile, au fil d'une discussion entre amis ou collègues. [assumption]
- **Priorité** : unique persona, donc priorité 1. [Q1]

## Relations entre personas

- Aucune autre persona. La régénération manuelle de l'argumentaire (FR3.2) est une opération technique de l'équipe, sans persona propre ni interface visiteur. [Q1]

## Assumptions & Open Questions

- [assumption] Le prénom et le contexte d'usage de Camille sont illustratifs ; ils sont tirés des maquettes (mobile d'abord) et non d'une étude d'utilisateurs.
- Question ouverte : l'opération de régénération manuelle sera précisée à l'étape de conception (conception fonctionnelle et de l'infrastructure).
