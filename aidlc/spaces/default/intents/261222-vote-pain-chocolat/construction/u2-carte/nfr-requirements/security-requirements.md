# Exigences de sécurité — u2-carte

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q3] : réponses de `nfr-requirements-questions.md`.
- Amont : `requirements`, `functional-spec`, `contract-summary`.

## Exigences

- **NFR3.1** Tout texte venant de l'API (noms, pourcentages, camp) est écrit dans la page comme du texte simple, jamais comme du HTML. [Q3]
- **NFR3.2** CloudFront pose une politique de sécurité de contenu stricte : scripts et styles du même domaine uniquement. [Q3]
- **NFR3.3** Le site n'appelle que les routes `/api/*` du même domaine ; aucune ressource tierce n'est chargée à l'exécution (le fond de carte est un fichier du site). `functional-spec` [assumption]
- **NFR5.1** Aucune donnée personnelle n'est lue ni conservée par la carte ; elle n'affiche que des totaux par département. `requirements`
- **NFR5.2** Le site est servi en HTTPS uniquement. `requirements` [assumption]

## Assumptions & Open Questions

- [assumption] NFR3.3 et NFR5.2 sont des pratiques de base proposées, non demandées explicitement par l'humain.
- Question ouverte : None.
