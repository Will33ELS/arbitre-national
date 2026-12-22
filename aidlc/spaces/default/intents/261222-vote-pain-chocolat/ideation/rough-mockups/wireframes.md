# Wireframes — Pain au chocolat ou chocolatine ?

## Principes

- Une seule page, conçue d'abord pour mobile puis adaptée à l'ordinateur. [Q1] [Q3]
- Ton ludique et coloré, accessibilité WCAG 2.1 AA (contrastes, clavier, lecteurs d'écran). [Q4]
- Contenu en trois zones : vote, carte, argumentaire IA. [Q1] (voir `scope-document`, `intent-statement`)
- Le département se choisit dans la liste ou en touchant ou activant un département sur la carte ; les deux restent synchronisés. [Q2] (voir `feasibility-questions`)
- La carte couvre la France métropolitaine, la Corse et l'outre-mer (encarts). [Q5]

## Page unique (mobile)

```
+------------------------------------+
| [Aller au contenu]                 |
| Pain au chocolat ou chocolatine ?  |
+------------------------------------+
| [ Pain au chocolat ] [ Chocolatine ]|
| Département : [ v choisir ]        |
| [        Voter        ]            |
+------------------------------------+
|  Carte de France par département   |
|  couleur + motif = camp majoritaire|
|  [Corse]   [Outre-mer : encarts]   |
|  Toucher / focus : panneau détail  |
|  Légende : couleur + motif + texte |
|  [Voir la liste des résultats]     |
+------------------------------------+
|  Argumentaire neutre (IA)          |
|  Texte équilibré sur les deux camps|
+------------------------------------+
| Pied de page                       |
+------------------------------------+
```

### Notes d'accessibilité par zone [Q4]

- **Vote** : titre h1 « Pain au chocolat ou chocolatine ? » ; les deux camps sont des boutons radio avec étiquette ; le sélecteur de département a une étiquette visible « Département » ; lien d'accès rapide « Aller au contenu » en premier ; point d'entrée clavier : le lien d'accès rapide.
- **Carte** : h2 « Carte des votes » ; chaque département est focalisable et activable au clavier ; le camp majoritaire est indiqué par la couleur, un motif et un texte, jamais par la couleur seule ; contraste d'au moins 4,5:1 pour le texte et 3:1 pour les aplats ; alternative textuelle : tableau de tous les départements avec pourcentages (« Voir la liste des résultats »).
- **Argumentaire** : h2 « Argumentaire neutre » ; région main ; le texte est annoncé comme contenu normal.
- **États** : le message de confirmation après vote est annoncé par une zone `aria-live`, et le focus est déplacé sur ce message.
- **Pied de page** : région footer, présent sur tous les écrans.

## Version ordinateur

```
+--------------------------------------------------+
| Pain au chocolat ou chocolatine ?                |
+------------------------+-------------------------+
| Vote + département     |  Carte de France        |
| [Voter]                |  + encarts (Corse, DOM) |
|                        |  clic : panneau détail  |
+------------------------+-------------------------+
| Argumentaire neutre (IA)                         |
+--------------------------------------------------+
| Pied de page                                     |
+--------------------------------------------------+
```

Ordre de tabulation : vote, carte, tableau des résultats, argumentaire. Mêmes titres et régions que la version mobile. [Q3] [Q4]

## Détail d'un département (survol, toucher ou focus)

```
+--------------------------+
| Gironde (33)             |
| Chocolatine : 62 %       |
| Pain au chocolat : 38 %  |
| [Choisir ce département] |
+--------------------------+
```

- Le panneau s'ouvre au toucher, au clic, au focus clavier et au survol ; il se ferme avec Échap. [Q3] [Q4]
- « Choisir ce département » renseigne le sélecteur de la zone vote. [Q2]

## États à prévoir

- **Vote** : bouton « Voter » désactivé tant que le camp ou le département manque, avec un message d'aide sous le champ concerné. [Q2]
- **Après le vote** : message de confirmation et carte mise à jour. [Q2]
- **Vote déjà effectué depuis ce navigateur** : message en haut de la zone vote, bouton désactivé, carte toujours visible. [desc] (voir `scope-document`)
- **Erreur d'envoi du vote** : message clair et possibilité de réessayer. [Q2]
- **Carte vide ou département sans vote** : couleur neutre avec motif et légende. [Q4]
- **Égalité dans un département** : couleur et motif neutres, légende « Égalité ». [Q3]
- **Argumentaire en chargement** : indicateur de chargement annoncé aux lecteurs d'écran. [Q4]
- **Argumentaire indisponible** : message neutre, page toujours utilisable, texte de repli statique. [Q4] (voir `feasibility-assessment`)

## Assumptions & Open Questions

None.
