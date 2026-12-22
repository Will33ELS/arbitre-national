# NFR Requirements — u4-durcissement — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.
- Amont : `requirements` (NFR3, NFR4, NFR6, NFR8), `contract-summary` (C2, C4 : sorties `nom_stage_api`, `nom_stage_api_argumentaire`, `noms_lambdas`, `nom_lambda_argumentaire`), `unit-of-work` (U4).
- Repris de u1 et u3 sans nouvelle question : régions `eu-west-3` (vote, résultats) et `eu-west-1` (argumentaire) ; journaux CloudWatch conservés 14 jours (déjà décrits en Terraform) ; TypeScript sur Node.js, TDD, 80 % de couverture, Prettier, ESLint et `terraform fmt` ; route d'administration limitée à 1 requête par seconde (u3).
- Cette unité est de type `packaging` : seules les exigences de sécurité et les décisions de pile sont produites.

## Q1. [Security] Sur quelles routes poser la limite de débit ?

Contexte : NFR3 fixe 5 requêtes par seconde (pointes à 10) pour l'API de vote. Sans clé d'API ni plan d'usage, la limitation d'API Gateway est globale par route, pas par visiteur : un visiteur très actif peut provoquer des refus 429 pour les autres. Les lectures (`GET /resultats`, `GET /argumentaire`) sont déjà servies en cache par CloudFront.

- A. Uniquement `POST /votes` (5 par seconde, pointes à 10) ; la route d'administration garde sa limite de 1 par seconde ; les lectures reposent sur le cache CloudFront
- B. Comme A, plus une limite de protection par défaut sur le stage de chacune des deux API (20 par seconde, pointes à 40) pour les lectures
- C. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Observability] Les journaux CloudWatch et leurs droits IAM sont-ils acceptés comme dépendance technique de Lambda et API Gateway ?

Contexte : la liste des services autorisés ne cite pas CloudWatch Logs, mais Lambda et API Gateway y écrivent leurs journaux ; NFR4 exige des journaux de base. Les groupes de journaux (conservation 14 jours) et les droits d'écriture sont déjà décrits en Terraform par u1 et u3. Cette exception a été signalée plusieurs fois et attend votre confirmation.

- A. Oui : CloudWatch Logs (groupes de journaux, droits d'écriture) est accepté comme dépendance implicite, sans tableau de bord ni alarme (NFR4)
- B. Non : ne pas créer de groupes de journaux ; seuls les journaux par défaut de Lambda subsistent, sans journaux d'accès API Gateway
- C. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Reliability] Où conserver l'état Terraform ?

Contexte : l'état contient la clé d'administration (variable sensible, u3) et décrit toute l'infrastructure. Un état local peut être perdu avec la machine ; un backend S3 est autorisé (S3), mais son bucket doit être créé à la main avant le premier déploiement et sans verrou DynamoDB.

- A. État local, hors du dépôt (déjà ignoré par Git), avec une copie de sauvegarde manuelle documentée avant chaque déploiement
- B. Backend S3 chiffré avec versionnement, dans le bucket d'état créé manuellement une fois (procédure documentée), sans verrou ; l'état n'est jamais dans le dépôt
- C. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q4. [Quality] Comment vérifier l'accessibilité WCAG 2.1 AA (NFR6) ?

Contexte : le site est du HTML/JS statique testé avec Vitest et jsdom ; aucun navigateur réel n'est installé dans la chaîne de test. Les contrôles automatiques couvrent une partie seulement de WCAG (environ un tiers des critères).

- A. Contrôles automatiques `axe-core` dans les tests Vitest sur tous les écrans et états, plus une liste de contrôle manuelle documentée (clavier, lecteur d'écran, zoom 200 %, contrastes) à passer avant la mise en production
- B. Comme A, plus des tests dans un vrai navigateur (Playwright) ajoutés à la chaîne de test
- C. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q5. [Reliability] Quelle procédure de retour arrière documenter ?

Contexte : l'équipe a retenu un seul environnement de production et un déploiement manuel contrôlé ; le retour arrière affirmé est « redéploiement de la version précédente de la Lambda et du site statique ». Les données (compteurs, argumentaire) ne sont pas restaurées par ce retour arrière.

- A. Étiquette Git par déploiement ; le retour arrière reconstruit l'étiquette précédente et relance `terraform apply` (aucun service supplémentaire)
- B. Comme A, plus le versionnement du bucket S3 du site pour restaurer des fichiers isolés
- C. Not yet defined
- X. Other (please specify)

[Answer]: C

## Q5b. [Reliability] Suivi : le retour arrière n'est pas défini, quelle procédure retenir ?

Contexte : « pas encore défini » ne permet pas d'écrire une exigence vérifiable. L'équipe a déjà affirmé « redéploiement de la version précédente de la Lambda et du site statique » ; la question porte sur la façon de retrouver cette version.

- A. Étiquette Git par déploiement ; reconstruire l'étiquette précédente et relancer `terraform apply` (aucun service supplémentaire)
- B. Comme A, plus le versionnement du bucket S3 du site
- X. Other (please specify)

[Answer]: X. Exercice jetable : l'application est supprimée après l'exercice ; aucune procédure de retour arrière formelle, en cas de problème on redéploie depuis Git ou on détruit tout avec `terraform destroy`.
