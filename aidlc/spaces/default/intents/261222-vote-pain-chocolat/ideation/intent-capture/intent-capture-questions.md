# Intent Capture — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Produit] Quel est le but principal de l'application ?

Contexte : cela cadre le problème que l'application résout et ce qui compte pour la réussite.

- A. Divertir : un vote ludique et viral autour du débat « pain au chocolat ou chocolatine »
- B. Mesurer : obtenir une vraie photographie géographique des usages en France
- C. Démontrer : servir de démonstrateur technique (AWS, Terraform, Bedrock)
- D. Not yet defined
- X. Other (please specify)

[Answer]: A. Divertir : un vote ludique et viral autour du débat « pain au chocolat ou chocolatine »

## Q2. [Produit] Qui sont les utilisateurs visés ?

Contexte : détermine le ton, la langue et le niveau d'accessibilité attendus.

- A. Grand public francophone (visiteurs anonymes)
- B. Un groupe restreint (collègues, communauté, école)
- C. Public francophone et international
- D. Not yet defined
- X. Other (please specify)

[Answer]: A. Grand public francophone (visiteurs anonymes)

## Q3. [Produit] Comment mesurer la réussite de cette première version ?

Contexte : des critères mesurables guident les arbitrages des étapes suivantes.

- A. Nombre de votes enregistrés (ex. un seuil à fixer)
- B. Carte de France correctement alimentée par les votes (par département ou région)
- C. L'application fonctionne de bout en bout et se déploie par Terraform sans intervention manuelle
- D. Not yet defined
- X. Other (please specify)

[Answer]: B. Carte de France correctement alimentée par les votes (par département ou région)

## Q4. [Produit] Quelle est la maille géographique de la carte de France ?

Contexte : le visiteur indique d'où il vote ; cela change la saisie et l'affichage de la carte.

- A. Par région
- B. Par département
- C. Par commune ou code postal
- D. Not yet defined
- X. Other (please specify)

[Answer]: B. Par département

## Q5. [Produit] Qu'attend-on de l'argumentaire IA « neutre » ?

Contexte : Bedrock génère un texte ; la neutralité doit se traduire en comportement observable.

- A. Un texte présentant les deux camps de façon équilibrée, sans prendre parti
- B. Un texte généré à la demande à chaque visite
- C. Un texte généré une fois puis mis en cache/stocké
- D. Not yet defined
- X. Other (please specify)

[Answer]: A. Un texte présentant les deux camps de façon équilibrée, sans prendre parti

## Q6. [Produit] Qu'est-ce qui est exclu de cette première version ?

Contexte : le plan « mvp » est déjà choisi ; cette question porte uniquement sur ce que le produit ne fera pas.

- A. Comptes utilisateurs et authentification
- B. Commentaires, partage social ou classements détaillés
- C. Anti-fraude avancée (un vote par personne strictement garanti)
- D. None (rien d'exclu à ce stade)
- X. Other (please specify)

[Answer]: A. Comptes utilisateurs et authentification

## Q7. [Pilotage] Qui décide du périmètre et des priorités, et quelle cadence de suivi ?

Contexte : identifie les décideurs et les besoins de communication pour la carte des parties prenantes.

- A. Une seule personne (vous) décide, sans cadence particulière
- B. Vous décidez, avec un point de suivi régulier avec d'autres personnes
- C. Un groupe décide (comité, client, sponsor)
- D. Not yet defined
- X. Other (please specify)

[Answer]: A. Une seule personne (vous) décide, sans cadence particulière

## Q8. [Pilotage] Pourquoi lancer ce projet maintenant ?

Contexte : le déclencheur (opportunité, apprentissage, démonstration, événement) éclaire la priorité.

- A. Opportunité / idée ludique
- B. Apprentissage ou démonstration technique AWS/Terraform
- C. Un événement ou une échéance précise
- D. Not yet defined
- X. Other (please specify)

[Answer]: B. Apprentissage ou démonstration technique AWS/Terraform

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
