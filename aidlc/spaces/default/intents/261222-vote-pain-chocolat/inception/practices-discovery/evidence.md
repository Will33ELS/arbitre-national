# Évidences (version finale)

## Inspecté

- `aidlc/spaces/default/memory/org.md` : défauts du framework lus comme suggestions, non comme faits [assumption]
- Description du projet : application « Pain au chocolat ou chocolatine ? » (vote, carte de France, argumentaire IA neutre), AWS via Terraform avec S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock [desc]
- Scope `mvp` : plancher de couverture de 80 % [scope]
- Entretien `practices-discovery-questions.md`, complété et confirmé (« Looks correct ») [Q1]

## Non inspecté

- Aucun dépôt git, historique ni configuration CI : projet greenfield [assumption]
- Les artefacts amont (code-structure, technology-stack, dependencies, code-quality-assessment, architecture, business-overview) ne sont pas applicables : greenfield [assumption]
- Aucun agent de support : le lead a travaillé seul [assumption]

## Décisions d'entretien

- Q1 : les changements arrivent sur `main` par pull request [Q1]
- Q2 : construire d'abord un walking skeleton de bout en bout [Q2]
- Q3 : TDD, tests avant le code, avec le plancher de 80 % de couverture de lignes du scope `mvp` [Q3]
- Q4 : un seul environnement de production, déploiement manuel contrôlé [Q4]
- Q5 : Prettier + ESLint pour TS/JS, `terraform fmt` pour Terraform [Q5]

## Incertitudes non résolues

- Région AWS de l'UE : suggestion du lead, non confirmée [assumption]
- TypeScript/Node.js et site statique HTML/JS : choix techniques non déclarés par l'humain [assumption]
- Procédure de retour arrière et simulation de Bedrock/DynamoDB dans les tests : suggestions du lead [assumption]

## Sources

- [desc] Initial description du projet
- [scope] Workflow-selected scope: mvp
- [Q1] [Q2] [Q3] [Q4] [Q5] Réponses à l'entretien
- [assumption] Défauts de `org.md`

## Assumptions & Open Questions

- [assumption] Les points listés sous « Incertitudes non résolues » sont à confirmer lors des stages d'exigences et de conception.
