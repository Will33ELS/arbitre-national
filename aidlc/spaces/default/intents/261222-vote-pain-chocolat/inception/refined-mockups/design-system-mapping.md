# Correspondance avec le système de design

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q2] Palette chaude. [Q3] Petite bibliothèque CSS légère (Pico.css). [Q5] Rupture à 768 px.
- Amont : `wireframes`, `user-flow`, `stories`, `requirements`, `team-practices`.

## Choix

- La bibliothèque est Pico.css, servie en fichier statique depuis S3 et CloudFront, sans service AWS supplémentaire. [Q3]
- Les couleurs, motifs et espacements propres au projet passent par des variables CSS qui surchargent celles de la bibliothèque. [Q2]

## Correspondance des composants

| Composant du projet | Élément Pico.css | Adaptation |
|---|---|---|
| Titre de page | `h1` dans `header` | Couleur chocolat. [Q2] |
| Choix du camp | `fieldset` + radios | Étiquettes visibles, motif à côté de chaque camp. [Q2] |
| Département | `select` | Étiquette « Département ». [Q3] |
| Bouton Voter | `button` | État désactivé natif. [Q3] |
| Messages | `article` ou `role="status"` | Variante succès / erreur. [assumption] |
| Tableau des résultats | `table` | Défilement horizontal sur mobile. [assumption] |
| Carte SVG | composant propre | Pas d'équivalent dans la bibliothèque. [Q4] |
| Argumentaire | `article` | Deux paragraphes. [scope] |

## Variables de design

| Variable | Valeur proposée | Usage |
|---|---|---|
| `--couleur-pain-au-chocolat` | brun chocolat `#6B3E26` | camp pain au chocolat [Q2] |
| `--couleur-chocolatine` | ocre foncé `#8A5A00` (environ 5,4:1 sur la crème) | camp chocolatine, texte et aplats [Q2] |
| `--couleur-neutre` | gris `#6B6B6B` (environ 5:1 sur la crème) | égalité ou aucun vote [scope] |
| `--fond` | crème `#FFF6E5` | fond de page [Q2] |
| `--motif-pain-au-chocolat` | rayures | camp pain au chocolat [Q2] |
| `--motif-chocolatine` | points | camp chocolatine [Q2] |
| Point de rupture | 768 px | passage en deux colonnes [Q5] |

## Assumptions & Open Questions

- [assumption] Les ratios de contraste indiqués sont estimés ; ils seront mesurés avec un outil (4,5:1 texte, 3:1 aplats) à la génération du code.
- Question ouverte : la version de Pico.css à figer sera choisie à la génération du code.
