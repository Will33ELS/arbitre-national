# Résumé de génération de code — u2-carte

## Livré

- `site/carte.js` : carte (101 zones, classes par camp, nom accessible), panneau de détail (survol, clic, toucher, focus, Échap), événement `departement-choisi`, tableau accessible avec lien « Passer la carte », états Chargement/Données/Erreur, lecture de `GET /api/resultats` (en-tête `X-Api-Version: 1`, délai de 10 s, une nouvelle tentative automatique, validation de la réponse), relecture unique après `vote-confirme`.
- `site/carte.css`, `site/index.html` (section carte, fond SVG inline, légende, panneau, tableau, pied de page avec source et licence), `site/style.css` (largeur de page 48 rem).
- `site/vote.js` : émet `vote-confirme` sur 201, écoute `departement-choisi`, confirmation 10 s puis « Vous avez déjà voté ».
- `scripts/generer-fond-carte.mjs` : génère le fond de carte entre les marqueurs de `index.html`.
- `scripts/build.sh` : Pico.css auto-hébergé, empreinte dans les noms de `carte.js` et `carte.css`, contrôles (pas de script ou style en ligne, pas de ressource externe, 300 Ko compressé). `scripts/verifier.sh` étendu.
- `eslint.config.js` : globals Node pour `scripts/**/*.mjs`. `package.json` : `@picocss/pico`.

## Tests (TDD)

- Red observés : étape 2 (7 échecs), étape 3 (11), étape 4 (6), étape 5 (7), étape 6 (3 échecs, 3 tests passaient d'emblée car ils vérifient une absence d'effet), étape 7 (2 échecs).
- Green : unité 52/52 ; suite complète 94/94 ; couverture de lignes 95,41 % (plancher 80 %).
- Prettier, ESLint, `terraform fmt -check` et `terraform validate` sans erreur. Aucun `terraform apply`.

## Écarts au plan et points à relire

- Pas de fichier `fond-carte.svg` autonome : le fond est seulement inline dans `index.html`.
- Fond de carte : repli prévu (données ouvertes de l'État). Source `gregoiredavid/france-geojson`, contours IGN Admin Express COG 2018, « Licence ouverte » Etalab selon le README du dépôt (pas de fichier LICENSE ; à confirmer par l'humain). Mention au pied de page.
- Corse restée à sa position naturelle ; encarts pour les cinq DOM.
- Pico.css : ses images en data-URI (flèche du select, case à cocher) sont bloquées par la CSP `default-src 'self'` ; effet cosmétique.
- Contrastes mesurés contre #fff8f0 : 6,94 (pain au chocolat), 7,90 (chocolatine), 4,59 (neutre) ; le camp est aussi porté par un motif et un texte.
- Non exécuté : mesure Playwright, test de fumée après déploiement, `terraform plan`.
