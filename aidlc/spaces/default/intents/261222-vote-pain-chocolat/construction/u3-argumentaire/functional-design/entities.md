# Entités — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q5] : réponses de `functional-design-questions.md`.
- Amont : `unit-of-work`, `unit-of-work-story-map`, `stories`, `requirements`, `components`, `contract-summary`.

## Modèle (source de vérité)

```yaml
entities:
  - name: ArgumentaireEnCache
    owner: Argumentaire
    description: L'unique argumentaire courant, conservé dans DynamoDB et servi tel quel jusqu'à sa prochaine régénération manuelle.
    attributes:
      - { name: versionArgumentaire, type: integer, required: true, min: 1, constraints: "1 à la première génération, +1 à chaque régénération réussie ; sérialisé en texte dans la réponse JSON de C3 (versionArgumentaire est une chaîne dans le contrat)" }
      - { name: texte, type: text, required: true, constraints: "français, 150 à 250 mots, deux paragraphes (un par camp), validé par BR6.4" }
      - { name: dateGeneration, type: datetime, required: true }
    constraints:
      - Il existe au plus une entrée ; elle n'est remplacée que par un texte valide.
      - Aucune donnée personnelle ni résultat de vote n'y figure.
    relationships: []
  - name: VerrouDeGeneration
    owner: Argumentaire
    description: Marqueur temporaire qui garantit qu'une seule génération est en cours à la fois.
    attributes:
      - { name: jeton, type: text, required: true, constraints: "valeur unique posée par l'exécution qui prend le verrou ; seule cette exécution peut le supprimer" }
      - { name: expireLe, type: datetime, required: true, constraints: "date de pose + 30 secondes, supérieure au délai de 25 secondes de la Lambda" }
    relationships: []
  - name: DemandeDeRegeneration
    owner: Argumentaire
    description: Appel de l'équipe à la route d'administration ; il porte une clé secrète dans un en-tête et aucun corps.
    attributes:
      - { name: cleAdministration, type: text, required: true, constraints: "comparée à la clé configurée, jamais journalisée" }
    relationships:
      - { to: ArgumentaireEnCache, cardinality: "plusieurs à 1", direction: "DemandeDeRegeneration remplace ArgumentaireEnCache" }
```

[Q1] [Q5] `components` `contract-summary`

## Résumé

- Une seule entrée d'argumentaire existe dans la table ; elle porte une version, le texte et la date de génération (contrat C3). `contract-summary`
- Le verrou est une ligne distincte de la même table, avec une échéance, pour qu'un échec en cours de route ne bloque jamais la génération. [assumption]
- Le texte est fondé sur le débat uniquement : aucun résultat de vote n'entre dans l'entrée ni dans la demande au modèle. [Q5]
- La clé d'administration n'est pas stockée dans la table : elle vient de la configuration de la fonction. [Q1]

## Assumptions & Open Questions

- [assumption] Le verrou et l'argumentaire partagent la table `table_argumentaire` (sortie C4), sous deux clés différentes.
- Question ouverte : None.
