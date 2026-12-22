# Règles découvertes (affirmées)

## Mandated

- ALWAYS limit AWS services to S3, CloudFront, API Gateway, Lambda, DynamoDB and Bedrock [desc]
- ALWAYS describe infrastructure with Terraform [desc]

## Forbidden

None.

## Sources

- [desc] Initial description : « Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock ».
- [scope] Workflow-selected scope: mvp

## Assumptions & Open Questions

- [assumption] Les slugs amont (code-structure, technology-stack, dependencies, code-quality-assessment, architecture, business-overview) ne sont pas applicables : projet greenfield.
- [assumption] Aucune autre contrainte dure n'a été énoncée par l'humain ; l'hébergement UE reste une exigence à traiter ailleurs, pas une règle.
