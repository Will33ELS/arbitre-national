# Unités de travail — Pain au chocolat ou chocolatine ?

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q5] : réponses de `units-generation-questions.md`.
- Amont : `components`, `decisions`, `requirements`, `stories`, `mockups`, `interaction-spec`.

## Stratégie

- Découpage par fonctionnalité avec une première unité en tranche fine exécutable de bout en bout, qui porte aussi le socle Terraform commun. [Q1] [Q2]
- Quatre unités, granularité grossière. [Q3]
- Un seul déploiement Terraform, appliqué manuellement ; chaque unité ajoute ses ressources au même ensemble. [Q2] [Q5]
- Le parallélisme est autorisé entre unités sans dépendance. [Q4]

## Table des unités

| Unit ID | Directory | Nom | Type | Complexité | Déploiement |
|---|---|---|---|---|---|
| U1 | u1-tranche-vote | Tranche fine : socle, site minimal, vote | service | L | Partagé (un seul déploiement Terraform) [Q5] |
| U2 | u2-carte | Carte de France et tableau des résultats | ui | M | Partagé [Q5] |
| U3 | u3-argumentaire | Argumentaire IA neutre | service | M | Partagé [Q5] |
| U4 | u4-durcissement | Limitation de débit, journaux, accessibilité, mise en production | packaging | S | Partagé [Q5] |

## U1 — u1-tranche-vote

- **Description** : premier élément exécutable de bout en bout : page statique servie par CloudFront, API de vote, compteurs DynamoDB. [scope] (pratique d'équipe : tranche fine d'abord)
- **Composants** : Site (version minimale), Vote, Resultats, ReferentielDepartements. [Q1]
- **Responsabilités** :
  - Socle Terraform commun : S3, CloudFront, API Gateway, Lambda, DynamoDB. [desc] [Q2]
  - Écran 1 et Écran 2 (page d'accueil mobile et ordinateur) avec formulaire de vote et sélecteur de département, sans la carte. [Q1]
  - Écran 4 : états du vote (confirmation, erreur d'envoi, déjà voté, données invalides). [Q1]
  - Écriture et lecture des compteurs par département avec lecture fortement cohérente. [Q1]
- **Limites** : ni carte, ni argumentaire, ni limitation de débit détaillée. [Q1]
- **Notes** : la liste des territoires d'outre-mer reste à fixer ici (question ouverte reportée). [assumption]
- **Dépôts probables** : le dépôt unique du projet. [assumption]

## U2 — u2-carte

- **Description** : affichage des résultats sur la carte de France et en tableau. [Q1]
- **Composants** : Site (carte et tableau), consommation de Resultats. [Q1]
- **Responsabilités** :
  - Écran 3 : détail d'un département ; Écran 3 bis : tableau des résultats ; Écran 5 : états de la carte et du tableau. [Q1]
  - Carte SVG avec couleur du camp majoritaire, pourcentages au survol, égalité ou absence de vote, encarts Corse et outre-mer. [Q1]
  - Mise à jour de la carte après un vote, sans rechargement. [Q1]
- **Notes** : la licence du fond de carte SVG reste à valider. [assumption]
- **Dépôts probables** : le dépôt unique du projet. [assumption]

## U3 — u3-argumentaire

- **Description** : génération, cache et affichage de l'argumentaire neutre. [Q1]
- **Composants** : Argumentaire, plus le panneau d'affichage du Site. [Q1]
- **Responsabilités** :
  - Appel à Bedrock, stockage de l'argumentaire en cache dans DynamoDB, repli sur le dernier argumentaire. [Q1]
  - Écran 6 : états de l'argumentaire. [Q1]
  - Régénération manuelle réservée à l'équipe, première génération protégée contre la concurrence. [Q1] [assumption]
  - Ressources Terraform de l'argumentaire (activation de Bedrock, prérequis du compte). [Q2] [assumption]
- **Dépôts probables** : le dépôt unique du projet. [assumption]

## U4 — u4-durcissement

- **Description** : qualités transverses et passage en production. [Q1]
- **Responsabilités** :
  - Limite de débit de l'API de vote (5 requêtes par seconde, pointes à 10 ; refus HTTP 429). [Q5] [assumption]
  - Journaux de base pour le vote et l'argumentaire, sans donnée personnelle. [Q1] [assumption]
  - Contrôles d'accessibilité WCAG 2.1 AA sur l'ensemble des écrans. [Q1] [assumption]
  - Documentation et procédure de déploiement manuel et de retour arrière. [Q5] [assumption]
- **Dépôts probables** : le dépôt unique du projet. [assumption]

## Assumptions & Open Questions

- [assumption] Le dépôt est unique, donc aucune unité ne déclare de `repos`.
- [assumption] La limite de débit est configurée dans U4 ; U1 renvoie déjà HTTP 400 pour les données invalides.
- Question ouverte : territoires d'outre-mer exacts (U1) et licence du fond de carte SVG (U2).
