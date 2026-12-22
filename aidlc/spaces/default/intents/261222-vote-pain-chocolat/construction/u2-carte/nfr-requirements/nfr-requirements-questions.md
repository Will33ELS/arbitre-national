# NFR Requirements — u2-carte — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Perf] Quel temps d'affichage viser pour la carte colorée ?

Contexte : NFR7 fixe 2 secondes pour la confirmation d'un vote, et la spécification fonctionnelle fixe 2 secondes pour la mise à jour de la carte après un vote. Rien n'est encore défini pour le premier affichage de la carte (fond SVG de 101 zones et lecture de `GET /api/resultats`).

- A. Carte colorée en moins de 3 secondes dans 95 % des cas, sur une connexion mobile 4G de référence avec 100 ms de latence
- B. Carte colorée en moins de 2 secondes, comme les autres seuils
- C. Pas de seuil chiffré : le squelette de chargement suffit
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Perf] Quel poids maximal pour les fichiers du site (fond de carte, scripts, styles) ?

Contexte : le fond de carte SVG tiers est le plus gros fichier. Les visiteurs sont surtout sur mobile (NFR6). Le site est servi par CloudFront, qui peut compresser les fichiers texte.

- A. 300 Ko au maximum au total, une fois compressé, pour la première page
- B. 1 Mo au maximum au total, une fois compressé
- C. Pas de limite
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Sécurité] Comment protéger le site contre l'injection de contenu venant de l'API ?

Contexte : le site affiche des noms de départements et des pourcentages issus de `GET /api/resultats`. Ces données viennent d'un référentiel fixe et de nombres, mais une réponse corrompue ne doit jamais être interprétée comme du code. Les politiques de sécurité de contenu se configurent dans CloudFront.

- A. Le site écrit tout texte venant de l'API comme du texte simple (jamais comme du HTML), et une politique de sécurité de contenu stricte est posée par CloudFront (scripts et styles du même domaine uniquement)
- B. Écriture en texte simple seulement, sans politique de sécurité de contenu
- C. Pas de mesure particulière
- D. Not yet defined
- X. Other (please specify)

[Answer]: A
