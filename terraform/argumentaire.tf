# u3-argumentaire : argumentaire IA neutre, entièrement en eu-west-1 (fournisseur `aws.ouest`).
locals {
  nom_lambda_argumentaire = "${var.nom_projet}-argumentaire"
  # Régions de destination du profil d'inférence UE du modèle ; à confirmer avec
  # scripts/verifier-bedrock.sh avant le déploiement.
  regions_profil_inference = ["eu-west-1", "eu-west-3", "eu-central-1", "eu-north-1", "eu-south-1", "eu-south-2"]
}

data "archive_file" "argumentaire" {
  type        = "zip"
  source_dir  = "${path.module}/../dist/argumentaire"
  output_path = "${path.module}/../dist/argumentaire.zip"
}

# --- Cache et verrou : une ligne `argumentaire` et une ligne `verrou` ---------------------------

resource "aws_dynamodb_table" "argumentaire" {
  provider     = aws.ouest
  name         = "${var.nom_projet}-argumentaire"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "cle"

  attribute {
    name = "cle"
    type = "S"
  }

  point_in_time_recovery {
    enabled = true
  }

  # Chiffrement au repos par la clé détenue par AWS (par défaut) : pas de clé KMS gérée à créer ni à autoriser.
}

# --- Journaux : conservés 14 jours --------------------------------------------------------------

resource "aws_cloudwatch_log_group" "argumentaire" {
  provider          = aws.ouest
  name              = "/aws/lambda/${local.nom_lambda_argumentaire}"
  retention_in_days = var.retention_journaux_jours
}

resource "aws_cloudwatch_log_group" "acces_api_argumentaire" {
  provider          = aws.ouest
  name              = "/aws/apigateway/${var.nom_projet}-argumentaire-acces"
  retention_in_days = var.retention_journaux_jours
}

# --- Rôle : Bedrock InvokeModel, quatre actions DynamoDB, journaux de la fonction ---------------

resource "aws_iam_role" "argumentaire" {
  name               = "${local.nom_lambda_argumentaire}-role"
  assume_role_policy = data.aws_iam_policy_document.assume_lambda.json
}

data "aws_iam_policy_document" "argumentaire" {
  # Le profil d'inférence appelé, puis le modèle de base dans les régions de destination du profil.
  statement {
    actions = ["bedrock:InvokeModel"]
    resources = concat(
      ["arn:aws:bedrock:${var.region_argumentaire}:${data.aws_caller_identity.courant.account_id}:inference-profile/${var.profil_inference_bedrock}"],
      [for region in local.regions_profil_inference : "arn:aws:bedrock:${region}::foundation-model/${var.modele_bedrock}"],
    )
  }

  statement {
    actions   = ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:DeleteItem"]
    resources = [aws_dynamodb_table.argumentaire.arn]
  }

  statement {
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.argumentaire.arn}:*"]
  }
}

resource "aws_iam_role_policy" "argumentaire" {
  name   = "${local.nom_lambda_argumentaire}-politique"
  role   = aws_iam_role.argumentaire.id
  policy = data.aws_iam_policy_document.argumentaire.json
}

# --- Fonction -----------------------------------------------------------------------------------

resource "aws_lambda_function" "argumentaire" {
  provider         = aws.ouest
  function_name    = local.nom_lambda_argumentaire
  role             = aws_iam_role.argumentaire.arn
  runtime          = "nodejs22.x"
  handler          = "index.handler"
  memory_size      = 256
  timeout          = 25
  filename         = data.archive_file.argumentaire.output_path
  source_code_hash = data.archive_file.argumentaire.output_base64sha256

  environment {
    variables = {
      TABLE_ARGUMENTAIRE       = aws_dynamodb_table.argumentaire.name
      PROFIL_INFERENCE_BEDROCK = var.profil_inference_bedrock
      CLE_ADMINISTRATION       = var.cle_administration
    }
  }

  depends_on = [aws_cloudwatch_log_group.argumentaire, aws_iam_role_policy.argumentaire]
}

# --- API HTTP d'eu-west-1 -----------------------------------------------------------------------

resource "aws_apigatewayv2_api" "argumentaire" {
  provider      = aws.ouest
  name          = "${var.nom_projet}-argumentaire-api"
  protocol_type = "HTTP"
}

resource "aws_apigatewayv2_integration" "argumentaire" {
  provider               = aws.ouest
  api_id                 = aws_apigatewayv2_api.argumentaire.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.argumentaire.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "argumentaire_lecture" {
  provider  = aws.ouest
  api_id    = aws_apigatewayv2_api.argumentaire.id
  route_key = "GET /api/argumentaire"
  target    = "integrations/${aws_apigatewayv2_integration.argumentaire.id}"
}

resource "aws_apigatewayv2_route" "argumentaire_regeneration" {
  provider  = aws.ouest
  api_id    = aws_apigatewayv2_api.argumentaire.id
  route_key = "POST /api/argumentaire/regeneration"
  target    = "integrations/${aws_apigatewayv2_integration.argumentaire.id}"
}

# La limitation propre à une route se pose sur l'étape de la même API : 1 req/s sur la route
# d'administration (débit et pointe).
resource "aws_apigatewayv2_stage" "argumentaire" {
  provider    = aws.ouest
  api_id      = aws_apigatewayv2_api.argumentaire.id
  name        = var.nom_stage_api
  auto_deploy = true

  # Les route_settings désignent les routes par leur clé : elles doivent exister avant l'étape.
  depends_on = [aws_apigatewayv2_route.argumentaire_lecture, aws_apigatewayv2_route.argumentaire_regeneration]

  route_settings {
    route_key              = "POST /api/argumentaire/regeneration"
    throttling_rate_limit  = 1
    throttling_burst_limit = 1
  }

  # Journaux d'accès sans adresse IP ni agent utilisateur (NFR4.5).
  access_log_settings {
    destination_arn = aws_cloudwatch_log_group.acces_api_argumentaire.arn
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

resource "aws_lambda_permission" "argumentaire" {
  provider      = aws.ouest
  statement_id  = "AutoriserApiGatewayArgumentaire"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.argumentaire.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.argumentaire.execution_arn}/*/*"
}
