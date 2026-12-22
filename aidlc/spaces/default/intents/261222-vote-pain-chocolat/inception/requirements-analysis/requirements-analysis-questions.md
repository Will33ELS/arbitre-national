# Requirements Analysis — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Performance] Quelle fréquentation faut-il prévoir ?

Contexte : cela fixe les objectifs de capacité et de temps de réponse.

- A. Quelques centaines de visiteurs par jour (démonstration)
- B. Quelques milliers de visiteurs par jour
- C. Des pics viraux (dizaines de milliers de visiteurs en quelques heures)
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Performance] À quelle fraîcheur la carte doit-elle refléter les votes ?

Contexte : la carte affiche le camp majoritaire par département.

- A. Immédiatement après le vote du visiteur
- B. Avec un retard de quelques secondes à une minute
- C. Avec un retard de plusieurs minutes (cache)
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Fonctionnel] Quand l'argumentaire IA est-il régénéré ?

Contexte : l'argumentaire est généré une fois et mis en cache (périmètre V1).

- A. Jamais automatiquement (régénération manuelle uniquement)
- B. Une fois par jour
- C. Quand le nombre de votes évolue significativement
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q4. [Fiabilité] Que voit le visiteur si l'argumentaire IA est indisponible ?

Contexte : Bedrock n'est pas encore activé et peut échouer.

- A. Le dernier argumentaire en cache, sinon un message d'indisponibilité
- B. Un texte neutre prédéfini à la place
- C. Rien : la zone est masquée
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q5. [Sécurité] Comment limiter les abus sur le vote ?

Contexte : le vote est anonyme, avec une limite légère côté navigateur déjà décidée.

- A. Aucune protection côté serveur au-delà de la limite navigateur
- B. Limitation du débit des appels (throttling) sur l'API
- C. Throttling plus contrôle de validité des données reçues (camp et département valides)
- D. Not yet defined
- X. Other (please specify)

[Answer]: C

## Q6. [Observabilité] Quel niveau de suivi en production ?

Contexte : budget minimal, un seul environnement.

- A. Journaux de base uniquement
- B. Journaux et une alarme sur les erreurs et la facture
- C. Tableau de bord complet
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
