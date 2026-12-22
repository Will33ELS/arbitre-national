# Résultats des tests

## Construction
`npm run build` : code 0 (dist/vote, dist/resultats, dist/argumentaire, dist/site, 60 750 octets compressés).

## Commandes de tests d'unité (une fois chacune)
| Unité | Commande | Fichiers | Tests | Code |
|---|---|---|---|---|
| u1 | `npx vitest run tests/shared tests/repository tests/vote tests/resultats tests/site` | 12 | 126 | 0 |
| u2 | `npx vitest run tests/site/carte.test.ts tests/site/vote.test.ts tests/site/build-site.test.ts` | 3 | 55 | 0 |
| u3 | `npx vitest run tests/repository/argumentaire.test.ts tests/argumentaire tests/site/argumentaire.test.ts tests/site/build-site.test.ts tests/infra/argumentaire-terraform.test.ts` | 10 | 81 | 0 |
| u4 | `npx vitest run tests/infra/durcissement-terraform.test.ts tests/infra/scripts.test.ts tests/site/accessibilite.test.ts` | 3 | 19 | 0 |

## Couverture du projet
`npm run test:coverage` (seuil de lignes 80 %) : code 0, 21 fichiers, 189 tests réussis, lignes 96,28 %, instructions 94,76 %, branches 88,32 %, fonctions 96,5 %.

## Autres contrôles
`npm run lint` code 0 ; `npm run format:check` code 0 ; `terraform fmt -check -recursive` code 0 ; `terraform validate` code 0 (« The configuration is valid »).

## Échecs
Aucun.

## Matrice de vérification
Voir `build-and-test-summary.md` (`## Target Verification Matrix`) : 18 `Met`, 7 `Unverified`, 1 `N/A`, 0 `Not Met`, aucun `Pending`.
