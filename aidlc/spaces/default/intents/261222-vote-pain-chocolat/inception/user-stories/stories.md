# User Stories

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] Une seule persona (le visiteur). [Q2] Découpage par fonctionnalité. [Q3] Granularité fine. [Q4] Priorités MoSCoW : vote, carte et déploiement Must Have, argumentaire IA Should Have.
- Amont : `requirements`, `team-practices`.

Persona : **Camille, la visiteuse** (voir `personas.md`). Chaque story suit le format « En tant que … je veux … afin de … ». Les critères d'acceptation suivent le format Given/When/Then ; les mots clés sont conservés en anglais.

## Epic 1 — Vote

### US1.1 Voter pour un camp dans mon département — Must Have

En tant que visiteuse, je veux choisir mon camp et mon département puis valider, afin de compter dans le résultat national. [desc] (FR1.1, FR1.2, FR1.5)

- **AC1.1.1** Given je suis sur la page d'accueil sans compte, When je choisis « chocolatine » et un département dans la liste puis je valide, Then mon vote est enregistré sans qu'aucune authentification soit demandée. [scope]
- **AC1.1.2** Given je suis sur la page d'accueil, When je clique sur un département de la carte, Then ce département est sélectionné dans le formulaire. [scope]
- **AC1.1.3** Given aucun camp ou aucun département n'est choisi, When je tente de valider, Then un message de validation s'affiche et rien n'est envoyé. [assumption]

### US1.2 Recevoir la confirmation de mon vote — Must Have

En tant que visiteuse, je veux voir que mon vote est pris en compte, afin d'être sûre qu'il n'est pas perdu. [assumption] (FR1.3)

- **AC1.2.1** Given j'ai validé un vote valide, When l'enregistrement réussit, Then un message de confirmation s'affiche et le formulaire n'est plus proposé. [assumption]

### US1.3 Réessayer après un échec d'envoi — Must Have

En tant que visiteuse, je veux être prévenue si mon vote n'a pas pu être envoyé et pouvoir réessayer, afin de ne pas perdre mon choix. [assumption] (FR1.3)

- **AC1.3.1** Given mon vote est valide, When l'envoi échoue (réseau ou serveur), Then un message d'erreur clair s'affiche, mon choix reste sélectionné et un bouton permet de réessayer. [assumption]

### US1.4 Être informée que j'ai déjà voté — Must Have

En tant que visiteuse, je veux savoir que j'ai déjà voté depuis ce navigateur, afin de comprendre pourquoi je ne peux pas voter à nouveau. [scope] (FR1.4)

- **AC1.4.1** Given j'ai déjà voté depuis ce navigateur, When je rouvre la page, Then un message m'indique que j'ai déjà voté et le formulaire de vote n'est pas proposé. [scope]
- **AC1.4.2** Given j'ai effacé le stockage de mon navigateur, When je revote, Then le vote est accepté, car le contrôle côté navigateur est un risque accepté. [assumption]

### US1.5 Voir mon vote refusé quand les données sont invalides ou trop nombreuses — Must Have

En tant que visiteuse, je veux qu'un appel invalide ou excessif soit refusé avec un message compréhensible, afin que le résultat reste fiable. [assumption] (NFR3)

- **AC1.5.1** Given une requête contient un camp ou un département invalide, When l'API la reçoit, Then elle répond HTTP 400 et aucun vote n'est enregistré. [assumption]
- **AC1.5.2** Given un client dépasse 5 requêtes par seconde (pointes à 10), When il envoie une requête supplémentaire, Then l'API répond HTTP 429 et le site affiche un message invitant à réessayer plus tard. [assumption]

## Epic 2 — Carte de France

### US2.1 Voir le camp majoritaire par département — Must Have

En tant que visiteuse, je veux voir chaque département coloré selon son camp majoritaire, afin de repérer d'un coup d'œil la géographie du débat. [desc] (FR2.1)

- **AC2.1.1** Given un département compte plus de votes « chocolatine » que « pain au chocolat », When la carte s'affiche, Then il est coloré avec la couleur du camp « chocolatine ». [scope]
- **AC2.1.2** Given un département compte plus de votes « pain au chocolat », When la carte s'affiche, Then il est coloré avec la couleur du camp « pain au chocolat ». [scope]

### US2.2 Voir les pourcentages d'un département — Must Have

En tant que visiteuse, je veux voir les pourcentages des deux camps d'un département, afin de connaître l'écart réel. [scope] (FR2.2)

- **AC2.2.1** Given la carte est affichée, When je survole un département (ou je l'appuie sur mobile), Then les pourcentages des deux camps s'affichent, arrondis à l'entier, avec une somme de 100 %. [scope]

### US2.3 Comprendre un département à égalité ou sans vote — Must Have

En tant que visiteuse, je veux un rendu clair quand un département est à égalité ou sans vote, afin de ne pas croire à une erreur. [assumption] (FR2.3)

- **AC2.3.1** Given un département est à égalité exacte ou sans vote, When la carte s'affiche, Then il est gris neutre et la légende contient l'entrée « Égalité / aucun vote ». [assumption]

### US2.4 Voir la Corse et l'outre-mer — Must Have

En tant que visiteuse, je veux voir la Corse et l'outre-mer sur la carte, afin que mon département y figure. [assumption] (FR2.4)

- **AC2.4.1** Given la carte est affichée, When je la regarde, Then la Corse et l'outre-mer apparaissent en encarts et restent sélectionnables. [assumption]

### US2.5 Voir mon vote sur la carte tout de suite — Must Have

En tant que visiteuse, je veux que la carte intègre mon vote sans recharger la page, afin de voir l'effet de mon choix. [assumption] (FR2.5, NFR2)

- **AC2.5.1** Given j'ai confirmé mon vote, When la confirmation est affichée, Then la carte inclut mon vote en moins de 2 secondes sans rechargement. [assumption]
- **AC2.5.2** Given un vote a été confirmé, When quelqu'un lit les résultats ensuite, Then la lecture inclut ce vote (cohérence forte à la lecture). [assumption]

### US2.6 Lire les résultats dans un tableau accessible — Should Have

En tant que visiteuse utilisant le clavier ou un lecteur d'écran, je veux un tableau des résultats par département, afin d'accéder aux mêmes informations que la carte. [assumption] (FR2.6, NFR6)

- **AC2.6.1** Given la page est affichée, When je navigue au clavier, Then je peux atteindre le tableau des résultats et lire les pourcentages de chaque département. [assumption]
- **AC2.6.2** Given j'utilise un lecteur d'écran, When j'atteins la carte, Then ses éléments exposent un nom accessible et un contraste conforme à WCAG 2.1 AA. [assumption]

## Epic 3 — Argumentaire IA neutre

### US3.1 Lire un argumentaire neutre — Should Have

En tant que visiteuse, je veux lire un argumentaire qui présente les deux camps sans prendre parti, afin de me faire mon avis. [desc] (FR3.1)

- **AC3.1.1** Given le cache contient un argumentaire, When j'ouvre la page, Then il s'affiche en français, de 150 à 250 mots, sans nouvel appel à l'IA. [scope]
- **AC3.1.2** Given le cache est vide, When la page demande l'argumentaire, Then il est généré une fois, mis en cache et affiché. [scope]
- **AC3.1.3** Given l'argumentaire est affiché, When on compare les deux paragraphes, Then chaque camp a un paragraphe de longueur comparable (écart d'au plus 20 %), la liste de mots d'opinion convenue (par exemple « meilleur », « supérieur », « il faut ») n'apparaît pas, et une relecture humaine à l'aide d'une grille de neutralité est consignée avant la mise en production. [assumption]

### US3.2 Garder un argumentaire stable — Should Have

En tant que visiteuse, je veux retrouver le même argumentaire d'une visite à l'autre, afin que le texte ne change pas à mon insu. [assumption] (FR3.2)

- **AC3.2.1** Given un argumentaire est en cache, When les visiteurs reviennent sur la page, Then aucune régénération automatique n'a lieu. [assumption]
- **AC3.2.2** Given l'équipe de développement lance la régénération manuelle par une opération technique réservée (appel direct de la fonction avec ses droits AWS, sans interface publique ni compte), When elle réussit, Then le nouvel argumentaire remplace l'ancien dans le cache. [assumption]

### US3.3 Rester utilisable quand l'IA est indisponible — Should Have

En tant que visiteuse, je veux continuer à voter et voir la carte même si l'IA ne répond pas, afin de ne pas être bloquée. [assumption] (FR3.3)

- **AC3.3.1** Given Bedrock est indisponible et un argumentaire est en cache, When j'ouvre la page, Then le dernier argumentaire en cache s'affiche. [assumption]
- **AC3.3.2** Given Bedrock est indisponible et le cache est vide, When j'ouvre la page, Then un message d'indisponibilité s'affiche, et le vote et la carte restent utilisables. [assumption]

## Epic 4 — Mise en ligne et qualité

### US4.1 Accéder à l'application en ligne — Must Have

En tant que visiteuse, je veux ouvrir l'application à une adresse publique, afin de participer sans rien installer. [desc] (FR4.1)

- **AC4.1.1** Given l'infrastructure est déployée avec Terraform, When j'ouvre l'adresse publique, Then la page d'accueil s'affiche via CloudFront. [desc]
- **AC4.1.2** Given l'infrastructure est déployée, When on liste les services AWS utilisés, Then seuls S3, CloudFront, API Gateway, Lambda, DynamoDB et Bedrock apparaissent. [desc]

### US4.2 Obtenir une réponse rapide — Must Have

En tant que visiteuse, je veux que le vote soit confirmé rapidement, afin de ne pas hésiter à recommencer. [assumption] (NFR1, NFR7)

- **AC4.2.1** Given un trafic de quelques centaines de visiteurs par jour, When je vote en 4G, Then la confirmation arrive en moins de 2 secondes dans 95 % des cas. [assumption]

### US4.3 Protéger ma vie privée et suivre le service — Must Have

En tant que visiteuse, je veux qu'aucune donnée personnelle ne soit conservée, afin de voter sereinement ; l'équipe veut des journaux de base pour dépanner. [assumption] (NFR4, NFR5)

- **AC4.3.1** Given un vote est enregistré, When on inspecte DynamoDB, Then il ne contient que le camp, le département et un horodatage, sans donnée personnelle. [assumption]
- **AC4.3.2** Given les fonctions de vote et de génération s'exécutent, When on consulte les journaux, Then les appels et les erreurs de base y sont consignés, sans alarme ni tableau de bord. [assumption]

## Priorités et dépendances

- **Must Have** : US1.1 à US1.5, US2.1 à US2.5, US4.1 à US4.3. [Q4]
- **Should Have** : US2.6, US3.1 à US3.3. [Q4]
- **Won't Have** : comptes, partage social, classements, statistiques avancées. [scope]
- Dépendances : US1.1 avant US1.2 à US1.5 ; US1.1 et US2.1 avant US2.5 ; US3.1 avant US3.2 et US3.3 ; US4.1 est le socle de bout en bout, à construire en premier (tranche fine de `team-practices`). [assumption]

## Conformité INVEST

- Chaque story est indépendante dans sa livraison, sauf les dépendances ci-dessus ; elle est valorisée par un bénéfice explicite, de petite taille (une journée ou moins) et testable par ses critères. [Q3]

## Assumptions & Open Questions

- [assumption] La plupart des critères d'acceptation précisent des comportements non décrits dans `requirements` (messages, codes HTTP, contenu des données). À confirmer à la conception fonctionnelle.
- [assumption] La régénération manuelle est une opération technique de l'équipe, sans interface visiteur.
- [assumption] La liste des mots d'opinion et la grille de neutralité seront fixées à la conception fonctionnelle.
- Question ouverte : l'hébergement dans l'UE (NFR5) et le seuil de « dégradation » (NFR1) seront vérifiés à la conception de l'infrastructure.
- Question ouverte : l'activation de Bedrock est un prérequis de US3.1, sans responsable ni échéance.
- [assumption] US4.1 sert de tranche fine de bout en bout, d'après `team-practices`.
- Question ouverte : le périmètre exact du MVP sera décidé à la planification de la livraison.
