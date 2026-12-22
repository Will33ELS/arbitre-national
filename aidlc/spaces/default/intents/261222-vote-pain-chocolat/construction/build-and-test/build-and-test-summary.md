# Résumé de Build and Test

## Résultat
- Construction : réussie (`npm run build`, code 0).
- Tests : 189 réussis sur 189 (21 fichiers). Couverture de lignes : 96,28 % (plancher de 80 %).
- Prettier, ESLint, `terraform fmt -check`, `terraform validate` : réussis. Aucun `apply` ni `plan`.
- Les tests du site tournent dans jsdom (émulateur de DOM), pas dans un vrai navigateur.

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| T-01 | u1 NFR3.1 | Validation stricte du vote, 400 `donnees_invalides` sans écriture | Test vert | `tests/shared/validation.test.ts`, `tests/vote/handler.test.ts` | build-and-test | Met |
| T-02 | u1 NFR1.5 / NFR7.3 | Incrément atomique, une écriture sans lecture préalable | Test vert | `tests/repository/compteurs.test.ts` | build-and-test | Met |
| T-03 | u1 NFR2.1, NFR2.3 | Lecture fortement cohérente ; 500 `erreur_interne` sur échec | Test vert | `tests/repository/compteurs.test.ts`, `tests/resultats/handler.test.ts` | build-and-test | Met |
| T-04 | u1 NFR7.2, NFR3.4, NFR5.4, NFR2.2 | Lambda 256 Mo / 5 s, IAM minimal, chiffrement, récupération à un instant donné | Terraform validé, tests d'infrastructure verts | `terraform validate`, `tests/infra/*.test.ts` | build-and-test | Met |
| T-05 | u1 NFR4.1, NFR4.3, NFR4.5 | Journaux de base sans donnée personnelle ni IP | Tests verts | `tests/vote`, `tests/resultats`, `tests/infra` | build-and-test | Met |
| T-06 | u1 NFR7.1, NFR7.4 | Réponses sous 2 s dans 95 % des cas | Aucune mesure en charge | aucune | build-and-test | Unverified |
| T-07 | u1 NFR1.6 | Disponibilité 99,9 % par mois | Mesurable seulement en production | aucune | build-and-test | Unverified |
| T-08 | u2 NFR3.1 | Texte de l'API écrit comme texte simple | Test vert (pas de test d'injection HTML dédié) | `tests/site/carte.test.ts` | build-and-test | Met |
| T-09 | u2 NFR3.2, NFR3.3, NFR5.2 | CSP stricte, `/api/*` même domaine, HTTPS uniquement | Test d'infrastructure et de construction verts | `tests/site/build-site.test.ts`, `tests/infra` | build-and-test | Met |
| T-10 | u2 NFR7.3 | Première page ≤ 300 Ko compressé | 60 750 octets | `bash scripts/build.sh` | build-and-test | Met |
| T-11 | u2 NFR2.1, NFR7.2 | Relecture des résultats sans cache après vote, carte redessinée sans rechargement | Test vert (logique), délai de 2 s non mesuré | `tests/site/vote.test.ts`, `tests/site/carte.test.ts` | build-and-test | Unverified |
| T-12 | u2 NFR7.1 | Carte colorée < 3 s en 4G (95 %) | Aucune mesure en navigateur réel | aucune | build-and-test | Unverified |
| T-13 | u2 NFR6.1 / u1 NFR6.1 / u4 NFR6.1 | WCAG 2.1 AA, aucune violation `axe-core` sur tous les écrans | 0 violation en jsdom ; contrastes réels et cibles de 44 px non mesurés | `tests/site/accessibilite.test.ts` | build-and-test | Unverified |
| T-14 | u3 NFR1.2, NFR1.8, NFR2.1–NFR2.4 | Lecture sans appel Bedrock, un seul appel à la fois, cache intact sur échec, verrou 30 s, remplacement atomique, une nouvelle tentative | Tests verts (Bedrock simulé) | `tests/argumentaire`, `tests/repository/argumentaire.test.ts` | build-and-test | Met |
| T-15 | u3 NFR3.2, NFR3.3, NFR3.6 | Route d'administration en échec fermé, clé jamais versionnée, texte contrôlé | Tests verts, `.gitignore` vérifié par `verifier.sh` | `tests/argumentaire/cle.test.ts`, `controle.test.ts` | build-and-test | Met |
| T-16 | u3 NFR1.1, NFR1.4, NFR3.4, NFR3.5, NFR5.2, NFR5.3, NFR1.10 | 256 Mo / 25 s, cache 60 s (503 : 5 s), limite 1 req/s, IAM minimal, `eu-west-1`, récupération | Tests d'infrastructure verts | `tests/infra/argumentaire-terraform.test.ts` | build-and-test | Met |
| T-17 | u3 NFR5.1, NFR4.1, NFR4.2 | Aucune donnée de vote envoyée à Bedrock ; journaux sans clé ni texte | Tests verts | `tests/argumentaire/demande.test.ts`, `handler.test.ts` | build-and-test | Met |
| T-18 | u3 NFR1.5 (performance), NFR1.3 | Site attend 10 s ; première génération ≤ 25 s | Bornes testées ; NFR1.5 des fichiers u3 jugé périmé | `tests/argumentaire/generation.test.ts` | build-and-test | Met |
| T-19 | u3 NFR1.9 | Disponibilité 99,5 % par mois | Mesurable seulement en production | aucune | build-and-test | Unverified |
| T-20 | u4 NFR3.1, NFR3.2, NFR3.3 | Limite de `POST /votes` 5 req/s, pointes 10, sur le stage `prod` ; 429 au corps par défaut | Test Terraform vert ; 429 jamais déclenché en réel | `tests/infra/durcissement-terraform.test.ts` | build-and-test | Met |
| T-21 | u4 NFR4.1, NFR4.3 | Groupes de journaux 14 jours, sans IP | Test Terraform vert | `tests/infra/durcissement-terraform.test.ts` | build-and-test | Met |
| T-22 | u4 NFR5.2, NFR8.10 | État local ignoré par Git, procédure de déploiement et test de fumée présents | Fichiers présents, `bash -n` réussi ; l'état se trouve dans le dossier du dépôt (ignoré par Git) | `tests/infra/scripts.test.ts`, `docs/deploiement.md` | build-and-test | Met |
| T-23 | u4 NFR6.2, NFR6.3 | Liste de contrôle manuelle d'accessibilité passée avant production | Liste documentée, non encore passée | `docs/accessibilite.md` | build-and-test | Unverified |
| T-24 | u4 NFR8.9 / pratiques | TDD, couverture de lignes ≥ 80 % | 96,28 % | `npm run test:coverage` | build-and-test | Met |
| T-25 | Pratiques | Prettier, ESLint, `terraform fmt`, `terraform validate` réussis | Tous réussis | sorties ci-dessus | build-and-test | Met |
| T-26 | Pratiques | Tests exécutés en CI avant fusion | Pas encore de CI | — | ci-pipeline | N/A |

N/A (T-26) : CI Pipeline, plus loin dans ce plan, met en place l'exécution de ces tests avant fusion.

## Évaluation de préparation
Aucune commande n'échoue et aucune cible n'est `Not Met`. Les cibles `Unverified` sont des mesures de production ou de navigateur réel (latence, disponibilité, rendu, contrastes, liste manuelle), hors de portée de cette étape sans déploiement.

## Points ouverts reportés
Licence du fond de carte (Etalab) à confirmer ; images en data-URI de Pico.css bloquées par la CSP ; revue humaine de neutralité de l'argumentaire (AC3.1.3) avant production ; modèle Bedrock par défaut à confirmer au déploiement ; test de fumée qui compte un vote réel ; `Scan` paginé et rejet de PUT/PATCH/DELETE non testés.
