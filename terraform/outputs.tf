# Sorties du socle (contrat C4) lues par u2-carte, u3-argumentaire et u4-durcissement.

output "api_id" {
  description = "Identifiant de l'API Gateway où les autres unités ajoutent leurs routes et limites."
  value       = aws_apigatewayv2_api.api.id
}

output "table_resultats" {
  description = "Nom de la table DynamoDB des compteurs."
  value       = aws_dynamodb_table.resultats.name
}

output "bucket_site" {
  description = "Bucket S3 du site statique."
  value       = aws_s3_bucket.site.bucket
}

output "distribution_cloudfront" {
  description = "Nom de domaine de la distribution CloudFront du site et de l'API."
  value       = aws_cloudfront_distribution.site.domain_name
}

output "url_site" {
  description = "URL publique du site : le domaine personnalisé s'il est configuré, sinon l'URL CloudFront."
  value       = "https://${local.domaine_actif ? var.nom_domaine : aws_cloudfront_distribution.site.domain_name}"
}

output "nom_stage_api" {
  description = "Nom de l'étape API Gateway où u4 pose la limite de débit."
  value       = aws_apigatewayv2_stage.prod.name
}

output "noms_lambdas" {
  description = "Noms des fonctions Lambda dont u4 configure les journaux."
  value       = [aws_lambda_function.vote.function_name, aws_lambda_function.resultats.function_name]
}

# --- Sorties de u3-argumentaire (seconde API en eu-west-1) --------------------------------------

output "api_argumentaire_id" {
  description = "Identifiant de l'API Gateway d'eu-west-1 portant l'argumentaire."
  value       = aws_apigatewayv2_api.argumentaire.id
}

output "api_argumentaire_url" {
  description = "URL d'appel de l'API de l'argumentaire (point d'entrée direct, sans CloudFront)."
  value       = aws_apigatewayv2_stage.argumentaire.invoke_url
}

output "nom_stage_api_argumentaire" {
  description = "Nom de l'étape de l'API de l'argumentaire où u4 pose sa limite de débit."
  value       = aws_apigatewayv2_stage.argumentaire.name
}

output "nom_lambda_argumentaire" {
  description = "Nom de la fonction Lambda de l'argumentaire (eu-west-1)."
  value       = aws_lambda_function.argumentaire.function_name
}

output "table_argumentaire_eu_west_1" {
  description = "Nom de la table DynamoDB de l'argumentaire (eu-west-1)."
  value       = aws_dynamodb_table.argumentaire.name
}
