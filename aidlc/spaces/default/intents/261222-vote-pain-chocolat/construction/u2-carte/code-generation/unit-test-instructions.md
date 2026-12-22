# Instructions de test — u2-carte

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `code-generation-plan`, `functional-spec`, `performance-design`, `cicd-pipeline`. Stratégie de test Standard, TDD. `team.md`

## Cadre de test

- Vitest avec `jsdom` pour le site (déjà configuré par u1) ; le réseau est simulé par une fonction `fetch` injectée ; aucun accès à AWS. [assumption]
- Installations préalables : `npm install` à la racine du projet.

## Commande de test de cette unité

Exécutable telle quelle depuis la racine du projet, sans seuil de couverture :

```bash
npx vitest run tests/site/carte.test.ts tests/site/vote.test.ts tests/site/build-site.test.ts
```

## Couverture visée

- Plancher de 80 % des lignes pour le projet, mesuré par Build and Test sur la suite complète avec `npm run test:coverage` ; une exécution à portée d'unité ne le juge pas. `team.md`
- Aucun seuil n'est abaissé pour faire passer une exécution.

## Volume attendu (stratégie Standard : 5 à 8 tests par composant)

| Composant | Fichier de test | Tests |
|---|---|---|
| Carte, couleurs, légende | `tests/site/carte.test.ts` | 8 |
| Panneau de détail | `tests/site/carte.test.ts` | 8 |
| Tableau et états | `tests/site/carte.test.ts` | 6 |
| Lecture et actualisation après vote | `tests/site/carte.test.ts` | 6 |
| Évolution du formulaire (signaux) | `tests/site/vote.test.ts` | 5 nouveaux |
| Contrôles de construction | `tests/site/build-site.test.ts` | 5 |

## Simulations et données

- `fetch` est une fonction simulée qui renvoie des jeux de résultats littéraux (101 départements, égalité, aucun vote) ; les signaux se testent avec des événements du document.
- Le test de fumée après déploiement et la mesure Playwright indicative relèvent de `scripts/verifier.sh` et de Build and Test, pas de cette commande.

## Assumptions & Open Questions

- [assumption] Les tests du site réutilisent le projet `jsdom` de `vitest.config.ts` sans nouvelle dépendance.
- Question ouverte : None.
