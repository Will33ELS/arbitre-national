# Maquettes affinées — Pain au chocolat ou chocolatine ?

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] Maquettes textuelles détaillées avec schémas ASCII. [Q2] Palette chaude. [Q3] Pico.css. [Q4] Carte SVG inline avec encarts. [Q5] Deux points de rupture (768 px).
- Amont : `wireframes`, `user-flow`, `stories`, `requirements`, `team-practices`.

## Principes

- Une seule page, mobile d'abord, trois zones : vote, carte, argumentaire. Elle reprend `wireframes`. [scope]
- Chaque écran ci-dessous renvoie aux stories de `stories` qu'il porte. [scope]
- Deux camps distingués par couleur, motif et texte, jamais par la couleur seule. [Q2]

## Écran 1 — Page d'accueil, mobile (< 768 px)

Stories : US1.1, US1.2, US1.3, US1.4, US1.5, US2.1 à US2.6, US3.1 à US3.3. [scope]

```
+--------------------------------------------+
| [Aller au contenu]                         |
| Pain au chocolat ou chocolatine ?  (h1)    |
| Votez, regardez la carte, lisez l'avis IA  |
+--------------------------------------------+
| (o) Pain au chocolat   ( ) Chocolatine     |
| Département : [ Choisir…              v ]  |
|   message d'aide (si vide)                 |
| [            Voter            ]            |
+--------------------------------------------+
| Carte des votes (h2)                       |
|  [ SVG France métropolitaine ]             |
|  [Corse]  [Guadeloupe][Martinique]         |
|  [Guyane] [La Réunion][Mayotte]            |
|  Légende : ▨ Pain au chocolat ▩ Chocolatine|
|            ░ Égalité / aucun vote          |
|  [Voir le tableau des résultats]           |
+--------------------------------------------+
| Argumentaire neutre (h2)                   |
|  Paragraphe camp 1 / paragraphe camp 2     |
+--------------------------------------------+
| Pied de page                               |
+--------------------------------------------+
```

- Les deux boutons radio de camp portent une étiquette visible ; le sélecteur de département a l'étiquette « Département ». [Q3]
- Le bouton « Voter » reste désactivé tant que le camp ou le département manque. [scope]

## Écran 2 — Page d'accueil, ordinateur (≥ 768 px)

```
+------------------------------------------------------+
| Pain au chocolat ou chocolatine ?                    |
+--------------------------+---------------------------+
| Vote                     |  Carte des votes          |
|  camp + département      |  SVG + encarts            |
|  [Voter]                 |  Légende                  |
|                          |  [Voir le tableau]        |
+--------------------------+---------------------------+
| Argumentaire neutre (IA)                             |
+------------------------------------------------------+
| Pied de page                                         |
+------------------------------------------------------+
```

- Les colonnes vote et carte passent côte à côte à partir de 768 px. [Q5]

## Écran 3 — Détail d'un département

Stories : US2.2, US1.1. [scope]

```
+------------------------------+
| Gironde (33)                 |
| ▩ Chocolatine : 62 %         |
| ▨ Pain au chocolat : 38 %    |
| [Choisir ce département]     |
+------------------------------+
```

- Le panneau s'ouvre au survol, au clic, au toucher et au focus clavier, et se ferme avec Échap. Les pourcentages sont arrondis à l'entier, somme 100 %. [scope]
- « Choisir ce département » renseigne le sélecteur du vote. [scope]
- Département à égalité ou sans vote : le panneau affiche « Égalité » ou « Aucun vote pour l'instant » à la place des pourcentages. [scope]
- Sur mobile, le panneau s'ouvre sous la carte, pleine largeur, et le focus y est déplacé ; sur ordinateur, il s'ouvre à côté du département. [assumption]
- Un lien « Passer la carte » placé avant les départements mène directement au tableau des résultats. [scope]

## Écran 3 bis — Tableau des résultats

Stories : US2.6. [scope]

```
+-------------------------------------------------------+
| Résultats par département (caption)                   |
| Département   | Pain au chocolat | Chocolatine | Camp |
| Ain (01)      |  45 %            |  55 %       | ▩    |
| Aisne (02)    |  50 %            |  50 %       | Égalité |
| …                                                     |
+-------------------------------------------------------+
```

- Tableau trié par code de département, en-têtes de colonnes balisés ; défilement horizontal dans son conteneur sur mobile. [assumption]
- États : chargement (texte annoncé), vide (« Aucun vote pour l'instant »), erreur (message et « Réessayer »). [assumption]

## Écran 4 — États du vote

Stories : US1.2, US1.3, US1.4. [scope]

| État | Rendu |
|---|---|
| Incomplet | Bouton désactivé, message d'aide sous le champ manquant. [scope] |
| Envoi en cours | Bouton désactivé, texte « Envoi… ». [assumption] |
| Confirmé | Message « Merci, votre vote est pris en compte », formulaire masqué, carte mise à jour. [scope] |
| Échec d'envoi | Message d'erreur, choix conservé, bouton « Réessayer ». [scope] |
| Déjà voté | Message en haut de la zone vote, formulaire non proposé, carte visible. [scope] |
| Trop de requêtes (429) | Message invitant à réessayer plus tard. [assumption] |
| Données refusées (400) | Message « Votre choix n'a pas pu être validé, vérifiez le camp et le département », rien n'est enregistré. [assumption] |
| Délai dépassé | Après 10 secondes sans réponse, l'envoi est considéré en échec (état Échec d'envoi). [assumption] |
| Vote réussi, carte indisponible | La confirmation s'affiche ; la carte montre son message d'erreur avec « Réessayer ». [assumption] |
| Focus | Après « Réessayer », le focus va au message de résultat ; à l'ouverture de la page en état « Déjà voté », le focus reste au début de la page. [assumption] |
| Écart avec `wireframes` | Dans l'état « Déjà voté », le formulaire est masqué (et non désactivé), conformément à US1.4. [scope] |

## Écran 5 — États de la carte et du tableau

Stories : US2.3, US2.4, US2.5, US2.6. [scope]

| État | Rendu |
|---|---|
| Chargement | Squelette gris et texte « Chargement de la carte » annoncé aux lecteurs d'écran. [assumption] |
| Département à égalité ou sans vote | Gris neutre et motif neutre, légende « Égalité / aucun vote ». [scope] |
| Erreur de chargement | Message neutre et bouton « Réessayer » ; le vote reste possible. [assumption] |
| Tableau des résultats | Tableau trié par département avec les deux pourcentages, accessible au clavier. [scope] |

## Écran 6 — États de l'argumentaire

Stories : US3.1, US3.2, US3.3. [scope]

| État | Rendu |
|---|---|
| Chargement | Indicateur annoncé aux lecteurs d'écran. [assumption] |
| Affiché | Deux paragraphes de longueur comparable, en français. [scope] |
| Indisponible | Message neutre et texte de repli statique ; vote et carte restent utilisables. [scope] |

## Assumptions & Open Questions

- [assumption] Les libellés exacts des messages seront affinés à la génération du code.
- [assumption] Le texte de repli statique de l'argumentaire sera rédigé à la conception fonctionnelle.
- Question ouverte : la source des tracés SVG des départements (licence) et la liste exacte des territoires d'outre-mer seront fixées à la génération du code, par l'équipe de développement.
