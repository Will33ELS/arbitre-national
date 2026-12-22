# Exigences d'observabilité — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `nfr-requirements-questions.md`.
- Amont : `requirements`, `rules`, `functional-spec`, `contract-summary`.

## Exigences

- **NFR4.1** La fonction journalise chaque génération (réussie, refusée par le contrôle, échec Bedrock, nouvelle tentative) avec sa durée, sans le texte de la demande au modèle ni aucune donnée personnelle (BR6.13, BR6.14). `requirements` `rules`
- **NFR4.2** Chaque refus de la route d'administration est journalisé sans la clé reçue (BR6.8). `rules`
- **NFR4.3** Les journaux sont écrits dans Amazon CloudWatch Logs, puits implicite de Lambda (exception déjà soumise à confirmation avec u1), et conservés 14 jours, comme u1. `requirements` [assumption]
- **NFR4.4** Aucune alarme ni tableau de bord n'est requis dans cette version. `requirements`

## Assumptions & Open Questions

- [assumption] La conservation de 14 jours reprend la décision de u1 (Q4 de ses exigences), non reposée ici.
- Question ouverte : None.
