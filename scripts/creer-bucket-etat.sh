#!/usr/bin/env bash
# Prépare l'état Terraform distant pour le déploiement en CI (GitHub Actions).
# À lancer UNE FOIS à la main, avec des identifiants AWS, avant le premier déploiement en CI :
#
#   bash scripts/creer-bucket-etat.sh <nom-du-bucket> [region]      (région par défaut : eu-west-3)
#
# Crée un bucket S3 privé, versionné et chiffré, pour l'état Terraform (le verrou utilise un
# fichier .tflock dans ce même bucket : pas de table DynamoDB). Le script est idempotent.
# Aucun service hors liste : seulement S3.
set -euo pipefail

if [ "$#" -lt 1 ] || [ "$#" -gt 2 ]; then
  echo "Usage : bash scripts/creer-bucket-etat.sh <nom-du-bucket> [region]" >&2
  exit 2
fi

bucket="$1"
region="${2:-eu-west-3}"

if ! command -v aws > /dev/null; then
  echo "ERREUR : l'AWS CLI est absente du PATH." >&2
  exit 1
fi

if aws s3api head-bucket --bucket "$bucket" --region "$region" 2> /dev/null; then
  echo "Le bucket $bucket existe déjà : réglages réappliqués."
else
  aws s3api create-bucket --bucket "$bucket" --region "$region" \
    --create-bucket-configuration "LocationConstraint=$region" > /dev/null
  echo "Bucket $bucket créé dans $region."
fi

aws s3api put-public-access-block --bucket "$bucket" --region "$region" \
  --public-access-block-configuration \
  BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
aws s3api put-bucket-versioning --bucket "$bucket" --region "$region" \
  --versioning-configuration Status=Enabled
aws s3api put-bucket-encryption --bucket "$bucket" --region "$region" \
  --server-side-encryption-configuration \
  '{"Rules":[{"ApplyServerSideEncryptionByDefault":{"SSEAlgorithm":"AES256"}}]}'

echo "État distant prêt. Définissez la variable GitHub TF_STATE_BUCKET=$bucket (voir docs/deploiement.md, section 9)."
