# Intent Statement — Pain au chocolat ou chocolatine ?

## Problem Statement

- Le débat « pain au chocolat ou chocolatine ? » est un sujet populaire en France ; l'application propose d'en faire un vote ludique et viral. [desc] [Q1]
- L'application permet de voter, d'afficher une carte de France des votes et de présenter un argumentaire généré par IA. [desc]
- L'argumentaire IA est neutre : il présente les deux camps de façon équilibrée, sans prendre parti. [Q5]

## Target Customer

- Le grand public francophone, des visiteurs anonymes. [Q2]

## Success Metrics

- La carte de France est correctement alimentée par les votes enregistrés. [Q3]
- La carte s'affiche par département. [Q4]

## Initiative Trigger

- Apprentissage ou démonstration technique AWS et Terraform. [Q8]

## Initial Scope Signal

- Plan choisi pour le workflow : `mvp` (workflow-selected). [scope]
- Hors de cette première version : comptes utilisateurs et authentification. [Q6]
- Contrainte de déploiement : AWS avec Terraform, avec pour seuls services autorisés S3, CloudFront, API Gateway, Lambda, DynamoDB et Bedrock. [desc]

## Assumptions & Open Questions

None.
