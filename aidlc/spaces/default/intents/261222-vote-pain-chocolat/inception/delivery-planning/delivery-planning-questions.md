# Delivery Planning — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Planning] Que construire en premier ?

Contexte : quatre unités (U1 vote, U2 carte, U3 argumentaire, U4 durcissement). La pratique d'équipe est de commencer par une tranche fine de bout en bout. U2 et U3 dépendent de U1 ; U4 dépend de U2 et U3.

- A. Tranche fine d'abord (U1), puis la valeur visible (carte), puis l'argumentaire, puis le durcissement
- B. Tranche fine d'abord (U1), puis le plus risqué (argumentaire avec Bedrock, non activé sur le compte), puis la carte, puis le durcissement
- C. Le plus de valeur d'abord, sans tranche fine
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Planning] Faut-il noter et classer les Bolts avec un modèle formel ?

Contexte : un Bolt est une passe de construction sur une partie du travail, qui se termine par quelque chose qui fonctionne. WSJF est un modèle qui classe selon (valeur + urgence + réduction du risque) ÷ taille.

- A. Non : ordre justifié en quelques phrases, sans score (projet de petite taille)
- B. Oui : WSJF avec poids égaux sur valeur, risque et taille
- C. Oui : WSJF avec un poids plus fort sur le risque
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Planning] Taille d'un Bolt

Contexte : quatre unités de complexité L, M, M et S.

- A. Un Bolt par unité (4 Bolts)
- B. Regrouper les petites unités (par exemple U3 et U4) pour avoir 3 Bolts
- C. Des tranches fines transversales aux unités
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q4. [Planning] Construction en parallèle

Contexte : U2 et U3 n'ont aucune dépendance entre elles. Le développement est mené par un agent d'IA, avec une revue par pull request.

- A. Un Bolt après l'autre, en série (plus simple, moins de conflits de fusion sur la page d'accueil et Terraform)
- B. U2 et U3 en parallèle après U1, le reste en série
- C. Tout ce qui est permis par le graphe en parallèle
- D. Not yet defined
- X. Other (please specify)

[Answer]: B

## Q5. [Planning] Dépendances extérieures à l'équipe

Contexte : Bedrock n'est pas encore activé sur le compte AWS ; la licence du fond de carte SVG reste à valider ; la liste des territoires d'outre-mer reste à fixer.

- A. Les trois sont des dépendances suivies : l'activation de Bedrock bloque U3, la licence du fond de carte bloque U2, la liste outre-mer bloque U1 ; prévoir un repli si elles glissent (argumentaire de secours fixe, fond de carte libre de droits)
- B. Seule l'activation de Bedrock est suivie ; les deux autres se règlent pendant le code
- C. Aucune n'est suivie
- D. Not yet defined
- X. Other (please specify)

[Answer]: C

## Q6. [Planning] Qu'est-ce qui vous inquiète le plus dans cette construction ?

Contexte : le risque principal doit être traité tôt.

- A. L'activation et l'usage de Bedrock (accès au modèle, coût, qualité de la neutralité)
- B. Le premier déploiement Terraform de bout en bout (CloudFront, API Gateway, droits)
- C. La carte de France accessible, avec outre-mer et Corse
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
