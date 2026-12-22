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
output "site_bucket" {
  description = "GitHub repository variable S3_BUCKET"
  value       = aws_s3_bucket.site.bucket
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
  description = "Only with Hostinger: GitHub secret ORIGIN_SECRET, and the value in the nginx config on a VPS. Read it with: terraform output -raw origin_secret"
  value       = random_password.origin_secret.result
  sensitive   = true
}
output "mail_from" {
  description = "Sender of the site's emails. Add include:amazonses.com to the domain's SPF record."
  value       = local.mail_from
}
