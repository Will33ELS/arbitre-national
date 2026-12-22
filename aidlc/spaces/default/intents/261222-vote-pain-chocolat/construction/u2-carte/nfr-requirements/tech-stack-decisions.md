# Décisions de pile technique — u2-carte

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q3] : réponses de `nfr-requirements-questions.md`.
- Amont : `requirements`, `functional-spec`, `contract-summary`.

## Décisions

- **NFR8.1** Le code du site est du JavaScript statique, sans bibliothèque d'interface ni de cartographie hormis la feuille de style Pico.css, développé en TDD, avec 80 % de couverture de lignes exécutée en CI avant fusion. `requirements` [scope]
- **NFR8.2** Prettier, ESLint et `terraform fmt` sont appliqués avant fusion. `team-practices`
- **NFR5.3** Le site est hébergé sur S3 derrière CloudFront, décrits en Terraform, dans la limite des services autorisés. Le bucket est dans l'Union européenne, comme en u1 (`eu-west-3`). [desc]
- **NFR5.4** Le fond de carte est un fichier SVG tiers du dépôt, dont la licence et la mention sont vérifiées à la génération du code ; repli vers des données ouvertes de l'État si elle ne convient pas. `functional-spec` [assumption]
- **NFR5.5** Style : Pico.css, retenu par les maquettes (`design-system-mapping`) ; son poids compte dans le plafond de NFR7.3. `mockups`

## Assumptions & Open Questions

- [assumption] Aucune bibliothèque de cartographie n'est ajoutée, pour tenir le plafond de 300 Ko (NFR7.3).
- Question ouverte : la licence du fond de carte SVG tiers est à confirmer à la génération du code.
