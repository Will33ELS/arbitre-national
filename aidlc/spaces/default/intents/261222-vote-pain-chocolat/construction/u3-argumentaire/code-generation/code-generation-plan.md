# Plan de génération de code — u3-argumentaire

## Summary

- Builds: l'argumentaire IA neutre : Lambda de lecture et de régénération (cache DynamoDB, verrou, appel Bedrock, contrôle de neutralité), seconde API en `eu-west-1`, panneau du site, Terraform associé et script de vérification Bedrock
- Touches: `src/argumentaire/`, `src/repository/argumentaire.ts`, `site/` (`argumentaire.js`, `index.html`, `style.css`), `terraform/` (nouveaux fichiers `argumentaire.tf` et `ouest.tf`, plus `cloudfront.tf`, `dynamodb.tf`, `outputs.tf`, `versions.tf`, `variables.tf` de u1), `openapi.yaml`, `scripts/` (`build.sh`, `verifier.sh`, `verifier-bedrock.sh`), `package.json`, `.gitignore`, `contract-summary.md`, `tests/`
- Tests: environ 55 tests Vitest (dépôt de données, contrôle, génération, gestionnaire, panneau du site, contrôles Terraform et de construction), écrits avant le code (TDD)

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `functional-spec`, `rules` (BR6.1 à BR6.17), `entities`, `contract-summary` (C3, C4), `performance-design`, `security-design`, `infrastructure-specification`, `monitoring-design`, `cicd-pipeline`, `unit-of-work`, `requirements`.
- Pratiques d'équipe : TDD, couverture de lignes de 80 %, Prettier, ESLint, TypeScript sur Node.js, Terraform formaté par `terraform fmt`. `team.md`

## Choix de construction

- Une seule Lambda (`src/argumentaire/handler.ts`) sert les deux routes ; la logique est dans des modules purs testables : `controle.ts` (neutralité), `demande.ts` (texte fixe sans vote), `generation.ts` (Bedrock, nouvelle tentative unique), `cle.ts` (clé d'administration), plus le dépôt `src/repository/argumentaire.ts`. `logical-components`
- Le code suit le style du socle de u1 : fonctions en français, `reponseJson` et `reponseErreur`, `journaliser`, client DynamoDB créé hors du gestionnaire. `src/resultats/handler.ts`
- Le SDK Bedrock `@aws-sdk/client-bedrock-runtime` est fourni par le runtime Node.js 22 (externe à l'archive, comme DynamoDB) ; il est ajouté aux dépendances de développement pour le typage et les tests. [assumption]
- Le panneau est un module `site/argumentaire.js` testable sous jsdom, indépendant de la carte ; il lit `GET /api/argumentaire`, retente après `Retry-After` (BR6.13) et affiche le texte en brut (jamais en HTML). `functional-spec` `security-design`
- Terraform : les ressources de u3 sont dans de nouveaux fichiers sous `terraform/` avec un second fournisseur `aws` à l'alias `ouest` en `eu-west-1`. u3 modifie aussi des ressources de u1 (action nommée par `infrastructure-specification`) : la table `argumentaire` d'`eu-west-3` et sa sortie sont retirées, le comportement `/api/argumentaire` est réorienté vers l'origine d'`eu-west-1`, un comportement `/api/argumentaire/regeneration`, la seconde origine et la réponse d'erreur 503 sont ajoutés. `infrastructure-specification`
- Aucun `terraform apply` n'est lancé par cette étape. `cicd-pipeline`

## Plan d'exécution

### Étape 1 — Structure, dépendance et lanceur de test

- [x] Créer les dossiers `src/argumentaire/` et `tests/argumentaire/` et un fichier de test amorce ; ajouter `@aws-sdk/client-bedrock-runtime` aux `devDependencies` de `package.json` ; vérifier que `vitest.config.ts` inclut `tests/argumentaire/**` ; ajouter `tests/argumentaire` et `tests/infra` à `test:unit`. Enregistrer la commande à portée d'unité dans `unit-test-instructions.md`. Source : NFR8.1.

### Étape 2 — Dépôt de données (table de l'argumentaire) — Red, Green, Refactor

- [x] Red : `tests/repository/argumentaire.test.ts` avec `aws-sdk-client-mock` : lecture de la ligne `argumentaire` (versionArgumentaire, texte, dateGeneration) ; absence d'entrée ; prise du verrou par écriture conditionnelle (ligne `verrou`, `jeton`, `expireLe` = pose + 30 s) refusée si un verrou non expiré existe ; verrou expiré repris ; remplacement atomique de l'entrée avec versionArgumentaire + 1 (1 à la première) ; libération du verrou seulement par le détenteur du jeton ; temps de repos de 30 s conservé après un échec (BR6.9). Enregistrer la sortie en échec. Source : BR6.1, BR6.2, BR6.9, BR6.10, entités `ArgumentaireEnCache` et `VerrouDeGeneration`.
- [x] Green : `src/repository/argumentaire.ts` (clé de partition `cle` ; attributs `versionArgumentaire`, `texte`, `dateGeneration`, `jeton`, `expireLe`, tous nommés par `entities.md`).
- [x] Refactor.

### Étape 3 — Logique métier : contrôle, demande, clé — Red, Green, Refactor

- [x] Red : `tests/argumentaire/controle.test.ts` (150 à 250 mots ; deux paragraphes ; écart d'au plus 20 % entre les deux ; mots d'opinion refusés, y compris avec accents et majuscules ; écarts rappelés dans le message de nouvelle tentative), `tests/argumentaire/demande.test.ts` (texte fixe sans résultat de vote ni donnée personnelle, identique à chaque appel), `tests/argumentaire/cle.test.ts` (clé absente, vide, trop courte (moins de 32 caractères) ou fausse refusée ; clé juste acceptée ; comparaison à temps constant ; clé de configuration trop courte : refus fermé). Source : BR6.3, BR6.4, BR6.5, BR6.8, NFR3.2, NFR3.3.
- [x] Green : `src/argumentaire/controle.ts`, `demande.ts`, `cle.ts`.
- [x] Refactor.

### Étape 4 — Génération par Bedrock — Red, Green, Refactor

- [x] Red : `tests/argumentaire/generation.test.ts` avec Bedrock simulé (texte valide écrit ; refus du contrôle puis une seule nouvelle génération avec les écarts ; deuxième refus : échec sans écriture ; erreur ou délai Bedrock : échec ; budget de temps de 10 s par appel et 25 s au total ; modèle et profil lus de la configuration ; aucune écriture d'un texte refusé). Source : BR6.2, BR6.5, BR6.15, BR6.17, NFR1.3, NFR2.4.
- [x] Green : `src/argumentaire/generation.ts` (client `BedrockRuntimeClient` créé hors du gestionnaire, région de la fonction).
- [x] Refactor.

### Étape 5 — Gestionnaire de l'API — Red, Green, Refactor

- [x] Red : `tests/argumentaire/handler.test.ts` (GET avec entrée : 200 sans appel Bedrock ; cache vide : verrou, génération, écriture, 200 ; cache vide avec verrou actif : 503 `argumentaire_indisponible` et `Retry-After: 5` sans appel Bedrock ; échec de génération : 503 sans cache ; POST régénération sans clé ou fausse : 401 `non_autorise` sans Bedrock ; clé juste : 200 avec version + 1 ; verrou pris ou temps de repos : 409 `generation_en_cours` ; échec : ancien texte conservé et 503 ; `X-Api-Version` non géré : 400 ; journaux JSON sans clé ni texte complet ; versionArgumentaire en chaîne dans la réponse). Source : BR6.1, BR6.2, BR6.6 à BR6.10, BR6.13, BR6.16, C3.
- [x] Green : `src/argumentaire/handler.ts` ; ajouter les codes `non_autorise`, `generation_en_cours` et `argumentaire_indisponible` à `src/shared/erreurs.ts` (modification d'un fichier de u1, tests existants conservés).
- [x] Refactor.

### Étape 6 — Panneau du site — Red, Green, Refactor

- [x] Red : `tests/site/argumentaire.test.ts` sous jsdom (états Chargement, Affiche (texte en brut, mention « Texte généré par IA », date) et Indisponible avec message clair ; texte HTML affiché sans interprétation ; une nouvelle tentative après un échec réseau ; 503 : relecture après `Retry-After`, jusqu'à 25 s au total (BR6.13) puis Indisponible ; le vote et la carte restent utilisables dans tous les états ; en-tête `X-Api-Version: 1`). Source : AC3.1.1, AC3.1.2, AC3.3.1, BR6.12 à BR6.14, NFR3.1.
- [x] Green : `site/argumentaire.js`, panneau et son titre dans `site/index.html` (identifiants `data-testid`), styles dans `site/style.css` (sans style en ligne ni script en ligne).
- [x] Refactor.

### Étape 7 — Terraform de l'unité et changements des ressources de u1

- [x] Red : `tests/infra/argumentaire-terraform.test.ts` (contrôles statiques des fichiers `.tf` : fournisseur `ouest` en `eu-west-1` ; table de u3 à la demande avec récupération à un instant donné ; variable `cle_administration` sensible avec validation d'au moins 32 caractères ; rôle IAM limité à `bedrock:InvokeModel`, aux quatre actions DynamoDB sur la table de u3 et au groupe de journaux de la fonction ; route `POST /api/argumentaire/regeneration` limitée à 1 req/s ; rétention des journaux de 14 jours ; comportement exact `/api/argumentaire` réorienté vers l'origine d'`eu-west-1`, avec chaînes de requête exclues de la clé de cache ; comportement `/api/argumentaire/regeneration` avant lui ; réponse d'erreur 503 à durée minimale 0 ; plus de table `argumentaire` ni de sortie `table_argumentaire` d'`eu-west-3`). Source : NFR3.2 à NFR3.5, NFR5.2, NFR8.4, `infrastructure-specification`.
- [x] Green : nouveau `terraform/ouest.tf` (second fournisseur `aws` alias `ouest`) et `terraform/argumentaire.tf` (table, groupes de journaux, rôle et politique, fonction, API HTTP, intégration, routes, étape `prod`, limitation, permission) ; `terraform/cloudfront.tf` (seconde origine `argumentaire`, réorientation du comportement `/api/argumentaire`, comportement `/api/argumentaire/regeneration`, politiques de clé de cache et de requête d'origine sans chaîne de requête, réponse d'erreur 503) ; `terraform/dynamodb.tf` (retrait de la table `argumentaire` d'`eu-west-3`) ; `terraform/outputs.tf` (retrait de `table_argumentaire`, ajout de `api_argumentaire_id`, `api_argumentaire_url`, `nom_stage_api_argumentaire`, `nom_lambda_argumentaire`, `table_argumentaire_eu_west_1`) ; `terraform/variables.tf` (variables `region_argumentaire`, `cle_administration`, `modele_bedrock`, `profil_inference_bedrock`). Vérifier `terraform fmt -check` et `terraform validate` (sans `apply`). Une API HTTP n'accepte pas de limitation propre à une route sans étape de la même API : elle est posée par `route_settings` de l'étape.
- [x] Refactor.

### Étape 8 — Contrat, construction et scripts

- [x] Red : `tests/site/build-site.test.ts` étendu (`argumentaire.js` copié avec empreinte dans son nom et référencé par `index.html` ; poids total d'au plus 300 Ko compressé ; aucun script ni style en ligne) et un test de construction de la Lambda (`dist/argumentaire/index.js`). Source : NFR3.1, NFR5.4, NFR7.3.
- [x] Green : `scripts/build.sh` (boucle des Lambdas avec `argumentaire`, empreinte pour `argumentaire.js`) ; `scripts/verifier.sh` (contrôles de l'archive `dist/argumentaire`, de l'empreinte et de la couverture par `.gitignore` de `*.tfstate*` et `*.tfvars`) ; `scripts/verifier-bedrock.sh` (AWS CLI : profil d'inférence UE et modèle disponibles dans `eu-west-1` et ses régions de destination, appel d'invocation minimal, explication de l'accès à activer à la main ; ne s'exécute pas dans `verifier.sh`) ; `openapi.yaml` (routes `GET /api/argumentaire` et `POST /api/argumentaire/regeneration`, codes 200, 400, 401, 409, 503, en-tête `X-Cle-Administration`) ; `.gitignore` (ajout de `*.tfvars`, le seul changement à ce fichier : il garde la clé hors du dépôt, [Q2]) ; `aidlc/.../inception/contract-design/contract-summary.md` (C3 et C4 : seconde API, sortie renommée).
- [x] Refactor.

### Étape 9 — Vérification finale

- [x] Prettier et ESLint sans erreur ; suite de tests de l'unité verte ; couverture des fichiers de l'unité d'au moins 80 % ; `terraform fmt -check` et `terraform validate` ; `bash scripts/build.sh`. Source : NFR8.1, NFR8.2.

### Étape 10 — Documentation et traçabilité

- [ ] Écrire `code-summary.md`, `source-manifest.json` et `traceability.json`.

## Assumptions & Open Questions

- [assumption] Le choix de la base du compteur de mots et de la liste des mots d'opinion est celui de `rules.md` (BR6.4) ; la liste est un tableau lisible dans `controle.ts` et se corrige sans autre changement. `rules`
- [assumption] L'identifiant du modèle Haiku et du profil d'inférence UE vient des variables Terraform `modele_bedrock` et `profil_inference_bedrock`, dont la valeur par défaut est celle du script de vérification ; l'humain la confirme au déploiement. `infrastructure-specification`
- [assumption] Le format de `dateGeneration` est une date ISO 8601 en UTC, aucune exigence ne le fixe. `entities`
- [assumption] La limite de 1 req/s de la route d'administration est posée par `route_settings` de l'étape de la seconde API. `infrastructure-specification`
- [assumption] L'envoi réel vers AWS (`terraform apply`) et le script de vérification Bedrock (qui exige des identifiants AWS) ne sont pas lancés par cette étape. `cicd-pipeline`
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
