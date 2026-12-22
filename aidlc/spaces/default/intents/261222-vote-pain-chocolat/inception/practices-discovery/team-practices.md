# Pratiques d'équipe (affirmées)

## Way of Working

- **Integration branch**: main [Q1]
- **Changes reach main**: by pull request [Q1]
- Nous développons en trunk-based : `main` est la seule branche d'intégration et chaque changement y arrive après une revue par pull request [Q1]
- Nous fusionnons les Bolts en squash, selon le défaut du framework [assumption]

## Walking Skeleton

- Nous construisons d'abord une tranche fine de bout en bout (page statique via CloudFront → API Gateway → Lambda → DynamoDB) avant les fonctionnalités (carte, argument Bedrock) [Q2]
- Le scope `mvp` et le délai court vont dans ce sens [scope]

## Testing Posture

- **Methodology**: tdd [Q3]
- **Ordering**: write a failing test for each behaviour before implementing it, then implement to green. [Q3]
- **Methodology evidence**: l'équipe a choisi d'écrire les tests avant le code [Q3]
- Nous respectons un plancher de couverture de lignes de 80 %, exécuté en CI avant fusion [scope]
- Nous testons la Lambda TypeScript avec Bedrock et DynamoDB simulés, et passons un test de fumée après déploiement [assumption]

## Deployment

- Nous décrivons l'infrastructure en Terraform, limitée à S3, CloudFront, API Gateway, Lambda, DynamoDB et Bedrock [desc]
- Nous visons une région AWS de l'UE, à confirmer en exigences [assumption]
- Nous n'avons qu'un seul environnement, la production, et le déploiement est manuel et contrôlé [Q4]
- Retour arrière : redéploiement de la version précédente de la Lambda et du site statique [assumption]

## Code Style

- Nous écrivons les Lambdas en TypeScript sur Node.js et le site en HTML/JS statique [assumption]
- Nous imposons Prettier et ESLint pour TypeScript/JS [Q5]
- Nous formatons Terraform avec `terraform fmt` [Q5]
- Nommage camelCase idiomatique pour JS/TS [assumption]

## Sources

- [desc] Initial description : application web « Pain au chocolat ou chocolatine ? » (vote, carte de France, argumentaire IA neutre), AWS via Terraform ; services autorisés S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock.
- [scope] Workflow-selected scope: mvp
- [Q1] [Q2] [Q3] [Q4] [Q5] Réponses à l'entretien `practices-discovery-questions.md`.
- [assumption] Défauts de `aidlc/spaces/default/memory/org.md` pour les points non couverts par l'entretien.

## Assumptions & Open Questions

- [assumption] Les slugs amont (code-structure, technology-stack, dependencies, code-quality-assessment, architecture, business-overview) ne sont pas applicables : projet greenfield.
- [assumption] La région UE, TypeScript/Node.js, le site statique HTML/JS et la stratégie de simulation des tests sont des suggestions du lead, non de la description ni de l'entretien.
