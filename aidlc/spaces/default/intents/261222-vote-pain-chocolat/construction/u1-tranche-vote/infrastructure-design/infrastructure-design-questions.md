# Infrastructure Design — u1-tranche-vote — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Deployment] Où conserver l'état Terraform ?

Contexte : Terraform garde un fichier d'état de l'infrastructure. Seuls S3, CloudFront, API Gateway, Lambda, DynamoDB et Bedrock sont autorisés ; l'état peut donc être local ou dans un bucket S3 (avec ou sans verrou DynamoDB). Vous êtes seul sur le projet.

- A. Bucket S3 dédié, versionné et chiffré, sans verrou (un seul développeur)
- B. Bucket S3 avec une table DynamoDB de verrou
- C. État local, non versionné dans le dépôt
- D. Not yet defined
- X. Other (please specify)

[Answer]: C

## Q2. [Deployment] Quel nom de domaine pour le site ?

Contexte : Route 53 et ACM ne sont pas dans la liste des services autorisés ; un domaine personnalisé avec HTTPS les exigerait.

- A. Domaine CloudFront par défaut (`xxxx.cloudfront.net`), HTTPS inclus
- B. Domaine personnalisé géré hors AWS, avec certificat ACM (exception à la liste à valider)
- C. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [CI/CD] Comment livrer l'infrastructure et le code ?

Contexte : les pratiques de l'équipe prévoient une revue par pull request, la CI avant fusion (tests, couverture 80 %, Prettier, ESLint, `terraform fmt`) et un déploiement manuel et contrôlé en production. Il n'y a pas de dépôt Git dans le projet pour l'instant.

- A. CI sur GitHub Actions (vérifications avant fusion) ; déploiement manuel : `terraform apply` lancé par vous depuis votre poste
- B. CI sur GitHub Actions et déploiement lancé à la main depuis GitHub Actions
- C. Scripts locaux seulement, sans CI hébergée
- D. Not yet defined
- X. Other (please specify)

[Answer]: C

## Q4. [Monitoring] Quelle surveillance ajouter à l'infrastructure ?

Contexte : NFR4.4 n'exige ni alarme ni tableau de bord ; les journaux et mesures standard existent déjà. Les alarmes CloudWatch et SNS sortent de la liste des services autorisés.

- A. Aucune alarme ni tableau de bord ; consultation à la demande des journaux et des mesures
- B. Une alarme CloudWatch sur le taux d'erreurs 5xx (exception à la liste à valider)
- C. Not yet defined
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
