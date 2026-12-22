## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-22
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Critical | terraform/lambda.tf > `aws_lambda_function.vote` et `aws_lambda_function.resultats` (`runtime = "nodejs20.x"`) ; scripts/build.sh (`--target=node20`) ; code-generation-plan.md (hypothèse « Node.js 20 ») | Les deux Lambdas sont déclarées sur le runtime `nodejs20.x`. AWS l'a déprécié le 30/04/2026 : la création de nouvelles fonctions y est bloquée depuis le 31/08/2026 et leur mise à jour depuis le 30/09/2026. À la date de ce travail (22/12/2026), le premier `terraform apply` échouera sur la création des deux fonctions, donc l'API (POST /votes, GET /resultats) ne peut pas être déployée. `terraform validate` passe et ne détecte pas ce blocage. Le choix de Node 20 n'est qu'une `[assumption]` du plan, et le résumé n'en signale que l'écart avec Node 26 en local. | Passer les deux Lambdas à un runtime encore supporté (`nodejs22.x` ou `nodejs24.x`). Aligner `--target` dans `scripts/build.sh`, le commentaire du script, `engines` dans `package.json`, la note du plan et le résumé. Corriger l'écart « Node 26 local / runtime Lambda » dans `code-summary.md`. | Resolved (reviewer) |
| R-02 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/code-generation/code-summary.md > « Écarts par rapport au plan » ; terraform/cloudfront.tf > `aws_cloudfront_cache_policy.argumentaire` et comportement `/api/argumentaire` ; terraform/dynamodb.tf > `aws_dynamodb_table.argumentaire` | Le code crée des éléments appartenant à u3-argumentaire : la table de cache (clé `cle` supposée), la politique de cache à 60 s et un comportement CloudFront `/api/argumentaire` vers une route API Gateway qui n'existe pas encore. Le plan les mentionne (« Adds »), mais la liste des écarts du résumé n'en fait pas état. Tant que u3 n'est pas livré, cette route répond 404 et n'est pas testée. | Ajouter ces éléments à la liste des écarts du résumé. Préciser que la clé `cle` et le comportement sont provisoires et à confirmer par u3. | Resolved (reviewer) |
| R-03 | Minor | terraform/cloudfront.tf > comportement `/api/*` (7 méthodes) ; terraform/apigw.tf | L'écart des 7 méthodes est signalé honnêtement et justifié : CloudFront n'offre que trois jeux de méthodes. Le risque restant n'est pas décrit. PUT, PATCH et DELETE atteignent API Gateway. Aucune ne correspond à une route ; seul le 404 par défaut de HTTP API les arrête, et il n'a pas le format `{code, message}`. Aucun test ni contrôle ne le vérifie. | Consigner dans le résumé que le rejet des autres méthodes repose sur l'absence de route dans API Gateway. Ajouter un contrôle post-déploiement (test de fumée) qui vérifie qu'un `DELETE /api/votes` ne renvoie pas 2xx. | Resolved (reviewer) |
| R-04 | Minor | terraform/cloudfront.tf > `aws_cloudfront_distribution.site` ; code-summary.md > écart 2 (page d'erreur SPA omise) | L'omission des pages d'erreur personnalisées 403/404 est correcte : le site est mono-page, et un renvoi vers `index.html` masquerait les erreurs de l'API. Mais la distribution n'a aucun traitement d'erreur : une URL inconnue du site renvoie le XML d'erreur S3 (403 avec OAC). L'écart est signalé et renvoyé à la personne, ce n'est donc pas un défaut de vérité. | La personne tranche. Sans page d'erreur, l'accepter explicitement. Sinon, ajouter une page 404 statique limitée au chemin du site, sans masquer `/api/*`. | Unresolved |
| R-05 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/code-generation/traceability.json > entrées BR2.1 à BR2.8, NFR1.8, AC1.1.1 à AC1.4.2 (toutes `site/vote.js`) | Les cibles existent et sont exactes, mais regroupent dix-sept identifiants sur un seul fichier, sans indiquer le test qui prouve chacun. Un contrôleur ne peut pas distinguer une règle réellement testée d'une règle seulement présente dans le fichier. Les cibles sont vraies. Les N/A (AC1.1.2, AC1.5.2, NFR3.2) sont honnêtes et justifiés. | Préciser pour chaque identifiant le fichier de test (par exemple `tests/site/vote.test.ts`) ou le test qui le couvre. | Resolved (reviewer) |

> R-01 Reviewer note: `terraform/lambda.tf` utilise `nodejs22.x` pour les deux Lambdas (lignes 69 et 113). `scripts/build.sh` cible `node22` et `package.json` exige `node >=22`. L'écart 3 de `code-summary.md` le documente.

> R-02 Reviewer note: L'écart 7 de `code-summary.md` liste la table de l'argumentaire, sa politique de cache et le comportement `/api/argumentaire`.

> R-03 Reviewer note: L'écart 8 documente que le rejet de PUT/PATCH/DELETE repose sur l'absence de route et n'est pas testé.

> R-04 Reviewer note: Pas de page d'erreur SPA. Déjà documentée (écart 2 et Assumptions & Open Questions). Elle reste à trancher par la personne et ne bloque pas.

> R-05 Reviewer note: L'écart 9 indique que `tests/site/vote.test.ts` prouve les 17 lignes de traçabilité du site.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `npx vitest run tests/shared tests/repository tests/vote tests/resultats tests/site` | PASS : 7 fichiers, 51 tests | Les tests de l'unité passent. |
| Vérification par grep du runtime | `nodejs22.x` ×2, `node22`, `>=22` | Cohérent dans Terraform, le build et `package.json`. |

### Summary

Le Critical sur le runtime est corrigé de façon cohérente dans toute la chaîne, et les écarts sont documentés. Il reste R-04 (Minor, à trancher par la personne), qui ne bloque pas.
