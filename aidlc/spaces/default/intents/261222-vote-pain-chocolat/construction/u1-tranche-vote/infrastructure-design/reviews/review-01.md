## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-22
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/infrastructure-design/traceability.json > upstream_ids / coverage | La traçabilité liste 32 identifiants amont, tous couverts, mais les exigences de `nfr-requirements` en contiennent 38 : NFR5.5, NFR5.6, NFR5.7, NFR5.8, NFR8.1 et NFR8.2 manquent. NFR5.8 (Terraform limité à S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock) est le cœur de cette étape. NFR8.1 et NFR8.2 (TDD, couverture, formatage) sont traités par `cicd-pipeline.md` sans être tracés. Le fichier affirme donc une couverture complète alors qu'elle ne l'est pas. | Ajouter les 6 identifiants à `upstream_ids` et à `coverage`, avec une cible : NFR5.8 vers infrastructure-specification, NFR8.1 et NFR8.2 vers cicd-pipeline, NFR5.5 à NFR5.7 vers la section ou le statut qui convient (région, taille Lambda, TDD). | New |
| R-02 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/infrastructure-design/infrastructure-specification.md > Infrastructure Services, comportement CloudFront `/api/resultats` | La politique de requête d'origine ne transmet que les chaînes de requête, pas `X-Api-Version`. Comme ce comportement est plus spécifique que `/api/*`, il l'emporte et l'en-tête n'atteint jamais la Lambda de résultats. Or C2 déclare cet en-tête et `version_non_geree` (400) en dépend. La ligne CloudFront générale affirme pourtant que l'en-tête est transmis. | Faire transmettre `X-Api-Version` par la politique de requête d'origine de `/api/resultats`. Pour `/api/argumentaire`, préciser que l'en-tête est dans la clé de cache et transmis à l'origine. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/infrastructure-design/infrastructure-specification.md > Infrastructure Services, comportements CloudFront | L'ordre d'évaluation des comportements n'est pas écrit. CloudFront retient le premier motif qui correspond, dans l'ordre déclaré. Si `/api/*` précède `/api/resultats`, la règle « sans cache » du contrat C2 est perdue sans erreur visible. | Écrire que les comportements `/api/resultats` et `/api/argumentaire` sont déclarés avant `/api/*` (`ordered_cache_behavior`) et que le comportement par défaut est S3. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/infrastructure-design/infrastructure-specification.md > S3 — accès par CloudFront | Les réponses d'erreur personnalisées 403 et 404 valent pour toute la distribution, pas seulement pour S3. Un 403 ou 404 renvoyé par l'API (route inconnue) deviendrait la page `index.html`, avec un code 404, au lieu d'un JSON `Erreur`. La réécriture de 403 en 404 est aussi contraire à l'usage courant. | Documenter que ce remplacement touche aussi `/api/*` et en accepter ou en limiter l'effet, par exemple avec une CloudFront Function sur le comportement S3. Dire explicitement si le code de retour 404 est voulu. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/infrastructure-design/infrastructure-specification.md > CloudFront — comportement `/api/*` | Les méthodes PUT, PATCH et DELETE sont autorisées alors que le contrat n'expose que `POST /votes`, `GET /resultats` et `GET /argumentaire`. La liste de méthodes est plus large que nécessaire. | Limiter les méthodes à GET, HEAD, OPTIONS et POST, ou justifier l'ouverture. | New |
| R-06 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/infrastructure-design/cicd-pipeline.md > Assumptions & Open Questions | L'écart avec `team.md` (couverture en CI avant fusion, revue par pull request) est signalé comme [assumption] et laissé à confirmer au gate. Aucune mesure compensatoire n'est prévue, et le projet n'a pas de dépôt Git : le script `scripts/verifier.sh` n'est pas obligatoire. | Faire acter l'écart au gate. Si `team.md` doit rester inchangé, noter que le script est exécuté et que sa sortie est consignée avant chaque `apply`. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| JSON parse of `traceability.json` | Valid ; 32 `upstream_ids` = 32 `coverage` ids | Le fichier est cohérent en interne, mais il omet 6 identifiants amont (R-01). |
| Comparaison des NFR de `nfr-requirements` avec `traceability.json` | 38 identifiants amont, 32 tracés ; NFR5.5 à NFR5.8, NFR8.1 et NFR8.2 manquent | Confirme R-01. |
| NFR4.1 à NFR4.6 dans `observability-requirements.md` et `tech-stack-decisions.md` | Tous présents : NFR4.1 à NFR4.5 dans le premier, NFR4.6 dans le second | La correction de traçabilité NFR4.x est correcte. |
| CloudFront origine `/prod` + clés de route `/api/...` sur l'étape `prod` | `/api/votes` devient `/prod/api/votes`, ce qui correspond à l'étape `prod` et à la route `POST /api/votes` | La correction est correcte et cohérente avec C4 (`nom_stage_api` = prod). |
| Sorties C4 (spécification) comparées au contrat | Les 7 sorties de C4 sont présentes, dont `table_argumentaire` | Conforme. |
| Services autorisés | Seuls CloudWatch Logs et IAM sont hors liste, signalés comme exceptions implicites | Acceptable, à confirmer par l'humain. |
| Test de fumée | `POST` invalide qui doit renvoyer 400 puis `GET /api/resultats` qui doit renvoyer 200, sans écriture en production | La correction est correcte. |

### Summary

Les corrections précédentes tiennent : routage CloudFront vers l'étape `prod`, sorties C4, test de fumée sans écriture, NFR4.x trouvés dans les documents amont, JSON valide. Un défaut Major reste : la traçabilité omet 6 NFR amont (NFR5.5 à NFR5.8, NFR8.1, NFR8.2) alors qu'elle se déclare complète. Les autres points (`X-Api-Version` non transmis sur `/api/resultats`, ordre des comportements, erreurs 403/404 globales, méthodes trop larges, écart avec `team.md`) sont Minor.
