# Risques et justification de l'ordre

Un Bolt est une passe de construction sur une partie du travail. Le squelette fonctionnel est la première tranche minimale qui tourne de bout en bout.

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] [Q2] [Q4] [Q6] : `delivery-planning-questions.md`.
- Amont : `requirements`, `stories`, `mockups`, `components`, `unit-of-work`, `unit-of-work-dependency`, `unit-of-work-story-map`, `contract-summary`, `team-practices`.

## Heuristique

Squelette d'abord, puis valeur visible. Aucun modèle de score formel (WSJF) : le projet est petit et l'ordre se justifie par les dépendances. [Q1] [Q2]

## Justification

1. B1 en premier : c'est la seule unité sans dépendance et elle prouve le déploiement Terraform de bout en bout, pratique d'équipe affirmée (squelette d'abord). `team-practices` `unit-of-work-dependency`
2. B2 puis B3 : la carte apporte la valeur la plus visible ; l'argumentaire vient en parallèle, car B2 et B3 sont indépendantes. [Q1] [Q4]
3. B4 en dernier : il durcit ce que B2 et B3 ont livré. `unit-of-work-dependency`

L'ordre respecte le graphe de dépendances : aucun écart à l'ordre topologique. `unit-of-work-dependency`

## Risques

| Risque | Bolt | Traitement |
|---|---|---|
| Accès à Bedrock (non activé), coût, neutralité du texte | B3 | Principal souci de l'équipe, à surveiller dans B3 ; pas suivi comme dépendance. [Q6] |
| Premier déploiement Terraform de bout en bout | B1 | Prouvé dès le squelette. [Q1] |
| Carte accessible avec Corse et outre-mer | B2 | À vérifier avec les maquettes. `mockups` |

## Assumptions & Open Questions

- [assumption] Le risque Bedrock reste dans B3 (et non avancé) selon le choix de l'ordre. [Q1]
- Question ouverte : None.
