# Infrastructure Design — u3-argumentaire — Questions

## Sources

- [desc] Initial description: "Je veux créer une application simple autour de la thématique : Pain au chocolat ou chocolatine ? Vote, carte de France\n, argumentaire IA neutre. Cette application sera déployé sur AWS avec du Terraform, les services autorisés sont S3, CloudFront, API Gateway, Lambda, DynamoDB, Bedrock"
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Deployment] Comment ajouter la seconde région (`eu-west-1`) au Terraform ?

Contexte : la conception NFR a retenu une seconde API et la Lambda d'argumentaire en `eu-west-1`, derrière la distribution CloudFront de u1 (région `eu-west-3`). Terraform doit donc utiliser deux fournisseurs AWS. La table de l'argumentaire a été créée par u1 en `eu-west-3` (sortie `table_argumentaire`) ; u3 a besoin de sa propre table en `eu-west-1`.

- A. u3 crée sa propre table en `eu-west-1` ; la table `table_argumentaire` de u1 en `eu-west-3` n'est plus utilisée et sera supprimée par u1 lors de l'adaptation de C4
- B. u3 crée sa propre table en `eu-west-1` ; la table de u1 est laissée en place, inutilisée, jusqu'à un nettoyage ultérieur
- C. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q2. [Secrets] Comment fournir la clé d'administration à Terraform ?

Contexte : la clé est une variable Terraform sensible (NFR3.3). Gestionnaire de secrets et SSM ne sont pas dans la liste des services autorisés. Vous déployez à la main depuis votre poste.

- A. Fichier `terraform.tfvars` local, exclu du dépôt par `.gitignore`
- B. Variable d'environnement `TF_VAR_cle_administration` définie au moment du déploiement
- C. Not yet defined
- X. Other (please specify)

[Answer]: A

## Q3. [Deployment] Que faire de la disponibilité du modèle Bedrock avant le déploiement ?

Contexte : la génération appelle un modèle Claude Haiku via un profil d'inférence UE. Il faut que l'accès à ce modèle soit activé dans votre compte AWS, pour `eu-west-1` et les régions UE du profil ; ce prérequis n'est pas du ressort de Terraform. Un script du dépôt peut au moins le vérifier avant `terraform apply`.

- A. Un script de vérification (CLI AWS) livré avec u3 contrôle la disponibilité du profil et du modèle ; vous activez l'accès à la main si besoin
- B. Aucun contrôle : vous vous chargez du prérequis, l'échec apparaîtra à la première génération (503)
- C. Not yet defined
- X. Other (please specify)

[Answer]: A
