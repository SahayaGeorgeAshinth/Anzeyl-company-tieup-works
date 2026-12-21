output "nameservers" {
  description = "Set these four as the domain's nameservers at the registrar."
  value       = aws_route53_zone.site.name_servers
}
output "cloudfront_domain" {
  value = aws_cloudfront_distribution.site.domain_name
}
output "cloudfront_distribution_id" {
  description = "GitHub repository variable CLOUDFRONT_DISTRIBUTION_ID"
  value       = aws_cloudfront_distribution.site.id
}
output "failover_bucket" {
  description = "GitHub repository variable S3_BUCKET"
  value       = aws_s3_bucket.failover.bucket
}
output "deploy_role_arn" {
  description = "GitHub repository variable AWS_DEPLOY_ROLE_ARN"
  value       = aws_iam_role.deploy.arn
}
output "api_function_name" {
  description = "GitHub repository variable LAMBDA_FUNCTION"
  value       = aws_lambda_function.api.function_name
}
output "origin_secret" {
  description = "Optional: put this in the Hostinger nginx rule so only CloudFront can reach the origin."
  value       = random_password.origin_secret.result
  sensitive   = true
}
