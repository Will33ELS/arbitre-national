## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-22
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Critical | terraform/lambda.tf > `aws_lambda_function.vote` et `aws_lambda_function.resultats` (`runtime = "nodejs20.x"`) ; scripts/build.sh (`--target=node20`) ; code-generation-plan.md (hypothèse « Node.js 20 ») | Les deux Lambdas sont déclarées sur le runtime `nodejs20.x`. AWS l'a déprécié le 30/04/2026 : la création de nouvelles fonctions y est bloquée depuis le 31/08/2026 et leur mise à jour depuis le 30/09/2026. À la date de ce travail (22/12/2026), le premier `terraform apply` échouera sur la création des deux fonctions, donc l'API (POST /votes, GET /resultats) ne peut pas être déployée. `terraform validate` passe et ne détecte pas ce blocage. Le choix de Node 20 n'est qu'une `[assumption]` du plan, et le résumé n'en signale que l'écart avec Node 26 en local. | Passer les deux Lambdas à un runtime encore supporté (`nodejs22.x` ou `nodejs24.x`). Aligner `--target` dans `scripts/build.sh`, le commentaire du script, `engines` dans `package.json`, la note du plan et le résumé. Corriger l'écart « Node 26 local / runtime Lambda » dans `code-summary.md`. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/code-generation/code-summary.md > « Écarts par rapport au plan » ; terraform/cloudfront.tf > `aws_cloudfront_cache_policy.argumentaire` et comportement `/api/argumentaire` ; terraform/dynamodb.tf > `aws_dynamodb_table.argumentaire` | Le code crée des éléments appartenant à u3-argumentaire : la table de cache (clé `cle` supposée), la politique de cache à 60 s et un comportement CloudFront `/api/argumentaire` vers une route API Gateway qui n'existe pas encore. Le plan les mentionne (« Adds »), mais la liste des écarts du résumé n'en fait pas état. Tant que u3 n'est pas livré, cette route répond 404 et n'est pas testée. | Ajouter ces éléments à la liste des écarts du résumé. Préciser que la clé `cle` et le comportement sont provisoires et à confirmer par u3. | New |
| R-03 | Minor | terraform/cloudfront.tf > comportement `/api/*` (7 méthodes) ; terraform/apigw.tf | L'écart des 7 méthodes est signalé honnêtement et justifié : CloudFront n'offre que trois jeux de méthodes. Le risque restant n'est pas décrit. PUT, PATCH et DELETE atteignent API Gateway. Aucune ne correspond à une route ; seul le 404 par défaut de HTTP API les arrête, et il n'a pas le format `{code, message}`. Aucun test ni contrôle ne le vérifie. | Consigner dans le résumé que le rejet des autres méthodes repose sur l'absence de route dans API Gateway. Ajouter un contrôle post-déploiement (test de fumée) qui vérifie qu'un `DELETE /api/votes` ne renvoie pas 2xx. | New |
| R-04 | Minor | terraform/cloudfront.tf > `aws_cloudfront_distribution.site` ; code-summary.md > écart 2 (page d'erreur SPA omise) | L'omission des pages d'erreur personnalisées 403/404 est correcte : le site est mono-page, et un renvoi vers `index.html` masquerait les erreurs de l'API. Mais la distribution n'a aucun traitement d'erreur : une URL inconnue du site renvoie le XML d'erreur S3 (403 avec OAC). L'écart est signalé et renvoyé à la personne, ce n'est donc pas un défaut de vérité. | La personne tranche. Sans page d'erreur, l'accepter explicitement. Sinon, ajouter une page 404 statique limitée au chemin du site, sans masquer `/api/*`. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/code-generation/traceability.json > entrées BR2.1 à BR2.8, NFR1.8, AC1.1.1 à AC1.4.2 (toutes `site/vote.js`) | Les cibles existent et sont exactes, mais regroupent dix-sept identifiants sur un seul fichier, sans indiquer le test qui prouve chacun. Un contrôleur ne peut pas distinguer une règle réellement testée d'une règle seulement présente dans le fichier. Les cibles sont vraies. Les N/A (AC1.1.2, AC1.5.2, NFR3.2) sont honnêtes et justifiés. | Préciser pour chaque identifiant le fichier de test (par exemple `tests/site/vote.test.ts`) ou le test qui le couvre. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `npx vitest run tests/shared tests/repository tests/vote tests/resultats tests/site` | PASS : 7 fichiers, 51 tests | Le total annoncé (51) est confirmé. Je n'ai pas relancé la couverture de 93,4 % ; elle n'est pas revérifiée. |
| Lecture des tests (recherche de `expect(true)`, `.skip`, `todo`) | Aucun test toujours vrai. Les tests de dépôt vérifient `UpdateExpression` (ADD), `ConsistentRead: true`, la pagination du `Scan` et `maxAttempts` 1 et 3. | Tests significatifs. Les clients DynamoDB sont simulés (`aws-sdk-client-mock`), comme prévu par l'équipe. |
| Référentiel `referentiel/departements.json` | 101 entrées, 101 codes uniques | Conforme au contrat (101 départements). |
| Recherche de secrets (`AKIA`, `secret`, `password`) dans src, site, terraform, scripts | Aucun résultat | Pas de secret codé en dur. |
| Revue des contrats C1 à C4 sur le code | POST /votes renvoie 201 ; 400 `donnees_invalides` et `version_non_geree` ; 500 `erreur_interne` ; format `{code, message}` générique. GET /resultats : `Scan` avec `ConsistentRead`, un élément par département, `Cache-Control: no-store`. Écriture : `UpdateItem` avec `ADD` atomique, une seule tentative. | Conforme aux contrats et à `openapi.yaml`. |
| Services AWS et IAM | Terraform déclare S3, CloudFront, API Gateway, Lambda, DynamoDB, plus CloudWatch Logs implicite (admise par `security-design`) ; Bedrock n'est pas encore utilisé. Rôle de vote limité à `dynamodb:UpdateItem`, rôle de résultats à `dynamodb:Scan` sur la table. Bucket S3 privé avec OAC. | Moindre privilège respecté. |
| Journaux | `logger.ts` n'écrit que des champs techniques. Ni camp, ni département, ni IP, ni message d'erreur ne sont journalisés. Le journal d'accès API Gateway ne contient pas d'IP. | Pas de donnée personnelle. |
| `terraform validate` (annoncé dans le résumé) | Non relancé | Ne détecte de toute façon pas le runtime déprécié (R-01). |

### Summary

Le code correspond aux contrats C1 à C4 et le plan est suivi : `ADD` atomique, `Scan` fortement cohérent, 101 départements, IAM au moindre privilège, pas de secret ni de donnée personnelle dans les journaux, et 51 tests significatifs passent. Mais les deux Lambdas ciblent `nodejs20.x`, dont la création est bloquée par AWS depuis le 31/08/2026, ce qui empêche tout déploiement (R-01, Critique). Les écarts signalés (7 méthodes, page d'erreur SPA omise) sont honnêtes. Les éléments d'argumentaire non déclarés comme écart et la traçabilité trop grossière restent mineurs.
