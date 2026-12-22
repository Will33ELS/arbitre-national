## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-22T11:14:16Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u2-carte/functional-design/functional-spec.md > Intégration ; frontend-components.md > Panneau de détail | La spec dit que `u1-tranche-vote` fournit le « sélecteur `vote-departement` ». Cet identifiant n'existe ni dans la spec u1, ni dans ses règles (BR2.7 dit seulement que la carte « pourra préremplir ce même champ »), ni dans les unités. Aucun mécanisme n'est défini pour que u2 remplisse le champ (u1 est seul propriétaire du formulaire). | Définir le point d'intégration entre u1 et u2 : nom du champ, et qui écrit dans quoi. Le faire confirmer par u1 (spec u1 ou changement signalé), au lieu de l'affirmer comme déjà fourni. | New |
| R-02 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u2-carte/functional-design/functional-spec.md > Flux 3 ; frontend-components.md > Actualisation après un vote | Le déclencheur de la relecture n'est pas défini : la requête `POST /api/votes` et la réponse 201 sont gérées par le formulaire de u1 (u1 Flux 1, étape 7), mais u2 ne dit pas comment la carte apprend que le vote est confirmé. Les 2 s de AC2.5.1 ne sont pas testables sans ce signal. La durée de 10 s de la confirmation et le remplacement par « Vous avez déjà voté » appartiennent à l'Écran 4 de u1 (BR2.2, BR2.4), qui ne définit ni l'un ni l'autre. u2 les décrit sans en être propriétaire. | Définir le signal u1 vers u2 (événement ou appel) et qui possède le minuteur de 10 s. Aligner u1 (Écran 4) et u2 sur cette décision, ou rattacher explicitement ce comportement à u1. | New |
| R-03 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u2-carte/functional-design/frontend-components.md > Panneau de détail, Bouton « Choisir ce département » | Le bouton remplit le sélecteur du formulaire. Or le formulaire est masqué après un vote confirmé (u1 BR2.2) et n'est pas proposé quand le visiteur a déjà voté (u1 BR2.4). Le comportement du panneau dans ces cas n'est pas défini : le bouton remplirait un champ absent, ou ne devrait pas s'afficher. Les cas d'erreur 429 et d'envoi en cours ne sont pas traités non plus. | Spécifier que le bouton est masqué ou désactivé quand le formulaire n'est pas affiché, et ce qui se passe quand un vote est en cours d'envoi. | New |
| R-04 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u2-carte/functional-design/frontend-components.md > Panneau de détail, Carte de France | Le contenu du panneau pour un département « égalité » ou « aucun vote » n'est pas défini (AC2.2.1 exige une somme de 100 %, alors que u1 renvoie 0 % et 0 % pour `aucun-vote`). Le nom accessible n'est donné que pour le cas « Gironde, chocolatine 62 % » (AC2.6.2). Aucun nom n'est donné pour égalité, aucun vote ou 50/50. | Définir, pour `egalite` et `aucun-vote`, le contenu du panneau (par exemple « Aucun vote pour l'instant ») et le nom accessible de la zone. Indiquer que la somme de 100 % s'applique seulement aux départements avec votes. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u2-carte/functional-design/frontend-components.md > Panneau de détail | Le panneau s'ouvre au survol, au clic, au toucher et au focus, mais rien ne dit comment un utilisateur de souris atteint le bouton « Choisir ce département » sans que le panneau se ferme. Le focus qui « retourne sur la zone » après Échap est déjà sur la zone en cas d'ouverture au focus. | Préciser la persistance du panneau (épinglé au clic) et l'ordre de tabulation zone vers panneau. | New |
| R-06 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u2-carte/functional-design/frontend-components.md > Tableau des résultats | L'état « Vide : Aucun vote pour l'instant » est ambigu : le tableau liste toujours 101 départements, y compris ceux sans vote (u1 BR1.6). Les colonnes ne sont pas énumérées. | Définir les colonnes et distinguer « aucun vote du tout » d'un tableau normal où certaines lignes sont à 0 %. | New |
| R-07 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u2-carte/functional-design/functional-spec.md > Assumptions & Open Questions (Q3=C) | Le fond de carte tiers (Q3=C) est accepté sans que la licence soit tranchée. La conception est approuvée avec un risque de réutilisation (par exemple partage dans les mêmes conditions) et d'adaptation du SVG pour 101 zones et deux encarts, reporté à la génération du code. | Indiquer le critère de repli (Q3=A ou B) si la licence est incompatible. | New |
| R-08 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u2-carte/functional-design/traceability.json | AC1.1.2 est réalisé ici (« réalisé ici [Q2] ») mais n'apparaît pas dans la couverture. u1 le déclare aussi `OK` (BR2.7), alors que la question Q2 le décrit comme « non traité » chez u1 : les deux unités se le répartissent sans propriétaire clair. Les termes `caption` et « bouton » sont des détails de technologie dans une conception qui doit rester neutre. | Ajouter une ligne de couverture partagée pour AC1.1.2 renvoyant à u1 et à ce comportement ; reformuler en termes neutres (légende de tableau, contrôle). | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Aucun outil de validation listé pour cette étape | Sans objet | Vérification manuelle : les AC2.1.1 à AC2.6.2 sont tous cités dans la traçabilité (9/9), mais AC2.5.x et AC2.6.x reposent sur des points d'intégration non définis. |

### Summary

La couverture des AC2.x est complète sur le papier, mais le contrat d'intégration avec u1 est inventé ou incomplet (identifiant `vote-departement`, signal de vote confirmé, propriétaire du minuteur de 10 s, formulaire masqué) et les états égalité/aucun vote sont mal définis. Quatre problèmes Major bloquent la mise en œuvre sans arbitrage.

**Verdict:** NOT-READY
