# Conception de la sécurité — u4-durcissement

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] [Q2] [Q3] : réponses de `nfr-design-questions.md` (A, A, A).
- Amont : `security-requirements`, `tech-stack-decisions`, `contract-summary`. Les artefacts `performance-requirements`, `scalability-requirements`, `reliability-requirements`, `observability-requirements` et `functional-spec` n'existent pas pour cette unité de type `packaging` ; leur contenu n'a pas été inventé.
- Correction faite pendant cette étape : NFR3.3 et NFR4.1 de `security-requirements.md` ont été mises en accord avec le Terraform existant (API HTTP sans réponse de passerelle personnalisée ; journaux d'accès déjà créés par `u1` et `u3`).

## Conception

### Limitation de débit (NFR3.1 à NFR3.4)

- **Mécanisme** : bloc `route_settings` du stage `prod` de l'API de vote (`aws_apigatewayv2_stage.prod`, `apigw.tf`), pour la route `POST /api/votes` (clé exacte de `route_key`) : `throttling_rate_limit = 5`, `throttling_burst_limit = 10`. Même mécanisme que la route d'administration de l'argumentaire (`argumentaire.tf`, 1 par seconde), qui reste inchangée. Les deux seuils sont des variables Terraform avec ces valeurs par défaut. Aucune ressource nouvelle. [Q1] [Q2]
- **Lectures** : `GET /resultats` et `GET /argumentaire` n'ont pas de limite propre ; le cache CloudFront les protège (NFR3.2).
- **Réponse 429** : API Gateway renvoie son corps par défaut `{"message":"Too Many Requests"}`. Les API HTTP n'offrent pas de réponse de passerelle personnalisée ; le site (`site/vote.js`) n'interprète que le statut 429 et le site appelle l'API par la même origine via CloudFront, donc sans CORS. L'écart avec le corps `Erreur` du `contract-summary` est consigné ici et dans `security-requirements.md` (NFR3.3). [Q1]
- **Limites acceptées** : limite globale par route et non par visiteur, appel direct de l'URL de l'API sans passer par CloudFront (NFR3.4).

### Journaux (NFR4.1 à NFR4.3)

- Les groupes Lambda `/aws/lambda/<fonction>` et les groupes d'accès `/aws/apigateway/<projet>-acces` existent déjà (14 jours, `var.retention_journaux_jours`). Le format d'accès ne contient ni adresse IP ni agent utilisateur (`requestId`, `requestTime`, `routeKey`, `status`, `responseLatency`, `integrationErr`). Cette unité n'ajoute ni groupe, ni tableau de bord, ni alarme.
- Les Lambdas n'écrivent que camp, département, code de résultat et durée ; la clé d'administration n'est jamais journalisée.

### Données et état (NFR5.1, NFR5.2)

- Aucune donnée personnelle ajoutée ; régions `eu-west-3` et `eu-west-1`.
- L'état Terraform reste local, hors du dépôt (`.gitignore`) ; la procédure de déploiement demande une copie de sauvegarde avant chaque `terraform apply`. [Q3 de nfr-requirements]

### Accessibilité (NFR6.1 à NFR6.3)

- Tests Vitest (jsdom) avec `axe-core` sur chaque écran et état, sans violation A ni AA, sur le HTML et le JavaScript de `u2`.
- Liste de contrôle manuelle consignée dans la documentation (clavier, lecteur d'écran, zoom 200 %, contrastes 4,5:1 et 3:1, largeur 360 px, ordre du focus, annonce des panneaux).

### Vérification et déploiement (NFR8.9, NFR8.10)

- **Tests du Terraform** : des tests Vitest lisent les fichiers `.tf` (approche de `u3`) et vérifient la limite de 5 et 10 sur `POST /votes`, la limite de 1 de la route d'administration, la conservation de 14 jours et l'absence d'adresse IP dans les formats d'accès ; `terraform validate` et `terraform fmt -check` restent dans `scripts/verifier.sh`. Le plancher de 80 % de couverture s'applique. [Q2]
- **Test de fumée** : `scripts/test-fumee.sh`, à base de `curl`, prend l'URL CloudFront (sortie Terraform) en argument et vérifie un `POST /votes`, un `GET /resultats` et un `GET /argumentaire` ; il est lancé à la main après `terraform apply` et ne tourne pas pendant la construction. [Q3]
- **Procédure de déploiement** : documentation du déploiement manuel (prérequis Bedrock, variable de clé d'administration, sauvegarde de l'état, `terraform apply`, test de fumée). Aucun retour arrière formel : en cas de problème, redéploiement depuis Git ou `terraform destroy`.

## Assumptions & Open Questions

- [assumption] Les valeurs de limite sont des variables Terraform pour pouvoir être ajustées sans changer le code.
- Question ouverte : None.
