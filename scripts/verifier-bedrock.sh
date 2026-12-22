#!/usr/bin/env bash
# Vérifie les prérequis Bedrock de u3-argumentaire AVANT `terraform apply` (infrastructure-specification [Q3]).
# Il exige des identifiants AWS et appelle réellement Bedrock (coût négligeable : un appel de quelques
# jetons) : il n'est PAS lancé par scripts/verifier.sh ni par les tests ; l'humain le lance à la main.
#
#   bash scripts/verifier-bedrock.sh
#
# Variables facultatives (mêmes valeurs par défaut que terraform/variables.tf) :
#   REGION_ARGUMENTAIRE        région de la fonction            (eu-west-1)
#   MODELE_BEDROCK             identifiant du modèle de base    (anthropic.claude-3-haiku-20240307-v1:0)
#   PROFIL_INFERENCE_BEDROCK   identifiant du profil UE         (eu.anthropic.claude-3-haiku-20240307-v1:0)
set -euo pipefail

region="${REGION_ARGUMENTAIRE:-eu-west-1}"
modele="${MODELE_BEDROCK:-anthropic.claude-3-haiku-20240307-v1:0}"
profil="${PROFIL_INFERENCE_BEDROCK:-eu.anthropic.claude-3-haiku-20240307-v1:0}"

if ! command -v aws > /dev/null; then
  echo "ERREUR : l'AWS CLI est absente du PATH." >&2
  exit 1
fi

explication_acces() {
  cat >&2 << EOF

L'accès au modèle doit être activé À LA MAIN dans le compte AWS, en ${region} et dans chaque
région de destination du profil d'inférence (console Amazon Bedrock, « Model access » / accès aux
modèles : demander l'accès au modèle Claude Haiku d'Anthropic). Terraform ne le fait pas.
Vérifiez aussi que l'identifiant du modèle et celui du profil ci-dessus sont ceux de votre compte,
puis reportez-les dans terraform/variables.tf (modele_bedrock, profil_inference_bedrock) et dans
la liste regions_profil_inference de terraform/argumentaire.tf.
EOF
}

echo "== 1/3 Le modèle ${modele} est disponible en ${region}"
if ! aws bedrock get-foundation-model --region "$region" --model-identifier "$modele" \
  --query 'modelDetails.modelId' --output text; then
  echo "ERREUR : modèle ${modele} introuvable en ${region}." >&2
  explication_acces
  exit 1
fi

echo "== 2/3 Le profil d'inférence ${profil} existe, avec ses régions de destination"
if ! aws bedrock get-inference-profile --region "$region" --inference-profile-identifier "$profil" \
  --query 'models[].modelArn' --output text; then
  echo "ERREUR : profil d'inférence ${profil} introuvable en ${region}." >&2
  explication_acces
  exit 1
fi
echo "Les régions ci-dessus doivent toutes figurer dans regions_profil_inference (terraform/argumentaire.tf)."

echo "== 3/3 Appel d'invocation minimal"
corps='{"anthropic_version":"bedrock-2023-05-31","max_tokens":10,"messages":[{"role":"user","content":[{"type":"text","text":"Réponds : ok"}]}]}'
sortie="$(mktemp -p . sortie-bedrock.XXXXXX)"
trap 'rm -f "$sortie"' EXIT
if ! aws bedrock-runtime invoke-model --region "$region" --model-id "$profil" \
  --content-type application/json --accept application/json \
  --cli-binary-format raw-in-base64-out --body "$corps" "$sortie" > /dev/null; then
  echo "ERREUR : l'invocation de ${profil} a échoué." >&2
  explication_acces
  exit 1
fi

echo "Prérequis Bedrock vérifiés : terraform apply peut être lancé (après relecture du plan)."
