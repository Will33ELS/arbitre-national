data "aws_caller_identity" "courant" {}

locals {
  types_mime = {
    html = "text/html; charset=utf-8"
    js   = "text/javascript; charset=utf-8"
    css  = "text/css; charset=utf-8"
    json = "application/json"
  }
  fichiers_site = fileset("${path.module}/../dist/site", "**")
}

# Bucket privé : lu par CloudFront seulement (contrôle d'accès à l'origine).
resource "aws_s3_bucket" "site" {
  bucket = "${var.nom_projet}-site-${data.aws_caller_identity.courant.account_id}"
}

resource "aws_s3_bucket_public_access_block" "site" {
  bucket                  = aws_s3_bucket.site.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "site" {
  bucket = aws_s3_bucket.site.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

data "aws_iam_policy_document" "site" {
  statement {
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.site.arn}/*"]

    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"
      values   = [aws_cloudfront_distribution.site.arn]
    }
  }
}

resource "aws_s3_bucket_policy" "site" {
  bucket = aws_s3_bucket.site.id
  policy = data.aws_iam_policy_document.site.json

  depends_on = [aws_s3_bucket_public_access_block.site]
}

# Fichiers du site construits dans dist/site par scripts/build.sh.
resource "aws_s3_object" "site" {
  for_each = local.fichiers_site

  bucket       = aws_s3_bucket.site.id
  key          = each.value
  source       = "${path.module}/../dist/site/${each.value}"
  etag         = filemd5("${path.module}/../dist/site/${each.value}")
  content_type = lookup(local.types_mime, reverse(split(".", each.value))[0], "application/octet-stream")
}
