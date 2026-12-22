# Spécification d'interaction

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] Maquettes textuelles. [Q2] Palette chaude. [Q3] Pico.css. [Q4] Carte SVG inline. [Q5] Rupture à 768 px.
- Amont : `wireframes`, `user-flow`, `stories`, `requirements`, `team-practices`.

## Composant — Formulaire de vote

| Champ | Valeur |
|---|---|
| Composant | Formulaire de vote |
| Description | Choix du camp et du département, validation. [scope] |
| Catégorie | input |

### États

| État | Description | Déclencheur |
|---|---|---|
| default | Aucun choix, bouton désactivé | chargement de la page [scope] |
| ready | Camp et département choisis, bouton actif | les deux champs renseignés [scope] |
| loading | Envoi en cours, bouton désactivé | clic sur « Voter » [assumption] |
| error | Message d'erreur, choix conservé, « Réessayer » | échec réseau ou serveur [scope] |
| success | Confirmation, formulaire masqué | vote enregistré [scope] |
| already-voted | Message, formulaire masqué | marque de vote dans le navigateur [scope] |

### Entrées

| Entrée | Type | Obligatoire | Défaut | Description |
|---|---|---|---|---|
| camp | radio (2 valeurs) | oui | aucun | pain au chocolat ou chocolatine [scope] |
| departement | liste déroulante | oui | aucun | code de département, synchronisé avec la carte [scope] |

### Comportement responsive

| Point de rupture | Comportement |
|---|---|
| mobile (< 768 px) | Formulaire pleine largeur au-dessus de la carte. [Q5] |
| ordinateur (≥ 768 px) | Formulaire dans la colonne gauche, carte à droite. [Q5] |

### Accessibilité

| Exigence | Mise en œuvre |
|---|---|
| Rôle ARIA | groupe de boutons radio étiqueté ; liste avec étiquette « Département ». [scope] |
| Clavier | Tab pour atteindre, flèches pour le camp, Entrée pour valider. [scope] |
| Contraste | WCAG AA (4,5:1 texte, 3:1 composants). [scope] |
| Lecteur d'écran | Confirmation et erreurs annoncées par une zone `aria-live`. [scope] |
| Gestion du focus | Après le vote, le focus va au message de confirmation. [scope] |

## Composant — Carte de France

| Champ | Valeur |
|---|---|
| Composant | Carte SVG par département avec encarts Corse et outre-mer |
| Description | Montre le camp majoritaire de chaque département. [Q4] |
| Catégorie | display |

### États

| État | Description | Déclencheur |
|---|---|---|
| loading | Squelette gris | chargement des résultats [assumption] |
| default | Départements colorés selon le camp majoritaire | résultats reçus [scope] |
| hover / focus | Panneau détail avec pourcentages | survol, clic, toucher, focus [scope] |
| empty | Gris neutre, légende « Égalité / aucun vote » | égalité ou aucun vote [scope] |
| error | Message neutre et « Réessayer » | échec de lecture [assumption] |
| updated | Carte recalculée en moins de 2 s | vote confirmé [scope] |

### Entrées

| Entrée | Type | Obligatoire | Défaut | Description |
|---|---|---|---|---|
| resultats | objet par département | oui | — | nombre de votes des deux camps [scope] |
| departementSelectionne | texte | non | aucun | département choisi dans le formulaire [scope] |

### Comportement responsive

| Point de rupture | Comportement |
|---|---|
| mobile (< 768 px) | Carte pleine largeur, encarts en dessous, détail au toucher. [Q5] |
| ordinateur (≥ 768 px) | Carte dans la colonne droite, détail au survol. [Q5] |

### Accessibilité

| Exigence | Mise en œuvre |
|---|---|
| Rôle ARIA | chaque département est un bouton avec nom accessible (« Gironde, chocolatine 62 % »). [scope] |
| Clavier | Tab entre les départements, Entrée ou Espace pour le détail, Échap pour fermer. [scope] |
| Contraste | 3:1 pour les aplats, camp indiqué aussi par motif et texte. [scope] |
| Lecteur d'écran | Le tableau des résultats offre les mêmes données. [scope] |
| Gestion du focus | À la fermeture du détail, le focus revient au département. [assumption] |

## Composant — Argumentaire

| Champ | Valeur |
|---|---|
| Composant | Bloc d'argumentaire neutre |
| Description | Affiche le texte IA en cache. [scope] |
| Catégorie | display |

### États

| État | Description | Déclencheur |
|---|---|---|
| loading | Indicateur annoncé | lecture du cache [assumption] |
| default | Deux paragraphes équilibrés | texte disponible [scope] |
| error | Message neutre et texte de repli statique | IA ou cache indisponible [scope] |

### Accessibilité

| Exigence | Mise en œuvre |
|---|---|
| Rôle ARIA | région avec titre h2 « Argumentaire neutre ». [scope] |
| Clavier | Contenu lu dans l'ordre de la page. [scope] |

## Flux d'interaction

1. La page charge les résultats et l'argumentaire en parallèle ; le vote reste utilisable si l'un échoue. [scope]
2. Le visiteur choisit un camp et un département (liste ou carte, synchronisés). [scope]
3. Il valide ; l'envoi réussit, la confirmation s'affiche et la carte se met à jour sans rechargement. [scope]

## Assumptions & Open Questions

- [assumption] Le bouton « Réessayer » relance la même requête sans resaisie.
- Question ouverte : la durée d'affichage du message de confirmation sera décidée à la génération du code.
