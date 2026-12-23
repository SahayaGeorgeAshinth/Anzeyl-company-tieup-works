# Route 53 holds DNS so the bare domain can point at CloudFront.
# Registration stays with the current registrar: only the nameservers change (see the deploy guide).
resource "aws_route53_zone" "site" {
  name = var.domain
}

resource "aws_acm_certificate" "site" {
  provider                  = aws.use1
  domain_name               = var.domain
  subject_alternative_names = ["www.${var.domain}"]
  validation_method         = "DNS"
  lifecycle { create_before_destroy = true }
}

resource "aws_route53_record" "cert" {
  for_each        = { for o in aws_acm_certificate.site.domain_validation_options : o.domain_name => o }
  zone_id         = aws_route53_zone.site.zone_id
  name            = each.value.resource_record_name
  type            = each.value.resource_record_type
  records         = [each.value.resource_record_value]
  ttl             = 300
  allow_overwrite = true
}

resource "aws_acm_certificate_validation" "site" {
  provider                = aws.use1
  certificate_arn         = aws_acm_certificate.site.arn
  validation_record_fqdns = [for r in aws_route53_record.cert : r.fqdn]
}

resource "aws_route53_record" "apex" {
  for_each = toset(["A", "AAAA"])
  zone_id  = aws_route53_zone.site.zone_id
  name     = var.domain
  type     = each.key
  alias {
    name                   = aws_cloudfront_distribution.site.domain_name
    zone_id                = aws_cloudfront_distribution.site.hosted_zone_id
    evaluate_target_health = false
  }
}

resource "aws_route53_record" "www" {
  for_each = toset(["A", "AAAA"])
  zone_id  = aws_route53_zone.site.zone_id
  name     = "www.${var.domain}"
  type     = each.key
  alias {
    name                   = aws_cloudfront_distribution.site.domain_name
    zone_id                = aws_cloudfront_distribution.site.hosted_zone_id
    evaluate_target_health = false
  }
}

resource "aws_route53_record" "origin" {
  count   = local.use_hostinger ? 1 : 0
  zone_id = aws_route53_zone.site.zone_id
  name    = local.origin_host
  type    = "A"
  ttl     = 300
  records = [var.hostinger_ip]
}

resource "aws_route53_record" "extra" {
  for_each = { for r in var.extra_dns_records : "${r.name}-${r.type}" => r }
  zone_id  = aws_route53_zone.site.zone_id
  name     = each.value.name == "" ? var.domain : "${each.value.name}.${var.domain}"
  type     = each.value.type
  ttl      = each.value.ttl
  # Route 53 takes at most 255 characters in one quoted string, and a 2048-bit DKIM key is longer. A closing and an
  # opening quote every 255 characters splits it; mail servers read the parts as one value.
  records = [for r in each.value.records : each.value.type == "TXT" ? join("\"\"", regexall(".{1,255}", r)) : r]
}
