# Instructions de test — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `code-generation-plan`, `rules`, `contract-summary`. Stratégie de test Standard, TDD. `team.md`

## Cadre de test

- Vitest avec `jsdom` pour le site ; DynamoDB simulé par `aws-sdk-client-mock` ; aucun accès à AWS. [assumption]
- Les installations préalables : `npm install` à la racine du projet.

## Commande de test de cette unité

Exécutable telle quelle depuis la racine du projet, sans seuil de couverture :

```bash
npx vitest run tests/shared tests/repository tests/vote tests/resultats tests/site
```

## Couverture visée

- Plancher de 80 % des lignes pour le projet, mesuré par Build and Test sur la suite complète avec `npm run test:coverage` ; une exécution à portée d'unité ne le juge pas. `team.md`
- Aucun seuil n'est abaissé pour faire passer une exécution.

## Volume attendu (stratégie Standard : 5 à 8 tests par composant)

| Composant | Fichier de test | Tests |
|---|---|---|
| Référentiel des départements | `tests/shared/referentiel.test.ts` | 6 |
| Validation du vote | `tests/shared/validation.test.ts` | 8 |
| Calcul des résultats | `tests/shared/calcul.test.ts` | 7 |
| Accès aux compteurs | `tests/repository/compteurs.test.ts` | 6 |
| Lambda de vote (intégration) | `tests/vote/handler.test.ts` | 6 |
| Lambda de résultats (intégration) | `tests/resultats/handler.test.ts` | 5 |
| Site | `tests/site/vote.test.ts` | 8 |

## Simulations et données

- Le client DynamoDB est simulé ; les tests des Lambdas appellent le gestionnaire avec des événements API Gateway HTTP construits à la main.
- Les données de test sont des littéraux dans les fichiers de test ; aucune donnée personnelle.
- Le test de fumée après déploiement relève de `scripts/verifier.sh` et de Build and Test, pas de cette commande.

## Assumptions & Open Questions

- [assumption] `aws-sdk-client-mock` est la bibliothèque de simulation de DynamoDB.
- Question ouverte : None.
