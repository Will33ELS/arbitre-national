# Exigences de performance — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `nfr-requirements-questions.md`.
- Amont : `requirements`, `rules`, `functional-spec`, `contract-summary`.

## Exigences

- **NFR6.1** Le formulaire de vote du site (BR2.x) vise WCAG 2.1 AA : utilisable au clavier et au lecteur d'écran, contraste d'au moins 4,5:1, cibles tactiles d'au moins 44 px, mobile d'abord. `requirements` [assumption]

- **NFR7.1** `POST /votes` répond en moins de 2 secondes dans 95 % des cas, mesuré côté Lambda et API Gateway par leurs métriques de durée, pour une connexion mobile de référence de 4G avec 100 ms de latence. `requirements` [Q2] [assumption]
- **NFR7.2** La fonction de vote est configurée avec 256 Mo de mémoire et un délai maximal de 5 secondes ; le site abandonne l'envoi après 10 secondes (BR2.3). [Q2] `rules`
- **NFR7.3** Le vote repose sur une seule écriture atomique DynamoDB, sans lecture préalable. `rules` [Q2]
- **NFR7.4** `GET /resultats` répond en moins de 2 secondes dans 95 % des cas avec les 101 départements, sans mise en cache (BR1.5). `requirements` `rules` [Q2]
- **NFR7.5** Le démarrage à froid de la Lambda est accepté dans la limite du seuil de 2 secondes ; aucune concurrence réservée ni préchauffage. [Q2] [assumption]

## Assumptions & Open Questions

- [assumption] Le seuil de 2 secondes (NFR7) n'a pas été fourni par l'humain à l'origine ; il est repris tel quel de `requirements`.
- Question ouverte : None.
