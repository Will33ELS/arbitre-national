# Plan des Bolts

Un Bolt est une passe de construction sur une partie du travail, qui se termine par quelque chose qui fonctionne. Le squelette fonctionnel (walking skeleton) est la première tranche minimale qui tourne de bout en bout.

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q6] : réponses de `delivery-planning-questions.md`.
- Amont : `requirements`, `stories`, `mockups`, `components`, `unit-of-work`, `unit-of-work-dependency`, `unit-of-work-story-map`, `contract-summary`, `team-practices`.

## Séquence

Ordre : B1, puis B2 et B3 en parallèle, puis B4. [Q1] [Q3] [Q4]

| Bolt | Unité | Squelette | Taille |
|---|---|---|---|
| B1 | U1 `u1-tranche-vote` | Oui | L |
| B2 | U2 `u2-carte` | Non | M |
| B3 | U3 `u3-argumentaire` | Non | M |
| B4 | U4 `u4-durcissement` | Non | S |

Un Bolt par unité (4 Bolts). [Q3] `unit-of-work`

## B1 — Tranche de vote (squelette)

- Unité : `u1-tranche-vote`. [Q3] `unit-of-work`
- Parties de l'architecture prouvées : socle Terraform (S3, CloudFront, API Gateway, Lambda, DynamoDB), site minimal, composants Vote, Resultats et ReferentielDepartements. [Q1] `components`
- Définition de terminé : un visiteur vote via le site déployé, et `GET /resultats` renvoie le décompte mis à jour ; contrats C1, C2 et sorties Terraform C4 livrés ; tests écrits d'abord (TDD), couverture d'au moins 80 %. `contract-summary` `team-practices`
- Hypothèse de confiance : le déploiement Terraform de bout en bout (CloudFront, API Gateway, Lambda, DynamoDB) fonctionne du premier coup et le vote est enregistré et relu. [Q1] [Q6]
- Démo attendue : voter sur l'URL CloudFront et voir les totaux changer. [assumption]

## B2 — Carte de France

- Unité : `u2-carte` ; dépend de B1. `unit-of-work-dependency`
- Définition de terminé : carte de France colorée par camp majoritaire, pourcentages au survol, consommant C2 ; accessible au clavier. `mockups` `stories`
- Hypothèse de confiance : la carte reste lisible et accessible, y compris Corse et outre-mer. [assumption]
- Démo attendue : survol d'un département avec ses pourcentages. [assumption]

## B3 — Argumentaire IA neutre

- Unité : `u3-argumentaire` ; dépend de B1 ; en parallèle de B2. [Q4] `unit-of-work-dependency`
- Définition de terminé : `GET /argumentaire` (C3) renvoie un texte généré par Bedrock, mis en cache en DynamoDB, affiché dans la page d'accueil. `contract-summary`
- Hypothèse de confiance : Bedrock est accessible dans une région de l'UE et produit un texte jugé neutre. [Q6]
- Démo attendue : le panneau d'argumentaire affiche le texte neutre. [assumption]

## B4 — Durcissement

- Unité : `u4-durcissement` ; dépend de B2 et B3. `unit-of-work-dependency`
- Définition de terminé : limite de débit (429 JSON commun), journaux et protections posés sur l'API et les Lambdas de U1 et U3. `contract-summary`
- Hypothèse de confiance : l'application tient une rafale de votes sans coût anormal. [assumption]
- Démo attendue : un envoi répété est refusé avec un 429. [assumption]

## Assumptions & Open Questions

- [assumption] Les démos et hypothèses de B2 à B4 sont proposées par l'agent de livraison ; non précisées en questions.
- Question ouverte : déclencheur et protection de la régénération manuelle de l'argumentaire (B3). `contract-summary`
- Question ouverte : codes des départements d'outre-mer (B1). `contract-summary`
