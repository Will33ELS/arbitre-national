# NFR Requirements — u3-argumentaire — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `functional-spec`, `rules` (BR6.1 à BR6.17), `requirements` (NFR1, NFR4, NFR5), `contract-summary` (C3, C4).
- Repris de u1 sans nouvelle question : région `eu-west-3` pour l'API, la fonction et la table ; journaux CloudWatch conservés 14 jours ; TypeScript sur Node.js, TDD, 80 % de couverture, Prettier, ESLint et `terraform fmt`.

## Q1. [Tech] Où appeler le modèle Bedrock ?

Contexte : NFR5 impose l'Union européenne ; u1 a retenu `eu-west-3` (Paris), mais la disponibilité des modèles Claude Haiku (Q2 de la conception fonctionnelle) dans cette région n'est pas confirmée. Un profil d'inférence UE route l'appel vers des régions européennes.

- A. La fonction reste en `eu-west-3` et appelle Bedrock par un profil d'inférence UE ; l'appel n'est donc traité qu'en Union européenne
- B. La fonction, sa table et sa route passent en `eu-west-1` (Irlande), où la disponibilité des modèles est la plus large ; le reste de l'application reste en `eu-west-3`
- C. Not yet defined
- X. Other (please specify)

[Answer]: B

## Q2. [Perf] Quelle taille et quel délai pour la fonction d'argumentaire ?

Contexte : BR6.17 fixe un budget de 25 secondes pour une génération (10 secondes par appel Bedrock, une nouvelle tentative seulement s'il reste 10 secondes). La lecture du texte en cache doit rester rapide.

- A. 256 Mo, délai de 25 secondes, sans concurrence réservée
- B. 512 Mo, délai de 25 secondes, sans concurrence réservée
- C. 128 Mo, délai de 25 secondes, sans concurrence réservée
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Security] Comment fournir la clé secrète de la route d'administration (BR6.8) ?

Contexte : aucun gestionnaire de secrets n'est autorisé (S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock seulement). La clé fait au moins 32 caractères et n'est jamais journalisée ; la fonction refuse toute demande si elle est absente.

- A. Variable Terraform sensible, donnée au déploiement et lue par la fonction dans sa configuration chiffrée au repos ; elle figure dans l'état Terraform local, qui doit rester hors du dépôt
- B. Valeur écrite dans le code ou dans un fichier versionné
- C. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q4. [Reliability] Quel niveau de disponibilité viser pour la lecture de l'argumentaire ?

Contexte : le texte est lu depuis la table (cache) et servi par CloudFront jusqu'à 60 secondes ; Bedrock n'intervient qu'à la première génération et à la régénération manuelle. Un texte indisponible laisse le reste du site utilisable (BR6.6).

- A. 99,5 % par mois pour la lecture, sans plan de reprise ; récupération à un instant donné activée sur la table
- B. 99,9 % par mois pour la lecture, comme l'API de vote ; récupération à un instant donné activée
- C. Not yet defined
- X. Other (please specify)

[Answer]: A
