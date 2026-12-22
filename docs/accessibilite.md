# Accessibilité — liste de contrôle manuelle avant production

Les tests automatiques (`tests/site/accessibilite.test.ts`, `axe-core` sous jsdom) vérifient l'absence de violation WCAG 2.1 de niveau A et AA sur le HTML et le JavaScript du site, pour chaque écran et état : page initiale, erreur de validation, erreur réseau, après vote, carte (chargement, données, erreur) et argumentaire (chargement, affiché, indisponible).

Ils **ne peuvent pas** juger ce qui demande un rendu réel : contrastes de couleurs, zoom, largeur d'écran, lecteur d'écran, ordre réel du focus. Cette liste les couvre. À faire **sur le site déployé** (après `scripts/test-fumee.sh`), avant la mise en production, puis à chaque changement visible du site.

## Comment faire

Pour chaque ligne, cochez le résultat dans le tableau en bas de page : `OK`, `Échec` (avec le détail) ou `N/A`. Un seul `Échec` bloque la mise en production tant qu'il n'est pas corrigé ou accepté par écrit.

### 1. Clavier seul (sans souris)

- [ ] `Tab` parcourt dans l'ordre : camp, département, **Valider**, lien « Passer la carte », zones de la carte, bouton du tableau, puis les liens du pied de page. Aucun élément utile n'est sauté, aucun piège de focus.
- [ ] Le focus est **toujours visible** (contour net) sur chaque élément, y compris les zones de la carte.
- [ ] Le formulaire se remplit et se valide au clavier (flèches pour les camps, `Entrée` ou `Espace` pour Valider).
- [ ] Une zone de la carte s'ouvre avec `Entrée` ou `Espace` ; le panneau reçoit le focus ; **Choisir ce département** préremplit le sélecteur.
- [ ] Le lien « Passer la carte » mène au tableau des résultats.
- [ ] Le bouton « Voir le tableau des résultats » s'ouvre et se ferme au clavier.

### 2. Lecteur d'écran (VoiceOver, NVDA ou TalkBack)

- [ ] La page est annoncée en français, avec le titre « Pain au chocolat ou chocolatine ? ».
- [ ] Les camps sont annoncés dans le groupe « Votre camp » ; le sélecteur porte le nom « Votre département ».
- [ ] Les messages (erreur de validation, erreur réseau, confirmation du vote, « déjà voté ») sont **annoncés sans déplacer le focus**.
- [ ] Chaque zone de la carte est annoncée avec son nom et son résultat, par exemple « Gironde, chocolatine 62 % ».
- [ ] L'ouverture du panneau d'un département est annoncée ; le tableau a sa légende et ses en-têtes de colonnes.
- [ ] Les états Chargement, Affiché et Indisponible de la carte et de l'argumentaire sont annoncés.
- [ ] La mention « Texte généré par IA » est lue avec l'argumentaire.

### 3. Zoom à 200 %

- [ ] À 200 % (navigateur à 1280 px de large), aucun contenu n'est coupé ni superposé ; aucune information ni fonction ne disparaît.
- [ ] Texte seul agrandi à 200 % : tout reste lisible et utilisable.

### 4. Contrastes

- [ ] **Texte normal : au moins 4,5:1** (texte, libellés, messages d'erreur, légende, pied de page, liens).
- [ ] **Texte large et composants d'interface : au moins 3:1** (bordures des champs, contour du focus, boutons, zones de la carte contre leur voisinage).
- [ ] La carte ne s'appuie pas sur la couleur seule : les trois camps se distinguent par leur **motif** (hachures, points, rayures) et la légende le reprend.
- [ ] Mode sombre ou contraste élevé du système : la page reste lisible (si applicable).

Outil conseillé : l'inspecteur de contraste des outils de développement du navigateur, ou une pipette de contraste.

### 5. Largeur de 360 px

- [ ] À 360 px de large, aucun défilement horizontal de la page (le tableau défile dans sa propre zone).
- [ ] Les cibles tactiles (boutons, camps, zones de la carte) restent utilisables ; les encarts Corse et outre-mer sont sélectionnables.
- [ ] Le panneau d'un département et la légende restent lisibles.

## Tableau des résultats

| Date | Personne | Navigateur et lecteur d'écran | Version du site (déploiement) | 1. Clavier | 2. Lecteur d'écran | 3. Zoom 200 % | 4. Contrastes | 5. 360 px | Remarques |
| ---- | -------- | ----------------------------- | ----------------------------- | ---------- | ------------------ | ------------- | ------------- | --------- | --------- |
|      |          |                               |                               |            |                    |               |               |           |           |
|      |          |                               |                               |            |                    |               |               |           |           |
