# Conception de la fiabilité — u1-tranche-vote

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q4] : réponses de `nfr-design-questions.md`.
- Amont : `reliability-requirements`, `performance-requirements`, `functional-spec`, `contract-summary`.

## Conception

- **Cohérence à la lecture (NFR2.1)** : la lecture DynamoDB demande explicitement la cohérence forte et la route `/api/resultats` n'est jamais mise en cache. `reliability-requirements` `contract-summary`
- **Récupération à un instant donné (NFR2.2)** : activée sur la table par Terraform, fenêtre de restauration par défaut de 35 jours. `reliability-requirements` [assumption]
- **Erreurs (NFR2.3)** : toute erreur de stockage renvoie HTTP 500 `erreur_interne` ; aucun vote n'est compté en cas d'échec de l'écriture atomique. `reliability-requirements` `functional-spec`
- **Pas de nouvel essai en écriture (NFR2.3, NFR1.8)** : une seule tentative pour `UpdateItem`, pour ne pas compter un vote deux fois ; l'utilisateur relance depuis le site (BR2.3). `reliability-requirements` [Q1]
- **Nouveaux essais en lecture (NFR2.3)** : jusqu'à 3 essais du kit AWS avec attente croissante et variation aléatoire, car la lecture est sans effet de bord ; avec un délai de 1 seconde par tentative, le pire cas (3 essais plus attentes) reste d'environ 3,5 secondes, sous le délai de 5 secondes de la Lambda. L'écriture, à une seule tentative, a un délai de 2 secondes ; si elle expire, le vote a pu être compté malgré la réponse 500 (BR2.8 accepté : cas rare, sans clé d'idempotence). `reliability-requirements` [Q1]
- **Pas de disjoncteur ni de cloison** : une seule dépendance managée, sans appel à un service externe ; ces motifs n'apporteraient rien ici. `reliability-requirements` [assumption]
- **Délais (NFR1.6)** : Lambda 5 secondes, client DynamoDB 1 seconde par tentative en lecture et 2 secondes en écriture, site 10 secondes. `reliability-requirements` [Q1]
- **Disponibilité de 99,9 % (NFR1.6)** : atteinte par l'usage de services managés régionaux à plusieurs zones ; aucune architecture supplémentaire n'est conçue. `reliability-requirements` [assumption]
- **Pas de reprise multirégion (NFR1.7)** : une seule région, un seul environnement ; le retour arrière se fait par redéploiement de la version précédente (Terraform) et par restauration de la table. `reliability-requirements`
- **Mode dégradé** : la lecture des résultats ne dépend pas d'un cache à invalider ; si DynamoDB est indisponible, l'API répond 500 et le site affiche son message d'erreur avec Réessayer (BR2.3). `reliability-requirements` `functional-spec`

## Assumptions & Open Questions

- [assumption] La fenêtre de restauration de 35 jours est celle de DynamoDB par défaut ; elle n'a pas été discutée avec l'humain.
- Question ouverte : None.
