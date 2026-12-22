# Règles métier — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `functional-design-questions.md`.
- Amont : `unit-of-work`, `unit-of-work-story-map`, `stories`, `requirements`, `components`, `contract-summary`.

## Règles (source de vérité)

```yaml
rules:
  - id: BR1.1
    statement: Le camp d'un vote doit valoir pain-au-chocolat ou chocolatine.
    category: validation
    applies_to: DemandeDeVote
    trigger: réception de POST /votes
    logic: IF camp absent ou hors des deux valeurs THEN refuser.
    violation: HTTP 400, code donnees_invalides, rien n'est enregistré.
    source: FR1.1, NFR3
  - id: BR1.2
    statement: Le code du département doit exister dans le référentiel de 101 départements. Les codes sont des textes exacts, sensibles à la casse (majuscules pour 2A et 2B) : 01 à 19 et 21 à 95 sur deux chiffres, 2A, 2B, 971, 972, 973, 974 et 976.
    category: validation
    applies_to: DemandeDeVote
    trigger: réception de POST /votes
    logic: IF codeDepartement n'est pas exactement l'un des 101 codes du référentiel (sans espace ni conversion) THEN refuser.
    violation: HTTP 400, code donnees_invalides, rien n'est enregistré.
    source: FR1.1, NFR3
  - id: BR1.3
    statement: Le corps de la requête est strict : JSON valide avec exactement camp et codeDepartement.
    category: validation
    applies_to: DemandeDeVote
    trigger: réception de POST /votes
    logic: IF corps vide OU JSON mal formé OU JSON qui n'est pas un objet OU champ inconnu OU camp ou code qui n'est pas du texte OU corps de plus de 1 Ko THEN refuser ; aucun nettoyage du code n'est fait.
    violation: HTTP 400, code donnees_invalides, rien n'est enregistré.
    source: NFR3
  - id: BR1.4
    statement: Un vote valide incrémente de façon atomique le compteur du camp dans le département et met à jour son horodatage ; aucune autre donnée n'est conservée.
    category: constraint
    applies_to: ResultatDepartement
    trigger: vote valide
    logic: IF le vote est valide THEN ajouter 1 au compteur du camp, fixer derniereMiseAJour, répondre 201.
    violation: erreur du stockage, HTTP 500 code erreur_interne, aucun vote compté.
    source: FR1.1, FR1.5, NFR5
  - id: BR1.7
    statement: Les compteurs sont stockés dans une ligne par département, dont la clé est codeDepartement ; la ligne est créée au premier vote par la même écriture atomique (création à zéro si absente). Une valeur inconnue de X-Api-Version est refusée en HTTP 400 version_non_geree, et une erreur de lecture de GET /resultats renvoie HTTP 500 erreur_interne.
    category: constraint
    applies_to: ResultatDepartement
    trigger: vote valide, ou appel de l'API avec en-tête de version
    logic: IF vote valide THEN écriture atomique avec création à zéro si absente ; IF X-Api-Version inconnue THEN refuser ; IF erreur de lecture THEN 500.
    violation: HTTP 400 version_non_geree ou HTTP 500 erreur_interne.
    source: NFR2, NFR5
  - id: BR1.5
    statement: Une lecture des résultats qui suit un vote inclut ce vote.
    category: policy
    applies_to: ResultatDepartement
    trigger: GET /resultats
    logic: IF lecture THEN lecture fortement cohérente, jamais mise en cache.
    violation: lecture ancienne : non conforme.
    source: NFR2
  - id: BR1.6
    statement: Les résultats listent les 101 départements, y compris ceux sans vote, avec majorité, égalité, pourcentages entiers dont la somme vaut 100 % (la plus grande part absorbe l'écart) ; 0 et 0 avec aucun-vote sans vote.
    category: calculation
    applies_to: ResultatDepartement
    trigger: GET /resultats
    logic: IF total égal à 0 THEN aucun-vote ; IF compteurs égaux THEN egalite ; SINON camp le plus grand.
    violation: sans objet.
    source: FR2.3
  - id: BR2.1
    statement: Le site n'envoie rien tant que le camp et le département ne sont pas choisis.
    category: validation
    applies_to: Site
    trigger: clic sur Valider
    logic: IF camp ou département non choisi THEN afficher un message de validation et ne rien envoyer.
    violation: sans objet.
    source: FR1.1
  - id: BR2.2
    statement: Après un vote confirmé, le site affiche la confirmation, masque le formulaire et pose l'indicateur dans le stockage local du navigateur.
    category: policy
    applies_to: Site
    trigger: réponse 201
    logic: IF 201 THEN confirmation, formulaire masqué, aVote vaut vrai.
    violation: sans objet.
    source: FR1.3, FR1.4
  - id: BR2.3
    statement: En cas d'échec d'envoi, le site affiche une erreur claire, garde le choix et propose de réessayer, sans nouvelle tentative automatique.
    category: policy
    applies_to: Site
    trigger: échec réseau, délai de 10 secondes dépassé, erreur 400 ou erreur serveur
    logic: IF échec THEN message d'erreur, choix conservé, bouton Réessayer.
    violation: sans objet.
    source: FR1.3
  - id: BR2.4
    statement: Si l'indicateur du stockage local existe à l'ouverture, le site affiche un message disant que l'on a déjà voté et ne propose pas le formulaire.
    category: policy
    applies_to: Site
    trigger: ouverture de la page
    logic: IF aVote vaut vrai THEN message déjà voté, pas de formulaire.
    violation: sans objet.
    source: FR1.4
  - id: BR2.5
    statement: Si le stockage du navigateur a été effacé, un nouveau vote est accepté (risque accepté).
    category: policy
    applies_to: Site
    trigger: ouverture de la page sans indicateur
    logic: IF pas d'indicateur THEN formulaire proposé.
    violation: sans objet.
    source: FR1.4, NFR3
  - id: BR2.6
    statement: Si l'API répond HTTP 429 (limite posée par u4-durcissement), le site affiche un message invitant à réessayer plus tard et garde le choix.
    category: policy
    applies_to: Site
    trigger: réponse 429
    logic: IF 429 THEN message « réessayez plus tard », choix conservé, formulaire proposé.
    violation: sans objet.
    source: NFR3
  - id: BR2.7
    statement: Le département se choisit dans la liste des 101 départements ; la carte de u2-carte pourra préremplir ce même champ sans changer la règle d'envoi.
    category: policy
    applies_to: Site
    trigger: choix du département
    logic: IF département choisi THEN la valeur est un codeDepartement du référentiel.
    violation: sans objet.
    source: FR1.1
  - id: BR2.8
    statement: Pendant l'envoi, le bouton Valider est désactivé pour éviter un double clic. Après un délai dépassé, Réessayer peut compter le vote deux fois, car l'API n'a pas de clé d'idempotence ; ce risque est accepté.
    category: policy
    applies_to: Site
    trigger: clic sur Valider ou Réessayer
    logic: IF envoi en cours THEN bouton désactivé.
    violation: sans objet.
    source: FR1.3, NFR3
  - id: BR3.1
    statement: La Lambda de vote consigne dans ses journaux les appels et les erreurs de base, sans donnée personnelle.
    category: policy
    applies_to: Vote
    trigger: exécution de la Lambda
    logic: IF appel ou erreur THEN journal sans camp lié à une personne ni identifiant du visiteur.
    violation: sans objet.
    source: NFR4, NFR5
```

[Q1] [Q2] [Q3] [Q4] `requirements` `components` `contract-summary`

## Tableau récapitulatif

| Règle | Catégorie | Source |
|---|---|---|
| BR1.1, BR1.2, BR1.3 | validation | FR1.1, NFR3 |
| BR1.4, BR1.7 | constraint | FR1.1, FR1.5, NFR2, NFR5 |
| BR1.5 | policy | NFR2 |
| BR1.6 | calculation | FR2.3 |
| BR2.1 | validation | FR1.1 |
| BR2.2, BR2.3, BR2.4, BR2.5, BR2.6, BR2.7, BR2.8 | policy | FR1.1, FR1.3, FR1.4, NFR3 |
| BR3.1 | policy | NFR4, NFR5 |

## Assumptions & Open Questions

- [assumption] La limitation de débit (HTTP 429) appartient à `u4-durcissement`, comme dans `unit-of-work-story-map`.
- [assumption] Le format des codes de département (dont 971 à 974 et 976) est tranché ici et ferme le point ouvert de C1. `contract-summary`
- Question ouverte : None.
