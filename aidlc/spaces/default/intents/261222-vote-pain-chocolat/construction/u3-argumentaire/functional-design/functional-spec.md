# Spécification fonctionnelle — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q5] : réponses de `functional-design-questions.md`.
- Amont : `unit-of-work`, `unit-of-work-story-map`, `stories`, `requirements`, `components`, `contract-summary`.

## Portée

Cette unité livre l'argumentaire IA neutre : la Lambda qui lit le cache et appelle Bedrock, la route de lecture et la route de régénération, le panneau du site (écran 6) et la configuration associée. Elle réalise US3.1, US3.2 et US3.3, et la partie journaux de US4.3 pour la génération. La carte et la limitation de débit sont hors de cette unité. [scope] `unit-of-work`

## Flux 1 — Lire l'argumentaire

1. Le site appelle `GET /api/argumentaire`, délai de 10 secondes, une nouvelle tentative en cas d'échec réseau (BR6.13). `contract-summary` (C3)
2. Si une entrée existe en cache, la Lambda la renvoie sans appeler Bedrock (BR6.1, BR6.7). `stories` (US3.1, US3.2)
3. Si le cache est vide, elle prend le verrou (BR6.9), génère (flux 3), écrit l'entrée et répond 200 (BR6.2). `stories` (US3.1)
4. Si le verrou est déjà pris ou si la génération échoue, elle répond 503 `argumentaire_indisponible` (BR6.6, BR6.9) ; cela n'arrive que lorsque le cache est vide. `stories` (US3.3)
5. Le site affiche le texte en brut avec la mention « Texte généré par IA » et la date, ou le message d'indisponibilité (BR6.12, BR6.14).

## Flux 2 — Régénérer manuellement

1. L'équipe appelle `POST /api/argumentaire/regeneration` avec la clé dans `X-Cle-Administration` (BR6.8). [Q1]
2. Clé absente ou fausse : 401 `non_autorise`, sans appel à Bedrock.
3. Clé juste : prise du verrou ; si elle échoue, 409 `generation_en_cours` (BR6.9).
4. Génération (flux 3). En cas de succès, l'entrée est remplacée atomiquement avec la version augmentée de 1 et la réponse est 200 (BR6.10). En cas d'échec, l'ancien texte reste et la réponse est 503 (BR6.6).
5. Le nouveau texte est visible au plus tard 60 secondes après, à cause du cache de CloudFront (BR6.11).

## Flux 3 — Générer un texte neutre

1. La demande au modèle est construite à partir d'un texte fixe sur le débat, sans résultat de vote (BR6.3). [Q5]
2. Le modèle (famille Claude rapide, profil UE) répond (BR6.15). [Q2]
3. Le code valide le texte : 150 à 250 mots, deux paragraphes, écart d'au plus 20 %, aucun mot d'opinion (BR6.4). [Q3]
4. En cas de refus, une seule nouvelle génération avec les écarts rappelés, puis échec (BR6.5).
5. Un texte valide est écrit ; un texte refusé n'est jamais écrit.

## États du panneau dans le site

```mermaid
stateDiagram-v2
  [*] --> Chargement : ouverture de la page
  Chargement --> Affiche : 200
  Chargement --> Chargement : échec réseau, une nouvelle tentative
  Chargement --> Indisponible : 503, ou échec après nouvelle tentative
  Affiche --> [*]
  Indisponible --> [*]
```

Texte de secours : chargement, affiché (texte, mention IA, date) et indisponible (message clair, vote et carte restent utilisables). [Q4]

## Diagramme entités-relations (dérivé de `entities.md`)

```mermaid
erDiagram
  DemandeDeRegeneration }o--|| ArgumentaireEnCache : "remplace"
  VerrouDeGeneration ||--o| ArgumentaireEnCache : "protege la generation de"
```

## Résumé des règles (dérivé de `rules.md`)

Lecture du cache et première génération (BR6.1, BR6.2), demande sans vote (BR6.3), contrôle de neutralité et nouvelle tentative unique (BR6.4, BR6.5), repli sur le cache ou 503 (BR6.6), pas de régénération automatique (BR6.7), régénération protégée par clé (BR6.8), verrou et remplacement atomique (BR6.9, BR6.10), cache CloudFront de 60 secondes (BR6.11), comportements du panneau (BR6.12 à BR6.14), modèle (BR6.15) et journaux (BR6.16), budget de temps (BR6.17).

## Intégration

- Contrat fourni : C3 (`GET /argumentaire`), plus la route de régénération ajoutée par cette unité, et la sortie C4 `table_argumentaire`. `contract-summary`
- Le panneau s'insère dans la page de `u1-tranche-vote` et ne dépend pas de la carte de `u2-carte`. `components`

## Assumptions & Open Questions

- [assumption] Le choix de Q1 sur la route d'administration change C3 et AC3.2.2 : `openapi.yaml` reçoit la route, ses codes 401, 409 et 503 et l'en-tête de clé.
- [assumption] Le stockage de la clé d'administration et la disponibilité de Bedrock en `eu-west-3` sont traités par la conception non fonctionnelle et de l'infrastructure.
- Question ouverte : None.
