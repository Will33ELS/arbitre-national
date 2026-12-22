# Politiques IAM pour le déploiement en CI

Ce document donne les politiques AWS à créer pour que `.github/workflows/deploiement.yml` déploie et détruise l'infrastructure (voir [`deploiement.md`](deploiement.md), section 9). Le workflow se connecte à AWS par OIDC : aucune clé d'accès longue durée.

Remplacez les valeurs entre chevrons (les déclarations `Domaine*` ne servent que si vous configurez un domaine personnalisé, voir `deploiement.md`) :

| Valeur                   | Exemple                            | Où la trouver                                             |
| ------------------------ | ---------------------------------- | --------------------------------------------------------- |
| `<COMPTE>`               | `123456789012`                     | `aws sts get-caller-identity`                             |
| `<ORGANISATION>/<DEPOT>` | `mon-org/pain-choc-ou-chocolatine` | URL du dépôt GitHub                                       |
| `<BUCKET_ETAT>`          | `pain-choc-etat-123456789012`      | nom donné à `scripts/creer-bucket-etat.sh`                |
| `<ID_ZONE_ROUTE53>`      | `Z0123456789ABCDEFGHIJ`            | console Route 53 ; seulement pour le domaine personnalisé |

Le préfixe `pain-choc-chocolatine` est la valeur par défaut de la variable Terraform `nom_projet` ; si vous la changez, adaptez-le partout ci-dessous.

## 1. Fournisseur d'identité OIDC (une fois par compte)

Dans IAM → Fournisseurs d'identité → Ajouter :

- Type : OpenID Connect
- URL du fournisseur : `https://token.actions.githubusercontent.com`
- Audience : `sts.amazonaws.com`

Ou en ligne de commande :

```bash
aws iam create-open-id-connect-provider \
  --url https://token.actions.githubusercontent.com \
  --client-id-list sts.amazonaws.com
```

## 2. Rôle de déploiement : politique de confiance

Créez un rôle (par exemple `pain-choc-deploiement-github`) avec cette politique de confiance. Elle n'accepte que les jobs du dépôt qui tournent dans l'environnement GitHub `production` (ceux de `deployer` et `detruire`).

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::<COMPTE>:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          "token.actions.githubusercontent.com:sub": "repo:<ORGANISATION>/<DEPOT>:environment:production"
        }
      }
    }
  ]
}
```

L'ARN du rôle va dans la variable GitHub `AWS_ROLE_ARN`.

## 3. Rôle de déploiement : politique de permissions

Attachez-lui cette politique en ligne. Elle couvre les six services autorisés et leurs dépendances implicites (IAM pour les rôles des Lambdas, CloudWatch Logs pour les journaux), limités au préfixe du projet quand AWS le permet.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "EtatTerraformListe",
      "Effect": "Allow",
      "Action": ["s3:ListBucket", "s3:GetBucketLocation"],
      "Resource": "arn:aws:s3:::<BUCKET_ETAT>"
    },
    {
      "Sid": "EtatTerraformObjets",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::<BUCKET_ETAT>/pain-choc-chocolatine/*"
    },
    {
      "Sid": "S3Site",
      "Effect": "Allow",
      "Action": "s3:*",
      "Resource": [
        "arn:aws:s3:::pain-choc-chocolatine-site-<COMPTE>",
        "arn:aws:s3:::pain-choc-chocolatine-site-<COMPTE>/*"
      ]
    },
    {
      "Sid": "DynamoDB",
      "Effect": "Allow",
      "Action": [
        "dynamodb:CreateTable",
        "dynamodb:DeleteTable",
        "dynamodb:DescribeTable",
        "dynamodb:UpdateTable",
        "dynamodb:DescribeContinuousBackups",
        "dynamodb:UpdateContinuousBackups",
        "dynamodb:DescribeTimeToLive",
        "dynamodb:UpdateTimeToLive",
        "dynamodb:ListTagsOfResource",
        "dynamodb:TagResource",
        "dynamodb:UntagResource"
      ],
      "Resource": "arn:aws:dynamodb:*:<COMPTE>:table/pain-choc-chocolatine-*"
    },
    {
      "Sid": "Lambda",
      "Effect": "Allow",
      "Action": [
        "lambda:CreateFunction",
        "lambda:DeleteFunction",
        "lambda:GetFunction",
        "lambda:GetFunctionConfiguration",
        "lambda:GetFunctionCodeSigningConfig",
        "lambda:ListVersionsByFunction",
        "lambda:UpdateFunctionCode",
        "lambda:UpdateFunctionConfiguration",
        "lambda:AddPermission",
        "lambda:RemovePermission",
        "lambda:GetPolicy",
        "lambda:ListTags",
        "lambda:TagResource",
        "lambda:UntagResource"
      ],
      "Resource": "arn:aws:lambda:*:<COMPTE>:function:pain-choc-chocolatine-*"
    },
    {
      "Sid": "ApiGateway",
      "Effect": "Allow",
      "Action": [
        "apigateway:GET",
        "apigateway:POST",
        "apigateway:PUT",
        "apigateway:PATCH",
        "apigateway:DELETE",
        "apigateway:TagResource",
        "apigateway:UntagResource"
      ],
      "Resource": [
        "arn:aws:apigateway:*::/apis",
        "arn:aws:apigateway:*::/apis/*",
        "arn:aws:apigateway:*::/tags/*"
      ]
    },
    {
      "Sid": "CloudFront",
      "Effect": "Allow",
      "Action": [
        "cloudfront:CreateDistribution",
        "cloudfront:UpdateDistribution",
        "cloudfront:DeleteDistribution",
        "cloudfront:GetDistribution",
        "cloudfront:CreateOriginAccessControl",
        "cloudfront:UpdateOriginAccessControl",
        "cloudfront:DeleteOriginAccessControl",
        "cloudfront:GetOriginAccessControl",
        "cloudfront:CreateCachePolicy",
        "cloudfront:UpdateCachePolicy",
        "cloudfront:DeleteCachePolicy",
        "cloudfront:GetCachePolicy",
        "cloudfront:ListCachePolicies",
        "cloudfront:CreateOriginRequestPolicy",
        "cloudfront:UpdateOriginRequestPolicy",
        "cloudfront:DeleteOriginRequestPolicy",
        "cloudfront:GetOriginRequestPolicy",
        "cloudfront:CreateResponseHeadersPolicy",
        "cloudfront:UpdateResponseHeadersPolicy",
        "cloudfront:DeleteResponseHeadersPolicy",
        "cloudfront:GetResponseHeadersPolicy",
        "cloudfront:TagResource",
        "cloudfront:UntagResource",
        "cloudfront:ListTagsForResource"
      ],
      "Resource": "*"
    },
    {
      "Sid": "IamRolesDesLambdas",
      "Effect": "Allow",
      "Action": [
        "iam:CreateRole",
        "iam:DeleteRole",
        "iam:GetRole",
        "iam:UpdateAssumeRolePolicy",
        "iam:PutRolePolicy",
        "iam:GetRolePolicy",
        "iam:DeleteRolePolicy",
        "iam:ListRolePolicies",
        "iam:ListAttachedRolePolicies",
        "iam:ListInstanceProfilesForRole",
        "iam:TagRole",
        "iam:UntagRole"
      ],
      "Resource": "arn:aws:iam::<COMPTE>:role/pain-choc-chocolatine-*"
    },
    {
      "Sid": "IamPassRoleVersLambda",
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "arn:aws:iam::<COMPTE>:role/pain-choc-chocolatine-*",
      "Condition": { "StringEquals": { "iam:PassedToService": "lambda.amazonaws.com" } }
    },
    {
      "Sid": "JournauxCloudWatch",
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:DeleteLogGroup",
        "logs:PutRetentionPolicy",
        "logs:DeleteRetentionPolicy",
        "logs:ListTagsForResource",
        "logs:ListTagsLogGroup",
        "logs:TagResource",
        "logs:UntagResource"
      ],
      "Resource": [
        "arn:aws:logs:*:<COMPTE>:log-group:/aws/lambda/pain-choc-chocolatine-*",
        "arn:aws:logs:*:<COMPTE>:log-group:/aws/lambda/pain-choc-chocolatine-*:*",
        "arn:aws:logs:*:<COMPTE>:log-group:/aws/apigateway/pain-choc-chocolatine-*",
        "arn:aws:logs:*:<COMPTE>:log-group:/aws/apigateway/pain-choc-chocolatine-*:*"
      ]
    },
    {
      "Sid": "JournauxCloudWatchLecture",
      "Effect": "Allow",
      "Action": ["logs:DescribeLogGroups"],
      "Resource": "*"
    },
    {
      "Sid": "JournauxDAccesApiGateway",
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogDelivery",
        "logs:GetLogDelivery",
        "logs:UpdateLogDelivery",
        "logs:DeleteLogDelivery",
        "logs:ListLogDeliveries",
        "logs:PutResourcePolicy",
        "logs:DescribeResourcePolicies"
      ],
      "Resource": "*"
    },
    {
      "Sid": "DomaineCertificatAcm",
      "Effect": "Allow",
      "Action": [
        "acm:RequestCertificate",
        "acm:DescribeCertificate",
        "acm:DeleteCertificate",
        "acm:ListTagsForCertificate",
        "acm:AddTagsToCertificate",
        "acm:RemoveTagsFromCertificate"
      ],
      "Resource": "arn:aws:acm:us-east-1:<COMPTE>:certificate/*"
    },
    {
      "Sid": "DomaineRoute53Enregistrements",
      "Effect": "Allow",
      "Action": [
        "route53:ChangeResourceRecordSets",
        "route53:ListResourceRecordSets",
        "route53:GetHostedZone",
        "route53:ListTagsForResource"
      ],
      "Resource": "arn:aws:route53:::hostedzone/<ID_ZONE_ROUTE53>"
    },
    {
      "Sid": "DomaineRoute53Suivi",
      "Effect": "Allow",
      "Action": ["route53:GetChange"],
      "Resource": "arn:aws:route53:::change/*"
    },
    {
      "Sid": "DomaineRoute53Liste",
      "Effect": "Allow",
      "Action": ["acm:ListCertificates", "route53:ListHostedZones"],
      "Resource": "*"
    },
    {
      "Sid": "ControleBedrock",
      "Effect": "Allow",
      "Action": [
        "bedrock:GetFoundationModel",
        "bedrock:GetInferenceProfile",
        "bedrock:InvokeModel"
      ],
      "Resource": [
        "arn:aws:bedrock:*::foundation-model/anthropic.claude-haiku-4-5-20251001-v1:0",
        "arn:aws:bedrock:*:<COMPTE>:inference-profile/eu.anthropic.claude-haiku-4-5-20251001-v1:0"
      ]
    }
  ]
}
```

## 4. Ce que la politique couvre, par étape du workflow

| Étape                                            | Permissions utilisées                                                             |
| ------------------------------------------------ | --------------------------------------------------------------------------------- |
| Construction (`scripts/build.sh`)                | Aucune (locale)                                                                   |
| Contrôle Bedrock (`scripts/verifier-bedrock.sh`) | `ControleBedrock`                                                                 |
| `terraform init` / état distant                  | `EtatTerraformListe`, `EtatTerraformObjets` (le verrou `.tflock` est un objet S3) |
| `terraform plan` / `apply`                       | Toutes les déclarations ci-dessus                                                 |
| `terraform destroy`                              | Les mêmes ; les suppressions (`Delete*`) y sont incluses                          |
| Test de fumée                                    | Aucune : il n'appelle que l'adresse publique CloudFront                           |

## 5. Politique du bucket d'état

Le bucket d'état est créé par `scripts/creer-bucket-etat.sh` avec le blocage de tout accès public, le versionnement et le chiffrement AES256 : aucune politique de bucket n'est nécessaire. Seuls les droits `EtatTerraform*` ci-dessus lui donnent accès au rôle. Pour limiter l'accès à ce seul rôle, ajoutez au bucket une politique qui refuse tout autre principal :

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "SeulLeRoleDeDeploiement",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:*",
      "Resource": ["arn:aws:s3:::<BUCKET_ETAT>", "arn:aws:s3:::<BUCKET_ETAT>/*"],
      "Condition": {
        "StringNotEquals": {
          "aws:PrincipalArn": [
            "arn:aws:iam::<COMPTE>:role/pain-choc-deploiement-github",
            "arn:aws:iam::<COMPTE>:root"
          ]
        }
      }
    }
  ]
}
```

## 6. Points d'attention

- **Le rôle est puissant** : il peut créer des rôles IAM (limités au préfixe du projet) et supprimer toute l'infrastructure. Protégez l'environnement GitHub `production` avec des relecteurs requis, c'est lui que la condition `sub` de la politique de confiance exige.
- **Modèle Bedrock** : si vous changez `modele_bedrock` ou `profil_inference_bedrock`, adaptez les deux ARN de `ControleBedrock`.
- **Erreur `AccessDenied` au premier déploiement** : Terraform et le fournisseur AWS lisent parfois d'autres attributs que ceux prévus (par exemple une étiquette ou un état de ressource). Le message d'erreur nomme l'action manquante ; ajoutez-la à la déclaration du service concerné plutôt que d'élargir à `*`.
- **Limites de portée** : CloudFront ne permet pas de limiter les droits de création à un préfixe de nom ; ses droits portent donc sur `*`. IAM et DynamoDB, Lambda, S3 et les journaux restent limités au préfixe du projet.
- **Aucun secret dans AWS** : la clé d'administration est le secret GitHub `CLE_ADMINISTRATION`, passée à Terraform par `TF_VAR_cle_administration`.
