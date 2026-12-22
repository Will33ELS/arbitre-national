# Domaine personnalisé facultatif (production) : certificat ACM, validation DNS et alias Route 53.
# Sans `nom_domaine`, rien de ce fichier n'est créé et le site reste sur l'URL CloudFront.

locals {
  domaine_actif = var.nom_domaine != "" && var.id_zone_route53 != ""
}

# Le certificat d'une distribution CloudFront doit être créé en us-east-1.
resource "aws_acm_certificate" "site" {
  count    = local.domaine_actif ? 1 : 0
  provider = aws.virginie

  domain_name       = var.nom_domaine
  validation_method = "DNS"

  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_route53_record" "validation_certificat" {
  for_each = local.domaine_actif ? {
    for option in aws_acm_certificate.site[0].domain_validation_options : option.domain_name => {
      nom    = option.resource_record_name
      type   = option.resource_record_type
      valeur = option.resource_record_value
    }
  } : {}

  zone_id         = var.id_zone_route53
  name            = each.value.nom
  type            = each.value.type
  records         = [each.value.valeur]
  ttl             = 60
  allow_overwrite = true
}

resource "aws_acm_certificate_validation" "site" {
  count    = local.domaine_actif ? 1 : 0
  provider = aws.virginie

  certificate_arn         = aws_acm_certificate.site[0].arn
  validation_record_fqdns = [for enregistrement in aws_route53_record.validation_certificat : enregistrement.fqdn]
}

resource "aws_route53_record" "site" {
  for_each = local.domaine_actif ? toset(["A", "AAAA"]) : toset([])

  zone_id = var.id_zone_route53
  name    = var.nom_domaine
  type    = each.value

  alias {
    name                   = aws_cloudfront_distribution.site.domain_name
    zone_id                = aws_cloudfront_distribution.site.hosted_zone_id
    evaluate_target_health = false
  }
}
