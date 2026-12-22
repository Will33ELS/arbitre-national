# Functional Design — u1-tranche-vote — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Domain] Quels départements le référentiel contient-il ?

Contexte : le référentiel alimente le sélecteur, la validation du vote (HTTP 400 si le code est inconnu) et la carte. La question des codes d'outre-mer est restée ouverte depuis la conception des contrats.

- A. 96 départements métropolitains (01 à 95, avec 2A et 2B pour la Corse) et les 5 départements d'outre-mer (971 à 974 et 976) : 101 départements
- B. Comme A, plus les collectivités d'outre-mer (975, 977, 978, 984, 986, 987, 988, 989)
- C. Métropole et Corse seulement pour cette première version
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Domain] Comment enregistrer les votes dans DynamoDB ?

Contexte : on ne conserve que le camp, le département et un horodatage, sans donnée personnelle ; une lecture qui suit un vote doit l'inclure ; quelques centaines de visiteurs par jour.

- A. Un compteur par département et par camp, incrémenté de façon atomique ; l'horodatage est celui de la dernière mise à jour du département
- B. Un enregistrement par vote (camp, département, horodatage), additionné à chaque lecture des résultats
- C. Un enregistrement par vote et un compteur par département, mis à jour ensemble dans une seule transaction
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Rules] Comment traiter un corps de requête de vote inattendu ?

Contexte : `POST /votes` attend `camp` et `codeDepartement`. Le contrat dit que les consommateurs ignorent les champs inconnus en réponse ; ici il s'agit de la requête reçue.

- A. Strict : tout champ inconnu, JSON mal formé, camp ou code invalide est refusé en HTTP 400 `donnees_invalides`, rien n'est enregistré
- B. Tolérant : les champs inconnus sont ignorés ; seuls un camp ou un code invalide, ou un JSON mal formé, donnent un 400
- C. Strict, mais le code du département est d'abord nettoyé (espaces retirés, majuscules) avant validation
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q4. [Frontend] Comment mémoriser qu'un vote a déjà eu lieu ?

Contexte : limite légère côté navigateur (risque de contournement accepté). Le formulaire est masqué et un message s'affiche à la réouverture.

- A. Un indicateur dans le stockage local du navigateur (localStorage), conservé jusqu'à son effacement
- B. Un cookie sans donnée personnelle, avec une durée de vie de 1 an
- C. Stockage de session : l'indicateur disparaît à la fermeture de l'onglet
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
