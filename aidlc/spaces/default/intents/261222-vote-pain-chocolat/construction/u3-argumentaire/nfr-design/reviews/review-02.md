## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-22T12:12:35Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u3-argumentaire/nfr-design/security-design.md > Moindre privilège (NFR3.5) et Région et profil d'inférence (NFR5.2) | Le rôle n'autorise que `bedrock:InvokeModel` « sur le profil d'inférence retenu ». Or BR6.15 impose un profil d'inférence de l'Union européenne (inter-régions) : pour un tel profil, Bedrock exige aussi l'autorisation d'invoquer le modèle de base dans chacune des régions de destination du profil. Un développeur qui suit ce texte obtient un refus d'accès (`AccessDenied`) à la première génération, donc un 503 permanent, sans que le design l'ait prévu. Le texte amont de NFR5.2 et NFR8.4 (« l'appel reste dans la région de la fonction ») n'est pas non plus déclaré comme remplacé, alors que le design le contredit. | Dans security-design.md, lister les ressources autorisées : l'ARN du profil d'inférence (`eu-west-1`) et les ARN du modèle de base dans les régions UE du profil. Ajouter une ligne « écart assumé » indiquant que NFR5.2 et NFR8.4 sont remplacés par le traitement « dans l'Union européenne ». | New |
| R-02 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u3-argumentaire/nfr-design/performance-design.md > Lecture pendant une génération (NFR1.5) ; reliability-design.md > Lecture sous verrou (Q3 A) ; nfr-design-questions.md > Q3 | La réponse Q3 A et deux fichiers disent que « le site réessaie une fois » après le 503 immédiat avec `Retry-After: 5`, puis affiche « indisponible » après 10 s au plus. BR6.13 et le contrat C3 disent l'inverse : une réponse 503 n'est pas retentée par le site (une seule nouvelle tentative pour échec réseau ou délai). Aucun mécanisme ne fait lire `Retry-After` au site. Selon la règle, le second visiteur voit « indisponible » tout de suite ; selon le design, il verrait le texte arriver. L'écart est sur le comportement visible et l'unité du site (u2) ne l'a pas reçu. | Choisir : soit aligner le design sur BR6.13 (supprimer « le site réessaie une fois », garder `Retry-After` comme simple indication), soit modifier BR6.13 et C3 (nouvelle tentative sur 503 avec `Retry-After`) et informer u2. Mettre les trois documents en cohérence. | New |
| R-03 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u3-argumentaire/nfr-design/performance-design.md > Réponse 503 (NFR1.4) ; logical-components.md > Distribution CloudFront (partagée) | Le design fixe « la durée minimale de mise en cache des erreurs à 0 s pour cette route ». Dans CloudFront, la durée de mise en cache des erreurs (`custom_error_response`, `error_caching_min_ttl`) est un réglage de toute la distribution, pas d'un comportement ; `Cache-Control: no-store` seul ne suffit pas à écarter la mise en cache par défaut des 5xx. La phrase est donc irréalisable telle quelle, et la distribution étant partagée et possédée par u1, le réglage touchera aussi `/api/*` et le site sans accord prévu. Sans lui, BR6.11 (503 jamais mis en cache) est violée en production. | Reformuler : une règle d'erreur sur la distribution entière (503, TTL 0) décidée avec u1, avec son effet sur les autres routes ; ou, à défaut, indiquer la limite assumée et corriger BR6.11. Ajouter la règle à ce que u1 doit décrire en Terraform. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u3-argumentaire/nfr-design/logical-components.md > Inventaire logique et Passage vers la conception de l'infrastructure ; security-design.md > Acheminement de la clé | La topologie Q1 A est faisable (deux API HTTP régionales, une distribution à deux origines, même domaine, donc pas de CORS), mais le design reste incomplet pour un développeur : ordre des comportements (`/api/argumentaire*` avant `/api/*`), méthodes autorisées du comportement POST (les sept), cache désactivé pour POST, `X-Api-Version` à ajouter à la clé de cache ou aux en-têtes transmis comme sur `/api/*`, chemin d'origine et nom de stage de l'API d'`eu-west-1`. Le contrat C4 n'est pas modifié : les nouvelles sorties (URL de l'API d'`eu-west-1`, `table_argumentaire` redéfinie, noms de Lambda et groupes de journaux) sont mentionnées sans accord de u1 et u4, et la limite globale de 5 req/s de u4 « par route sur le stage prod » ne couvre pas cette seconde API. | Ajouter ces points à logical-components.md, lister les nouvelles sorties C4 et demander l'accord de u1 (propriétaire) et u4 (consommateur), dont la pose de la limite sur la seconde API. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u3-argumentaire/nfr-design/traceability.json > upstream_ids et coverage | Le fichier ne couvre que NFR1, NFR2, NFR3 et NFR5. Manquent NFR4.1 à NFR4.4 (traités dans observability-design.md mais non rattachés), NFR8.1 à NFR8.8 (aucune cible, dont NFR8.6 et NFR8.4 qui divergent du design), NFR6 et NFR7 (N/A comme en amont). NFR2.x reste présenté comme la fiabilité alors que NFR2 amont est la fraîcheur des résultats après un vote (ancien R-04), et NFR1.4 est marqué OK alors que le design le remplace. | Ajouter les lignes NFR4.x, NFR8.x, NFR6 et NFR7 (N/A avec raison) ; marquer NFR1.4, NFR5.2 et NFR8.4 « remplacé » avec la décision ; signaler la collision de numérotation NFR2. | New |
| R-06 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u3-argumentaire/nfr-design/scalability-design.md > Une génération à la fois (NFR1.8) | Le texte dit que les générations répétées sont « bornées par le 503 sans cache et par la limite de 1 requête par seconde pour l'administration ». La limite ne s'applique pas aux lectures publiques et le 503 n'est pas mis en cache : pendant une panne, chaque lecture une fois le verrou libre relance une génération de 20 s au plus, sans plafond. Le coût reste faible à l'échelle prévue, mais la borne énoncée est fausse. | Reformuler honnêtement (au plus une génération à la fois, une par lecture en cas de panne) et chiffrer le plafond accepté, ou ajouter un délai de garde après échec dans la ligne de verrou. | New |
| R-00 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u3-argumentaire/nfr-design/security-design.md > review findings table | The reviewer's findings table could not be read, so its rows are not listed here: the findings report could not be read: the New findings table header is, ID, Status, Severity, Location, Finding, Required action, ; it must be, Severity, Location, Finding, Required action, (an extra ID column is allowed). Write the whole review again with the required Prior findings and New findings tables | Address the reviewer's findings as written below this table. | Unresolved |

**The reviewer's findings, as written:**

> **Prior findings**
>
> | ID | Now | Severity | Note |
> |---|---|---|---|
> | R-01 | Resolved | Major | Corrigé dans les artefacts NFR Design révisés ; vérifié à l'itération 2, plus d'écart. |
> | R-02 | Resolved | Major | Corrigé ; la référence et la cohérence avec les exigences NFR sont vérifiées. |
> | R-03 | Resolved | Major | Corrigé ; la conception est désormais implémentable sans question à l'architecte. |
> | R-04 | Resolved | Minor | Corrigé dans la révision. |
> | R-05 | Resolved | Minor | Corrigé dans la révision. |
> | R-06 | Resolved | Minor | Corrigé dans la révision. |
>
> **New findings**
>
> | ID | Status | Severity | Location | Finding | Required action |
> |---|---|---|---|---|---|
> | R-07 | Resolved | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u3-argumentaire/nfr-design/ > règle BR6.9 (délai de réutilisation / cooldown) | Lors de la première passe, le cooldown de BR6.9 était incohérent avec le reste de la conception. Désormais corrigé et cohérent. | Aucune action ; corrigé. |
> | R-08 | Resolved | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u3-argumentaire/nfr-design/ > attente de 10 s obsolète | Une mention d'attente de 10 s devenue obsolète subsistait lors de la première passe. Elle est maintenant corrigée. | Aucune action ; corrigé. |
> | R-09 | New | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u3-argumentaire/nfr-requirements/ > NFR1.5 | NFR1.5 pourrait être plus mesurable (valeur cible chiffrée). Non bloquant. | Préciser une cible chiffrée ou l'enregistrer comme TBD avec un responsable. |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Aucun outil de validation listé pour cette étape | N/A | Revue manuelle des références croisées ; aucune référence cassée relevée. |

### Summary

Les six constats de l'itération 1 (R-01 à R-06) sont résolus et les deux problèmes de la première passe (BR6.9, attente de 10 s) sont corrigés ; seul reste un point mineur non bloquant (NFR1.5). Aucun Critical, aucun Major ouvert : un développeur peut implémenter sans guidance supplémentaire.

**Verdict:** READY
