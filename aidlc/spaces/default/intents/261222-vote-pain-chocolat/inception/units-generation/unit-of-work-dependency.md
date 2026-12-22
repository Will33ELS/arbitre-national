# Dépendances entre unités

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q5] : réponses de `units-generation-questions.md`.
- Amont : `components`, `decisions`, `requirements`.

## Graphe de dépendances

```mermaid
graph TD
  U2[u2-carte] --> U1[u1-tranche-vote]
  U3[u3-argumentaire] --> U1
  U4[u4-durcissement] --> U2
  U4 --> U3
```

Texte de secours : u2-carte et u3-argumentaire dépendent de u1-tranche-vote ; u4-durcissement dépend de u2-carte et de u3-argumentaire. [Q1] [Q4]

```yaml
units:
  - name: u1-tranche-vote
    kind: service
    depends_on: []
  - name: u2-carte
    kind: ui
    depends_on: [u1-tranche-vote]
  - name: u3-argumentaire
    kind: service
    depends_on: [u1-tranche-vote]
  - name: u4-durcissement
    kind: packaging
    depends_on: [u2-carte, u3-argumentaire]
```

## Points d'intégration

- u1 expose l'API de vote et de lecture des résultats ; u2 consomme la lecture des résultats. [Q1]
- u1 fournit le socle Terraform (S3, CloudFront, API Gateway, Lambda, DynamoDB) ; u2, u3 et u4 y ajoutent leurs ressources dans le même déploiement. [Q2] [Q5]
- u3 ajoute une route d'API et le panneau d'argumentaire de la page d'accueil. [Q1]
- u4 s'applique à la configuration de l'API (limite de débit) et aux journaux de u1 et u3. [assumption]

## Possibilités de développement en parallèle

- u2-carte et u3-argumentaire n'ont aucune dépendance entre elles et peuvent être construites en même temps, une fois u1 livrée. [Q4]
- u1 est la tranche exécutable de bout en bout : elle tourne sans aucune des unités suivantes. [Q1] [scope]

## Assumptions & Open Questions

- [assumption] Les unités parallèles modifient des fichiers de la page d'accueil différents ou des zones distinctes ; les conflits de fusion éventuels sont traités par pull request.
- Question ouverte : l'ordre économique des unités est décidé par `delivery-planning`.
