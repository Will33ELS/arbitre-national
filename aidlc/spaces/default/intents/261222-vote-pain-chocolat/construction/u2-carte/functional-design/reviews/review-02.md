## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-22T11:15:47Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u2-carte/functional-design/functional-spec.md > Intégration ; frontend-components.md > Panneau de détail | La spec dit que `u1-tranche-vote` fournit le « sélecteur `vote-departement` ». Cet identifiant n'existe ni dans la spec u1, ni dans ses règles (BR2.7 dit seulement que la carte « pourra préremplir ce même champ »), ni dans les unités. Aucun mécanisme n'est défini pour que u2 remplisse le champ (u1 est seul propriétaire du formulaire). | Définir le point d'intégration entre u1 et u2 : nom du champ, et qui écrit dans quoi. Le faire confirmer par u1 (spec u1 ou changement signalé), au lieu de l'affirmer comme déjà fourni. | Resolved (reviewer) |
| R-02 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u2-carte/functional-design/functional-spec.md > Flux 3 ; frontend-components.md > Actualisation après un vote | Le déclencheur de la relecture n'est pas défini : la requête `POST /api/votes` et la réponse 201 sont gérées par le formulaire de u1 (u1 Flux 1, étape 7), mais u2 ne dit pas comment la carte apprend que le vote est confirmé. Les 2 s de AC2.5.1 ne sont pas testables sans ce signal. La durée de 10 s de la confirmation et le remplacement par « Vous avez déjà voté » appartiennent à l'Écran 4 de u1 (BR2.2, BR2.4), qui ne définit ni l'un ni l'autre. u2 les décrit sans en être propriétaire. | Définir le signal u1 vers u2 (événement ou appel) et qui possède le minuteur de 10 s. Aligner u1 (Écran 4) et u2 sur cette décision, ou rattacher explicitement ce comportement à u1. | Unresolved |
| R-03 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u2-carte/functional-design/frontend-components.md > Panneau de détail, Bouton « Choisir ce département » | Le bouton remplit le sélecteur du formulaire. Or le formulaire est masqué après un vote confirmé (u1 BR2.2) et n'est pas proposé quand le visiteur a déjà voté (u1 BR2.4). Le comportement du panneau dans ces cas n'est pas défini : le bouton remplirait un champ absent, ou ne devrait pas s'afficher. Les cas d'erreur 429 et d'envoi en cours ne sont pas traités non plus. | Spécifier que le bouton est masqué ou désactivé quand le formulaire n'est pas affiché, et ce qui se passe quand un vote est en cours d'envoi. | Resolved (reviewer) |
| R-04 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u2-carte/functional-design/frontend-components.md > Panneau de détail, Carte de France | Le contenu du panneau pour un département « égalité » ou « aucun vote » n'est pas défini (AC2.2.1 exige une somme de 100 %, alors que u1 renvoie 0 % et 0 % pour `aucun-vote`). Le nom accessible n'est donné que pour le cas « Gironde, chocolatine 62 % » (AC2.6.2). Aucun nom n'est donné pour égalité, aucun vote ou 50/50. | Définir, pour `egalite` et `aucun-vote`, le contenu du panneau (par exemple « Aucun vote pour l'instant ») et le nom accessible de la zone. Indiquer que la somme de 100 % s'applique seulement aux départements avec votes. | Resolved (reviewer) |
| R-05 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u2-carte/functional-design/frontend-components.md > Panneau de détail | Le panneau s'ouvre au survol, au clic, au toucher et au focus, mais rien ne dit comment un utilisateur de souris atteint le bouton « Choisir ce département » sans que le panneau se ferme. Le focus qui « retourne sur la zone » après Échap est déjà sur la zone en cas d'ouverture au focus. | Préciser la persistance du panneau (épinglé au clic) et l'ordre de tabulation zone vers panneau. | Resolved (reviewer) |
| R-06 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u2-carte/functional-design/frontend-components.md > Tableau des résultats | L'état « Vide : Aucun vote pour l'instant » est ambigu : le tableau liste toujours 101 départements, y compris ceux sans vote (u1 BR1.6). Les colonnes ne sont pas énumérées. | Définir les colonnes et distinguer « aucun vote du tout » d'un tableau normal où certaines lignes sont à 0 %. | Resolved (reviewer) |
| R-07 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u2-carte/functional-design/functional-spec.md > Assumptions & Open Questions (Q3=C) | Le fond de carte tiers (Q3=C) est accepté sans que la licence soit tranchée. La conception est approuvée avec un risque de réutilisation (par exemple partage dans les mêmes conditions) et d'adaptation du SVG pour 101 zones et deux encarts, reporté à la génération du code. | Indiquer le critère de repli (Q3=A ou B) si la licence est incompatible. | Resolved (reviewer) |
| R-08 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u2-carte/functional-design/traceability.json | AC1.1.2 est réalisé ici (« réalisé ici [Q2] ») mais n'apparaît pas dans la couverture. u1 le déclare aussi `OK` (BR2.7), alors que la question Q2 le décrit comme « non traité » chez u1 : les deux unités se le répartissent sans propriétaire clair. Les termes `caption` et « bouton » sont des détails de technologie dans une conception qui doit rester neutre. | Ajouter une ligne de couverture partagée pour AC1.1.2 renvoyant à u1 et à ce comportement ; reformuler en termes neutres (légende de tableau, contrôle). | Unresolved |
| R-09 | Major | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u2-carte/functional-design/functional-spec.md > Contrat avec le formulaire de vote (u1) | Le bouton « Choisir ce département » doit être absent quand le formulaire n'est pas affiché, mais le contrat ne définit que deux signaux (département choisi, vote confirmé) et dit que la carte « ne connaît ni le formulaire ni ses données ». Le panneau ne peut donc pas savoir si le formulaire est affiché, ni quand le bouton réapparaît ou disparaît (envoi en cours, erreur, retour du formulaire). | Ajouter un troisième signal ou une lecture d'état « formulaire disponible / indisponible » émis par u1 et écouté par le panneau, ou retirer la condition et laisser u1 ignorer le signal quand il n'est pas affiché. | New |
| R-10 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u1-tranche-vote/functional-design/functional-spec.md > Flux 1, BR2.7 | La spec u1 ne décrit aucun des signaux (écoute de « département choisi », émission de « vote confirmé ») ni la durée de 10 s. Le contrat est unilatéral tant que u1 n'est pas mise à jour ou que le changement n'est pas signalé à son propriétaire. | Consigner le changement demandé à u1 (par exemple dans les questions ou les hypothèses de u2, avec renvoi vers BR2.2 et BR2.7) pour qu'il soit repris à la génération du code de u1. | New |

> R-01 Reviewer note: La section « Contrat avec le formulaire de vote (u1) » définit le signal « département choisi » et dit que u1 reste seul à écrire dans son champ. L'identifiant `vote-departement` n'est plus affirmé. Reste que la spec u1 ne mentionne pas ce signal (voir nouvelle réserve ci-dessous).

> R-02 Reviewer note: Le signal « vote confirmé » est défini côté u2 et la mesure de 2 s est cadrée. Mais la spec u1 (Flux 1 étape 7, BR2.2) ne l'émet pas et ne possède ni le minuteur de 10 s ni le passage à « Vous avez déjà voté ». u2 écrit « cette unité les ajoute à ce formulaire » : c'est une modification du design de u1 non reportée dans u1.

> R-03 Reviewer note: Le bouton est absent quand le formulaire n'est pas affiché (déjà voté, confirmé, envoi en cours). Le cas 429 est couvert par « envoi en cours / erreur » côté u1. Voir cependant la nouvelle réserve sur la connaissance de l'état du formulaire.

> R-04 Reviewer note: Les cas égalité et aucun vote ont un contenu et un nom accessible (« Département, égalité », « Département, aucun vote »).

> R-05 Reviewer note: Panneau épinglé jusqu'à Échap ou clic ailleurs, ordre de tabulation zone vers bouton vers zone suivante.

> R-06 Reviewer note: Colonnes énumérées ; l'état « aucun vote » distingue les 101 lignes à 0 % du message au-dessus.

> R-07 Reviewer note: Critère de repli vers le choix A de Q3 écrit dans les hypothèses.

> R-08 Reviewer note: AC1.1.2 est bien attribué à u1 seul dans les hypothèses (pas de ligne de couverture à ajouter chez u2). Reste le terme technique `caption` dans la section Accessibilité de `functional-spec.md`.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Aucun outil de validation listé pour cette étape | Sans objet | Vérification manuelle : les 9 AC2.x de `traceability.json` sont couverts ; la couverture de AC2.5.x dépend du signal de u1 (R-02). |

### Summary

Les quatre Major du premier passage sont réduits à un seul, R-02 (u1 n'a pas intégré le signal « vote confirmé », le minuteur de 10 s et le passage à « déjà voté »). Une nouvelle lacune Major demeure : le panneau ne peut pas savoir si le formulaire est affiché. Avec deux Major et aucun Critical, un développeur peut implémenter la carte, à condition de traiter ces deux points à la génération du code.

**Verdict:** READY
