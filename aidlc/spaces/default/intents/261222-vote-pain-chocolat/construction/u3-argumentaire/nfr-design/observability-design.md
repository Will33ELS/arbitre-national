# Conception de l'observabilité — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q3] : réponses de `nfr-design-questions.md`.
- Amont : `observability-requirements`, `functional-spec`, `contract-summary`.

## Conception

- **Journaux JSON (NFR4.1)** : chaque génération écrit une ligne JSON avec le niveau, le résultat (`reussie`, `refusee_controle`, `echec_bedrock`, `nouvelle_tentative`), la durée en ms et l'identifiant de requête ; ni le texte de la demande au modèle, ni le texte généré complet, ni donnée personnelle. `observability-requirements`
- **Refus d'administration (NFR4.2)** : chaque 401 écrit une ligne `non_autorise` avec l'identifiant de requête, jamais la clé reçue ni la clé attendue. `observability-requirements`
- **Puits et conservation (NFR4.3)** : CloudWatch Logs, implicite pour Lambda (exception à confirmer avec u1) ; groupes de journaux de la fonction et de l'API d'`eu-west-1` créés explicitement par Terraform avec 14 jours de conservation ; journaux d'accès de l'API sans adresse IP. `observability-requirements` [assumption]
- **Identifiant de corrélation** : l'identifiant de requête d'API Gateway est repris dans chaque ligne ; aucune trace distribuée. [assumption]
- **Mesures, alarmes, tableaux de bord (NFR4.4)** : mesures standard de Lambda et d'API Gateway seulement ; aucune alarme ni tableau de bord. `observability-requirements`

## Assumptions & Open Questions

- [assumption] La structure JSON reprend la décision de u1 (Q2 de sa conception).
- Question ouverte : None.
