# Scope Document — Pain au chocolat ou chocolatine ?

## Dans le périmètre (V1)

- Vote anonyme « pain au chocolat » ou « chocolatine », avec une limite légère côté navigateur contre les votes répétés. [desc] [Q1] (voir `intent-statement`, `constraint-register`)
- Choix du département par le visiteur, dans une liste ou sur la carte. [Q1] (voir `constraint-register`)
- Carte de France par département : camp majoritaire en couleur et pourcentages au survol. [Q3]
- Argumentaire IA neutre : un seul argumentaire, généré une fois et mis en cache. [Q2] [desc]
- Déploiement AWS avec Terraform, limité à S3, CloudFront, API Gateway, Lambda, DynamoDB et Bedrock. [desc]

## Hors du périmètre (V1)

- Comptes utilisateurs et authentification. [Q6] (voir `intent-statement`)
- Partage sur les réseaux sociaux, classements et statistiques avancées. [Q4]

## Périmètre minimal viable

- Les trois capacités de la V1 : vote, carte et argumentaire IA. [Q1]

## Séquencement

- La valeur d'abord : le vote et la carte avant le reste. [Q5]
- Risque à surveiller : Bedrock n'est pas encore activé (voir `feasibility-assessment`). [Q5]

## Chaîne de valeur

- Visiteur → vote avec département → agrégation par département → carte → lecture de l'argumentaire neutre. [desc] [Q3]

## Assumptions & Open Questions

None.
