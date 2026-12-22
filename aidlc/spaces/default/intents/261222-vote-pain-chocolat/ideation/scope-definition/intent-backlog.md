# Intent Backlog

Priorisation MoSCoW, valeur d'abord. [Q5]

| ID | Capacité (proto-Unit) | Priorité | Source |
|----|------------------------|----------|--------|
| B1 | Vote anonyme avec choix du département | Must | [Q1] |
| B2 | Carte de France par département (couleur + pourcentages au survol) | Must | [Q3] |
| B3 | Argumentaire IA neutre, généré une fois et mis en cache | Must | [Q2] |
| B4 | Infrastructure Terraform sur les services AWS autorisés | Must | [desc] |
| B5 | Limite légère des votes répétés côté navigateur | Should | [Q1] |
| B6 | Partage sur les réseaux sociaux, classements, statistiques avancées | Won't (V1) | [Q4] |
| B7 | Comptes et authentification | Won't (V1) | [Q6] |

## Dépendances

- B2 dépend de B1 (les votes alimentent la carte). [Q3]
- B1, B2 et B3 dépendent de B4 (socle d'infrastructure). [desc]
- B3 dépend de l'activation de Bedrock (voir `feasibility-assessment`). [Q2]

## Assumptions & Open Questions

None.
