# Instructions de test — u4-durcissement

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `code-generation-plan`, `security-design`, `infrastructure-specification`, `cicd-pipeline`. Stratégie de test Standard, TDD. `team.md`

## Cadre de test

- Vitest ; `jsdom` et `axe-core` pour l'accessibilité du site ; les contrôles Terraform et des scripts lisent les fichiers en texte et lancent `bash -n`. Aucun accès à AWS. [assumption]
- Installations préalables : `npm install` à la racine du projet.

## Commande de test de cette unité

Exécutable telle quelle depuis la racine du projet, sans seuil de couverture :

```bash
npx vitest run tests/infra/durcissement-terraform.test.ts tests/infra/scripts.test.ts tests/site/accessibilite.test.ts
```

## Couverture visée

- Plancher de 80 % des lignes pour le projet, mesuré par Build and Test sur la suite complète avec `npm run test:coverage` ; une exécution à portée d'unité ne le juge pas. `team.md`
- Aucun seuil n'est abaissé pour faire passer une exécution.

## Volume attendu (stratégie Standard)

| Composant | Fichier de test | Tests |
|---|---|---|
| Limites et journaux Terraform | `tests/infra/durcissement-terraform.test.ts` | 6 |
| Scripts (test de fumée) | `tests/infra/scripts.test.ts` | 4 |
| Accessibilité `axe-core` | `tests/site/accessibilite.test.ts` | 8 |

## Simulations et données

- Les tests `axe-core` chargent `site/index.html` et rendent visibles les blocs de chaque état (chargement, données, erreur) sans appel réseau.
- Le test de fumée réel (`scripts/test-fumee.sh <url>`) et la liste de contrôle d'accessibilité manuelle exigent un déploiement : ils relèvent de Build and Test et du déploiement, pas de cette commande.

## Assumptions & Open Questions

- [assumption] Les tests réutilisent la configuration de `vitest.config.ts`.
- Question ouverte : None.
