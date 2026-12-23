# Leads, student accounts, scores and the owner leads dashboard. Pages can come from elsewhere (see cloudfront.tf);
# the enquiry form and student login always run here.
resource "aws_dynamodb_table" "main" {
  name         = "anzeyl-site"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "pk"
  range_key    = "sk"
  attribute {
    name = "pk"
    type = "S"
  }
  attribute {
    name = "sk"
    type = "S"
  }
  attribute {
    name = "gsi1pk"
    type = "S"
  }
  attribute {
    name = "gsi1sk"
    type = "S"
  }
  global_secondary_index {
    name            = "gsi1"
    projection_type = "ALL"
    key_schema {
      attribute_name = "gsi1pk"
      key_type       = "HASH"
    }
    key_schema {
      attribute_name = "gsi1sk"
      key_type       = "RANGE"
    }
  }
  ttl {
    attribute_name = "ttl"
    enabled        = true
  }
  point_in_time_recovery { enabled = true }
  server_side_encryption { enabled = true }
  deletion_protection_enabled = true
}

resource "random_password" "ip_salt" {
  length  = 32
  special = false
}

resource "aws_cloudwatch_log_group" "api" {
  name              = "/aws/lambda/anzeyl-api"
  retention_in_days = 30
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

resource "aws_iam_role" "api" {
  name               = "anzeyl-api"
  assume_role_policy = data.aws_iam_policy_document.assume_lambda.json
}

data "aws_iam_policy_document" "api" {
  statement {
    sid       = "Table"
    actions   = ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:DeleteItem", "dynamodb:Query"]
    resources = [aws_dynamodb_table.main.arn, "${aws_dynamodb_table.main.arn}/index/gsi1"]
  }
  statement {
    sid       = "Mail"
    actions   = ["ses:SendEmail"]
    resources = concat([aws_sesv2_email_identity.domain.arn], [for i in aws_sesv2_email_identity.inbox : i.arn])
    condition {
      test     = "StringEquals"
      variable = "ses:FromAddress"
      values   = [local.mail_from]
    }
  }
  statement {
    sid       = "Logs"
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.api.arn}:*"]
  }
}

resource "aws_iam_role_policy" "api" {
  role   = aws_iam_role.api.id
  policy = data.aws_iam_policy_document.api.json
}

resource "aws_lambda_function" "api" {
  function_name = "anzeyl-api"
  role          = aws_iam_role.api.arn
  runtime       = "nodejs22.x"
  architectures = ["arm64"]
  handler       = "index.handler"
  filename      = var.lambda_zip
  # Processor speed grows with memory. Password hashing is slow at 256 MB, and slow logins hold up enquiries.
  memory_size                    = 1024
  timeout                        = 10
  reserved_concurrent_executions = var.lambda_reserved_concurrency
  logging_config {
    log_format = "Text"
    log_group  = aws_cloudwatch_log_group.api.name
  }
  environment {
    variables = {
      TABLE_NAME       = aws_dynamodb_table.main.name
      MAIL_FROM        = local.mail_from
      LEAD_TO          = join(",", var.lead_to_emails)
      LEAD_TO_STUDENTS = join(",", var.lead_to_students_emails)
      CONFIRM_EMAILS   = var.confirm_emails ? "1" : ""
      CONTACT_PHONE    = var.contact_phone
      CONTACT_EMAIL    = var.contact_email
      ADMIN_EMAILS     = join(",", var.admin_emails)
      ALLOWED_ORIGINS  = "https://${var.domain},https://www.${var.domain}"
      ORIGIN_SECRET    = random_password.origin_secret.result
      IP_SALT          = random_password.ip_salt.result
      SITE_NAME        = "Anzeyl Solutions"
    }
  }
  # GitHub Actions ships new code after the first apply; don't roll it back on later applies.
  lifecycle { ignore_changes = [filename, source_code_hash] }
}

resource "aws_lambda_function_url" "api" {
  function_name      = aws_lambda_function.api.function_name
  authorization_type = "NONE" # CloudFront adds X-Origin-Verify; the function refuses calls without it.
}

# Email: verify the domain in SES (DKIM records go into Route 53 automatically).
resource "aws_sesv2_email_identity" "domain" {
  email_identity = var.domain
}

resource "aws_route53_record" "ses_dkim" {
  count   = 3
  zone_id = aws_route53_zone.site.zone_id
  name    = "${aws_sesv2_email_identity.domain.dkim_signing_attributes[0].tokens[count.index]}._domainkey.${var.domain}"
  type    = "CNAME"
  ttl     = 600
  records = ["${aws_sesv2_email_identity.domain.dkim_signing_attributes[0].tokens[count.index]}.dkim.amazonses.com"]
}

# While SES is in its sandbox it only sends to verified addresses. This verifies the lead inboxes, and the owners'
# addresses because opening /admin/ needs an emailed password link. Each inbox gets a mail from AWS to confirm.
resource "aws_sesv2_email_identity" "inbox" {
  for_each       = toset([for e in concat(var.lead_to_emails, var.lead_to_students_emails, var.admin_emails) : lower(e)])
  email_identity = each.value
}
