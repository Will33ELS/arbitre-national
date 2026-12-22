# Conception de la surveillance — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `observability-design`, `reliability-design`, `performance-design`.

## Metrics & KPIs

| Métrique | Source | Seuil | Pourquoi |
|---|---|---|---|
| Erreurs Lambda | Mesure standard Lambda (`eu-west-1`) | Aucun seuil actif | Repérer les échecs de génération `observability-design` |
| Durée Lambda | Mesure standard Lambda | Référence : lecture p95 sous 300 ms ; génération sous 25 s | Suivre les budgets de NFR1.2 et NFR1.3 `performance-design` |
| Réponses 5xx | Mesure standard API Gateway (`eu-west-1`) | Aucun seuil actif | Mesurer les 503 `argumentaire_indisponible` `observability-design` |
| Résultat des générations | Lignes JSON `reussie`, `refusee_controle`, `echec_bedrock` | Lecture manuelle | Détecter un refus répété du contrôle `observability-design` |
| Refus d'administration | Lignes JSON `non_autorise` | Lecture manuelle | Repérer des essais de la route d'administration `observability-design` |

## Alerts

| Alerte | Condition | Gravité | Destinataire |
|---|---|---|---|
| Aucune | Aucune alarme n'est créée (même décision que u1, NFR4.4) | Sans objet | Sans objet |

## SLIs / SLOs

| SLI | Cible SLO | Fenêtre de mesure |
|---|---|---|
| Disponibilité de la lecture : 1 − (réponses 5xx autres que 503 « cache vide » / réponses), mesurée sur les métriques CloudFront de la distribution (taux d'erreurs 5xx) | 99,5 % | Un mois, relevée à la demande `reliability-design` |
| Latence de lecture : 95e centile de la latence d'origine CloudFront, complétée par la durée Lambda pour les accès à l'origine | 300 ms | Relevée à la demande `performance-design` |

## Logs & Tracing

- Groupes de journaux de la Lambda et des accès de l'API d'`eu-west-1`, créés par Terraform, rétention 14 jours ; journaux d'accès sans adresse IP. `observability-design`
- Journaux JSON avec identifiant de requête, sans clé, texte de demande ni texte généré complet. `observability-design`
- Pas de traçage distribué ni de tableau de bord ; consultation à la demande dans la console, en `eu-west-1`. [assumption]

## Assumptions & Open Questions

- [assumption] Les seuils servent à la lecture manuelle, sans alarme associée.
- [assumption] Les journaux sont dans une région différente de ceux de u1 (`eu-west-3`) : deux endroits à consulter.
- Question ouverte : None.
