# Liste de contrôle d'accessibilité

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q2] Palette chaude avec motifs. [Q4] Carte SVG inline. [Q5] Rupture à 768 px.
- Amont : `wireframes`, `user-flow`, `stories`, `requirements`, `team-practices`.

## Niveau visé

- Conformité WCAG 2.1 AA. [scope]

## Contrôles

| # | Contrôle | Zone | Story |
|---|---|---|---|
| A1 | Lien « Aller au contenu » en premier dans l'ordre de tabulation. [scope] | page | US2.6 |
| A2 | Un seul `h1`, puis des `h2` pour chaque zone. [scope] | page | US2.6 |
| A3 | Contraste texte ≥ 4,5:1 et aplats ≥ 3:1. [scope] | page, carte | US2.6 |
| A4 | Le camp n'est jamais indiqué par la couleur seule : couleur, motif et texte. [Q2] | carte, légende | US2.1 |
| A5 | Chaque département est atteignable et activable au clavier. [Q4] | carte | US2.6 |
| A6 | Chaque département a un nom accessible avec ses pourcentages. [Q4] | carte | US2.6 |
| A7 | Le tableau des résultats donne les mêmes informations que la carte. [scope] | tableau | US2.6 |
| A8 | Confirmation et erreurs annoncées par une zone `aria-live`. [scope] | vote | US1.2, US1.3 |
| A9 | Le focus va au message de confirmation après le vote. [scope] | vote | US1.2 |
| A10 | Échap ferme le panneau de détail et le focus revient au département. [assumption] | carte | US2.2 |
| A11 | Étiquettes visibles pour le camp et le département. [scope] | vote | US1.1 |
| A12 | Cibles tactiles d'au moins 44 × 44 px pour le formulaire et les boutons ; pour les petits départements de la carte, le sélecteur de la liste et le tableau offrent l'alternative. [assumption] | vote, carte | US1.1 |
| A16 | Un lien « Passer la carte » permet de sauter les départements ; l'ordre de tabulation est vote, carte, tableau, argumentaire. [scope] | carte | US2.6 |
| A17 | Le message d'aide du vote est lié au champ par `aria-describedby`. [assumption] | vote | US1.1 |
| A18 | `lang="fr"` sur la page et un titre de page explicite. [assumption] | page | US2.6 |
| A19 | Reflow à 320 px sans perte de contenu, espacement du texte ajustable. Le tableau défile horizontalement dans son propre conteneur, exception admise pour un tableau de données. [assumption] | page, tableau | US2.6 |
| A13 | La page reste utilisable à 200 % de zoom, sans défilement horizontal de la page en dessous de 768 px (voir A19 pour le tableau). [Q5] | page | US2.6 |
| A14 | Les indicateurs de chargement sont annoncés aux lecteurs d'écran. [assumption] | carte, argumentaire | US3.3 |
| A15 | Le focus reste visible sur tous les éléments interactifs. [scope] | page | US2.6 |

## Vérification prévue

- Contrôle automatisé avec un outil d'audit (par exemple axe) dans les tests de bout en bout. [assumption]
- Parcours manuel au clavier et avec un lecteur d'écran avant la mise en production. [assumption]

## Assumptions & Open Questions

- [assumption] Les outils d'audit seront choisis à la conception de la qualité.
- Question ouverte : le niveau de zoom et les tailles de cibles retenus restent à confirmer avec les tests.
