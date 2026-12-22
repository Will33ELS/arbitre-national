# Refined Mockups — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Design] Quel niveau de fidélité pour les maquettes ?

Contexte : les wireframes approuvés sont en ASCII ; il faut maintenant des maquettes plus précises, par écran et par état.

- A. Maquettes textuelles détaillées (structure, composants, textes, états) avec schémas ASCII, sans images
- B. Maquettes A + description des couleurs, typographies et espacements (design tokens)
- C. Maquettes B + un prototype HTML/CSS statique de la page
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Design] Quelle identité visuelle ?

Contexte : le ton retenu est ludique et coloré, avec deux camps à distinguer sans dépendre de la couleur seule.

- A. Palette chaude (beurre, chocolat, crème) ; un camp par couleur + motif distinct
- B. Palette vive et contrastée (deux couleurs franches, une par camp) + motifs
- C. Sobre : fond neutre, deux accents discrets + motifs
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Design] Quel système de design ?

Contexte : le site est en HTML/JS statique, sans bibliothèque imposée.

- A. Aucune bibliothèque : CSS maison avec variables (design tokens)
- B. Une petite bibliothèque CSS légère (par exemple Pico.css)
- C. Un framework CSS complet (par exemple Bootstrap)
- D. Not yet defined
- X. Other (please specify)

[Answer]: B

## Q4. [Design] Comment dessiner la carte de France ?

Contexte : la carte doit rester accessible au clavier et fonctionner sur mobile (FR2.x, métropole, Corse et encarts outre-mer).

- A. SVG inline des départements, avec encarts pour la Corse et l'outre-mer
- B. Carte par régions (moins de zones, plus simple), avec encarts
- C. Grille stylisée (une case par département), sans géographie réelle
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q5. [Design] Quels points de rupture responsive ?

Contexte : mobile d'abord, puis ordinateur (une page, deux colonnes sur grand écran).

- A. Deux : mobile (< 768 px) et ordinateur (≥ 768 px)
- B. Trois : mobile (< 600 px), tablette (600–1023 px), ordinateur (≥ 1024 px)
- C. Fluide sans point de rupture fixe, sauf le passage en deux colonnes
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
