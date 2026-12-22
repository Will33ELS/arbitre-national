# Exigences de sécurité — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `nfr-requirements-questions.md`.
- Amont : `requirements`, `rules`, `functional-spec`, `contract-summary`.

## Exigences

- **NFR3.1** L'API valide strictement chaque requête de vote : camp, code de département et corps (JSON exact, 1 Ko maximum) ; tout écart est refusé en HTTP 400 `donnees_invalides` sans écriture (BR1.1, BR1.2, BR1.3). `requirements` `rules`
- **NFR3.2** Le refus HTTP 429 à 5 requêtes par seconde avec pointes à 10 est livré par `u4-durcissement` ; u1 ne le contourne pas et le site gère déjà la réponse 429 (BR2.6). `requirements` `rules`
- **NFR3.3** Le contrôle côté navigateur (un vote par navigateur) reste contournable ; le risque est accepté pour cette version (BR2.5, BR2.8). `requirements` `rules`
- **NFR3.4** Le rôle IAM de la Lambda de vote n'autorise que l'écriture et la lecture sur la table des compteurs et l'écriture de ses journaux (moindre privilège). [assumption]
- **NFR3.5** L'API est publique et sans authentification : le vote est anonyme. `requirements` [desc]
- **NFR5.1** Aucune donnée personnelle n'est conservée : seuls le camp, le département et l'horodatage de mise à jour le sont (BR1.4). `requirements` `rules`
- **NFR5.2** Les fonctions, l'API et la table sont déployées dans la région `eu-west-3` (Paris), donc dans l'Union européenne. [Q1] `requirements`
- **NFR5.3** Les services utilisés se limitent à S3, CloudFront, API Gateway, Lambda, DynamoDB et Bedrock, décrits en Terraform. [desc]
- **NFR5.4** Les données sont chiffrées au repos (DynamoDB, clé gérée par AWS) et en transit (HTTPS uniquement). [assumption]

## Assumptions & Open Questions

- [assumption] Les points NFR3.4 et NFR5.4 sont des pratiques de base proposées, non demandées explicitement par l'humain.
- Question ouverte : None.
