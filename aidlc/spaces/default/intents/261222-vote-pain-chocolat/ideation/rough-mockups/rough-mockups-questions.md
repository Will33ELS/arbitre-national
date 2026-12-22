# Rough Mockups — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Design] Quelle organisation pour l'écran principal ?

Contexte : l'application est simple ; il s'agit de choisir ce que le visiteur voit en premier.

- A. Une seule page : le vote en haut, la carte au milieu, l'argumentaire IA en bas
- B. Une seule page, la carte en premier (plein écran), le vote dans un panneau latéral
- C. Plusieurs pages (vote, carte, argumentaire séparés)
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Design] Quel est le parcours principal du visiteur ?

Contexte : cela fixe le chemin heureux du vote jusqu'à la carte.

- A. Choisir son camp, choisir son département, valider, puis voir la carte mise à jour
- B. Voir d'abord la carte, puis voter
- C. Choisir son département d'abord, puis son camp
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Design] Quels appareils faut-il prendre en charge ?

Contexte : cela détermine la priorité entre mobile et ordinateur.

- A. Mobile d'abord, ordinateur ensuite (design adaptatif)
- B. Ordinateur d'abord
- C. Les deux à égalité
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q4. [Design] Quel style visuel et quelles exigences d'accessibilité ?

Contexte : aucune charte graphique n'a été mentionnée ; cela cadre le ton visuel et le niveau d'accessibilité.

- A. Ton ludique et coloré, accessibilité WCAG 2.1 AA (contrastes, clavier, lecteurs d'écran)
- B. Ton sobre et minimaliste, accessibilité WCAG 2.1 AA
- C. Ton ludique, sans exigence d'accessibilité particulière
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q5. [Design] L'outre-mer et la Corse apparaissent-ils sur la carte de la V1 ?

Contexte : question de suivi issue de la revue des maquettes.

- A. France métropolitaine avec la Corse ; l'outre-mer est hors V1
- B. France métropolitaine, Corse et outre-mer (encarts)
- X. Other (please specify)

[Answer]: B

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
