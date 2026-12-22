# Correspondance stories — unités

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q5] : réponses de `units-generation-questions.md`.
- Amont : `stories`, `components`, `mockups`, `interaction-spec`.

## Table

| Story | Unité(s) | Répertoire(s) |
|---|---|---|
| US1.1 | U1 | u1-tranche-vote |
| US1.2 | U1 | u1-tranche-vote |
| US1.3 | U1 | u1-tranche-vote |
| US1.4 | U1 | u1-tranche-vote |
| US1.5 | U1; U4 | u1-tranche-vote; u4-durcissement |
| US2.1 | U2 | u2-carte |
| US2.2 | U2 | u2-carte |
| US2.3 | U2 | u2-carte |
| US2.4 | U2 | u2-carte |
| US2.5 | U2 | u2-carte |
| US2.6 | U2 | u2-carte |
| US3.1 | U3 | u3-argumentaire |
| US3.2 | U3 | u3-argumentaire |
| US3.3 | U3 | u3-argumentaire |
| US4.1 | U1 | u1-tranche-vote |
| US4.2 | U1 | u1-tranche-vote |
| US4.3 | U1; U4 | u1-tranche-vote; u4-durcissement |

Chaque ligne est une affectation retenue avec [Q1].

## Éléments transverses

- US1.5 : la validation (HTTP 400) est dans U1, la limitation de débit (HTTP 429) dans U4. [assumption]
- US4.3 : les journaux sans donnée personnelle de U4 couvrent le vote (U1) et l'argumentaire (U3). [assumption]

## Écrans des maquettes

| Écran | Unité |
|---|---|
| Écran 1 et Écran 2 — page d'accueil | U1 |
| Écran 3 — détail d'un département | U2 |
| Écran 3 bis — tableau des résultats | U2 |
| Écran 4 — états du vote | U1 |
| Écran 5 — états de la carte et du tableau | U2 |
| Écran 6 — états de l'argumentaire | U3 |

[Q1]

## Ordre d'implémentation par unité

- U1 : socle Terraform, ReferentielDepartements, Resultats, Vote, puis site minimal. [assumption]
- U2 : fond de carte, couleurs et légende, survol, encarts, tableau. [assumption]
- U3 : génération et cache, route d'API, panneau d'affichage. [assumption]
- U4 : limite de débit, journaux, contrôles d'accessibilité, procédure de déploiement. [assumption]

## Vérification de la couverture

Les 17 stories sont affectées et chacune des 4 unités possède au moins une ligne. [Q1]

## Assumptions & Open Questions

- [assumption] Les stories de l'épique 1 reçoivent aussi le site minimal dans U1 ; la carte arrive avec U2.
- Question ouverte : aucune.
