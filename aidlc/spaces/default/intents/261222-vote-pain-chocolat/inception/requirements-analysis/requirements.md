# Requirements — Pain au chocolat ou chocolatine ?

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q6] : réponses de `requirements-analysis-questions.md`.
- Amont : `intent-statement`, `scope-document`, `team-practices`.

## Analyse de l'intention

- L'application permet à un visiteur anonyme de voter entre « pain au chocolat » et « chocolatine », de voir une carte de France des votes par département et de lire un argumentaire neutre généré par IA. [desc] (voir `intent-statement`)
- La première version couvre le vote, la carte et l'argumentaire ; les comptes, le partage social, les classements et les statistiques avancées sont hors périmètre. [scope] (voir `scope-document`)

## Exigences fonctionnelles

### FR1. Vote

- **FR1** Le visiteur peut voter pour un camp (« pain au chocolat » ou « chocolatine »). [desc]
- **FR1.1** Le visiteur choisit son camp puis son département avant de valider. [desc] [scope]
- **FR1.2** Le département se choisit dans une liste ou sur la carte. [scope]
- **FR1.3** Après validation, l'application confirme le vote ; en cas d'échec d'envoi, elle affiche un message d'erreur clair et permet de réessayer. [assumption]
- **FR1.4** Une limite légère côté navigateur empêche de voter plusieurs fois depuis le même navigateur ; le visiteur qui a déjà voté voit un message l'indiquant. [scope]
- **FR1.5** Aucun compte ni authentification n'est demandé. [scope]

### FR2. Carte de France

- **FR2** L'application affiche une carte de France par département. [desc] [scope]
- **FR2.1** Chaque département est coloré selon le camp majoritaire. [scope]
- **FR2.2** Au survol (ou à l'appui sur mobile), les pourcentages des deux camps du département s'affichent. [scope]
- **FR2.3** Un département à égalité exacte ou sans vote est affiché en gris neutre, avec une entrée de légende « Égalité / aucun vote » ; les pourcentages sont arrondis à l'entier le plus proche et leur somme affichée vaut 100 %. [assumption]
- **FR2.4** La carte inclut la France métropolitaine, la Corse et l'outre-mer, en encarts pour la Corse et l'outre-mer (décision des maquettes, wireframes Q5). [assumption]
- **FR2.5** Après la confirmation d'un vote, la carte affiche ce vote en moins de 2 secondes, sans rechargement de la page. [Q2]
- **FR2.6** Les résultats sont aussi disponibles sous forme de tableau accessible au clavier et aux lecteurs d'écran. [assumption]

### FR3. Argumentaire IA neutre

- **FR3** L'application affiche un argumentaire IA qui présente les deux camps de façon équilibrée, sans prendre parti. [desc] [scope]
- **FR3.1** L'argumentaire est généré une fois puis mis en cache ; la première génération a lieu lors de la première demande d'affichage quand le cache est vide. Il est en français, de 150 à 250 mots, et présente chaque camp dans un paragraphe de longueur comparable (écart d'au plus 20 %). [scope] [assumption]
- **FR3.2** L'argumentaire n'est jamais régénéré automatiquement ; la régénération est manuelle. [Q3]
- **FR3.3** Si l'argumentaire est indisponible, le visiteur voit le dernier argumentaire en cache ; à défaut, un message d'indisponibilité, sans bloquer le vote ni la carte. [Q4]

### FR4. Déploiement

- **FR4** L'application est déployée sur AWS avec Terraform. [desc]
- **FR4.1** Seuls les services S3, CloudFront, API Gateway, Lambda, DynamoDB et Bedrock sont utilisés. [desc]

## Exigences non fonctionnelles

- **NFR1** (capacité) L'application supporte quelques centaines de visiteurs par jour sans dégradation. [Q1]
- **NFR2** (fraîcheur) Une lecture des résultats effectuée après la confirmation d'un vote inclut ce vote (cohérence forte à la lecture). [Q2]
- **NFR3** (sécurité) L'API de vote limite le débit à 5 requêtes par seconde avec des pointes à 10 ; un appel au-delà reçoit un refus HTTP 429, et toute donnée dont le camp ou le département n'est pas valide reçoit un refus HTTP 400. Le contrôle côté navigateur (FR1.4) reste contournable : ce risque est accepté pour cette première version. [Q5] [assumption]
- **NFR4** (observabilité) Des journaux de base sont conservés pour la fonction de vote et pour la génération de l'argumentaire ; aucune alarme ni tableau de bord n'est requis. [Q6]
- **NFR5** (confidentialité) Aucune donnée personnelle n'est conservée, et l'hébergement reste dans l'Union européenne. [assumption]
- **NFR6** (accessibilité) L'interface vise le niveau WCAG 2.1 AA, avec priorité au mobile. [assumption]
- **NFR7** (performance) Le vote est confirmé en moins de 2 secondes dans 95 % des cas pour une connexion mobile courante. [assumption]
- **NFR8** (qualité) Le code est développé en TDD, avec un plancher de 80 % de couverture de lignes exécuté en CI avant fusion. [scope] (voir `team-practices`)

## Contraintes

- Seuls les services AWS S3, CloudFront, API Gateway, Lambda, DynamoDB et Bedrock sont autorisés. [desc]
- Budget minimal et délai court ; un seul environnement de production, déploiement manuel contrôlé. [scope] (voir `team-practices`)
- Bedrock n'est pas encore activé sur le compte AWS existant : l'activation est un prérequis. [assumption]

## Hors périmètre

- Comptes utilisateurs et authentification. [scope]
- Partage sur les réseaux sociaux, classements et statistiques avancées. [scope]
- Régénération automatique de l'argumentaire, tableau de bord et alarmes de suivi. [Q3] [Q6]

## Assumptions & Open Questions

- [assumption] FR1.3, FR2.3 et FR2.6 reprennent les états prévus dans les maquettes (erreur d'envoi, égalité, tableau de résultats) ; à confirmer par le visiteur-type.
- [assumption] NFR5 reprend la décision de l'étape de faisabilité (pas de donnée personnelle, hébergement UE).
- [assumption] NFR6 reprend la décision des maquettes (mobile d'abord, WCAG 2.1 AA).
- [assumption] NFR7 : seuil de 2 secondes proposé, non fourni par l'humain ; à valider.
- [assumption] Bedrock doit être activé sur le compte avant la construction.
- Question ouverte : région AWS de l'UE précise, à fixer à l'étape de conception de l'infrastructure.
