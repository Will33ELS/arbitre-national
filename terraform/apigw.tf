# API HTTP publique. L'étape s'appelle `prod` (et non `$default`) : l'URL d'appel contient /prod,
# donc l'origine CloudFront de l'API porte le chemin d'origine /prod. u4-durcissement pose la
# limite de débit sur cette étape.
resource "aws_apigatewayv2_api" "api" {
  name          = "${var.nom_projet}-api"
  protocol_type = "HTTP"
}

resource "aws_apigatewayv2_integration" "vote" {
  api_id                 = aws_apigatewayv2_api.api.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.vote.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_integration" "resultats" {
  api_id                 = aws_apigatewayv2_api.api.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.resultats.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "vote" {
  api_id    = aws_apigatewayv2_api.api.id
  route_key = "POST /api/votes"
  target    = "integrations/${aws_apigatewayv2_integration.vote.id}"
}

resource "aws_apigatewayv2_route" "resultats" {
  api_id    = aws_apigatewayv2_api.api.id
  route_key = "GET /api/resultats"
  target    = "integrations/${aws_apigatewayv2_integration.resultats.id}"
}

# Journaux d'accès sans adresse IP ni agent utilisateur (NFR4.5).
resource "aws_cloudwatch_log_group" "acces_api" {
  name              = "/aws/apigateway/${var.nom_projet}-acces"
  retention_in_days = var.retention_journaux_jours
}

resource "aws_apigatewayv2_stage" "prod" {
  api_id      = aws_apigatewayv2_api.api.id
  name        = var.nom_stage_api
  auto_deploy = true

  # Les route_settings désignent les routes par leur clé : elles doivent exister avant l'étape.
  depends_on = [aws_apigatewayv2_route.vote, aws_apigatewayv2_route.resultats]

  # Limite de débit globale du vote (NFR3.1) ; la clé est exactement celle de la route.
  route_settings {
    route_key              = "POST /api/votes"
    throttling_rate_limit  = var.limite_votes_debit
    throttling_burst_limit = var.limite_votes_pointe
  }

  access_log_settings {
    destination_arn = aws_cloudwatch_log_group.acces_api.arn
    format = jsonencode({
      requestId       = "$context.requestId"
      requestTime     = "$context.requestTime"
      routeKey        = "$context.routeKey"
      status          = "$context.status"
      responseLatency = "$context.responseLatency"
      integrationErr  = "$context.integrationErrorMessage"
    })
  }
}

resource "aws_lambda_permission" "vote" {
  statement_id  = "AutoriserApiGatewayVote"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.vote.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.api.execution_arn}/*/*"
}

resource "aws_lambda_permission" "resultats" {
  statement_id  = "AutoriserApiGatewayResultats"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.resultats.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.api.execution_arn}/*/*"
}
