locals {
  # Same policy as web/public/.htaccess. Each page also carries a stricter per-page script policy (sha256 hashes).
  csp = join("; ", [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https://www.googletagmanager.com https://*.google-analytics.com",
    "font-src 'self'",
    "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "upgrade-insecure-requests",
  ])
  # Without a Hostinger IP the site is AWS only: S3 is the one place pages come from.
  use_hostinger = var.hostinger_ip != ""
  managed = {
    caching_optimized = "658327ea-f89d-4fab-a63d-7e88639e58f6"
    caching_disabled  = "4135ea2d-6df8-44a3-9df3-4b5a84be39ad"
  }
}

resource "random_password" "origin_secret" {
  length  = 40
  special = false
}

resource "aws_cloudfront_origin_access_control" "s3" {
  name                              = "anzeyl-site-oac"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

# Adds index.html to folder URLs (S3 can't do that on its own) and sends www, missing slashes and doubled slashes
# to one address. Tested by web/test/infra.test.ts.
resource "aws_cloudfront_function" "rewrite" {
  name    = "anzeyl-rewrite"
  runtime = "cloudfront-js-2.0"
  publish = true
  code    = templatefile("${path.module}/functions/rewrite.js", { domain = var.domain })
}

resource "aws_cloudfront_response_headers_policy" "security" {
  name = "anzeyl-security-headers"
  security_headers_config {
    strict_transport_security {
      access_control_max_age_sec = 63072000
      include_subdomains         = true
      preload                    = true
      override                   = true
    }
    content_security_policy {
      content_security_policy = local.csp
      override                = true
    }
    content_type_options { override = true }
    frame_options {
      frame_option = "DENY"
      override     = true
    }
    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin"
      override        = true
    }
  }
  custom_headers_config {
    items {
      header   = "Permissions-Policy"
      value    = "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
      override = true
    }
    items {
      header   = "Cross-Origin-Opener-Policy"
      value    = "same-origin"
      override = true
    }
  }
  remove_headers_config {
    items { header = "Server" }
    items { header = "X-Powered-By" }
  }
}

# /api needs cookies, the query string, Origin and Content-Type, plus the visitor's IP for rate limits.
resource "aws_cloudfront_origin_request_policy" "api" {
  name = "anzeyl-api"
  cookies_config { cookie_behavior = "all" }
  query_strings_config { query_string_behavior = "all" }
  headers_config {
    header_behavior = "whitelist"
    headers { items = ["Origin", "Content-Type", "CloudFront-Viewer-Address", "User-Agent"] }
  }
}

resource "aws_cloudfront_distribution" "site" {
  enabled             = true
  is_ipv6_enabled     = true
  http_version        = "http2and3"
  comment             = local.use_hostinger ? "${var.domain}: Hostinger, S3 failover, Lambda API" : "${var.domain}: S3 and Lambda API"
  aliases             = [var.domain, "www.${var.domain}"]
  price_class         = "PriceClass_200" # includes India edge locations
  default_root_object = "index.html"

  dynamic "origin" {
    for_each = local.use_hostinger ? [local.origin_host] : []
    content {
      origin_id   = "hostinger"
      domain_name = origin.value
      custom_origin_config {
        http_port                = 80
        https_port               = 443
        origin_protocol_policy   = "https-only"
        origin_ssl_protocols     = ["TLSv1.2"]
        origin_read_timeout      = 10
        origin_keepalive_timeout = 5
      }
      # Fail over fast: one try, 3 seconds to connect.
      connection_attempts = 1
      connection_timeout  = 3
      custom_header {
        name  = "X-Origin-Verify"
        value = random_password.origin_secret.result
      }
    }
  }

  origin {
    origin_id                = "s3"
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.s3.id
  }

  origin {
    origin_id   = "api"
    domain_name = replace(replace(aws_lambda_function_url.api.function_url, "https://", ""), "/", "")
    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "https-only"
      origin_ssl_protocols   = ["TLSv1.2"]
    }
    custom_header {
      name  = "X-Origin-Verify"
      value = random_password.origin_secret.result
    }
  }

  dynamic "origin_group" {
    for_each = local.use_hostinger ? [1] : []
    content {
      origin_id = "hostinger-then-s3"
      # 403 is here because Hostinger answers it when its copy of the origin secret is wrong or missing.
      failover_criteria { status_codes = [403, 500, 502, 503, 504] }
      member { origin_id = "hostinger" }
      member { origin_id = "s3" }
    }
  }

  default_cache_behavior {
    target_origin_id           = local.use_hostinger ? "hostinger-then-s3" : "s3"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD", "OPTIONS"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = local.managed.caching_optimized
    response_headers_policy_id = aws_cloudfront_response_headers_policy.security.id
    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.rewrite.arn
    }
  }

  ordered_cache_behavior {
    path_pattern               = "/api/*"
    target_origin_id           = "api"
    viewer_protocol_policy     = "https-only"
    allowed_methods            = ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = local.managed.caching_disabled
    origin_request_policy_id   = aws_cloudfront_origin_request_policy.api.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.security.id
  }

  # Do not add a 403 mapping: it would replace the API's own 403 answers. Missing files give a 404 from S3
  # because the bucket policy lets CloudFront list the bucket (s3.tf).
  custom_error_response {
    error_code            = 404
    response_code         = 404
    response_page_path    = "/404.html"
    error_caching_min_ttl = 60
  }

  restrictions {
    geo_restriction { restriction_type = "none" }
  }

  viewer_certificate {
    acm_certificate_arn      = aws_acm_certificate_validation.site.certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }
}
