# NFR Requirements — u1-tranche-vote — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Tech] Dans quelle région AWS héberger l'API, la table et les fonctions ?

Contexte : NFR5 impose l'Union européenne. CloudFront et S3 sont globaux ou régionaux selon la configuration ; l'API, Lambda et DynamoDB sont régionaux. Bedrock (U3) devra être disponible dans la même région ou une région européenne.

- A. `eu-west-3` (Paris) pour la proximité des visiteurs français
- B. `eu-west-1` (Irlande), région la plus complète en services
- C. `eu-central-1` (Francfort)
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Perf] Quelle capacité d'exploitation viser pour la fonction de vote et la table ?

Contexte : NFR1 (quelques centaines de visiteurs par jour) et NFR7 (vote confirmé en moins de 2 secondes dans 95 % des cas) ; l'API est limitée à 5 requêtes par seconde avec des pointes à 10 (NFR3).

- A. DynamoDB à la demande, Lambda de 256 Mo avec un délai maximal de 5 secondes, sans concurrence réservée
- B. DynamoDB à la demande, Lambda de 128 Mo avec un délai maximal de 10 secondes
- C. DynamoDB à capacité provisionnée minimale, Lambda de 256 Mo
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Reliability] Quel niveau de disponibilité et de protection des données viser ?

Contexte : une seule table de compteurs ; pas d'environnement de secours (un seul environnement de production, déploiement manuel).

- A. Objectif de 99,5 % de disponibilité par mois, sans plan de reprise ; sauvegarde à la demande de DynamoDB (récupération à un instant donné activée)
- B. Objectif de 99,9 % de disponibilité par mois, récupération à un instant donné activée
- C. Aucun objectif chiffré ; meilleur effort, sans sauvegarde
- D. Not yet defined
- X. Other (please specify)

[Answer]: B

## Q4. [Observability] Combien de temps conserver les journaux de la fonction de vote ?

Contexte : NFR4 demande des journaux de base, sans alarme ni tableau de bord, et NFR5 interdit les données personnelles ; BR3.1 impose des journaux sans camp lié à une personne.

- A. 14 jours
- B. 30 jours
- C. 90 jours
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
