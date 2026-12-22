# Plan de génération de code — u4-durcissement

## Summary

- Builds: le durcissement du déploiement : limite de débit sur `POST /api/votes` (5 par seconde, pointe 10), tests d'accessibilité `axe-core`, tests des fichiers Terraform, test de fumée par `curl`, documentation de déploiement et liste de contrôle d'accessibilité
- Touches: `terraform/apigw.tf` et `terraform/variables.tf`, `tests/infra/`, `tests/site/accessibilite.test.ts`, `scripts/test-fumee.sh`, `scripts/verifier.sh`, `docs/deploiement.md`, `docs/accessibilite.md`, `package.json`
- Tests: environ 16 tests Vitest (6 sur le Terraform, 8 `axe-core` sur les écrans et états, 2 sur les scripts), écrits avant le code (TDD)

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `security-design` (NFR3 à NFR8), `infrastructure-specification`, `monitoring-design`, `cicd-pipeline`, `contract-summary` (C4), `unit-of-work`, `requirements`.
- Pratiques d'équipe : TDD, couverture de lignes de 80 %, Prettier, ESLint, Terraform formaté par `terraform fmt`. `team.md`

## Choix de construction

- Aucune Lambda ni ressource AWS nouvelle : un bloc `route_settings` s'ajoute au stage `prod` de l'API de vote, avec deux variables Terraform (`limite_votes_debit`, valeur 5, et `limite_votes_pointe`, valeur 10). `infrastructure-specification`
- Les tests du Terraform suivent le style de `tests/infra/argumentaire-terraform.test.ts` : lecture des `.tf` en texte. `security-design`
- Les tests `axe-core` chargent `site/index.html` dans jsdom (projet `jsdom` de Vitest) et jouent les états Chargement, Affiche, Erreur et Vide du vote, de la carte et de l'argumentaire en rendant visibles les blocs concernés. `axe-core` est ajouté aux dépendances de développement. NFR6.1
- Le test de fumée `scripts/test-fumee.sh <url CloudFront>` envoie un vrai vote : il compte dans les résultats (accepté, exercice jetable). Il ne se lance pas dans `verifier.sh` (il exige un déploiement). NFR8.10
- `scripts/verifier.sh` reçoit un contrôle de présence et de syntaxe de `scripts/test-fumee.sh` (`bash -n`). `cicd-pipeline`
- La documentation va dans un nouveau dossier `docs/` (le dépôt n'a ni README ni dossier de documentation). NFR5.2, NFR6.2
- Aucun `terraform apply` n'est lancé par cette étape. `cicd-pipeline`

## Plan d'exécution

### Étape 1 — Structure et lanceur de test

- [x] Ajouter `axe-core` aux `devDependencies` de `package.json` ; vérifier que `vitest.config.ts` inclut `tests/infra/**` et `tests/site/**` ; enregistrer la commande à portée d'unité dans `unit-test-instructions.md`. Source : NFR6.1, NFR8.9.

### Étape 2 — Terraform : limite de débit du vote — Red, Green, Refactor

- [x] Red : `tests/infra/durcissement-terraform.test.ts` (route `POST /api/votes` limitée à 5 et 10 par variables dans `route_settings` du stage de l'API de vote ; la route d'administration reste à 1 ; aucune réponse de passerelle personnalisée (HTTP API) ; conservation des journaux à 14 jours via `retention_journaux_jours` ; format d'accès sans adresse IP ni agent utilisateur ; aucun fichier `*.tfstate` ni `terraform.tfvars` dans le dépôt). Enregistrer la sortie en échec. Source : NFR3.1, NFR3.3, NFR4.3, NFR5.2, NFR8.9.
- [x] Green : `terraform/apigw.tf` (bloc `route_settings` du stage `prod` de l'API de vote) et `terraform/variables.tf` (variables `limite_votes_debit` et `limite_votes_pointe`, avec validation positive). Vérifier `terraform fmt -check` et `terraform validate` (sans `apply`).
- [x] Refactor.

### Étape 3 — Accessibilité du site — Red, Green, Refactor

- [x] Red : `tests/site/accessibilite.test.ts` sous jsdom avec `axe-core` : aucune violation de niveau A ou AA sur la page d'accueil dans l'état initial, sur le formulaire de vote avec erreur de validation, avec erreur réseau et après vote ; sur la carte (chargement, données, erreur) ; sur le panneau de l'argumentaire (chargement, affiché, indisponible). Les règles qui exigent un rendu réel (contraste) sont désactivées dans jsdom et vérifiées par la liste de contrôle manuelle. Source : NFR6.1, NFR6.3.
- [x] Green : corriger dans `site/index.html`, `site/style.css`, `site/vote.js`, `site/carte.js` ou `site/argumentaire.js` toute violation relevée, sans changer le comportement testé par les tests existants. Chaque correction est nommée dans `code-summary.md`.
- [x] Refactor.

### Étape 4 — Test de fumée et contrôle du script — Red, Green, Refactor

- [x] Red : `tests/infra/scripts.test.ts` (le script existe, est exécutable, passe `bash -n`, refuse l'absence d'argument avec un code non nul et un message, n'utilise que `curl` et accepte une URL sans barre finale ; il n'écrit aucune clé d'administration). Source : NFR8.10.
- [x] Green : `scripts/test-fumee.sh` (`POST /api/votes` accepté, `GET /api/resultats` 200, `GET /api/argumentaire` 200 ou 503 `argumentaire_indisponible`, avec sortie claire par contrôle et code de sortie non nul au premier échec) ; contrôle `bash -n scripts/test-fumee.sh` ajouté à `scripts/verifier.sh`. Source : NFR8.10.
- [x] Refactor.

### Étape 5 — Documentation de déploiement et d'accessibilité

- [x] `docs/deploiement.md` : prérequis (accès aux modèles Bedrock, variable de la clé d'administration, identifiants AWS), sauvegarde manuelle de l'état local, `bash scripts/verifier.sh`, `scripts/verifier-bedrock.sh`, `terraform plan` et `terraform apply`, `scripts/test-fumee.sh`, retour arrière par redéploiement depuis Git ou `terraform destroy`. Source : NFR5.2, NFR8.10.
- [x] `docs/accessibilite.md` : liste de contrôle manuelle avant production (clavier, lecteur d'écran, zoom à 200 %, contraste 4,5:1 et 3:1, largeur 360 px) avec un tableau de résultats à remplir. Source : NFR6.2, NFR6.3.

### Étape 6 — Vérification finale

- [x] Prettier et ESLint sans erreur ; suite de tests de l'unité verte ; couverture de lignes d'au moins 80 % sur la suite complète ; `terraform fmt -check` et `terraform validate` ; `bash scripts/build.sh`. Source : NFR8.9.

### Étape 7 — Traçabilité et documentation

- [x] Écrire `code-summary.md`, `source-manifest.json` et `traceability.json`.

## Assumptions & Open Questions

- [assumption] Les règles `axe-core` de contraste et de visibilité ne sont pas fiables sous jsdom : elles sont désactivées dans les tests et couvertes par la liste de contrôle manuelle. `security-design`
- [assumption] Les valeurs 5 et 10 par défaut des variables viennent de `security-design` ; l'humain peut les changer au déploiement. `security-design`
- [assumption] `docs/` est créé par cette étape ; ce n'est pas un fichier de la personne. `infrastructure-specification`
- [assumption] `axe-core` s'ajoute aux dépendances de développement, avec la version courante au moment de l'installation. `security-design`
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
