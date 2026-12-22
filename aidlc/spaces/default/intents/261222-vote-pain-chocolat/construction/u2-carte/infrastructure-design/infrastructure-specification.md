# Spécification de l'infrastructure — u2-carte

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `performance-design`, `security-design`, `logical-components`, `components`, `functional-spec`, `contract-summary`. Les conceptions `scalability-design`, `reliability-design` et `observability-design` n'existent pas pour cette unité d'interface (aucune fonction serveur). Aucune question n'est posée : l'infrastructure de cette unité se limite à publier des fichiers dans le site déjà défini par `u1-tranche-vote`.

## Deployment

| Facet | Choix | Justification |
|---|---|---|
| Modèle de calcul | Aucun : fichiers statiques et JavaScript dans le navigateur | `logical-components` |
| Réseau | Inchangé : CloudFront sert le site, la carte appelle `/api/resultats` sur le même domaine | `security-design` `contract-summary` |
| Stockage | Bucket S3 du site de `u1-tranche-vote` ; aucun nouveau bucket | `contract-summary` |
| Environnements | Un seul : production, déploiement manuel | `team-practices` |
| Infrastructure as code | Aucun nouveau fichier Terraform : `fileset` de `terraform/s3.tf` publie déjà tout `dist/site/**` | `terraform/s3.tf` |
| Région | `eu-west-3`, celle du bucket de u1 | `performance-design` |
| Dimensionnement | Plafond de 300 Ko compressés pour le premier affichage, contrôlé par `scripts/build.sh` | `performance-design` |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| S3 | Stockage des fichiers de la carte | Objets ajoutés par `aws_s3_object.site` (existant), sans modification de `terraform/s3.tf` : le fond de carte est un fragment de `index.html` (décision de `logical-components`), donc aucun type MIME `svg` n'est requis | `terraform/s3.tf` |
| CloudFront | Distribution et compression | Aucun changement : compression activée, cache du site de 300 s par défaut, en-têtes de sécurité et CSP de u1 | `security-design` |
| Page principale | Porte le fond de carte | Le fond de carte reste un fragment de `index.html` (sans script ni style en ligne) ; `build.sh` copie en plus `carte.js` et le fichier de style de la carte | `security-design` |
| Pico.css | Style de base | Copié dans `dist/site` par `build.sh` (auto-hébergé) | `security-design` |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Bucket du site et distribution CloudFront | `u1-tranche-vote` | `u2-carte` (fichiers ajoutés), `u4-durcissement` | Déploiement Terraform manuel |
| Route `GET /api/resultats` | `u1-tranche-vote` | `u2-carte`, `u3-argumentaire` | Lecture seule, sans cache |

## Assumptions & Open Questions

- [assumption] Les nouveaux fichiers apparaissent chez les visiteurs au plus 5 minutes après l'`apply` (cache du site de 300 s) ; aucune invalidation manuelle n'est prévue.
- [assumption] Aucune ressource AWS nouvelle : les exceptions CloudWatch Logs et IAM sont celles déjà portées par `u1-tranche-vote`.
- Question ouverte : None.
