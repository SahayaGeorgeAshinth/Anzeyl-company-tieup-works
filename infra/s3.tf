# Failover copy of the site. Private: only this CloudFront distribution can read it.
resource "aws_s3_bucket" "failover" {
  bucket_prefix = "anzeyl-site-failover-"
}

resource "aws_s3_bucket_public_access_block" "failover" {
  bucket                  = aws_s3_bucket.failover.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_ownership_controls" "failover" {
  bucket = aws_s3_bucket.failover.id
  rule { object_ownership = "BucketOwnerEnforced" }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "failover" {
  bucket = aws_s3_bucket.failover.id
  rule {
    apply_server_side_encryption_by_default { sse_algorithm = "AES256" }
  }
}

resource "aws_s3_bucket_versioning" "failover" {
  bucket = aws_s3_bucket.failover.id
  versioning_configuration { status = "Enabled" }
}

# Keep old versions for 30 days so a bad deploy can be rolled back, then let them expire.
resource "aws_s3_bucket_lifecycle_configuration" "failover" {
  bucket = aws_s3_bucket.failover.id
  rule {
    id     = "expire-old-versions"
    status = "Enabled"
    filter {}
    noncurrent_version_expiration { noncurrent_days = 30 }
  }
}

data "aws_iam_policy_document" "failover" {
  statement {
    sid       = "CloudFrontRead"
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.failover.arn}/*"]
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
  statement {
    sid       = "DenyInsecureTransport"
    effect    = "Deny"
    actions   = ["s3:*"]
    resources = [aws_s3_bucket.failover.arn, "${aws_s3_bucket.failover.arn}/*"]
    principals {
      type        = "*"
      identifiers = ["*"]
    }
    condition {
      test     = "Bool"
      variable = "aws:SecureTransport"
      values   = ["false"]
    }
  }
}

resource "aws_s3_bucket_policy" "failover" {
  bucket = aws_s3_bucket.failover.id
  policy = data.aws_iam_policy_document.failover.json
}
