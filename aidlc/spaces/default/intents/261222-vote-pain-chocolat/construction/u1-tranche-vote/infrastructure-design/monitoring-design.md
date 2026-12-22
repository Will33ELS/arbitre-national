# Conception de la surveillance — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q4] : aucune alarme ni tableau de bord (`infrastructure-design-questions.md`).
- Amont : `observability-design`, `reliability-design`, `performance-design`.

## Metrics & KPIs

| Métrique | Source | Seuil | Pourquoi |
|---|---|---|---|
| Erreurs Lambda | Mesure standard Lambda | Aucun seuil actif | Repérer les échecs de vote `observability-design` |
| Durée Lambda | Mesure standard Lambda | Référence : p95 sous 300 ms | Suivre le budget de latence `performance-design` |
| Réponses 5xx | Mesure standard API Gateway | Aucun seuil actif | Calculer la disponibilité `observability-design` |
| Latence | Mesure standard API Gateway | Référence : p95 sous 2 s | Vérifier NFR7.1 `performance-design` |

## Alerts

| Alerte | Condition | Gravité | Destinataire |
|---|---|---|---|
| Aucune | Aucune alarme n'est créée [Q4] | Sans objet | Sans objet |

## SLIs / SLOs

| SLI | Cible SLO | Fenêtre de mesure |
|---|---|---|
| Disponibilité : réponses hors 5xx / réponses | 99,9 % | Un mois, relevée à la demande `reliability-design` |
| Latence : réponses sous 2 s / réponses | 95 % | Relevée à la demande `performance-design` |

## Logs & Tracing

- Un groupe de journaux par Lambda et un pour les journaux d'accès de l'API, tous avec rétention de 14 jours, créés par Terraform. `observability-design`
- Journaux JSON (`niveau`, `resultat`, `dureeMs`, `idRequete`), sans IP, camp ni département. `observability-design`
- Pas de traçage distribué : X-Ray est hors de la liste des services autorisés. [assumption]
- Pas de tableau de bord ; consultation à la demande dans la console. [Q4]

## Assumptions & Open Questions

- [assumption] Les seuils de référence servent à la lecture manuelle, sans alarme associée.
- Question ouverte : None.
