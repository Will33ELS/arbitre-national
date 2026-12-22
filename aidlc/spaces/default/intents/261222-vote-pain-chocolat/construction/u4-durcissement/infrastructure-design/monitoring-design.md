# Conception de la surveillance — u4-durcissement

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `security-design` (NFR4.1 à NFR4.3). L'artefact `observability-design` n'existe pas pour cette unité de type `packaging` ; la surveillance reprend la décision de `security-design` : journaux de base, ni tableau de bord ni alarme.

## Metrics & KPIs

| Métrique | Source | Seuil | Pourquoi |
|---|---|---|---|
| Réponses 429 de l'API de vote | Mesure standard API Gateway (`4XXError`) et journaux d'accès (champ `status`) | Aucun seuil actif | Voir si la limite de 5 par seconde est atteinte `security-design` |
| Erreurs Lambda de vote | Mesure standard Lambda (`eu-west-3`) | Aucun seuil actif | Repérer les échecs d'écriture `security-design` |

## Alerts

| Alerte | Condition | Gravité | Destinataire |
|---|---|---|---|
| Aucune | Aucune alarme n'est créée (NFR4.1) | Sans objet | Sans objet |

## SLIs / SLOs

| SLI | Cible SLO | Fenêtre de mesure |
|---|---|---|
| Aucun SLO propre à `u4` : les cibles de disponibilité et de latence restent celles de `u1` (vote, résultats) et `u3` (argumentaire) | Sans objet | Sans objet |

## Logs & Tracing

- Groupes de journaux existants : Lambda `/aws/lambda/<fonction>` et accès `/aws/apigateway/<projet>-acces` (`eu-west-3`), mêmes groupes pour `eu-west-1` ; rétention 14 jours ; format d'accès sans adresse IP (NFR4.1, NFR4.3).
- Aucune ressource de surveillance nouvelle ; pas de traçage distribué ni de tableau de bord ; consultation à la demande dans la console. `security-design`

## Assumptions & Open Questions

- [assumption] Les refus 429 se lisent à la main dans les journaux d'accès, sans alarme.
- Question ouverte : None.
