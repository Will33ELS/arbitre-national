# Feasibility & Constraints — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Produit] Comment traiter les votes multiples d'un même visiteur anonyme ?

Contexte : la revue de l'étape précédente a relevé que l'anti-fraude n'a pas été exclue ; cela conditionne la fiabilité de la carte et la faisabilité sur les seuls services AWS autorisés.

- A. Aucune limite : chaque vote compte (simple, risque de votes répétés)
- B. Limite légère côté navigateur (cookie ou stockage local), sans garantie
- C. Limite côté serveur par empreinte technique légère (par exemple adresse IP hachée), avec limitation du débit
- D. Not yet defined
- X. Other (please specify)

[Answer]: B

## Q2. [Produit] Comment le visiteur indique-t-il son département ?

Contexte : cela détermine la saisie du vote et si des données de localisation sont traitées.

- A. Il choisit son département dans une liste ou en cliquant sur la carte
- B. Détection automatique par géolocalisation du navigateur
- C. Détection approximative par adresse IP
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Développeur] Quel est le profil technique de l'équipe (langage des fonctions Lambda et du site web) ?

Contexte : le choix de langage influe sur l'effort de développement et la maintenance.

- A. Python pour les fonctions, site statique en HTML/JavaScript simple
- B. TypeScript/Node.js pour les fonctions, site statique en HTML/JavaScript simple
- C. Pas de préférence : je laisse le choix à l'équipe technique
- D. Not yet defined
- X. Other (please specify)

[Answer]: B

## Q4. [Exploitation] Quel compte et quelle région AWS utiliser ?

Contexte : la disponibilité des modèles Bedrock et leur activation dépendent du compte et de la région.

- A. Un compte AWS existant avec Bedrock déjà activé (région à préciser)
- B. Un compte AWS existant, Bedrock pas encore activé
- C. Pas encore de compte AWS dédié
- D. Not yet defined
- X. Other (please specify)

[Answer]: B

## Q5. [Exploitation] Y a-t-il des exigences réglementaires ou de données personnelles (RGPD, hébergement en Europe) ?

Contexte : les services autorisés sont tous disponibles en Europe ; la question est de savoir si une contrainte de résidence des données s'applique.

- A. Hébergement dans l'Union européenne souhaité, aucune donnée personnelle conservée
- B. Hébergement dans l'Union européenne obligatoire, avec traitement des données personnelles encadré
- C. Aucune exigence particulière
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q6. [Pilotage] Quel budget AWS et quel délai pour cette première version ?

Contexte : le plan « mvp » vise l'essentiel ; budget et délai bornent les arbitrages (par exemple l'usage de Bedrock à chaque visite).

- A. Budget minimal (quelques euros par mois) et délai court (quelques jours)
- B. Budget minimal et délai souple
- C. Budget et délai sans contrainte forte
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q7. [Pilotage] Existe-t-il des blocages organisationnels (gel des changements, priorités concurrentes) ?

Contexte : permet de lister les risques de calendrier dans le registre RAID.

- A. Non, aucun blocage connu
- B. Oui (à préciser)
- C. Not yet defined
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
