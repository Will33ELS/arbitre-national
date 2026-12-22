#!/usr/bin/env bash
# Test de fumée après déploiement (NFR8.10), à lancer À LA MAIN après le déploiement (apply) :
#
#   bash scripts/test-fumee.sh <URL CloudFront>      (sortie Terraform, par exemple https://dxxxx.cloudfront.net)
#
# Trois contrôles, avec `curl` seul, arrêtés au premier échec (code de sortie non nul) :
#   1. POST /api/votes accepté (201). ATTENTION : c'est un VRAI vote, il compte dans les résultats
#      (exercice jetable, accepté).
#   2. GET /api/resultats répond 200.
#   3. GET /api/argumentaire répond 200, ou 503 avec le code argumentaire_indisponible.
# Le script n'utilise aucune clé d'administration et ne modifie aucune ressource AWS.
set -euo pipefail

if [ "$#" -ne 1 ]; then
  echo "Usage : bash scripts/test-fumee.sh <URL CloudFront>  (par exemple https://dxxxx.cloudfront.net)" >&2
  echo "ERREUR : l'URL CloudFront est obligatoire." >&2
  exit 2
fi

case "$1" in
  http://* | https://*) ;;
  *)
    echo "ERREUR : l'URL doit commencer par http:// ou https:// (reçu : $1)." >&2
    exit 2
    ;;
esac

# Accepte une URL avec ou sans barre finale.
base="${1%/}"

# Résultat du dernier appel : corps et code HTTP.
corps=""
code="000"

# appeler <méthode> <chemin> [corps JSON]
appeler() {
  local methode="$1" chemin="$2" donnees="${3:-}" sortie
  local args=(--silent --show-error --max-time 30 --request "$methode"
    --header "X-Api-Version: 1" --write-out $'\n%{http_code}')
  if [ -n "$donnees" ]; then
    args+=(--header "Content-Type: application/json" --data "$donnees")
  fi
  if ! sortie="$(curl "${args[@]}" "${base}${chemin}")"; then
    echo "ECHEC : ${methode} ${chemin} : curl n'a pas obtenu de réponse." >&2
    exit 1
  fi
  code="${sortie##*$'\n'}"
  corps="${sortie%$'\n'*}"
}

ok() {
  echo "OK    : $1"
}

echec() {
  echo "ECHEC : $1" >&2
  exit 1
}

echo "Test de fumée sur ${base}"

appeler POST /api/votes '{"camp":"chocolatine","codeDepartement":"75"}'
[ "$code" = "201" ] || echec "POST /api/votes attendu 201, reçu ${code}."
ok "POST /api/votes accepté (201) ; ce vote compte dans les résultats"

appeler GET /api/resultats
[ "$code" = "200" ] || echec "GET /api/resultats attendu 200, reçu ${code}."
ok "GET /api/resultats répond 200"

appeler GET /api/argumentaire
case "$code" in
  200) ok "GET /api/argumentaire répond 200" ;;
  503)
    case "$corps" in
      *argumentaire_indisponible*) ok "GET /api/argumentaire répond 503 argumentaire_indisponible (accepté)" ;;
      *) echec "GET /api/argumentaire a répondu 503 sans le code argumentaire_indisponible." ;;
    esac
    ;;
  *) echec "GET /api/argumentaire attendu 200 ou 503, reçu ${code}." ;;
esac

echo "Test de fumée réussi."
