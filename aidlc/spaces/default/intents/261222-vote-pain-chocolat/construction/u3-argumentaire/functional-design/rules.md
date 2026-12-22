# Règles métier — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q5] : réponses de `functional-design-questions.md`.
- Amont : `unit-of-work`, `unit-of-work-story-map`, `stories`, `requirements`, `components`, `contract-summary`.

## Règles (source de vérité)

```yaml
rules:
  - id: BR6.1
    statement: Un argumentaire en cache est servi tel quel, sans appel à l'IA.
    category: policy
    applies_to: ArgumentaireEnCache
    trigger: GET /argumentaire avec une entrée en cache
    logic: IF une entrée existe THEN répondre 200 avec versionArgumentaire, texte et dateGeneration, sans appeler Bedrock.
    violation: sans objet.
    source: FR3.1, FR3.2
  - id: BR6.2
    statement: Quand le cache est vide, la première demande génère l'argumentaire une fois, le met en cache et le renvoie.
    category: policy
    applies_to: ArgumentaireEnCache
    trigger: GET /argumentaire sans entrée en cache
    logic: IF aucune entrée THEN prendre le verrou (BR6.9), générer (BR6.3 à BR6.5), écrire l'entrée avec versionArgumentaire à 1, répondre 200.
    violation: génération impossible ou refusée, HTTP 503, code argumentaire_indisponible.
    source: FR3.1
  - id: BR6.3
    statement: La demande au modèle décrit le débat seulement (origines des deux appellations, usages régionaux) ; elle ne contient aucun résultat de vote ni donnée personnelle. Elle exige du français, deux paragraphes (un par camp) et un ton sans parti pris.
    category: constraint
    applies_to: ArgumentaireEnCache
    trigger: génération
    logic: IF génération THEN construire la demande à partir d'un texte fixe du code, sans donnée venant du visiteur.
    violation: sans objet.
    source: FR3, NFR5
  - id: BR6.4
    statement: Le texte généré n'est accepté que s'il respecte toutes les conditions suivantes, contrôlées par le code. (1) Mots - un mot est une suite de lettres ou de chiffres délimitée par des espaces ou de la ponctuation (l'apostrophe et le trait d'union restent dans le mot) ; le texte entier compte de 150 à 250 mots. (2) Paragraphes - le texte compte exactement deux paragraphes séparés par une ligne vide, sans titre ni liste, et sans paragraphe vide. (3) Équilibre - écart = |mots du premier paragraphe - mots du second| divisé par le plus grand des deux ; il vaut au plus 0,20. (4) Mots d'opinion - aucun mot entier de la liste (meilleur, meilleure, supérieur, supérieure, mieux, il faut, évidemment, clairement, incontestablement, le vrai, la vraie, imbattable), comparé sans tenir compte de la casse ni des accents ; une expression de deux mots est cherchée comme suite de mots entiers. (5) Langue - le texte contient au moins trois mots-outils français parmi une liste fixe du code (le, la, les, de, des, du, et, un, une, est, que, pour), ce qui écarte une réponse dans une autre langue ; ce contrôle est approximatif et la relecture humaine reste la garantie.
    category: validation
    applies_to: ArgumentaireEnCache
    trigger: texte reçu du modèle
    logic: IF une condition échoue THEN le texte est refusé et la liste des écarts est conservée pour BR6.5.
    violation: texte refusé, jamais mis en cache.
    source: FR3.1, AC3.1.3
  - id: BR6.5
    statement: Après un premier texte refusé, une seule nouvelle génération est tentée avec les écarts rappelés au modèle, si le budget de temps de BR6.17 le permet ; si elle est refusée à son tour, ou si le budget est épuisé, la génération échoue.
    category: policy
    applies_to: ArgumentaireEnCache
    trigger: texte refusé par BR6.4
    logic: IF premier refus ET temps restant suffisant THEN redemander une fois avec les écarts ; IF deuxième refus OU temps insuffisant THEN échec, rien n'est écrit.
    violation: échec de génération traité par BR6.6.
    source: FR3.1, AC3.1.3
  - id: BR6.6
    statement: Quand une génération échoue (Bedrock indisponible, délai dépassé, texte refusé deux fois), l'entrée en cache n'est jamais modifiée. Une lecture ne peut échouer ainsi que lorsque le cache est vide : elle reçoit alors HTTP 503 argumentaire_indisponible. Une régénération qui échoue reçoit aussi HTTP 503 argumentaire_indisponible, et l'ancien texte reste servi par les lectures. Le vote et la carte ne sont pas touchés.
    category: policy
    applies_to: ArgumentaireEnCache
    trigger: échec de génération
    logic: IF échec THEN laisser l'entrée existante telle quelle et répondre 503 argumentaire_indisponible ; IF une lecture trouve une entrée THEN elle ne génère pas (BR6.1, BR6.7).
    violation: sans objet.
    source: FR3.3
  - id: BR6.7
    statement: L'argumentaire n'est jamais régénéré automatiquement : ni à la lecture, ni sur le temps, ni sur les votes.
    category: policy
    applies_to: ArgumentaireEnCache
    trigger: lecture quand une entrée existe
    logic: IF entrée en cache THEN aucune génération n'est lancée par la lecture.
    violation: sans objet.
    source: FR3.2
  - id: BR6.8
    statement: La régénération manuelle se fait par POST /api/argumentaire/regeneration avec la clé d'administration dans l'en-tête X-Cle-Administration. La route échoue fermée : si la clé configurée est absente, vide ou de moins de 32 caractères, toute demande est refusée. Une clé absente ou fausse est refusée en HTTP 401 non_autorise, sans appel à Bedrock, et chaque refus est journalisé sans la clé reçue. Une clé juste lance une génération (BR6.3 à BR6.5) ; si elle réussit, le nouveau texte remplace l'ancien avec versionArgumentaire augmentée de 1 (1 si le cache était vide) et la réponse est 200 ; si elle échoue, l'ancien texte reste en cache et la réponse est HTTP 503 argumentaire_indisponible. La route est limitée à 1 requête par seconde par API Gateway pour freiner les essais répétés.
    category: policy
    applies_to: DemandeDeRegeneration
    trigger: POST /api/argumentaire/regeneration
    logic: IF clé configurée invalide THEN 401 ; IF clé absente OU différente (comparaison à temps constant) THEN 401 ; SINON générer et remplacer si valide.
    violation: HTTP 401 non_autorise ou HTTP 503 argumentaire_indisponible.
    source: FR3.2, AC3.2.2
  - id: BR6.9
    statement: Une seule génération s'exécute à la fois, protégée par une écriture conditionnelle d'un verrou qui expire après 30 secondes. Le verrou se prend si la ligne est absente ou expirée ; il se supprime à la fin d'une génération réussie seulement s'il porte encore la valeur posée par cette exécution ; après un échec il reste posé jusqu'à son expiration et sert de temps de repos de 30 secondes, sans contournement possible, y compris pour une régénération (HTTP 409 pendant ce repos) [amendé en conception NFR, NFR1.8]. Une demande qui ne peut pas prendre le verrou ne génère pas : une lecture reçoit HTTP 503 argumentaire_indisponible (le cache est alors forcément vide), une régénération reçoit HTTP 409 generation_en_cours.
    category: constraint
    applies_to: VerrouDeGeneration
    trigger: début de génération
    logic: IF écriture conditionnelle du verrou réussit (absent ou expiré) THEN relire l'entrée en cache (une lecture seulement : si elle existe désormais, la renvoyer sans générer), sinon générer, puis, en cas de réussite seulement, supprimer le verrou s'il porte encore notre jeton (en cas d'échec il reste posé jusqu'à expiration) ; SINON ne pas générer.
    violation: HTTP 503 (lecture) ou HTTP 409 (régénération).
    source: FR3.1
  - id: BR6.10
    statement: Le remplacement de l'entrée est atomique : une lecture voit soit l'ancien argumentaire, soit le nouveau, jamais un état partiel.
    category: constraint
    applies_to: ArgumentaireEnCache
    trigger: génération validée
    logic: IF texte valide THEN une seule écriture remplace l'entrée entière.
    violation: erreur du stockage, échec traité par BR6.6, ancienne entrée intacte.
    source: FR3.1, FR3.2
  - id: BR6.11
    statement: Les réponses GET /argumentaire peuvent être mises en cache par CloudFront jusqu'à 60 secondes ; la route de régénération n'est jamais mise en cache. Un nouvel argumentaire peut donc apparaître jusqu'à 60 secondes après la régénération. Une réponse 503 n'est pas mise en cache.
    category: policy
    applies_to: ArgumentaireEnCache
    trigger: passage par CloudFront
    logic: IF GET /argumentaire 200 THEN Cache-Control de 60 secondes ; IF 503 OU POST THEN pas de cache.
    violation: sans objet.
    source: FR3.2
  - id: BR6.12
    statement: Le panneau de l'argumentaire du site a trois états : chargement, affiché et indisponible. L'état affiché montre le texte (deux paragraphes), la mention « Texte généré par IA » et la date de génération. L'état indisponible montre un message clair et laisse le vote et la carte utilisables.
    category: policy
    applies_to: ArgumentaireEnCache
    trigger: ouverture de la page
    logic: IF 200 THEN texte, mention et date ; IF 503 OU échec réseau OU délai dépassé THEN message d'indisponibilité ; le chargement du panneau ne bloque aucun autre élément.
    violation: sans objet.
    source: FR3.3, Q4
  - id: BR6.13
    statement: Le site appelle GET /api/argumentaire avec un délai de 10 secondes et une seule nouvelle tentative automatique en cas d'échec réseau, de délai ou de réponse 503 ; avant la nouvelle tentative sur un 503, le site attend la durée de l'en-tête `Retry-After` (5 secondes). [amendé en conception NFR, Q3]
    category: policy
    applies_to: ArgumentaireEnCache
    trigger: ouverture de la page
    logic: IF échec réseau OU délai OU 503 THEN une nouvelle tentative (après `Retry-After` pour un 503), puis état indisponible.
    violation: sans objet.
    source: FR3.3
  - id: BR6.14
    statement: Le texte de l'argumentaire est affiché comme du texte brut et non comme du HTML.
    category: validation
    applies_to: ArgumentaireEnCache
    trigger: affichage du texte
    logic: IF texte reçu THEN l'insérer comme texte, avec un paragraphe par ligne vide.
    violation: sans objet.
    source: FR3
  - id: BR6.15
    statement: La famille de modèle de départ est un modèle rapide Anthropic Claude (type « Haiku ») appelé par un profil d'inférence de l'Union européenne ; son identifiant est une variable Terraform modifiable sans changer le code. L'activation de Bedrock et la disponibilité du modèle dans la région restent un prérequis à vérifier.
    category: constraint
    applies_to: ArgumentaireEnCache
    trigger: génération
    logic: IF génération THEN appeler le modèle dont l'identifiant vient de la configuration, avec un délai compatible avec les 25 secondes de la Lambda.
    violation: appel impossible, échec traité par BR6.6.
    source: FR3, NFR5, Q2
  - id: BR6.16
    statement: La Lambda d'argumentaire consigne dans ses journaux les appels, les générations, les refus de texte et les erreurs de base ; elle n'y écrit ni la clé d'administration, ni donnée personnelle.
    category: policy
    applies_to: Argumentaire
    trigger: exécution de la Lambda
    logic: IF appel, génération, refus ou erreur THEN journal sans clé ni donnée personnelle.
    violation: sans objet.
    source: NFR4, NFR5, AC4.3.2
  - id: BR6.17
    statement: Le budget de temps de la Lambda est de 25 secondes. Chaque appel à Bedrock a un délai de 10 secondes. Une nouvelle tentative de BR6.5 n'est lancée que s'il reste au moins 10 secondes avant la fin du budget ; sinon la génération échoue et la réponse 503 est renvoyée avant la coupure de la Lambda.
    category: constraint
    applies_to: Argumentaire
    trigger: génération
    logic: IF délai d'un appel dépassé THEN l'appel échoue ; IF temps restant inférieur à 10 secondes THEN pas de nouvelle tentative.
    violation: échec de génération traité par BR6.6.
    source: FR3.1, FR3.3
```

[Q1] [Q2] [Q3] [Q4] [Q5] `requirements` `components` `contract-summary`

## Tableau récapitulatif

| Règle | Catégorie | Source |
|---|---|---|
| BR6.4, BR6.14 | validation | FR3, FR3.1 |
| BR6.1, BR6.2, BR6.5, BR6.6, BR6.7, BR6.8, BR6.11, BR6.12, BR6.13, BR6.16 | policy | FR3.1, FR3.2, FR3.3, NFR4, NFR5 |
| BR6.3, BR6.9, BR6.10, BR6.15, BR6.17 | constraint | FR3, FR3.1, FR3.2, FR3.3, NFR5 |

## Assumptions & Open Questions

- [assumption] Le choix B de Q1 (route d'administration protégée par une clé) remplace l'« appel direct sans interface publique » de AC3.2.2 ; la route est publique mais sans effet sans la clé. Le contrat C3 et AC3.2.2 sont à ajuster en conséquence.
- [assumption] La clé d'administration est fournie à Terraform comme variable sensible et lue par la Lambda dans sa configuration, car seuls les services autorisés sont utilisables (pas de gestionnaire de secrets). Le détail relève de la conception non fonctionnelle.
- [assumption] Les codes 401 `non_autorise` et 409 `generation_en_cours` sont ajoutés au catalogue d'erreurs ; la route est limitée à 1 requête par seconde par cette unité (BR6.8) et n'est pas soumise à la limitation de `u4-durcissement`, sauf décision contraire.
- [assumption] La liste de mots d'opinion de BR6.4 est une première version, révisée lors de la relecture humaine de neutralité exigée par AC3.1.3, qui n'est pas une règle automatique : elle est consignée en Build and Test avant la mise en production.
- [assumption] Le site attend 10 secondes par essai (BR6.13), avec une nouvelle tentative après 5 secondes sur un 503 (attente totale d'environ 25 secondes), alors que la première génération peut durer jusqu'à 25 secondes : le premier visiteur peut voir « indisponible » alors que le texte arrive ; un rechargement le montre. Risque accepté pour cette version.
- [assumption] Le chemin public est `/api/argumentaire` (préfixe `/api` de CloudFront) ; C3 le nomme `/argumentaire`. La transmission de l'en-tête `X-Cle-Administration` par CloudFront et la configuration CORS sont traitées en conception de l'infrastructure.
- Question ouverte : None.
