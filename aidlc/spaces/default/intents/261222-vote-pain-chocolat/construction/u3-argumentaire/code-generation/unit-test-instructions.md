# Instructions de test — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `code-generation-plan`, `functional-spec`, `rules`, `infrastructure-specification`, `cicd-pipeline`. Stratégie de test Standard, TDD. `team.md`

## Cadre de test

- Vitest ; `aws-sdk-client-mock` simule DynamoDB et Bedrock ; `jsdom` pour le panneau du site, avec une fonction `fetch` injectée ; les contrôles Terraform lisent les fichiers `.tf` en texte. Aucun accès à AWS. [assumption]
- Installations préalables : `npm install` à la racine du projet.

## Commande de test de cette unité

Exécutable telle quelle depuis la racine du projet, sans seuil de couverture :

```bash
npx vitest run tests/repository/argumentaire.test.ts tests/argumentaire tests/site/argumentaire.test.ts tests/site/build-site.test.ts tests/infra/argumentaire-terraform.test.ts
```

## Couverture visée

- Plancher de 80 % des lignes pour le projet, mesuré par Build and Test sur la suite complète avec `npm run test:coverage` ; une exécution à portée d'unité ne le juge pas. `team.md`
- Aucun seuil n'est abaissé pour faire passer une exécution.

## Volume attendu (stratégie Standard : 5 à 8 tests par composant)

| Composant | Fichier de test | Tests |
|---|---|---|
| Dépôt (cache, verrou, version) | `tests/repository/argumentaire.test.ts` | 8 |
| Contrôle de neutralité | `tests/argumentaire/controle.test.ts` | 8 |
| Demande et clé d'administration | `tests/argumentaire/demande.test.ts`, `tests/argumentaire/cle.test.ts` | 8 |
| Génération Bedrock | `tests/argumentaire/generation.test.ts` | 7 |
| Gestionnaire GET et POST | `tests/argumentaire/handler.test.ts` | 12 |
| Panneau du site | `tests/site/argumentaire.test.ts` | 8 |
| Construction | `tests/site/build-site.test.ts` | 3 nouveaux |
| Contrôles Terraform | `tests/infra/argumentaire-terraform.test.ts` | 8 |

## Simulations et données

- Bedrock renvoie des textes littéraux : valide (deux paragraphes, 150 à 250 mots), trop court, avec mot d'opinion, déséquilibré.
- Le test de fumée après déploiement (`GET /api/argumentaire` : 200 ou 503 ; `POST /api/argumentaire/regeneration` sans clé : 401) et `scripts/verifier-bedrock.sh` exigent AWS : ils relèvent de Build and Test et du déploiement, pas de cette commande.

## Assumptions & Open Questions

- [assumption] Les tests réutilisent la configuration de `vitest.config.ts`, avec un projet `jsdom` pour le site.
- Question ouverte : None.
