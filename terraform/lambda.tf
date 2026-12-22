locals {
  nom_lambda_vote      = "${var.nom_projet}-vote"
  nom_lambda_resultats = "${var.nom_projet}-resultats"
}

data "archive_file" "vote" {
  type        = "zip"
  source_dir  = "${path.module}/../dist/vote"
  output_path = "${path.module}/../dist/vote.zip"
}

data "archive_file" "resultats" {
  type        = "zip"
  source_dir  = "${path.module}/../dist/resultats"
  output_path = "${path.module}/../dist/resultats.zip"
}

data "aws_iam_policy_document" "assume_lambda" {
  statement {
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

# --- Journaux : un groupe par fonction, conservé 14 jours --------------------------------------

resource "aws_cloudwatch_log_group" "vote" {
  name              = "/aws/lambda/${local.nom_lambda_vote}"
  retention_in_days = var.retention_journaux_jours
}

resource "aws_cloudwatch_log_group" "resultats" {
  name              = "/aws/lambda/${local.nom_lambda_resultats}"
  retention_in_days = var.retention_journaux_jours
}

# --- Lambda de vote : UpdateItem seulement ------------------------------------------------------

resource "aws_iam_role" "vote" {
  name               = "${local.nom_lambda_vote}-role"
  assume_role_policy = data.aws_iam_policy_document.assume_lambda.json
}

data "aws_iam_policy_document" "vote" {
  statement {
    actions   = ["dynamodb:UpdateItem"]
    resources = [aws_dynamodb_table.resultats.arn]
  }

  statement {
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.vote.arn}:*"]
  }
}

resource "aws_iam_role_policy" "vote" {
  name   = "${local.nom_lambda_vote}-politique"
  role   = aws_iam_role.vote.id
  policy = data.aws_iam_policy_document.vote.json
}

resource "aws_lambda_function" "vote" {
  function_name    = local.nom_lambda_vote
  role             = aws_iam_role.vote.arn
  runtime          = "nodejs22.x"
  handler          = "index.handler"
  memory_size      = 256
  timeout          = 5
  filename         = data.archive_file.vote.output_path
  source_code_hash = data.archive_file.vote.output_base64sha256

  environment {
    variables = {
      TABLE_RESULTATS = aws_dynamodb_table.resultats.name
    }
  }

  depends_on = [aws_cloudwatch_log_group.vote, aws_iam_role_policy.vote]
}

# --- Lambda de résultats : Scan seulement -------------------------------------------------------

resource "aws_iam_role" "resultats" {
  name               = "${local.nom_lambda_resultats}-role"
  assume_role_policy = data.aws_iam_policy_document.assume_lambda.json
}

data "aws_iam_policy_document" "resultats" {
  statement {
    actions   = ["dynamodb:Scan"]
    resources = [aws_dynamodb_table.resultats.arn]
  }

  statement {
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.resultats.arn}:*"]
  }
}

resource "aws_iam_role_policy" "resultats" {
  name   = "${local.nom_lambda_resultats}-politique"
  role   = aws_iam_role.resultats.id
  policy = data.aws_iam_policy_document.resultats.json
}

resource "aws_lambda_function" "resultats" {
  function_name    = local.nom_lambda_resultats
  role             = aws_iam_role.resultats.arn
  runtime          = "nodejs22.x"
  handler          = "index.handler"
  memory_size      = 256
  timeout          = 5
  filename         = data.archive_file.resultats.output_path
  source_code_hash = data.archive_file.resultats.output_base64sha256

  environment {
    variables = {
      TABLE_RESULTATS = aws_dynamodb_table.resultats.name
    }
  }

  depends_on = [aws_cloudwatch_log_group.resultats, aws_iam_role_policy.resultats]
}
