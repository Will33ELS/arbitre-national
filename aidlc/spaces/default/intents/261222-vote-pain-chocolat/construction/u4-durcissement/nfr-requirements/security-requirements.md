# Exigences de sécurité — u4-durcissement

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- [Q1] à [Q5] : réponses de `nfr-requirements-questions.md` (Q5 puis Q5b : exercice jetable).
- Amont : `requirements`, `contract-summary`, `unit-of-work`. Les artefacts `functional-spec` et `rules` n'existent pas pour cette unité de type `packaging` (conception fonctionnelle non exécutée) ; leur contenu n'a pas été inventé, les règles métier de `u1` et `u3` (`rules`) restent inchangées.

## Exigences

- **NFR3.1** La route `POST /votes` est limitée par API Gateway à 5 requêtes par seconde avec des pointes à 10 ; au-delà, le visiteur reçoit un refus HTTP 429. [Q1] `requirements`
- **NFR3.2** La limite est posée par route sur le stage `prod` de l'API de `eu-west-3` (sortie `nom_stage_api`) ; la route d'administration de l'argumentaire garde sa limite de 1 requête par seconde posée par `u3-argumentaire` (sortie `nom_stage_api_argumentaire`), et les lectures reposent sur le cache CloudFront, sans limite supplémentaire. [Q1] `contract-summary`
- **NFR3.3** Le refus 429 garde le corps par défaut d'API Gateway (les API HTTP n'offrent pas de réponse de passerelle personnalisée) ; le site se fonde sur le statut HTTP 429 pour afficher son message, et l'écart avec le corps `Erreur` du `contract-summary` est accepté et consigné. [Q1 de nfr-design] `contract-summary`
- **NFR3.4** La limitation est globale par route, pas par visiteur (aucune clé d'API ni plan d'usage) : un visiteur très actif peut provoquer des refus 429 pour les autres. L'URL directe de l'API reste appelable sans passer par CloudFront ; la limite de stage s'applique dans les deux cas. Ces risques sont acceptés pour cet exercice, comme le contournement du contrôle côté navigateur (FR1.4). [Q1] `requirements`
- **NFR4.1** Les fonctions Lambda de vote, de résultats et d'argumentaire journalisent dans les groupes CloudWatch Logs `/aws/lambda/<fonction>`, et les deux API dans leurs groupes d'accès existants (`/aws/apigateway/<projet>-acces`, sans adresse IP), tous conservés 14 jours et déjà décrits en Terraform par `u1` et `u3` ; cette unité n'en crée aucun nouveau, ni tableau de bord ni alarme. [Q2] `requirements`
- **NFR4.2** CloudWatch Logs et ses droits d'écriture IAM sont acceptés comme dépendance technique implicite de Lambda et API Gateway, hors liste des six services autorisés. Cette exception est confirmée par la personne. [Q2] `requirements`
- **NFR4.3** Aucun journal ne contient de donnée personnelle : ni adresse IP, ni identifiant de visiteur, ni clé d'administration ; seuls le camp, le département, un code de résultat et une durée peuvent apparaître. [assumption] `requirements`
- **NFR5.1** Aucune donnée personnelle n'est ajoutée par cette unité ; les régions `eu-west-3` et `eu-west-1` restent dans l'Union européenne. `requirements`
- **NFR5.2** L'état Terraform est local, hors du dépôt Git (ignoré par `.gitignore`), car il contient la clé d'administration ; une copie de sauvegarde manuelle est faite avant chaque `terraform apply` et la procédure est documentée. [Q3] `requirements`
- **NFR6.1** L'interface vise WCAG 2.1 AA, avec priorité au mobile : des contrôles automatiques `axe-core` s'exécutent dans les tests Vitest (jsdom) sur tous les écrans et états (écrans 1 à 6 et leurs états de vote, de carte, de tableau et d'argumentaire) ; ils ne doivent signaler aucune violation de niveau A ou AA. [Q4] `requirements`
- **NFR6.2** Une liste de contrôle manuelle documentée (navigation au clavier, lecteur d'écran, zoom 200 %, contrastes de 4,5:1 pour le texte et 3:1 pour les composants, fenêtre mobile de 360 px) est passée avant la mise en production ; ses résultats sont consignés. [Q4] `requirements`
- **NFR6.3** Les contrôles manuels couvrent les points que jsdom ne mesure pas : contrastes réels, ordre du focus visible et annonce du panneau de la carte et de l'argumentaire. [Q4] [assumption]
- **NFR8.9** Cette unité est exécutée en TDD avec le plancher de 80 % de couverture de lignes ; les contrôles d'infrastructure (limites, groupes de journaux) sont testés sur le Terraform comme l'a fait `u3-argumentaire`, et le refus 429 (NFR3.1 à NFR3.3) est vérifié par un test du Terraform et un test de fumée après déploiement. [scope] `requirements`
- **NFR8.10** Le déploiement est manuel et contrôlé (`terraform apply` lancé par la personne, un seul environnement de production) ; une documentation de déploiement décrit les prérequis (activation de Bedrock, variable de clé d'administration, sauvegarde de l'état), la vérification avant déploiement et un test de fumée après déploiement (vote, lecture des résultats, lecture de l'argumentaire). Aucun retour arrière formel : exercice jetable. [Q5b] `team-practices`

## Assumptions & Open Questions

- [assumption] NFR4.3 et NFR6.3 sont des précisions proposées, non demandées explicitement par la personne.
- [assumption] L'application est un exercice jeté après usage (réponse de la personne à la Q5) : aucune procédure de retour arrière n'est exigée ; en cas de problème, on redéploie depuis Git ou on détruit l'infrastructure avec `terraform destroy`. Les NFR du retour arrière affirmé en pratiques d'équipe sont donc réduits à cette mention dans la documentation de déploiement.
- Question ouverte : None.
