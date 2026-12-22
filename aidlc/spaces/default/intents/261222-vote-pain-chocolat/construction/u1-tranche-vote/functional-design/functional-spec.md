# Spécification fonctionnelle — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `functional-design-questions.md`.
- Amont : `unit-of-work`, `unit-of-work-story-map`, `stories`, `requirements`, `components`, `contract-summary`.

## Portée

Cette unité est la tranche fine de bout en bout : site minimal (page d'accueil et états du vote), API de vote, lecture des résultats et référentiel des départements. Elle livre les stories US1.1 à US1.5, US4.1, US4.2 et US4.3 selon `unit-of-work-story-map`. La carte, l'argumentaire et la limitation de débit sont hors de cette unité. [scope] `unit-of-work`

## Flux 1 — Voter

1. Le visiteur ouvre la page. Si l'indicateur du navigateur existe, le site affiche « vous avez déjà voté » et s'arrête (BR2.4). [Q4] `stories` (US1.4)
2. Sinon, le site affiche le formulaire : deux camps et une liste des 101 départements (BR2.5, BR2.7). [Q1]
3. Le visiteur choisit un camp et un département et valide. Si l'un manque, un message de validation s'affiche et rien n'est envoyé (BR2.1). `stories` (US1.1)
4. Le site envoie `POST /api/votes` avec `camp` et `codeDepartement`, délai de 10 secondes, sans nouvelle tentative automatique. `contract-summary` (C1)
5. L'API vérifie le corps de façon stricte (BR1.3), le camp (BR1.1) et le département (BR1.2). En cas d'échec : 400 `donnees_invalides`.
6. L'API incrémente le compteur du camp dans le département et répond 201 (BR1.4). En cas d'erreur de stockage : 500 `erreur_interne`.
7. Le site reçoit 201 : il affiche la confirmation, masque le formulaire et pose l'indicateur (BR2.2). `stories` (US1.2)
8. Si l'envoi échoue, le site affiche l'erreur, conserve le choix et propose de réessayer (BR2.3). `stories` (US1.3)

## Flux 2 — Lire les résultats

1. Un client appelle `GET /api/resultats`, jamais mis en cache. `contract-summary` (C2)
2. L'API lit les compteurs de façon fortement cohérente et complète les départements sans vote à zéro (BR1.5, BR1.6).
3. Elle renvoie les 101 départements avec compteurs, camp majoritaire et pourcentages. `components`

## États du vote dans le site

```mermaid
stateDiagram-v2
  [*] --> DejaVote : indicateur présent
  [*] --> Formulaire : indicateur absent
  Formulaire --> Formulaire : champ manquant (message)
  Formulaire --> Envoi : valider
  Envoi --> Confirme : 201
  Envoi --> Erreur : échec, délai, 400, 429 ou 500
  Erreur --> Envoi : réessayer
  Confirme --> [*]
  DejaVote --> [*]
```

Texte de secours : formulaire, envoi, confirmé, erreur (avec réessai) et déjà voté. [Q4]

## Diagramme entités-relations (dérivé de `entities.md`)

```mermaid
erDiagram
  Departement ||--|| ResultatDepartement : "compteurs"
  DemandeDeVote }o--|| Departement : "vise"
```

## Résumé des règles (dérivé de `rules.md`)

Validation stricte du vote (BR1.1 à BR1.3), compteur atomique sans donnée personnelle (BR1.4), lecture fortement cohérente (BR1.5), calcul des pourcentages (BR1.6), format de stockage et versions (BR1.7), comportements du site (BR2.1 à BR2.8) et journaux (BR3.1).

## Intégration

- Contrats fournis : C1 (`POST /votes`), C2 (`GET /resultats`) et sorties Terraform C4. `contract-summary`
- Les routes, les sorties C4 et le fichier `openapi.yaml` sont posés par cette unité. [assumption]

## Assumptions & Open Questions

- [assumption] Cette unité possède AC1.1.2 : le département se choisit dans la liste (BR2.7) ; la carte de `u2-carte` ne fait que préremplir ce champ.
- [assumption] Le référentiel des départements est un fichier unique du dépôt, copié dans le site et dans les Lambdas à la construction. `contract-summary`
- Question ouverte : None.
