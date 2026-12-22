# Conception de l'observabilité — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `nfr-design-questions.md`.
- Amont : `observability-requirements`, `tech-stack-decisions`, `functional-spec`, `contract-summary`.

## Conception

- **Journaux structurés (NFR4.1)** : chaque Lambda écrit une ligne JSON par appel avec `niveau`, `resultat` (code HTTP), `dureeMs` et `idRequete` ; une ligne de niveau `error` par erreur. `observability-requirements` [Q2]
- **Contenu interdit (NFR4.3)** : ni camp, ni département, ni adresse IP, ni en-tête de la requête ne sont journalisés, car un camp associé à un département et à une heure peut identifier une personne dans un petit département. `observability-requirements` `functional-spec`
- **Corrélation (NFR4.1)** : l'identifiant de requête d'API Gateway est repris dans chaque ligne, ce qui relie journal d'accès et journal de la Lambda. `observability-requirements` [Q2]
- **Journaux d'accès d'API Gateway (NFR4.5)** : format limité à l'heure, la route, le code de réponse, la latence et l'identifiant de requête, sans adresse IP. `observability-requirements` [Q2]
- **Conservation (NFR4.2, NFR4.6)** : groupe de journaux par fonction, rétention de 14 jours posée par Terraform ; CloudWatch Logs est le puits implicite de Lambda et d'API Gateway. `observability-requirements` `tech-stack-decisions` [Q2]
- **Groupe de journaux d'accès (NFR4.2)** : Terraform crée explicitement le groupe de journaux d'accès de l'API, avec la même rétention de 14 jours. `observability-requirements` [Q2]
- **Mesures (NFR4.1)** : uniquement les mesures standard de Lambda (invocations, erreurs, durée) et d'API Gateway (comptes par code, latence) ; aucune mesure personnalisée. `observability-requirements` [Q2]
- **Pas d'alarme ni de tableau de bord (NFR4.4)** : aucun n'est créé dans cette unité ; les journaux se consultent à la demande. `observability-requirements`
- **Niveaux de service indicatifs (NFR1.6)** : disponibilité mesurable comme `réponses hors 5xx / réponses` et latence comme `réponses sous 2 s / réponses` à partir des mesures d'API Gateway, relevées au besoin. `observability-requirements` [assumption]

## Assumptions & Open Questions

- [assumption] Les niveaux de service restent indicatifs : aucune alarme ne les surveille dans cette version.
- Question ouverte : None.
