# Composants logiques — u2-carte

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `performance-requirements`, `security-requirements`, `tech-stack-decisions`, `functional-spec`, `contract-summary`.

## Inventaire logique

| Composant | Rôle | Domaine de panne | Motifs appliqués |
|---|---|---|---|
| Site statique (S3 derrière CloudFront) | porte la carte, la légende, le panneau de détail et le tableau, avec le formulaire de u1 | CloudFront, S3 | scripts en différé, fichiers compressés, plafond de 300 Ko |
| Module carte (navigateur) | lecture de `GET /api/resultats`, coloration des 101 zones | navigateur du visiteur | écriture en texte simple, liste fermée des camps, une relecture après « vote confirmé » |
| Fond de carte SVG | contours des départements et encarts | S3 | fragment sans script, classes de style, pas de style en ligne |

## Rayon d'impact

- Panne de l'API de résultats : la carte et le tableau affichent leur erreur avec « Réessayer » ; le formulaire de vote reste utilisable. `functional-spec`
- Panne de CloudFront ou de S3 : le site entier est inaccessible. `contract-summary`
- Fond de carte défaillant : la carte n'est pas dessinée, mais le tableau reste lisible. [assumption]

## Ressources partagées

- Distribution CloudFront et son compartiment S3 : partagés avec les autres unités, configurés par `u1-tranche-vote` (en-têtes de sécurité, redirection HTTPS) et complétés par `u4-durcissement`. `contract-summary`
- Route `GET /api/resultats` : fournie par `u1-tranche-vote`, lue sans cache par cette unité. `contract-summary`

## Passage vers la conception de l'infrastructure

Cette unité ajoute seulement des fichiers statiques à publier dans le compartiment existant ; elle ne crée aucune ressource AWS nouvelle. Pour la CSP, aucun script ni style en ligne ne doit être nécessaire. `tech-stack-decisions`

## Assumptions & Open Questions

- Question ouverte : None.
