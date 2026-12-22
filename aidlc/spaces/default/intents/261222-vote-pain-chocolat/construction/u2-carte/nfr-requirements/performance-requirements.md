# Exigences de performance — u2-carte

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q3] : réponses de `nfr-requirements-questions.md`.
- Amont : `requirements`, `functional-spec`, `contract-summary`. Il n'y a pas de `rules` pour cette unité d'interface ; les règles de calcul des pourcentages (`rules` de `u1-tranche-vote`) restent côté serveur.

## Exigences

- **NFR1.1** Le site statique est servi par CloudFront ; la capacité visée (quelques centaines de visiteurs par jour) ne demande aucun réglage spécifique à cette unité. `requirements`
- **NFR2.1** Après un vote confirmé, la carte relit `GET /api/resultats` sans cache (délai de 10 secondes, une nouvelle tentative) et affiche des résultats incluant ce vote. `requirements` `contract-summary`
- **NFR6.1** La carte vise WCAG 2.1 AA : contraste d'au moins 3:1 sur les remplissages et 4,5:1 sur les textes, utilisable au clavier et au lecteur d'écran, cibles tactiles d'au moins 44 px pour les boutons et liens hors carte (les zones de la carte, dont Paris et la petite couronne, sont exemptées : le panneau de détail et le tableau en sont l'alternative), mobile d'abord. `requirements` [assumption]
- **NFR7.1** Au premier affichage, la carte est colorée en moins de 3 secondes dans 95 % des cas, sur une connexion mobile 4G de référence avec 100 ms de latence. [Q1]
- **NFR7.2** Après un vote confirmé, la carte est redessinée en moins de 2 secondes, sans rechargement de la page (AC2.5.1). `requirements` `functional-spec`
- **NFR7.3** Le poids total de la première page (fond de carte, Pico.css, scripts et styles de u1 et de u2) ne dépasse pas 300 Ko une fois compressé par CloudFront. [Q2]

## Assumptions & Open Questions

- [assumption] Le seuil de 3 secondes (NFR7.1) et le plafond de 300 Ko (NFR7.3) sont proposés par l'équipe et validés par les réponses Q1 et Q2.
- Question ouverte : None.
