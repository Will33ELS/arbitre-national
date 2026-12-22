# Functional Design — u3-argumentaire — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Produit] Comment l'équipe déclenche-t-elle la régénération manuelle de l'argumentaire ?

Contexte : le visiteur n'a aucun moyen de régénérer l'argumentaire (FR3.2, AC3.2.2) et la question est ouverte depuis la conception des contrats (C3). Seuls S3, CloudFront, API Gateway, Lambda, DynamoDB et Bedrock sont autorisés ; il n'y a ni compte ni authentification dans l'application.

- A. Invocation directe de la fonction Lambda par l'équipe, avec ses droits AWS (par exemple `aws lambda invoke` avec un événement `{"action":"regenerer"}`) ; aucune route publique, donc aucune surface d'attaque
- B. Une route d'administration `POST /api/argumentaire/regeneration` protégée par une clé secrète partagée
- C. Pas de régénération manuelle dans cette version : l'équipe vide l'entrée du cache dans DynamoDB et la première demande suivante régénère
- D. Not yet defined
- X. Other (please specify)

[Answer]: B

## Q2. [Produit] Quelle famille de modèle Bedrock utiliser, sachant que la disponibilité dans `eu-west-3` n'est pas confirmée ?

Contexte : NFR5 impose un hébergement dans l'UE. Bedrock n'est pas encore activé sur le compte (prérequis). L'identifiant du modèle sera une variable Terraform, modifiable sans changer le code ; il faut seulement choisir la famille de départ.

- A. Un modèle rapide et économique de la famille Anthropic Claude (type « Haiku »), appelé par un profil d'inférence UE
- B. Un modèle Amazon Nova de petite taille (type « Lite »), appelé par un profil d'inférence UE
- C. Laisser le choix du modèle à la conception de l'infrastructure, une fois la disponibilité en UE vérifiée
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Produit] Que faire quand le texte généré ne respecte pas les règles de neutralité ?

Contexte : AC3.1.3 exige 150 à 250 mots, deux paragraphes d'une longueur comparable (écart d'au plus 20 %) et l'absence de mots d'opinion (par exemple « meilleur », « supérieur », « il faut »). Le modèle peut produire un texte qui sort de ces limites. Le contrôle est fait par le code avant l'écriture dans le cache.

- A. Le code vérifie le texte ; en cas d'échec, une seule nouvelle génération avec les écarts rappelés au modèle, puis refus : rien n'est mis en cache et on retombe sur le dernier argumentaire en cache, sinon sur le message d'indisponibilité
- B. Le code vérifie le texte ; en cas d'échec, refus immédiat sans nouvelle génération (même repli que A)
- C. Le texte est mis en cache même hors règles, et l'équipe le relit avant la mise en production
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q4. [Frontend] Que montre le panneau de l'argumentaire en plus du texte ?

Contexte : le texte vient d'une IA et le panneau doit rester sobre (Écran 6). L'API fournit déjà `dateGeneration`.

- A. Le texte, avec la mention « Texte généré par IA » et la date de génération
- B. Le texte, avec seulement la mention « Texte généré par IA »
- C. Le texte seul
- D. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q5. [Produit] Sur quoi l'argumentaire s'appuie-t-il ?

Contexte : le texte est généré une fois puis figé (FR3.1, FR3.2), alors que les votes évoluent en continu.

- A. Sur le débat lui-même (origines des deux appellations, usages régionaux), sans aucun résultat de vote : le texte reste vrai tant qu'il est en cache
- B. Sur le débat et sur les résultats de vote au moment de la génération : le texte peut devenir obsolète puisqu'il n'est jamais régénéré automatiquement
- C. Sur le débat seulement, avec une consigne qui interdit tout chiffre ou toute affirmation non vérifiable
- D. Not yet defined
- X. Other (please specify)

[Answer]: A
