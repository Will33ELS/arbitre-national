## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-22
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/nfr-design/performance-design.md > « Lecture des résultats (NFR7.4) » ; logical-components.md > Lambda de résultats | La conception impose « une seule lecture groupée de 101 lignes (`BatchGetItem`) ». DynamoDB limite `BatchGetItem` à 100 clés par appel : 101 clés sont refusées (ValidationException), donc `GET /api/resultats` échouerait systématiquement. Rien ne couvre non plus `UnprocessedKeys` (limitation, partiel), alors que la lecture doit toujours renvoyer les 101 départements. | Concevoir la lecture en deux lots (≤100 clés chacun) ou par `Scan` fortement cohérent de la table de 101 lignes, avec reprise des `UnprocessedKeys`. Corriger les mentions de « une seule lecture » dans performance-design, reliability-design et logical-components. | New |
| R-02 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/nfr-design/reliability-design.md > « Nouveaux essais en lecture » et « Délais (NFR1.6) » | Le texte affirme que 3 essais « restent sous le délai de 5 secondes de la Lambda », or le client DynamoDB a un délai de 2 s par tentative : 3 × 2 s = 6 s, avant l'attente croissante, soit plus que les 5 s de la Lambda (et que le budget Lambda de 300 ms de performance-design). Dans le pire cas, la Lambda est tuée sans réponse maîtrisée, au lieu du 500 `erreur_interne` prévu par NFR2.3. | Rendre les délais cohérents : par exemple délai par tentative ≈ 1 s et 3 essais au total, ou une échéance globale inférieure à 5 s. Justifier le calcul dans le document et le relier au budget de NFR7.1. | New |
| R-03 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/nfr-design/traceability.json > upstream_ids / coverage | La traçabilité omet des NFR amont : NFR4.1 à NFR4.6 (observabilité : toute la catégorie, bien que observability-design les cite), NFR5.5 à NFR5.8 (pile technique) et NFR8.1, NFR8.2 (TDD, couverture, formatage). Le fichier affirme donc une couverture complète alors que 12 identifiants amont ne figurent pas dans `upstream_ids`. Aucun ne cible ni NFR8.x, ni NFR5.5 à NFR5.7 (rôle des 256 Mo / 5 s, région, TDD) dans un document. | Ajouter ces 12 identifiants à `upstream_ids` et à `coverage`, avec une cible dans observability-design (NFR4.x) et un statut explicite pour NFR5.5 à NFR5.8, NFR8.1 et NFR8.2 (couverts, ou renvoyés à l'infrastructure / à la génération du code avec la raison). | New |
| R-04 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/nfr-design/scalability-design.md > « Concurrence sur une ligne (NFR1.5) » | Le texte parle d'une « écriture conditionnelle unique » à incrément `ADD`, alors que BR1.7 et performance-design décrivent une mise à jour atomique inconditionnelle avec création à zéro. Un lecteur peut implémenter une `ConditionExpression` inutile. | Remplacer par « mise à jour atomique inconditionnelle `ADD` » (sans condition). | New |
| R-05 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/nfr-design/reliability-design.md > « Pas de nouvel essai en écriture » | Une seule tentative avec délai client de 2 s : si le délai tombe alors que l'écriture a abouti côté DynamoDB, la réponse 500 coexiste avec un vote compté, ce que la phrase « aucun vote n'est compté en cas d'échec » (NFR2.3) ne reconnaît pas. | Documenter ce cas résiduel (échec ambigu) comme risque accepté, ou aligner NFR2.3. | New |
| R-06 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/nfr-design/observability-design.md > « Conservation (NFR4.2, NFR4.6) » | Seuls des « groupes de journaux par fonction » sont prévus. Le groupe des journaux d'accès d'API Gateway n'est pas nommé : sans lui, la rétention de 14 jours ne s'applique pas aux journaux d'accès (NFR4.2 vise les deux). | Prévoir explicitement un groupe de journaux d'accès pour l'étape de l'API avec rétention de 14 jours, et le lister dans logical-components. | New |
| R-07 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/nfr-design/security-design.md > « Validation à la frontière (NFR3.1) » | L'ordre de validation ignore l'en-tête `X-Api-Version` (refus 400 `version_non_geree`, BR1.7). Par ailleurs, la CSP `default-src 'self'` est fixée sans vérifier que la carte de u2 (tuiles, scripts) ne la contredira pas, et l'étiquette NFR3.5 est utilisée pour les en-têtes alors qu'il s'agit d'accès public. | Ajouter la vérification de version à l'ordre de validation, noter que la CSP sera à élargir par u2 si nécessaire, et rattacher les en-têtes à un identifiant pertinent. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Comparaison des identifiants NFR amont (grep) avec `traceability.json` | 38 identifiants amont, 26 listés ; manquent NFR4.1 à 4.6, NFR5.5 à 5.8, NFR8.1, NFR8.2 | Confirme le défaut de traçabilité. |
| Cohérence avec Q1 à Q4 (A, A, A, A) | Conforme : écriture sans nouvel essai, 3 essais en lecture (Q1) ; journaux JSON, mesures standard (Q2) ; politique d'en-têtes CloudFront (Q3) ; API HTTP (Q4) | Aucune contradiction avec les réponses ; les défauts viennent des détails de conception. |
| Services AWS autorisés | Seul CloudWatch Logs hors liste, signalé comme exception implicite (NFR4.2, NFR4.6, NFR5.8) | Acceptable, exception documentée. |
| Balises de source | Présentes dans chaque document ; hypothèses étiquetées `[assumption]` | Conforme. |

### Summary

La conception est cohérente avec Q1 à Q4 et respecte les services autorisés, mais elle contient deux erreurs de faisabilité (`BatchGetItem` limité à 100 clés pour 101 lignes ; 3 essais de 2 s dépassant les 5 s de la Lambda) et une traçabilité incomplète (12 NFR amont absents). Trois Major : NOT-READY.
