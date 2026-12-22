# Chaîne de livraison — u3-argumentaire

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q2] [Q3] : clé d'administration par variable d'environnement, script de vérification Bedrock.
- Amont : `team-practices`, `security-design`, `reliability-design`, `logical-components`, `cicd-pipeline` de u1.

## Principe

La chaîne de u1 est reprise : un script local unique (`scripts/verifier.sh`) avant tout déploiement, sans CI hébergée. u3 y ajoute les contrôles propres à l'argumentaire. `team-practices`

## Étapes

1. **Formatage et analyse** : Prettier, ESLint et `terraform fmt -check`.
2. **Compilation** : TypeScript vers un fichier minimal pour la Lambda d'argumentaire.
3. **Tests** : TDD avec DynamoDB et Bedrock simulés ; couverture de lignes d'au moins 80 %. Les tests couvrent : le refus 401 (clé absente, vide, trop courte), le verrou et le temps de repos après échec, la nouvelle tentative budgétée, le contrôle du texte, le cache vide avec verrou actif (503 et `Retry-After: 5`).
4. **Contrôle du dépôt** : le script échoue si un fichier `*.tfstate` ou `terraform.tfvars` est suivi par Git ; si le dépôt n'existe pas, le contrôle est sans objet. `security-design`
5. **Vérification Bedrock** : script CLI qui contrôle que le profil d'inférence UE et le modèle Claude Haiku sont accessibles dans `eu-west-1` ; il contrôle aussi les régions de destination du profil et fait un appel d'invocation minimal de test ; en cas d'échec il indique l'accès à activer à la main [Q3]. Il est lancé avant `terraform apply`, hors du script de tests (il exige des identifiants AWS).
6. **Validation Terraform** : `terraform validate` puis `terraform plan`, relu par l'humain ; il montre aussi les changements de u1 (retrait de l'ancienne table, règle 503) et la seconde région.
7. **Déploiement manuel** : `TF_VAR_cle_administration` définie dans le terminal, puis `terraform apply` lancé par l'humain [Q2].
8. **Test de fumée** : après l'`apply`, contre le domaine CloudFront : `GET /api/argumentaire` répond 200 ou 503 `argumentaire_indisponible` avec `X-Api-Version`, jamais une autre erreur ; `POST /api/argumentaire/regeneration` sans clé répond 401. Aucun appel avec la vraie clé. [assumption]

## Correspondance étapes et barrières

| Étape | Barrière | Bloque |
|---|---|---|
| 1 | Aucune erreur de format ou d'analyse | Étapes suivantes |
| 3 | Tests verts, couverture d'au moins 80 % | Déploiement |
| 4 | Aucun fichier d'état ni de variables suivi par Git | Déploiement |
| 5 | Profil et modèle accessibles | `terraform apply` |
| 6 | Plan relu et validé par l'humain | `terraform apply` |
| 8 | 200 ou 503 attendu en lecture, 401 sans clé | Fin du déploiement |

## Stratégie de déploiement et retour arrière

- Un seul environnement : mise à jour en place. `team-practices`
- Retour arrière : relancer le script sur la version précédente puis `terraform apply` ; le texte en cache survit à un échec de la Lambda ; restauration de la table à un instant donné pour les données. `reliability-design`

## Secrets et accès

- La clé d'administration n'est écrite dans aucun fichier : variable d'environnement du terminal de déploiement ; elle se retrouve dans l'état Terraform local, exclu du dépôt. `security-design`
- Les identifiants AWS du poste ne sont jamais écrits dans le dépôt.

## Assumptions & Open Questions

- [assumption] Même écart que u1 avec `team.md` (pas de CI hébergée) ; à confirmer à la validation de l'étape.
- [assumption] Si la clé est perdue ou changée, un nouveau `terraform apply` la redéploie ; aucune rotation automatique.
- Question ouverte : None.
