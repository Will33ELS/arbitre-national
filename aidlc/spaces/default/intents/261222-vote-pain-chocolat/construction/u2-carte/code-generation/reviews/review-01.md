## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-22T11:42:12Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | tests/site/carte.test.ts > « refuse une réponse hors contrat » (ligne ~428) | `site/carte.js` écrit bien noms et pourcentages avec `textContent` / `createElement('td')`, et il n'y a aucun `innerHTML` dans `site/*.js`. Mais aucun test ne fait passer un nom de département contenant du HTML (par exemple `<img src=x onerror=…>`) pour prouver qu'il s'affiche comme texte. Le test à `<img>` ne vérifie que le champ `campMajoritaire`, que la validation rejette. La propriété sécurité de NFR3.1 n'est donc gardée par aucun test contre une régression. | Ajouter un test qui sert un `nom` avec des balises, puis vérifie que le panneau, le `aria-label` et le tableau le montrent littéralement et qu'aucun élément `img` ni `script` n'apparaît dans le DOM. | New |
| R-02 | Minor | site/carte.js > `brancherZone` (survol, focus) et site/index.html > `carte-panneau` | Le panneau est un `<aside>` sans `aria-live` et sans rôle d'annonce. Au clavier, le focus sur une zone n'annonce que son `aria-label` (camp majoritaire et un seul pourcentage). Le second pourcentage n'est lu qu'après un Tab vers « Choisir ce département », ou via le tableau. NFR6.1 vise l'usage au lecteur d'écran. Les AC et le design ne demandent pas d'annonce du panneau, donc ce n'est pas un écart, mais c'est un point à décider. | Décider si le panneau doit être annoncé à l'ouverture (région `role="status"` ou `aria-live="polite"` sur le contenu du panneau), ou consigner le choix actuel dans `code-summary.md`. | New |
| R-03 | Minor | site/carte.css > `.zone:focus` ; site/index.html > ordre des `<path>` | Le focus clavier d'une zone repose uniquement sur un contour plus épais (`stroke-width: 3`), et `outline` est supprimé. En SVG, les zones suivantes dans l'ordre du document peuvent recouvrir une partie du contour d'une zone voisine, donc l'indicateur peut être coupé. Le résumé ne mentionne pas ce risque et la mesure Playwright n'a pas été faite. | Remonter la zone focalisée ou active au premier plan (la déplacer en dernier dans son groupe, ou la dupliquer par `<use>`), ou vérifier visuellement l'indicateur de focus à la mesure Playwright de Build and Test. | New |
| R-04 | Minor | site/index.html > pied de page (liens vers `github.com/gregoiredavid/france-geojson` et la Licence ouverte) ; scripts/build.sh > contrôle des ressources externes | Le contrôle « aucune ressource externe » ne cible que `<link>` et `<script>`. Les deux `<a href>` externes du pied de page sont de simples liens de navigation, donc sans incidence sur la CSP. La licence du fond (« Licence ouverte » d'après le README seulement, sans fichier LICENSE) reste « à confirmer par l'humain », ce que le résumé dit honnêtement. | Faire confirmer la licence avant tout déploiement et consigner la décision. Ajouter une courte note dans le test de build précisant que les liens `<a>` externes sont volontairement admis. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261222-vote-pain-chocolat/construction/u2-carte/code-generation/traceability.json > NFR3.3 ; code-summary.md > Écarts | NFR3.3 dit « le fond de carte est un fichier du site ». Le fond est inline dans `index.html`, sans `fond-carte.svg` autonome. L'écart figure dans le résumé et dans le plan (« intégré à `index.html` »), mais `traceability.json` marque NFR3.3 `OK` sans le nuancer, et le fond inline pèse environ 130 Ko non compressé dans la page. La contrainte de 300 Ko compressé est tenue (test de build vert). | Ajouter une note au statut de NFR3.3 dans `traceability.json` (fond inline, sans appel tiers) pour que la lecture de la traçabilité soit cohérente avec le résumé. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `npx vitest run tests/site/carte.test.ts tests/site/vote.test.ts tests/site/build-site.test.ts` (commande d'unité) | PASS, 3 fichiers, 52 tests | Confirme le « 52/52 » du résumé. |
| `npx vitest run` (suite complète) | PASS, 9 fichiers, 94 tests | Confirme « 94/94 ». |
| `npx vitest run --coverage` | Lignes 95,41 % au total ; `carte.js` 97,41 % ; `vote.js` 86,66 % | Confirme 95,41 %, au-dessus du plancher de 80 %. |
| `npm run lint` | Sans erreur | Conforme. |
| `npm run format:check` | « All matched files use Prettier code style! » | Conforme. |
| Comptage des zones dans `site/index.html` | 101 `data-code` (95 métropole sans 20, 2A, 2B, 5 DOM) | Les 101 départements sont couverts. |
| Recherche `innerHTML`, `insertAdjacent`, `eval` dans `site/*.js` | Aucune occurrence | Pas de HTML injecté depuis l'API. |
| CSP dans `terraform/cloudfront.tf` | `default-src 'self'` | Cohérente avec « aucun script ou style en ligne » : `build.sh` rejette `<style`, `style=` et `on…=`. Cohérente aussi avec les images data-URI de Pico bloquées, écart déjà signalé dans le résumé. |
| `terraform fmt`, `validate`, mesure Playwright, test de fumée | Non exécutés par moi | Le résumé annonce `fmt` et `validate` verts, et la mesure Playwright ainsi que le test de fumée non exécutés. Je n'ai pas revérifié Terraform, car u2 n'y touche pas. |

### Summary

Aucun Critique ni Majeur : le code suit le design et les AC/NFR (101 zones, nom accessible, motifs en plus de la couleur, panneau clavier/toucher/Échap, tableau et lien de contournement, états Chargement/Données/Erreur, validation stricte de l'API, une relecture après `vote-confirme`). Les écarts (fond inline, licence à confirmer, Pico data-URI bloquées) sont déclarés honnêtement, et `source-manifest.json` ainsi que `traceability.json` sont cohérents avec le code. Les points restants sont mineurs : test XSS manquant, annonce du panneau, visibilité du focus SVG, nuance de traçabilité NFR3.3.
