## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-22
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/functional-design/traceability.json > coverage AC1.1.2 | AC1.1.2 (clic sur la carte sélectionne le département) est marquée `N/A` avec la raison « arrive avec u2-carte ». Or `unit-of-work-story-map` n'affecte US1.1 qu'à U1 (ligne `US1.1 \| U1`) ; U2 ne couvre que US2.x. Le critère n'a donc aucun propriétaire : U1 l'écarte, U2 ne le reçoit pas. | Soit faire reprendre AC1.1.2 par U2 dans la correspondance stories-unités (US1.1 affectée à U1 et U2, et contrat de sélection carte vers formulaire défini), soit le traiter dans U1. Ne pas le laisser en `N/A` sans propriétaire. | Resolved (reviewer) |
| R-02 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/functional-design/entities.md > Departement.codeDepartement ; rules.md > BR1.2 ; Assumptions | Le format exact de `codeDepartement` n'est pas fixé (« fixés à la génération du code »). Les valeurs possibles sont ambiguës : `01` ou `1`, `2A`/`2B`, `971`…, alors que le code 20 n'existe pas. Le tableau de `contract-summary` garde ce point ouvert et bloquant pour U1 (« Valeurs exactes de codeDepartement pour l'outre-mer »), alors que ce design déclare « Question ouverte : None ». BR1.2 n'est pas testable sans cette liste, et U2 consomme ces codes pour la carte. | Lister les 101 codes (ou le motif exact : chaînes sur 2 caractères `01`–`95` sauf `20`, `2A`, `2B`, `971`–`974`, `976`) dans `entities.md`, et clore la question ouverte de C1 dans le contrat. | Resolved (reviewer) |
| R-03 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/functional-design/rules.md > BR2.3 ; functional-spec.md > Flux 1 étape 8 | Après un délai de 10 s, le site propose « Réessayer » alors que l'API a pu enregistrer le vote : un deuxième envoi s'ajoute au compteur (le vote n'a pas de clé d'idempotence). Un double clic sur Valider pendant l'état Envoi n'est pas non plus traité (le diagramme n'interdit pas un second envoi). Ce double comptage n'est ni traité ni listé comme risque accepté, alors que BR2.5 accepte explicitement d'autres contournements. | Ajouter une règle : bouton désactivé pendant l'envoi, et soit une clé d'idempotence (hors cadre du contrat C1, additive), soit l'enregistrement explicite du risque de double comptage après délai dépassé. | Resolved (reviewer) |
| R-04 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/functional-design/rules.md > BR1.3 ; functional-spec.md > Flux 1 étape 5 | La validation stricte ne dit rien des cas : corps vide, JSON qui n'est pas un objet (tableau, `null`), champs de type non chaîne, taille maximale du corps, en-tête `Content-Type`. La phrase « code non nettoyé » est aussi peu claire. | Énumérer ces cas dans BR1.3 avec HTTP 400 `donnees_invalides`, et reformuler la phrase sur le nettoyage. | Resolved (reviewer) |
| R-05 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/functional-design/rules.md (absence) ; contract-summary.md > Valeurs de `code` des erreurs | Le contrat C1/C2 prévoit `X-Api-Version` inconnu qui renvoie 400 `version_non_geree`, et 500 `erreur_interne` sur `GET /resultats`. Aucune règle de U1 ne couvre ces deux cas : BR1.4 ne traite le 500 que pour le vote, et BR1.5 n'en parle pas pour la lecture (« lecture ancienne : non conforme »). | Ajouter des règles pour `version_non_geree` (vote et résultats) et pour l'erreur de lecture des résultats (500 `erreur_interne`), reprises aux flux 1 et 2. | Resolved (reviewer) |
| R-06 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/functional-design/entities.md > Résumé ; functional-spec.md > Flux 2 étape 2 | Contradiction : `entities.md` dit qu'un département sans vote « est créé à zéro à la lecture » (écriture lors d'un GET), le Flux 2 dit seulement qu'on le « complète à zéro ». La clé de la table, la création de la ligne au premier vote (incrément avec création implicite) et le mode de lecture (Scan fortement cohérent de 101 lignes) ne sont pas indiqués. | Préciser : aucune écriture à la lecture ; la ligne est créée par l'incrément atomique du premier vote ; clé de partition `codeDepartement` ; lecture fortement cohérente. | Resolved (reviewer) |
| R-07 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/functional-design/functional-spec.md > États du vote ; rules.md > BR2.6 | Le diagramme d'états ne comporte pas le cas HTTP 429 (BR2.6) ni le cas HTTP 400 renvoyé par l'API alors que le site a validé (BR2.3 ne cite que réseau, délai et erreur serveur). Le comportement du site sur 400 n'est pas défini. | Ajouter ces transitions et le message affiché sur 400/429, et aligner le texte de secours. | Resolved (reviewer) |
| R-08 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/functional-design/traceability.json > reverse BR1.5, BR1.6 ; coverage AC1.5.2, AC4.3.1 | La traçabilité inverse marque BR1.6 `N/A` avec la cible « calcul fourni par Resultats », alors que Resultats appartient à cette unité ; BR1.5 et BR1.6 n'ont pas de critère d'acceptation (US2.x en U2). AC1.5.2 est marquée `OK` alors que la limite 5 req/s est livrée par U4 (seul le message du site est couvert ici). | Remplacer les `N/A` par des cibles réelles (FR2.3, NFR2, US2.2/US2.3) et noter que AC1.5.2 est couverte en partie par U4. | Resolved (reviewer) |
| R-09 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/functional-design/rules.md > BR2.6 et functional-spec.md > diagramme d'états | BR2.6 dit que le formulaire est « proposé » après un 429, et le diagramme passe par Erreur puis Réessayer. Les deux sont compatibles, mais le message 429 se distingue de BR2.3 uniquement par le texte. Le contrat du bouton Réessayer après un 429 n'est pas explicite. | Au moment de la génération du code, préciser que Réessayer reste disponible après un 429. Non bloquant. | New |

> R-01 Reviewer note: AC1.1.2 est désormais couverte par BR2.7 dans traceability.json. Le flux 1 et les hypothèses de functional-spec.md en attribuent la propriété à u1 (la carte de u2 ne fait que préremplir le champ).

> R-02 Reviewer note: BR1.2 fixe le format exact des 101 codes : textes sensibles à la casse, 01 à 19 et 21 à 95, 2A, 2B, 971 à 974 et 976, sans conversion. L'hypothèse de rules.md précise que cela ferme le point ouvert de C1.

> R-03 Reviewer note: Le double comptage est traité. BR2.8 désactive le bouton pendant l'envoi et accepte explicitement le risque lié à Réessayer sans clé d'idempotence. BR2.8 figure aussi dans la traçabilité inverse.

> R-04 Reviewer note: BR1.3 liste maintenant les cas : corps vide, JSON mal formé, non-objet, champ inconnu, type non texte, plus de 1 Ko, et aucun nettoyage du code.

> R-05 Reviewer note: BR1.7 couvre le 400 `version_non_geree` pour X-Api-Version inconnue et le 500 `erreur_interne` sur erreur de lecture de GET /resultats.

> R-06 Reviewer note: La création à zéro par écriture atomique au premier vote (BR1.7) est cohérente avec entities.md. À la lecture, les départements sans ligne sont présentés à zéro sans écriture, comme dans le flux 2.

> R-07 Reviewer note: Le diagramme d'états du site inclut les transitions 429, 400 et 500 vers Erreur, avec un texte de secours.

> R-08 Reviewer note: La traçabilité inverse (`reverse`) couvre BR1.5, BR1.6, BR1.7 et BR2.8. AC1.5.2 est rattachée à BR2.6.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Relecture croisée manuelle BR/AC/entités | Les références résolvent : toutes les ACs de US1.1 à US1.5 et US4.x sont couvertes ou différées avec une cible. | Aucun identifiant orphelin ni circulaire. |

### Summary

Les huit findings de l'itération 1 sont corrigés (trois Major et cinq Minor), et aucun nouveau finding Major n'est apparu. Un développeur peut implémenter l'unité à partir de ces artefacts.
