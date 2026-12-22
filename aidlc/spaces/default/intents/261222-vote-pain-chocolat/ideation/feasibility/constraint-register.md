# Constraint Register

| ID | Contrainte | Source |
|----|------------|--------|
| C1 | Déploiement sur AWS avec Terraform. | [desc] |
| C2 | Seuls services autorisés : S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock. | [desc] |
| C3 | Pas de comptes utilisateurs ni d'authentification en première version. | [Q6] |
| C4 | Fonctions en TypeScript/Node.js, site statique HTML/JavaScript. | [Q3] |
| C5 | Département choisi manuellement (liste ou carte), sans géolocalisation. | [Q2] |
| C6 | Budget AWS minimal et délai court. | [Q6] |
| C7 | Hébergement dans l'Union européenne souhaité ; aucune donnée personnelle conservée. | [Q5] |
| C8 | Bedrock doit être activé sur le compte AWS existant avant de l'utiliser. | [Q4] |
| C9 | Plan du workflow : `mvp`. | [scope] |

## Assumptions & Open Questions

None.
