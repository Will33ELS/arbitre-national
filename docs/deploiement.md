# Déploiement — Pain au chocolat ou chocolatine ?

Le déploiement est **manuel et contrôlé** : un seul environnement (la production), décrit en Terraform, lancé depuis le poste de la personne qui déploie. Aucune CI hébergée par défaut : `scripts/verifier.sh` la remplace (un workflow de déploiement facultatif est décrit en section 9). Rien dans ce dépôt ne lance `terraform apply` à votre place hors de ce workflow lancé à la main.

Services AWS utilisés : S3, CloudFront, API Gateway, Lambda, DynamoDB et Bedrock. Régions : `eu-west-3` (site, vote, résultats) et `eu-west-1` (argumentaire, Bedrock).

## 1. Prérequis

- **Outils** : Node.js 22 ou plus, `npm`, Terraform, l'AWS CLI et `curl`.
- **Identifiants AWS** : un profil ou des variables d'environnement qui donnent accès aux deux régions (`aws sts get-caller-identity` doit répondre).
- **Accès aux modèles Bedrock** : l'accès au modèle Claude Haiku doit être accordé dans la console Bedrock de la région `eu-west-1`. `scripts/verifier-bedrock.sh` le contrôle (étape 4).
- **Clé d'administration** : la variable Terraform `cle_administration` (au moins 32 caractères, sensible) protège la régénération de l'argumentaire. Elle n'a pas de valeur par défaut et ne s'écrit jamais dans le dépôt. Fournissez-la à l'exécution :

  ```bash
  export TF_VAR_cle_administration='<au moins 32 caractères, tirés au hasard>'
  ```

  Les fichiers `*.tfvars` et `*.tfstate*` sont ignorés par Git ; n'y ajoutez pas la clé non plus.

- **Dépendances du projet** : `npm install` à la racine.

## 2. Sauvegarde de l'état Terraform

L'état Terraform est **local** (`terraform/terraform.tfstate`, hors du dépôt). Avant chaque `terraform apply`, copiez-le à la main dans un endroit sûr hors du dépôt, par exemple :

```bash
cp terraform/terraform.tfstate "$HOME/sauvegardes/pain-choc-$(date +%Y%m%d-%H%M).tfstate"
```

Sans cette copie, la perte du fichier fait perdre le lien entre Terraform et les ressources déployées. Le premier déploiement n'a pas encore d'état : rien à copier.

## 3. Vérifications avant déploiement

```bash
bash scripts/verifier.sh
```

Le script enchaîne : Prettier, ESLint, `terraform fmt -check`, contrôle de `scripts/test-fumee.sh` (présence et syntaxe), construction (`dist/`), tests avec le plancher de couverture de lignes de 80 %, `terraform validate` puis `terraform plan`. Sans identifiants AWS, `VERIFIER_SANS_PLAN=1 bash scripts/verifier.sh` saute le plan.

## 4. Contrôle de Bedrock

```bash
bash scripts/verifier-bedrock.sh
```

Il appelle réellement Bedrock (quelques jetons) pour confirmer l'accès au modèle et au profil d'inférence UE. Si l'accès manque, le script l'explique. Les identifiants de modèle se changent avec les variables `modele_bedrock` et `profil_inference_bedrock`.

## 5. Plan puis application

```bash
terraform -chdir=terraform init
terraform -chdir=terraform plan
```

Relisez le plan en entier. Les limites de débit du vote (`POST /api/votes`) valent 5 requêtes par seconde avec une pointe de 10 ; elles se changent avec `limite_votes_debit` et `limite_votes_pointe` (`-var 'limite_votes_debit=…'`). Faites la sauvegarde de l'étape 2, puis :

```bash
terraform -chdir=terraform apply
```

## 6. Test de fumée

Relevez l'adresse CloudFront :

```bash
terraform -chdir=terraform output -raw distribution_cloudfront
```

Puis lancez le test, avec `https://` devant le nom de domaine :

```bash
bash scripts/test-fumee.sh https://<domaine>.cloudfront.net
```

Il vérifie, avec `curl` seul et en s'arrêtant au premier échec :

1. `POST /api/votes` accepté (201) ;
2. `GET /api/resultats` répond 200 ;
3. `GET /api/argumentaire` répond 200, ou 503 `argumentaire_indisponible` (accepté : l'argumentaire peut ne pas encore être généré).

**Attention : le test envoie un vrai vote.** Il compte dans les résultats (chocolatine, département 75). L'exercice est accepté ; ne le relancez pas à la légère.

## 7. Avant la mise en production : accessibilité

Remplissez la liste de contrôle manuelle de [`accessibilite.md`](accessibilite.md) sur le site déployé.

## 8. Retour arrière

Il n'y a pas de retour arrière formel. En cas de problème :

- **redéployer depuis Git** : revenez au commit précédent (`git checkout <commit>`), relancez `bash scripts/verifier.sh`, puis `terraform apply` ; ou
- **tout supprimer** : `terraform -chdir=terraform destroy` (les votes de la table DynamoDB sont alors perdus ; la restauration à un instant donné n'existe que tant que la table existe).

## 9. Déploiement et destruction en CI (GitHub Actions)

Le workflow `.github/workflows/deploiement.yml` est un **lancement manuel** (onglet Actions → Déploiement → Run workflow) avec deux actions. Le déploiement manuel des sections 1 à 6 reste possible et garde son état local ; la CI utilise un état distant, **qui n'est pas le même** : ne mélangez pas les deux sur la même infrastructure.

- **deployer** : `scripts/verifier.sh` (sans plan), puis, dans l'environnement GitHub `production`, construction, contrôle Bedrock, `terraform plan`, `terraform apply` et test de fumée (un vrai vote est compté).
- **detruire** : `terraform destroy` de toute l'infrastructure, seulement si le champ `confirmation` vaut `DETRUIRE`. Les votes sont perdus.

### Mise en place (une seule fois)

1. **État distant** : `bash scripts/creer-bucket-etat.sh <nom-du-bucket>` (bucket S3 privé, versionné, chiffré ; verrou par fichier `.tflock`, sans DynamoDB). Si une infrastructure existe déjà avec l'état local, importez-la d'abord : `terraform -chdir=terraform init -migrate-state` après `TF_STATE_BUCKET=<bucket> bash scripts/ci-backend.sh`.
2. **Accès AWS par OIDC** (aucune clé longue durée) : créez dans IAM le fournisseur d'identité `token.actions.githubusercontent.com` (audience `sts.amazonaws.com`) et un rôle dont la politique de confiance limite `sub` à `repo:<organisation>/<dépôt>:environment:production`. Ses droits couvrent S3 (dont le bucket d'état), CloudFront, API Gateway, Lambda, DynamoDB, Bedrock, plus IAM et CloudWatch Logs pour les rôles et groupes de journaux de l'application.
3. **Dans GitHub** (Settings) :
   - Environment `production` : ajoutez des relecteurs requis pour valider chaque déploiement et chaque destruction.
   - Variable `AWS_ROLE_ARN` : l'ARN du rôle.
   - Variable `TF_STATE_BUCKET` : le nom du bucket d'état.
   - Secret `CLE_ADMINISTRATION` : la clé d'administration (au moins 32 caractères).

Pour tester le workflow sans toucher à AWS, lancez seulement la vérification : `VERIFIER_SANS_PLAN=1 bash scripts/verifier.sh`.

## Limites connues

- La limite de débit du vote est globale par route, pas par visiteur ; l'appel direct de l'URL de l'API sans passer par CloudFront n'est pas filtré.
- Au-delà de la limite, API Gateway répond `429` avec son corps par défaut `{"message":"Too Many Requests"}` : les API HTTP n'ont pas de réponse de passerelle personnalisée. Le site n'interprète que le statut.
