# Instructions de tests d'intégration

## Ce qui est couvert sans déploiement
- Vote → compteurs → résultats : `tests/vote`, `tests/resultats`, `tests/repository/compteurs.test.ts` (accès DynamoDB simulé).
- Site ↔ API : `tests/site/vote.test.ts`, `tests/site/carte.test.ts`, `tests/site/argumentaire.test.ts` (jsdom, appels simulés sur `/api/*`).
- Argumentaire (cache, verrou, Bedrock simulé) : `tests/argumentaire`, `tests/repository/argumentaire.test.ts`.
- Contrat Terraform (routes, limites, journaux, sorties) : `tests/infra/*.test.ts`.
- Commande unique : `npm run test:coverage` (plancher de 80 % de lignes).

## Ce qui exige un déploiement (fait par la personne)
Après `terraform apply` manuel, lancer `bash scripts/test-fumee.sh <url-cloudfront>` (voir `docs/deploiement.md`) :
1. `POST /api/votes` (vote réel : chocolatine, département 75, compté dans les résultats).
2. `GET /api/resultats` inclut ce vote.
3. `GET /api/argumentaire` renvoie un texte (activer Bedrock avant).

## Limites
- Les tests du site tournent dans jsdom, pas dans un vrai navigateur.
- Le refus 429 n'est vérifié que dans le Terraform, jamais déclenché en réel.
