# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

- **Integration branch**: main [Q1]
- **Changes reach main**: by pull request [Q1]
- Nous développons en trunk-based : `main` est la seule branche d'intégration et chaque changement y arrive après une revue par pull request [Q1]
- Nous fusionnons les Bolts en squash, selon le défaut du framework [assumption]

## Walking Skeleton

- Nous construisons d'abord une tranche fine de bout en bout (page statique via CloudFront → API Gateway → Lambda → DynamoDB) avant les fonctionnalités (carte, argument Bedrock) [Q2]
- Le scope `mvp` et le délai court vont dans ce sens [scope]

## Testing Posture

- **Methodology**: tdd
- **Methodology evidence**: [Q3]
- **Ordering**: write a failing test for each behaviour before implementing it, then implement to green. [Q3]
- **Methodology evidence**: l'équipe a choisi d'écrire les tests avant le code [Q3]
- Nous respectons un plancher de couverture de lignes de 80 %, exécuté en CI avant fusion [scope]
- Nous testons la Lambda TypeScript avec Bedrock et DynamoDB simulés, et passons un test de fumée après déploiement [assumption]

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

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

## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
