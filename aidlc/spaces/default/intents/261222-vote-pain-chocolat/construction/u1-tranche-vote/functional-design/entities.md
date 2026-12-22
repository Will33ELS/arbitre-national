# Entités — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `functional-design-questions.md`.
- Amont : `unit-of-work`, `unit-of-work-story-map`, `stories`, `requirements`, `components`, `contract-summary`.

## Modèle (source de vérité)

```yaml
entities:
  - name: Departement
    owner: ReferentielDepartements
    description: Un département du référentiel partagé (101 entrées : métropole avec 2A et 2B, 971 à 974 et 976).
    attributes:
      - { name: codeDepartement, type: text, required: true, unique: true, constraints: "valeur du référentiel" }
      - { name: nom, type: text, required: true }
      - { name: zone, type: enum, required: true, allowed: [metropole, corse, outre-mer] }
    relationships: []
  - name: ResultatDepartement
    owner: Resultats
    description: Les deux compteurs de votes d'un département et l'horodatage de sa dernière mise à jour.
    attributes:
      - { name: codeDepartement, type: text, required: true, unique: true, references: Departement }
      - { name: compteurPainAuChocolat, type: integer, required: true, default: 0, min: 0 }
      - { name: compteurChocolatine, type: integer, required: true, default: 0, min: 0 }
      - { name: derniereMiseAJour, type: datetime, required: false }
    constraints:
      - Aucune donnée personnelle n'est stockée.
    relationships:
      - { to: Departement, cardinality: "1 à 1", direction: "ResultatDepartement vers Departement" }
  - name: DemandeDeVote
    owner: Vote
    description: Message reçu par l'API ; il n'est jamais stocké tel quel, il ne fait qu'incrémenter un compteur.
    attributes:
      - { name: camp, type: enum, required: true, allowed: [pain-au-chocolat, chocolatine] }
      - { name: codeDepartement, type: text, required: true, references: Departement }
    relationships:
      - { to: Departement, cardinality: "plusieurs à 1", direction: "DemandeDeVote vers Departement" }
  - name: IndicateurDeVote
    owner: Site
    description: Indicateur du navigateur qui signale qu'un vote a déjà été envoyé (stockage local).
    attributes:
      - { name: aVote, type: boolean, required: true, default: false }
    relationships: []
```

[Q1] [Q2] [Q4] `components` `contract-summary`

## Résumé

- Le référentiel compte 101 départements. [Q1]
- Un département n'a qu'une seule ligne de compteurs ; la ligne est créée à zéro au premier vote, et à la lecture un département sans ligne est présenté à zéro sans être écrit. La clé est `codeDepartement`. [Q2] `components`
- Le vote reçu n'est pas conservé : seul le compteur du camp est incrémenté. [Q2] `requirements`
- L'indicateur du navigateur ne contient aucune donnée personnelle. [Q4]

## Assumptions & Open Questions

- [assumption] Les noms et zones des 101 départements sont fixés à la génération du code, à partir de la liste officielle.
- Question ouverte : None.
