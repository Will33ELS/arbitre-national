# Feasibility Assessment — Pain au chocolat ou chocolatine ?

## Verdict

- L'application est réalisable avec les seuls services AWS autorisés (S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock), déployés par Terraform. [desc]
- La première version vise un vote ludique, une carte par département et un argumentaire IA neutre pour le grand public, sans comptes utilisateurs. [Q6] [Q4] [Q5] (voir `intent-statement`)

## Faisabilité par capacité

- **Vote anonyme** : réalisable sans authentification ; une limite légère côté navigateur réduit les votes répétés sans garantie. [Q1] [Q6]
- **Saisie du département** : le visiteur choisit son département dans une liste ou sur la carte, sans géolocalisation. [Q2]
- **Carte de France par département** : alimentée par les votes agrégés. [Q4]
- **Argumentaire IA neutre** : repose sur Bedrock, qui n'est pas encore activé sur le compte AWS existant. [desc] [Q4]
- **Déploiement** : fonctions en TypeScript/Node.js et site statique HTML/JavaScript. [Q3]

## Ressources, budget et calendrier

- Budget AWS minimal (quelques euros par mois) et délai court. [Q6]
- Aucun blocage organisationnel connu. [Q7]

## Données et conformité

- Hébergement dans l'Union européenne souhaité ; aucune donnée personnelle conservée. [Q5]

## Assumptions & Open Questions

None.
