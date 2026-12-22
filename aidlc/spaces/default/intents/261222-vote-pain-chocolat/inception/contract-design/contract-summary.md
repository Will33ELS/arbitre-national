# Synthèse des contrats — Pain au chocolat ou chocolatine ?

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `contract-design-questions.md`.
- Amont : `unit-of-work`, `unit-of-work-dependency`, `components`, `requirements`.

## Choix structurants

- Une seule API REST/JSON, exposée par API Gateway derrière CloudFront (même domaine que le site), décrite par un seul document OpenAPI. [Q1]
- Chaque unité fournisseuse possède ses routes dans ce document ; U1 possède le fichier et le socle. [Q2]
- Versionnement par l'en-tête HTTP `X-Api-Version` (valeur `1`) ; une requête sans l'en-tête est traitée comme version 1. Seuls les changements additifs sont permis et les consommateurs ignorent les champs inconnus. [Q3]
- Erreurs au format JSON commun (`code`, `message`) ; délai de 10 secondes côté site ; aucune nouvelle tentative automatique pour un vote, une seule nouvelle tentative pour les lectures. [Q4]
- Les services restent limités à S3, CloudFront, API Gateway, Lambda, DynamoDB et Bedrock. [desc]

## Tableau des contrats

| # | Provider Unit | Consumer | Mechanism | Owner |
|---|---|---|---|---|
| C1 | U1 `u1-tranche-vote` (Vote) | External: public web (Site) | REST/JSON, `POST /votes` [Q1] | U1 [Q2] |
| C2 | U1 `u1-tranche-vote` (Resultats) | U2 `u2-carte` ; External: public web (Site) | REST/JSON, `GET /resultats` [Q1] | U1 [Q2] |
| C3 | U3 `u3-argumentaire` (Argumentaire) | External: public web (Site) | REST/JSON, `GET /argumentaire` [Q1] | U3 [Q2] |
| C4 | U1 `u1-tranche-vote` (socle Terraform) | U2, U3, U4 | Schéma partagé : sorties Terraform | U1 [Q2] [assumption] |

## C1 — Envoi d'un vote

```yaml
openapi: 3.0.3
info:
  title: Pain au chocolat ou chocolatine — API
  version: "1"
paths:
  /votes:
    post:
      summary: Enregistrer un vote anonyme
      parameters:
        - { name: X-Api-Version, in: header, required: false, schema: { type: string, default: "1" } }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [camp, codeDepartement]
              properties:
                camp: { type: string, enum: [pain-au-chocolat, chocolatine] }
                codeDepartement: { type: string }
      responses:
        "201": { description: Vote enregistré }
        "400": { description: Camp ou département invalide, content: { application/json: { schema: { $ref: "#/components/schemas/Erreur" } } } }
        "429": { description: Trop d'envois (limite posée par U4), content: { application/json: { schema: { $ref: "#/components/schemas/Erreur" } } } }
        "500": { description: Erreur serveur, content: { application/json: { schema: { $ref: "#/components/schemas/Erreur" } } } }
components:
  schemas:
    Erreur:
      type: object
      required: [code, message]
      properties:
        code: { type: string }
        message: { type: string }
```

- Comportement en cas d'échec : le site n'effectue aucune nouvelle tentative automatique ; il affiche l'état d'erreur d'envoi et laisse le visiteur réessayer. [Q4]
- Aucune donnée personnelle n'est transmise ni conservée. [desc] [assumption]

## C2 — Lecture des résultats

```yaml
paths:
  /resultats:
    get:
      summary: Résultats par département (lecture fortement cohérente)
      parameters:
        - { name: X-Api-Version, in: header, required: false, schema: { type: string, default: "1" } }
      responses:
        "200":
          description: Un élément par département, y compris sans vote
          content:
            application/json:
              schema:
                type: object
                required: [departements]
                properties:
                  departements:
                    type: array
                    items:
                      type: object
                      required: [codeDepartement, nom, zone, compteurPainAuChocolat, compteurChocolatine, campMajoritaire, pourcentagePainAuChocolat, pourcentageChocolatine]
                      properties:
                        codeDepartement: { type: string }
                        nom: { type: string }
                        zone: { type: string, enum: [metropole, corse, outre-mer] }
                        compteurPainAuChocolat: { type: integer }
                        compteurChocolatine: { type: integer }
                        campMajoritaire: { type: string, enum: [pain-au-chocolat, chocolatine, egalite, aucun-vote] }
                        pourcentagePainAuChocolat: { type: integer }
                        pourcentageChocolatine: { type: integer }
        "500": { description: Erreur serveur, content: { application/json: { schema: { $ref: "#/components/schemas/Erreur" } } } }
```

- Une lecture qui suit un vote inclut ce vote (lecture fortement cohérente). [components]
- Les pourcentages sont arrondis à l'entier le plus proche, leur somme affichée vaut 100 %. [components]
- En cas d'échec : une nouvelle tentative automatique, puis l'état d'erreur de la carte et du tableau. [Q4]

## C3 — Lecture de l'argumentaire

```yaml
paths:
  /argumentaire:
    get:
      summary: Argumentaire neutre (généré à la première demande, puis servi depuis le cache)
      parameters:
        - { name: X-Api-Version, in: header, required: false, schema: { type: string, default: "1" } }
      responses:
        "200":
          description: Argumentaire en cache
          content:
            application/json:
              schema:
                type: object
                required: [versionArgumentaire, texte, dateGeneration]
                properties:
                  versionArgumentaire: { type: string }
                  texte: { type: string }
                  dateGeneration: { type: string, format: date-time }
        "503": { description: Aucun argumentaire disponible et génération impossible, content: { application/json: { schema: { $ref: "#/components/schemas/Erreur" } } } }
```

- Si la génération échoue, le dernier argumentaire en cache est servi ; sans cache, la route répond 503 et le reste du site continue de fonctionner. [components]
- Seconde route, d'administration, servie par la même fonction en `eu-west-1` : `POST /api/argumentaire/regeneration`, protégée par l'en-tête `X-Cle-Administration` (401 `non_autorise` si la clé est absente ou fausse ; 409 `generation_en_cours` si une génération est en cours ou vient d'échouer ; 200 avec le nouvel argumentaire et la version incrémentée ; 503 avec l'ancien texte conservé si la génération échoue). Limitée à 1 requête par seconde. Voir `openapi.yaml`.
- En cas d'échec : une nouvelle tentative automatique, puis l'état d'indisponibilité de l'argumentaire. [Q4] Un 503 porte `Retry-After: 5` et le site attend cette durée avant l'unique nouvelle tentative (précisé en conception NFR de u3).

## C4 — Sorties du socle Terraform (schéma partagé)

```yaml shared-schema
name: sorties-terraform-socle
owner: U1
consumers: [U2, U3, U4]
fields:
  - { name: api_id, type: string, purpose: "identifiant de l'API Gateway où U2, U3 et U4 ajoutent leurs routes et limites" }
  - { name: table_resultats, type: string, purpose: "nom de la table DynamoDB des compteurs" }
  - { name: api_argumentaire_id, type: string, purpose: "identifiant de la seconde API Gateway (eu-west-1) portant l'argumentaire ; U4 y pose sa limite de débit" }
  - { name: api_argumentaire_url, type: string, purpose: "URL d'appel de la seconde API de l'argumentaire (point d'entrée direct)" }
  - { name: nom_stage_api_argumentaire, type: string, purpose: "nom du stage de la seconde API (prod) où U4 pose la limite de débit" }
  - { name: nom_lambda_argumentaire, type: string, purpose: "nom de la fonction Lambda de l'argumentaire (eu-west-1), dont U4 configure les journaux" }
  - { name: table_argumentaire_eu_west_1, type: string, purpose: "nom de la table DynamoDB du cache de l'argumentaire (eu-west-1) ; remplace l'ancienne sortie table_argumentaire d'eu-west-3, retirée" }
  - { name: bucket_site, type: string, purpose: "bucket S3 du site statique" }
  - { name: distribution_cloudfront, type: string, purpose: "distribution CloudFront du site et de l'API" }
  - { name: nom_stage_api, type: string, purpose: "nom du stage API Gateway (prod) où U4 pose la limite de débit" }
  - { name: noms_lambdas, type: "list<string>", purpose: "noms des fonctions Lambda dont U4 configure les journaux" }
```

- Chaque unité ajoute ses ressources dans son propre fichier Terraform, en lisant ces sorties. [Q2] [assumption]
- L'argumentaire est servi par une seconde API Gateway en `eu-west-1` (fournisseur Terraform `ouest`), derrière la même distribution CloudFront ; ses sorties (`api_argumentaire_*`, `nom_stage_api_argumentaire`, `nom_lambda_argumentaire`, `table_argumentaire_eu_west_1`) sont ajoutées à ce schéma par U3 et la sortie `table_argumentaire` d'`eu-west-3` est retirée.

## Règles transverses

- **Cache CloudFront** : `GET /resultats` n'est jamais mis en cache (TTL 0) afin de garder la lecture fortement cohérente après un vote ; `GET /argumentaire` peut être mis en cache jusqu'à 60 secondes, la régénération manuelle étant rare. Le comportement de cache `/api/*` transmet l'en-tête `X-Api-Version` à l'origine. [Q1] [Q3] [assumption]
- **Préfixe de chemin** : l'API est servie sous `/api/` (par exemple `/api/votes`), ce qui permet à CloudFront de la distinguer du site statique. Les chemins des blocs OpenAPI ci-dessus s'entendent sous ce préfixe. [Q1] [assumption]
- **Valeurs de `code` des erreurs** : `donnees_invalides` (400), `trop_de_requetes` (429), `argumentaire_indisponible` (503), `non_autorise` (401), `generation_en_cours` (409), `erreur_interne` (500), `version_non_geree` (400, valeur inconnue de `X-Api-Version`). [Q4] [assumption]
- **Réponse 429** : API Gateway renvoie par défaut un corps sans `code` ; U4 configure donc une réponse de passerelle personnalisée au format `Erreur` pour les refus de limitation de débit. [Q4] [assumption]
- **Conventions pour U4** : le stage d'API Gateway s'appelle `prod` ; chaque Lambda journalise dans un groupe nommé `/aws/lambda/<nom de la fonction>` ; la limite de débit s'applique par route sur ce stage ; ces noms figurent dans les sorties du socle (C4). [Q2] [assumption]
- **Génération de l'argumentaire** : l'appel à Bedrock est synchrone ; la Lambda a un délai de 25 secondes. Le délai du site est de 10 secondes pour `GET /argumentaire` et la nouvelle tentative de lecture ne déclenche pas une seconde génération : la génération est protégée par une écriture conditionnelle dans DynamoDB (une seule génération à la fois), les autres lectures reçoivent le cache ou `503`. [Q4] [components] [assumption]
- **Pourcentages** : arrondi à l'entier le plus proche, la plus grande part absorbant l'écart pour que la somme vaille 100 % ; un département sans vote affiche `0` et `0` avec `aucun-vote` (la somme de 100 % ne s'applique qu'avec au moins un vote). [components] [assumption]
- **Code du département** : chaîne issue du référentiel partagé, versionnée avec le code et copiée à la construction dans le site et dans les Lambdas depuis un fichier unique du dépôt. [components] [assumption]
- **Document OpenAPI** : les blocs ci-dessus sont des fragments ; U1 les fusionne dans un unique fichier `openapi.yaml` du dépôt, qui devient la référence des tests de contrat. [Q2] [assumption]

## Règles de propriété des contrats

- Le fournisseur de la route possède sa spécification ; U1 possède le fichier OpenAPI commun et la fusionne. [Q2]
- Un changement incompatible exige l'accord de l'unité consommatrice ; un changement additif est sûr car les consommateurs ignorent les champs inconnus. [Q3]
- La limite de débit (HTTP 429) est ajoutée par U4 sur les routes existantes sans modifier les schémas ci-dessus. [components]

## Assumptions & Open Questions

- [assumption] Le nom de l'en-tête de version est `X-Api-Version`.
- [assumption] Les territoires d'outre-mer et leurs codes sont fixés à la génération du code (question déjà ouverte).

| Contract | Question | Blocks |
|---|---|---|
| C3 | Déclencheur et protection de la régénération manuelle (route d'administration ou procédure hors API) | U3 |
| C1 | Valeurs exactes de `codeDepartement` pour l'outre-mer | U1 |
