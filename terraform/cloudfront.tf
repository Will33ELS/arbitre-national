locals {
  domaine_api              = replace(aws_apigatewayv2_api.api.api_endpoint, "https://", "")
  domaine_api_argumentaire = replace(aws_apigatewayv2_api.argumentaire.api_endpoint, "https://", "")
}

resource "aws_cloudfront_origin_access_control" "site" {
  name                              = "${var.nom_projet}-site"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

# Site statique : cache court pour que les mises à jour apparaissent sans invalidation manuelle.
resource "aws_cloudfront_cache_policy" "site" {
  name        = "${var.nom_projet}-site"
  min_ttl     = 0
  default_ttl = 300
  max_ttl     = 3600

  parameters_in_cache_key_and_forwarded_to_origin {
    enable_accept_encoding_gzip   = true
    enable_accept_encoding_brotli = true

    cookies_config {
      cookie_behavior = "none"
    }
    headers_config {
      header_behavior = "none"
    }
    query_strings_config {
      query_string_behavior = "none"
    }
  }
}

# /api/resultats et /api/* : jamais en cache (durée de vie nulle).
data "aws_cloudfront_cache_policy" "sans_cache" {
  name = "Managed-CachingDisabled"
}

# /api/argumentaire : 60 s au plus, X-Api-Version dans la clé de cache.
resource "aws_cloudfront_cache_policy" "argumentaire" {
  name        = "${var.nom_projet}-argumentaire"
  min_ttl     = 0
  default_ttl = 60
  max_ttl     = 60

  parameters_in_cache_key_and_forwarded_to_origin {
    enable_accept_encoding_gzip = true

    cookies_config {
      cookie_behavior = "none"
    }
    headers_config {
      header_behavior = "whitelist"
      headers {
        items = ["X-Api-Version"]
      }
    }
    query_strings_config {
      query_string_behavior = "none"
    }
  }
}

# Transmet les chaînes de requête et X-Api-Version à l'origine, pas Host.
resource "aws_cloudfront_origin_request_policy" "api" {
  name = "${var.nom_projet}-api"

  cookies_config {
    cookie_behavior = "none"
  }
  headers_config {
    header_behavior = "whitelist"
    headers {
      items = ["X-Api-Version"]
    }
  }
  query_strings_config {
    query_string_behavior = "all"
  }
}

# /api/argumentaire : transmet X-Api-Version à l'origine d'eu-west-1, sans chaîne de requête
# (une valeur distincte ne contourne pas le cache) et sans Host.
resource "aws_cloudfront_origin_request_policy" "argumentaire" {
  name = "${var.nom_projet}-argumentaire"

  cookies_config {
    cookie_behavior = "none"
  }
  headers_config {
    header_behavior = "whitelist"
    headers {
      items = ["X-Api-Version"]
    }
  }
  query_strings_config {
    query_string_behavior = "none"
  }
}

# /api/argumentaire/regeneration : transmet aussi la clé d'administration, jamais mise en cache.
resource "aws_cloudfront_origin_request_policy" "regeneration" {
  name = "${var.nom_projet}-regeneration"

  cookies_config {
    cookie_behavior = "none"
  }
  headers_config {
    header_behavior = "whitelist"
    headers {
      items = ["X-Api-Version", "X-Cle-Administration"]
    }
  }
  query_strings_config {
    query_string_behavior = "none"
  }
}

resource "aws_cloudfront_response_headers_policy" "securite" {
  name = "${var.nom_projet}-securite"

  security_headers_config {
    strict_transport_security {
      access_control_max_age_sec = 31536000
      include_subdomains         = true
      override                   = true
    }
    content_type_options {
      override = true
    }
    frame_options {
      frame_option = "DENY"
      override     = true
    }
    content_security_policy {
      content_security_policy = "default-src 'self'"
      override                = true
    }
    referrer_policy {
      referrer_policy = "same-origin"
      override        = true
    }
  }
}

resource "aws_cloudfront_distribution" "site" {
  enabled             = true
  comment             = "${var.nom_projet} : site et API"
  default_root_object = "index.html"
  is_ipv6_enabled     = true
  http_version        = "http2and3"
  price_class         = "PriceClass_100"

  origin {
    origin_id                = "site"
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.site.id
  }

  origin {
    origin_id   = "api"
    domain_name = local.domaine_api
    origin_path = "/${aws_apigatewayv2_stage.prod.name}"

    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "https-only"
      origin_ssl_protocols   = ["TLSv1.2"]
    }
  }

  origin {
    origin_id   = "argumentaire"
    domain_name = local.domaine_api_argumentaire
    origin_path = "/${aws_apigatewayv2_stage.argumentaire.name}"

    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "https-only"
      origin_ssl_protocols   = ["TLSv1.2"]
    }
  }

  default_cache_behavior {
    target_origin_id           = "site"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD", "OPTIONS"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = aws_cloudfront_cache_policy.site.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.securite.id
  }

  # Les comportements d'API sont évalués dans l'ordre : chemins exacts avant /api/*.
  ordered_cache_behavior {
    path_pattern               = "/api/resultats"
    target_origin_id           = "api"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD", "OPTIONS"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = data.aws_cloudfront_cache_policy.sans_cache.id
    origin_request_policy_id   = aws_cloudfront_origin_request_policy.api.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.securite.id
  }

  # La régénération d'abord : POST impose le jeu complet des 7 méthodes ; l'API d'eu-west-1 ne
  # déclare que POST /api/argumentaire/regeneration (et GET /api/argumentaire) et exige la clé.
  ordered_cache_behavior {
    path_pattern               = "/api/argumentaire/regeneration"
    target_origin_id           = "argumentaire"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = data.aws_cloudfront_cache_policy.sans_cache.id
    origin_request_policy_id   = aws_cloudfront_origin_request_policy.regeneration.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.securite.id
  }

  # Lecture : motif exact réorienté vers l'origine d'eu-west-1 (cache de 60 s, sans requête).
  ordered_cache_behavior {
    path_pattern               = "/api/argumentaire"
    target_origin_id           = "argumentaire"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD", "OPTIONS"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = aws_cloudfront_cache_policy.argumentaire.id
    origin_request_policy_id   = aws_cloudfront_origin_request_policy.argumentaire.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.securite.id
  }

  # CloudFront n'accepte que les jeux de méthodes {GET,HEAD}, {GET,HEAD,OPTIONS} ou les 7 méthodes :
  # POST impose donc le jeu complet ; API Gateway ne déclare que POST /api/votes pour l'écriture.
  ordered_cache_behavior {
    path_pattern               = "/api/*"
    target_origin_id           = "api"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = data.aws_cloudfront_cache_policy.sans_cache.id
    origin_request_policy_id   = aws_cloudfront_origin_request_policy.api.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.securite.id
  }

  # Les erreurs 503 (argumentaire indisponible) ne sont jamais mises en cache ; le corps de la
  # réponse n'est pas remplacé.
  custom_error_response {
    error_code            = 503
    error_caching_min_ttl = 0
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  aliases = local.domaine_actif ? [var.nom_domaine] : []

  viewer_certificate {
    cloudfront_default_certificate = local.domaine_actif ? null : true
    acm_certificate_arn            = local.domaine_actif ? aws_acm_certificate_validation.site[0].certificate_arn : null
    ssl_support_method             = local.domaine_actif ? "sni-only" : null
    minimum_protocol_version       = local.domaine_actif ? "TLSv1.2_2021" : null
  }
}
