# User Stories Assessment

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `requirements`, `team-practices`.

## Decision

**Execute.** [scope]

## Rationale

- L'application est entièrement tournée vers l'utilisateur : vote, carte et argumentaire. [desc]
- Les cas limites visibles (déjà voté, égalité, IA indisponible, erreur d'envoi) sont nombreux et se prêtent à des critères d'acceptation testables, ce qui sert la pratique TDD affirmée dans `team-practices`. [scope]
- Les stories donnent aux étapes de conception un point d'ancrage testable pour les exigences de `requirements`. [assumption]

## Factors considered

- **Type de projet** : application web, nouveau projet (greenfield). [scope]
- **Personas** : une seule, le visiteur. [Q1]
- **Complexité** : faible à moyenne ; la logique métier se limite à la majorité par département et à la gestion du cache de l'argumentaire. [assumption]

## Where stories add the most value

- Le comportement de la carte (égalité, absence de vote, encarts). [scope]
- Les états de l'argumentaire IA (disponible, indisponible, en cache). [assumption]
- Les erreurs du vote (déjà voté, refus de l'API, échec d'envoi). [assumption]

## Approach

- Découpage par fonctionnalité, une story par comportement. [Q2] [Q3]
- Priorités MoSCoW : vote, carte et déploiement en Must Have, argumentaire IA en Should Have. [Q4]

## Assumptions & Open Questions

- [assumption] La complexité est jugée faible à moyenne sans mesure formelle.
- Question ouverte : le périmètre exact du MVP sera décidé à l'étape de planification de la livraison.
