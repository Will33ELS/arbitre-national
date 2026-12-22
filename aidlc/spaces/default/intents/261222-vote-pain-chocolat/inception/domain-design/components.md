# Catalogue des composants — Pain au chocolat ou chocolatine ?

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `domain-design-questions.md`.
- Amont : `requirements`, `stories`, `team-practices`.

## Catalogue (source de vérité)

```yaml
components:
  - name: Site
    summary: Interface web statique (formulaire de vote, carte, argumentaire, tableau de résultats).
    behaviour: >
      Affiche le formulaire de vote, la carte de France par département, le tableau accessible
      des résultats et l'argumentaire. Mémorise côté navigateur qu'un vote a déjà eu lieu
      et masque alors le formulaire. Ne contient aucune donnée personnelle.
    responsibilities:
      - Présenter les écrans validés dans les maquettes
      - Limiter légèrement les votes multiples côté navigateur
      - Afficher les états d'erreur, d'égalité et d'indisponibilité
    depends_on:
      - component: Vote
        interaction: envoyer le vote du visiteur
        style: sync
      - component: Resultats
        interaction: lire les pourcentages par département pour la carte et le tableau
        style: sync
      - component: Argumentaire
        interaction: lire l'argumentaire neutre
        style: sync
      - component: ReferentielDepartements
        interaction: alimenter le sélecteur et la carte
        style: sync
    dependents: []
    external_dependencies:
      - name: Pico.css
        kind: other
        purpose: styles de base de l'interface
    entities: []
  - name: Vote
    summary: Reçoit, valide et enregistre un vote anonyme.
    behaviour: >
      Valide le camp et le département (refus HTTP 400 si invalide), applique la limite de débit
      (refus HTTP 429 au-delà de 5 requêtes par seconde, pointes à 10), puis demande à Resultats
      d'incrémenter le compteur du département. Ne conserve aucune donnée personnelle.
    responsibilities:
      - Valider les données d'un vote
      - Confirmer le vote ou renvoyer une erreur claire
    depends_on:
      - component: ReferentielDepartements
        interaction: valider le code du département
        style: sync
      - component: Resultats
        interaction: incrémenter le compteur du camp dans le département
        style: sync
    dependents:
      - component: Site
        interaction: envoyer le vote du visiteur
    external_dependencies:
      - name: API Gateway
        kind: other
        purpose: exposition de l'API de vote et limitation de débit
    entities: []
  - name: Resultats
    summary: Tient les compteurs par département et fournit les pourcentages.
    behaviour: >
      Incrémente le compteur d'un camp dans un département et lit les résultats avec une cohérence
      forte (la lecture suivant un vote inclut ce vote). Calcule le camp majoritaire, les égalités
      et les pourcentages arrondis à l'entier le plus proche dont la somme affichée vaut 100 %.
    responsibilities:
      - Tenir un compteur par département et par camp
      - Calculer majorité, égalité et pourcentages
    depends_on:
      - component: ReferentielDepartements
        interaction: lister tous les départements, y compris ceux sans vote
        style: sync
    dependents:
      - component: Site
        interaction: lire les résultats pour la carte et le tableau
      - component: Vote
        interaction: incrémenter un compteur
    external_dependencies:
      - name: DynamoDB
        kind: database
        purpose: stockage des compteurs avec lecture fortement cohérente
    entities:
      - name: ResultatDepartement
        identifier: codeDepartement
        attributes: [codeDepartement, compteurPainAuChocolat, compteurChocolatine]
        references:
          - entity: Departement
            owned_by: ReferentielDepartements
            relationship: chaque ResultatDepartement concerne un Departement
  - name: Argumentaire
    summary: Génère, met en cache et sert l'argumentaire IA neutre.
    behaviour: >
      Génère l'argumentaire une seule fois à la première demande quand le cache est vide, en français,
      de 150 à 250 mots, avec un paragraphe par camp d'une longueur comparable (écart d'au plus 20 %).
      Ne régénère jamais automatiquement ; la régénération est manuelle. Si la génération échoue,
      sert le dernier argumentaire en cache, sinon signale l'indisponibilité sans bloquer le reste.
    responsibilities:
      - Générer l'argumentaire neutre
      - Conserver et servir la version en cache
      - Permettre la régénération manuelle
    depends_on: []
    dependents:
      - component: Site
        interaction: lire l'argumentaire
    external_dependencies:
      - name: Bedrock
        kind: third-party-api
        purpose: génération du texte de l'argumentaire
      - name: DynamoDB
        kind: database
        purpose: conservation de l'argumentaire en cache
    entities:
      - name: ArgumentaireEnCache
        identifier: versionArgumentaire
        attributes: [versionArgumentaire, texte, dateGeneration]
  - name: ReferentielDepartements
    summary: Liste partagée, en lecture seule, des départements de France et de l'outre-mer.
    behaviour: >
      Fournit codes et noms des départements (métropole, Corse, outre-mer) à tous les autres composants.
      Aucune écriture à l'exécution ; la liste est versionnée avec le code.
    responsibilities:
      - Être l'unique source des codes et noms de départements
    depends_on: []
    dependents:
      - component: Site
        interaction: sélecteur et carte
      - component: Vote
        interaction: validation du département
      - component: Resultats
        interaction: liste complète des départements
    external_dependencies: []
    entities:
      - name: Departement
        identifier: codeDepartement
        attributes: [codeDepartement, nom, zone]
```

## Diagramme des composants

```mermaid
graph TD
  Site -->|envoie le vote| Vote
  Site -->|lit les résultats| Resultats
  Site -->|lit l'argumentaire| Argumentaire
  Site -->|sélecteur et carte| ReferentielDepartements
  Vote -->|incrémente| Resultats
  Vote -->|valide le département| ReferentielDepartements
  Resultats -->|liste des départements| ReferentielDepartements
```

Texte de secours : Site appelle Vote, Resultats, Argumentaire et ReferentielDepartements ; Vote appelle Resultats et ReferentielDepartements ; Resultats appelle ReferentielDepartements ; Argumentaire n'appelle aucun composant. [Q1] [Q4]

## Résumé des composants

| Composant | Rôle | Dépend de | Dépendants | Entités possédées |
|---|---|---|---|---|
| Site | Interface web [Q1] | Vote, Resultats, Argumentaire, ReferentielDepartements | — | — |
| Vote | Valider et enregistrer un vote [Q1] | ReferentielDepartements, Resultats | Site | — |
| Resultats | Compteurs et pourcentages [Q1] [Q2] | ReferentielDepartements | Site, Vote | ResultatDepartement |
| Argumentaire | Argumentaire IA neutre en cache [Q1] [Q3] | — | Site | ArgumentaireEnCache |
| ReferentielDepartements | Liste partagée des départements [Q4] | — | Site, Vote, Resultats | Departement |

## Propriété des entités

| Entité | Composant propriétaire | Identifiant | Attributs | Références |
|---|---|---|---|---|
| ResultatDepartement | Resultats | codeDepartement | codeDepartement, compteurPainAuChocolat, compteurChocolatine | Departement (ReferentielDepartements) [Q2] |
| ArgumentaireEnCache | Argumentaire | versionArgumentaire | versionArgumentaire, texte, dateGeneration | — [Q3] |
| Departement | ReferentielDepartements | codeDepartement | codeDepartement, nom, zone | — [Q4] |

Aucun vote individuel n'est conservé : seul le compteur par département existe, ce qui respecte l'absence de donnée personnelle. [Q2] [assumption]

## Dépendances externes

| Composant | Dépendance | Nature | Rôle |
|---|---|---|---|
| Site | Pico.css | autre | styles de base [scope] |
| Vote | API Gateway | autre | exposition de l'API et limitation de débit [desc] |
| Resultats | DynamoDB | base de données | compteurs, lecture fortement cohérente [desc] |
| Argumentaire | Bedrock | API tierce | génération du texte [desc] |
| Argumentaire | DynamoDB | base de données | cache de l'argumentaire [Q3] |

## Justification

| Composant | Pourquoi un bloc séparé |
|---|---|
| Site | Cycle de vie et rythme de changement propres (interface), sans logique métier serveur [Q1] |
| Vote | Préoccupation distincte : valider et limiter les écritures [Q1] |
| Resultats | Propriétaire des compteurs ; lecture et écriture suivent le même modèle de données [Q1] [Q2] |
| Argumentaire | Cycle de vie distinct (génération rare, dépendance à Bedrock, repli sur le cache) [Q1] [Q3] |
| ReferentielDepartements | Donnée partagée par trois composants ; une source unique évite les écarts entre validation, carte et tableau [Q4] |

Alternatives écartées : trois composants avec Scrutin fusionné, deux composants Site + API, entité Argumentaire dans Resultats, liste dupliquée. Voir ADR-001 à ADR-004 dans `decisions.md`. [Q1] [Q2] [Q3] [Q4]

## Assumptions & Open Questions

- [assumption] Vote appelle Resultats pour incrémenter plutôt que d'écrire lui-même, afin qu'une seule entité ait un seul propriétaire ; le découpage en fonctions déployables est décidé à l'étape suivante.
- [assumption] L'attribut `zone` de Departement (métropole, Corse, outre-mer) sert aux encarts de la carte.
- Question ouverte : le déclencheur de la régénération manuelle de l'argumentaire est précisé en conception fonctionnelle.
- Question ouverte : liste exacte des territoires d'outre-mer, déjà reportée à la génération du code.
