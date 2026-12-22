# Conception de la surveillance — u2-carte

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `performance-design`, `security-design`, `logical-components`. Aucune `observability-design` pour cette unité d'interface ; la décision de u1 (aucune alarme ni tableau de bord) est reprise.

## Metrics & KPIs

| Métrique | Source | Seuil | Pourquoi |
|---|---|---|---|
| Temps jusqu'à la carte colorée | Mesure indicative après déploiement (20 chargements, 4G simulée) | Cible 3 s, non bloquante | NFR7.1 `performance-design` |
| Poids compressé du premier affichage | Contrôle de `scripts/build.sh` | 300 Ko au plus | NFR7.3 `performance-design` |
| Réponses 4xx/5xx de CloudFront | Mesure standard CloudFront | Aucun seuil actif | Repérer un fichier manquant `logical-components` |

## Alerts

| Alerte | Condition | Gravité | Routes to |
|---|---|---|---|
| Aucune | Aucune alarme n'est créée (décision de u1) | Sans objet | Sans objet |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Carte affichée en moins de 3 s | 95 % (objectif, mesuré de façon indicative) | À chaque déploiement, 20 chargements |

## Logs & Tracing

- Aucune collecte côté navigateur : pas de journal ni de traceur ajouté, pour ne rien enregistrer sur les visiteurs. `security-design`
- Pas de tableau de bord ; les mesures standard de CloudFront se consultent dans la console. [assumption]

## Assumptions & Open Questions

- [assumption] Le CloudFront standard suffit pour le MVP ; aucun service hors liste n'est ajouté.
- Question ouverte : None.
