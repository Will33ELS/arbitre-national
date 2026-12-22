#!/usr/bin/env bash
# Pour la CI : écrit terraform/backend_override.tf afin d'utiliser l'état distant S3 sans toucher
# à la configuration locale (le déploiement manuel continue d'utiliser l'état local).
#
#   TF_STATE_BUCKET=<bucket> [TF_STATE_REGION=eu-west-3] bash scripts/ci-backend.sh
#
# Le fichier généré est ignoré par Git. Le verrou d'état est un fichier .tflock dans le bucket
# (use_lockfile, Terraform 1.10 ou plus) : pas de table DynamoDB.
set -euo pipefail

cd "$(dirname "$0")/.."

if [ -z "${TF_STATE_BUCKET:-}" ]; then
  echo "ERREUR : la variable TF_STATE_BUCKET est obligatoire (bucket créé par scripts/creer-bucket-etat.sh)." >&2
  exit 1
fi

region="${TF_STATE_REGION:-eu-west-3}"

cat > terraform/backend_override.tf << EOF
terraform {
  backend "s3" {
    bucket       = "${TF_STATE_BUCKET}"
    key          = "pain-choc-chocolatine/terraform.tfstate"
    region       = "${region}"
    encrypt      = true
    use_lockfile = true
  }
}
EOF

echo "terraform/backend_override.tf écrit (bucket ${TF_STATE_BUCKET}, région ${region})."
