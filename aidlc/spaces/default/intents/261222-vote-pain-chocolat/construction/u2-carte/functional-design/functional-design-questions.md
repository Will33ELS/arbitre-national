# Functional Design — u2-carte — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Produit] Que montre le panneau de détail d'un département ?

Contexte : le panneau de détail (Écran 3) affiche les pourcentages des deux camps. Un département qui compte un seul vote affiche 100 % pour un camp ; sans le nombre de votes, la carte peut donner une impression de certitude trompeuse. L'API fournit déjà les deux compteurs (`compteurPainAuChocolat`, `compteurChocolatine`).

- A. Les pourcentages seulement, comme dans les maquettes
- B. Les pourcentages et le nombre total de votes du département (par exemple « 62 % — 13 votes »)
- C. Les pourcentages et le nombre de votes de chaque camp
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Produit] Qui réalise le clic sur la carte qui sélectionne le département dans le formulaire ?

Contexte : le critère « quand je clique sur un département de la carte, il est sélectionné dans le formulaire » (AC1.1.2, story US1.1) est affecté à `u1-tranche-vote` dans la table de correspondance, mais la carte appartient à cette unité (`u2-carte`) et les maquettes prévoient le bouton « Choisir ce département » dans le panneau de détail (Écran 3). `u1-tranche-vote` a déjà marqué ce critère comme « non traité » dans sa traçabilité, en attendant la carte.

- A. `u2-carte` réalise ce comportement (bouton « Choisir ce département » du panneau de détail) et le décrit dans sa spécification ; la table de correspondance des stories reste inchangée et la traçabilité du critère reste celle de `u1-tranche-vote`
- B. Comme A, et je rattache aussi `u2-carte` à US1.1 dans `unit-of-work-story-map.md`, un document d'une étape déjà approuvée (la modification sera signalée comme un changement après relecture)
- C. Pas de sélection depuis la carte dans cette version : le département se choisit seulement dans la liste
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Frontend] D'où vient le fond de carte SVG de la France ?

Contexte : la licence du fond de carte est une question ouverte depuis les unités. Le fond doit contenir les 96 départements métropolitains (dont 2A et 2B), les 5 départements d'outre-mer (971 à 974 et 976), des encarts pour la Corse et l'outre-mer, et chaque département doit être cliquable au toucher, y compris les petits (Paris, petite couronne).

- A. Contours géographiques générés au build à partir de données ouvertes de l'État (licence ouverte Etalab, à vérifier à la génération du code), simplifiés puis enregistrés dans le dépôt, avec mention de la source au pied de page
- B. Carte stylisée « une tuile par département » (grille de carrés ou d'hexagones) dessinée par l'équipe : aucune question de licence et tous les départements ont la même taille, mais la carte ne ressemble pas à la France
- C. Fichier SVG existant d'une source tierce (par exemple Wikimedia Commons) avec ses conditions de réutilisation et de mention
- D. Not yet defined
- X. Other (please specify)

[Answer]: C

## Q4. [Frontend] Comment la carte intègre-t-elle un vote que le visiteur vient de confirmer ?

Contexte : l'exigence est que la carte inclue le vote en moins de 2 secondes, sans recharger la page (FR2.5). La lecture des résultats est fortement cohérente : une lecture qui suit la confirmation contient déjà le vote. Le calcul des pourcentages (arrondi, somme à 100 %) est fait côté serveur.

- A. Le site relit `GET /api/resultats` juste après la confirmation et redessine la carte et le tableau avec la réponse du serveur, qui reste la seule source des pourcentages
- B. Le site ajoute d'abord +1 en local au département et recalcule lui-même les pourcentages pour un affichage immédiat, puis relit `GET /api/resultats` pour se recaler
- C. Le site ne relit pas : la carte est mise à jour seulement au prochain chargement de la page
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q5. [Frontend] Combien de temps le message de confirmation du vote reste-t-il affiché ?

Contexte : après un vote réussi, le formulaire est masqué et « Merci, votre vote est pris en compte » s'affiche (Écran 4). La durée était laissée ouverte par la spécification d'interaction. Au rechargement de la page, le visiteur voit à la place le message « Vous avez déjà voté ».

- A. Le message reste affiché tant que la page n'est pas rechargée (pas de minuterie, ce qui évite de faire disparaître un message avant que le visiteur ait fini de le lire)
- B. Le message disparaît après 10 secondes et laisse place au message « Vous avez déjà voté »
- C. Le message est fermé par un bouton « Fermer »
- D. Not yet defined
- X. Other (please specify)

[Answer]: B
