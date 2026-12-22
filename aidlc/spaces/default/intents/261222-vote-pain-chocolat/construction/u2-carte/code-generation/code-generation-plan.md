# Plan de génération de code — u2-carte

## Summary

- Builds: la carte de France colorée par camp, sa légende, son panneau de détail, le tableau accessible et l'actualisation après un vote, côté site
- Touches: `site/` (`carte.js`, `carte.css`, `fond-carte.svg` intégré à `index.html`, `vote.js`, `index.html`), `scripts/build.sh`, `tests/site/`, `vitest.config.ts`
- Tests: environ 30 tests Vitest sous jsdom (carte, panneau, tableau, actualisation, signaux avec le formulaire) et des contrôles de construction, écrits avant le code (TDD)

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `functional-spec`, `frontend-components`, `contract-summary` (C2), `performance-design`, `security-design`, `infrastructure-specification`, `unit-of-work`, `requirements`.
- Pratiques d'équipe : TDD, couverture de lignes de 80 %, Prettier, ESLint, TypeScript sur Node.js et site en HTML/JS statique. `team.md`

## Choix de construction

- Aucune API ni ressource AWS nouvelle : l'unité lit `GET /api/resultats` (C2) et publie ses fichiers par le `fileset` de `terraform/s3.tf` déjà en place. `infrastructure-specification`
- La logique est dans `site/carte.js` (module JavaScript testable sous jsdom, comme `site/vote.js`) ; la mise en forme dans `site/carte.css`. `functional-spec`
- Le fond de carte SVG est un fragment inline de `index.html`, sans script ni style en ligne, avec un identifiant par département. Sa licence est vérifiée à cette étape ; repli : fond généré depuis les données ouvertes de l'État. [assumption] `functional-spec`
- Pico.css est auto-hébergé (copié dans `dist/site/`). `security-design`
- Les deux unités communiquent par deux événements du document (`departement-choisi`, `vote-confirme`), sans état partagé. `functional-spec`
- Les pourcentages et `campMajoritaire` viennent du serveur ; la carte ne les recalcule pas. `functional-spec`

## Plan d'exécution

### Étape 1 — Structure et préparation du lanceur de test

- [x] Ajouter `site/carte.js`, `site/carte.css` (squelettes vides) ; étendre `vitest.config.ts` seulement si nécessaire (le projet `jsdom` inclut déjà `tests/site/**`). Enregistrer la commande à portée d'unité dans `unit-test-instructions.md`. Source : NFR8.1.

### Étape 2 — Comportement du site : carte et couleurs — Red, Green, Refactor

- [x] Red : `tests/site/carte.test.ts` (101 zones avec identifiant ; zone colorée selon `campMajoritaire` ; égalité et aucun vote : classe neutre ; encarts Corse et outre-mer sélectionnables ; nom accessible « Gironde, chocolatine 62 % » ; couleur plus motif plus texte ; légende à trois entrées). Enregistrer la sortie en échec. Source : AC2.1.1, AC2.1.2, AC2.3.1, AC2.4.1, AC2.6.2.
- [x] Green : `site/carte.js` (rendu par classes, sans recalcul des pourcentages), fragment SVG dans `site/index.html`, `site/carte.css`.
- [x] Refactor.

### Étape 3 — Panneau de détail et signal « département choisi » — Red, Green, Refactor

- [x] Red : tests (ouverture au survol, au clic, au toucher et au focus ; pourcentages arrondis de somme 100 % sans nombre de votes ; égalité avec deux pourcentages ; « Aucun vote pour l'instant » ; Échap ferme et rend le focus ; « Choisir ce département » émet `departement-choisi` avec le code ; ordre de tabulation). Source : AC2.2.1, AC1.1.2 (côté carte), AC2.6.1.
- [x] Green : panneau dans `site/carte.js` et `site/index.html`.
- [x] Refactor.

### Étape 4 — Tableau des résultats et états — Red, Green, Refactor

- [x] Red : tests (lien « Passer la carte », tableau trié par code avec `caption` et en-têtes, 101 lignes à 0 % et message quand tous sont à zéro, états Chargement, Données, Erreur avec « Réessayer », vote toujours possible en erreur). Source : AC2.6.1, AC2.6.2, AC2.3.1.
- [x] Green : tableau et états dans `site/carte.js` et `site/index.html`.
- [x] Refactor.

### Étape 5 — Lecture des résultats et actualisation après un vote — Red, Green, Refactor

- [x] Red : tests (lecture de `/api/resultats` avec en-tête `X-Api-Version: 1` et délai de 10 s ; une nouvelle tentative automatique puis erreur ; événement `vote-confirme` déclenche une relecture unique et un redessin en moins de 2 s sans rechargement ; échec de relecture : confirmation conservée et erreur de la carte). Source : AC2.5.1, AC2.5.2, NFR2.1, NFR7.1.
- [x] Green : `site/carte.js`.
- [x] Refactor.

### Étape 6 — Évolution du formulaire de vote (u1) — Red, Green, Refactor

- [x] Red : ajouter à `tests/site/vote.test.ts` (le formulaire émet `vote-confirme` sur 201 ; écoute `departement-choisi` et préremplit le sélecteur ; ignore le signal quand le formulaire est masqué, en cours d'envoi ou après vote ; confirmation affichée 10 s puis « Vous avez déjà voté »). Source : AC1.1.2, décision [Q2] et [Q5] de `functional-spec`.
- [x] Green : `site/vote.js`, `site/index.html` (identifiant technique du sélecteur inchangé : `vote-departement`).
- [x] Refactor.

### Étape 7 — Construction du site et contrôles

- [x] Red : `tests/site/build-site.test.ts` (poids compressé total d'au plus 300 Ko ; aucun `<script>` ni `style` en ligne ni attribut `style` dans la page et le fond de carte ; aucune référence externe dans le fond de carte ; empreinte dans les noms de `carte.js` et `carte.css` référencés par `index.html`). Source : NFR3.2, NFR5.4, NFR5.5, NFR7.3.
- [x] Green : `scripts/build.sh` (copie de `carte.js`, `carte.css`, Pico.css auto-hébergé ; contrôles ; empreinte courte dans les noms). Aucun changement Terraform : `fileset` publie les nouveaux fichiers. Vérifier `terraform fmt -check` et `terraform validate` (sans `apply`).
- [x] Étendre `scripts/verifier.sh` aux contrôles ci-dessus. Source : `cicd-pipeline` étapes 3, 4 et 7.

### Étape 8 — Accessibilité et vérification finale

- [x] Vérifier le contraste (3:1 sur les remplissages), le clavier et les cibles de 44 px hors carte ; consigner la vérification de la licence du fond de carte et sa mention en pied de page. Source : NFR6.1.
- [x] Prettier et ESLint sans erreur ; suite de tests de l'unité verte. Source : NFR8.1, NFR8.2.

### Étape 9 — Documentation et traçabilité

- [x] Écrire `code-summary.md`, `source-manifest.json` et `traceability.json`.

## Assumptions & Open Questions

- [assumption] Le fond de carte SVG tiers est adapté pour porter un identifiant par département ; sa licence est vérifiée à cette étape, avec repli vers un fond généré depuis les données ouvertes de l'État. `functional-spec`
- [assumption] Les deux événements du document portent les noms `departement-choisi` et `vote-confirme` ; aucune exigence ne les nomme. `functional-spec`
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
