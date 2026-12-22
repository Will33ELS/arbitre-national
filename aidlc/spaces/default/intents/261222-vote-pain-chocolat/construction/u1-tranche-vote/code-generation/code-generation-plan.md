# Plan de génération de code — u1-tranche-vote

## Summary

- Builds: la tranche fine de bout en bout (site de vote, API `POST /api/votes` et `GET /api/resultats`, table DynamoDB, socle Terraform S3 + CloudFront + API Gateway + Lambda)
- Touches: `package.json`, `src/`, `site/`, `referentiel/`, `terraform/`, `openapi.yaml`, `scripts/`, `tests/`
- Tests: environ 38 tests Vitest (unitaires et intégration des Lambdas avec DynamoDB simulé), écrits avant le code (TDD)
- Adds: 1 élément de modèle de données qu'aucune exigence ne demande (clé `cle` de la table de l'argumentaire) ; voir Assumptions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `functional-spec`, `rules`, `entities`, `contract-summary`, `performance-design`, `security-design`, `infrastructure-specification`, `unit-of-work`, `requirements`.
- Pratiques d'équipe : TDD, couverture de lignes de 80 %, Prettier, ESLint et `terraform fmt`, TypeScript sur Node.js. `team.md`

## Choix de construction

- Langage : TypeScript sur Node.js 20, tests avec Vitest, empaquetage des Lambdas avec esbuild, SDK AWS v3 pour DynamoDB. [assumption]
- Les Lambdas sont empaquetées par `scripts/build.sh` dans `dist/` puis zippées par Terraform (fournisseur `archive`, qui n'est pas un service AWS). [assumption]
- Le référentiel des 101 départements est le fichier unique `referentiel/departements.json`, copié dans `dist/` (Lambdas) et dans `dist/site/` à la construction. `contract-summary` `entities`
- Le site est en HTML et JavaScript sans framework : la logique est dans `site/vote.js` (module testable), la page dans `site/index.html`. `functional-spec`
- Les tests de site s'exécutent sous Vitest avec l'environnement `jsdom`. [assumption]

## Plan d'exécution

### Étape 1 — Structure du projet et configuration de production

- [x] Créer `package.json` (scripts `test`, `test:unit`, `test:coverage`, `lint`, `format:check`, `build`), `tsconfig.json`, `.prettierrc`, `eslint.config.js`, `.gitignore` (ajout de `node_modules/`, `dist/`, `coverage/`, `*.tfstate*`, `.terraform/` : le `.gitignore` existant est complété, sans retirer de ligne). Source : BR3.1, team.md Code Style.
- [x] Créer `referentiel/departements.json` : 101 entrées `{ codeDepartement, nom, zone }` (01 à 19, 21 à 95, 2A, 2B, 971 à 974, 976). Source : entité `Departement`, BR1.2.
- [x] Créer `openapi.yaml` fusionnant les fragments C1 et C2, avec les codes d'erreur `donnees_invalides`, `erreur_interne`, `version_non_geree`. Source : C1, C2.

### Étape 2 — Outillage de test

- [x] Installer les dépendances et créer `vitest.config.ts` (projets `node` et `jsdom`, rapport de couverture v8 avec seuil de lignes à 80 % dans la seule commande `test:coverage`). Enregistrer la commande à portée de l'unité dans `unit-test-instructions.md` : `npx vitest run tests/shared tests/repository tests/vote tests/resultats tests/site`.

### Étape 3 — Référentiel des départements (modèle de données) — Red, Green, Refactor

- [x] Red : `tests/shared/referentiel.test.ts` (101 codes uniques ; 2A, 2B, 971 à 976 présents ; code valide exact ; refus de `2a`, ` 75`, `1`, `20`, `99` ; zone parmi `metropole`, `corse`, `outre-mer`). Enregistrer la sortie en échec. Source : BR1.2, entité `Departement`.
- [x] Green : `src/shared/referentiel.ts` (`estCodeValide`, `listerDepartements`).
- [x] Refactor : tests verts, typage strict.

### Étape 4 — Accès aux données (compteurs) — Red, Green, Refactor

- [x] Red : `tests/repository/compteurs.test.ts` avec DynamoDB simulé (`UpdateItem` atomique avec `ADD`, création à zéro et `derniereMiseAJour` à l'écriture ; compteur du bon camp ; `Scan` fortement cohérent ; erreur de stockage remontée ; aucune tentative automatique sur l'écriture, 3 essais en lecture). Source : BR1.4, BR1.5, BR1.7, entité `ResultatDepartement`.
- [x] Green : `src/repository/compteurs.ts` (client DynamoDB avec délai de 2 s en écriture sans nouvelle tentative et de 1 s en lecture avec 3 essais ; attributs `codeDepartement`, `compteurPainAuChocolat`, `compteurChocolatine`, `derniereMiseAJour`).
- [x] Refactor : isoler la construction du client pour les tests.

### Étape 5 — Logique métier — Red, Green, Refactor

- [x] Red : `tests/shared/validation.test.ts` et `tests/shared/calcul.test.ts` (corps strict : JSON mal formé, non-objet, champ inconnu, types non textuels, corps de plus de 1 Ko, camp inconnu, code inconnu ; calcul : zéro vote donne `aucun-vote`, égalité, majorité, pourcentages entiers dont la somme vaut 100 %, 101 départements dont ceux sans ligne). Source : BR1.1, BR1.2, BR1.3, BR1.6.
- [x] Green : `src/shared/validation.ts`, `src/shared/calcul.ts`, `src/shared/erreurs.ts` (format `{ code, message }`).
- [x] Refactor.

### Étape 6 — API (Lambdas vote et résultats) — Red, Green, Refactor

- [x] Red : `tests/vote/handler.test.ts` (201 sur vote valide ; 400 `donnees_invalides` sans écriture ; 400 `version_non_geree` ; 500 `erreur_interne` sur erreur de stockage ; journaux sans donnée personnelle) et `tests/resultats/handler.test.ts` (200 avec 101 départements ; 500 sur erreur de lecture ; 400 `version_non_geree`). Source : BR1.1 à BR1.7, BR3.1, C1, C2, AC1.5.1.
- [x] Green : `src/vote/handler.ts`, `src/resultats/handler.ts`, `src/shared/logger.ts` (journaux JSON, sans IP ni identifiant de visiteur).
- [x] Refactor.

### Étape 7 — Comportement du site — Red, Green, Refactor

- [x] Red : `tests/site/vote.test.ts` sous jsdom (validation du formulaire sans envoi, envoi avec délai de 10 s, confirmation et pose de l'indicateur `aVote`, message déjà voté à l'ouverture, erreur avec choix conservé et bouton Réessayer, message sur 429, bouton désactivé pendant l'envoi, liste des 101 départements). Source : BR2.1 à BR2.8, AC1.1.1, AC1.1.3, AC1.2.1, AC1.3.1, AC1.4.1, AC1.4.2.
- [x] Green : `site/vote.js`, `site/index.html` (attributs `data-testid` sur les éléments interactifs), `site/style.css`.
- [x] Refactor.

### Étape 8 — Configuration d'environnement et de construction

- [x] `scripts/build.sh` : esbuild des deux Lambdas, copie du référentiel dans `dist/` et `dist/site/`.
- [x] `terraform/` : `versions.tf`, `variables.tf` (région `eu-west-3`), `dynamodb.tf` (table des compteurs, clé `codeDepartement`, à la demande, PITR ; table de l'argumentaire, à la demande), `lambda.tf` (deux fonctions 256 Mo, délai 5 s, rôles IAM au moindre privilège, groupes de journaux conservés 14 jours), `apigw.tf` (HTTP API, étape `prod`, routes `POST /api/votes` et `GET /api/resultats`, journaux d'accès sans IP), `s3.tf` (bucket privé, contrôle d'accès d'origine, objet racine `index.html`), `cloudfront.tf` (comportement par défaut vers S3, comportements `/api/resultats`, `/api/argumentaire` et `/api/*`, chemin d'origine `/prod`, en-têtes de sécurité, `Host` non transmis), `outputs.tf` (sorties C4). Source : `infrastructure-specification`, C4, AC4.1.1, AC4.1.2, AC4.3.1.
- [x] Vérifier `terraform fmt -check` et `terraform validate` (sans `apply`).
- [x] `scripts/verifier.sh` : format, lint, compilation, tests avec couverture, `terraform validate` et `plan`, selon `cicd-pipeline`.

### Étape 9 — Documentation et traçabilité

- [x] `README.md` n'est pas créé : les notes de construction vont dans `code-summary.md`.
- [ ] Écrire `code-summary.md`, `source-manifest.json` et `traceability.json`.

## Assumptions

- [assumption] Étape 8 : la table de l'argumentaire a une clé de partition `cle` (texte), choisie ici pour pouvoir créer la table exposée par `table_argumentaire` ; `u3-argumentaire` peut la compléter. Aucune exigence ne nomme cette clé.

## Assumptions & Open Questions

- [assumption] Node.js 20, Vitest, esbuild et le SDK AWS v3 sont les outils par défaut de la pile TypeScript choisie.
- [assumption] L'envoi réel vers AWS (`terraform apply`) n'est pas fait par cette étape ; le déploiement est manuel. `cicd-pipeline`
- Question ouverte : None.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "tdd",
  "source": "team",
  "ordering": "write a failing test for each behaviour before implementing it, then implement to green. [Q3]",
  "scope": "mvp",
  "test_strategy": "standard",
  "project_type": "greenfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: tdd\n- **Methodology evidence**: [Q3]\n- **Ordering**: write a failing test for each behaviour before implementing it, then implement to green. [Q3]\n- **Methodology evidence**: l'équipe a choisi d'écrire les tests avant le code [Q3]\n- Nous respectons un plancher de couverture de lignes de 80 %, exécuté en CI avant fusion [scope]\n- Nous testons la Lambda TypeScript avec Bedrock et DynamoDB simulés, et passons un test de fumée après déploiement [assumption]"
    }
  ],
  "obligations": {
    "strategy": "standard",
    "strategy_volume": [
      "Five to eight tests per component.",
      "Unit tests plus integration tests for key boundaries.",
      "Add E2E, performance, or security tests when requirements demand them."
    ],
    "scope_floor": [
      "Meet an 80% line-coverage floor.",
      "Run the selected tests in CI before merge."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "tdd",
    "runner_step": "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - Red: write the failing tests and record the failing command output.",
      "Data model / database behavior - Green: implement only enough behavior to pass.",
      "Data model / database behavior - Refactor: improve the implementation while tests stay green.",
      "Repository / data access - Red: write the failing tests and record the failing command output.",
      "Repository / data access - Green: implement only enough behavior to pass.",
      "Repository / data access - Refactor: improve the implementation while tests stay green.",
      "Business logic - Red: write the failing tests and record the failing command output.",
      "Business logic - Green: implement only enough behavior to pass.",
      "Business logic - Refactor: improve the implementation while tests stay green.",
      "API / endpoint - Red: write the failing tests and record the failing command output.",
      "API / endpoint - Green: implement only enough behavior to pass.",
      "API / endpoint - Refactor: improve the implementation while tests stay green.",
      "Frontend behavior - Red: write the failing tests and record the failing command output.",
      "Frontend behavior - Green: implement only enough behavior to pass.",
      "Frontend behavior - Refactor: improve the implementation while tests stay green.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:fb847e74f18a41516c33d2f07bb4e34841a5bf3c5dac58ddc6b299b67bf4fd6b",
  "contract_sha256": "sha256:2eee4fddddcff34d35cf74c69568ade90b53ec818db8588fa45d7d6f0527bbf6"
}
```
