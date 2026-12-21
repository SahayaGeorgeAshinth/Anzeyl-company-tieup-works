variable "region" {
  description = "Main AWS region for the leads backend and the failover copy. Mumbai keeps data in India."
  type        = string
  default     = "ap-south-1"
}
variable "domain" {
  description = "The site's domain, without www."
  type        = string
  default     = "anzeylsolutions.in"
}
variable "origin_host" {
  description = "Hostname that reaches the Hostinger copy over HTTPS (CloudFront's primary origin)."
  type        = string
  default     = "origin.anzeylsolutions.in"
}
variable "hostinger_ip" {
  description = "Public IPv4 of the Hostinger server or shared hosting. Creates the origin_host A record. Leave empty to manage that record yourself."
  type        = string
  default     = ""
}
variable "lead_to_email" {
  description = "Inbox that receives every enquiry, e.g. info@anzeylsolutions.in."
  type        = string
}
variable "mail_from" {
  description = "Sender address for lead alerts. Must be on the domain verified in SES."
  type        = string
  default     = "website@anzeylsolutions.in"
}
variable "admin_emails" {
  description = "Student-portal accounts (by email) that may open the leads dashboard at /admin/."
  type        = list(string)
}
variable "github_repo" {
  description = "owner/name of the GitHub repo allowed to deploy, e.g. anzeyl/website."
  type        = string
}
variable "github_branch" {
  description = "Branch that deploys."
  type        = string
  default     = "main"
}
variable "budget_email" {
  description = "Who gets the AWS spend alert."
  type        = string
}
variable "monthly_budget_usd" {
  description = "Alert when the month's AWS bill is forecast to pass this."
  type        = number
  default     = 5
}
variable "extra_dns_records" {
  description = "Records that must move to Route 53 with the domain, such as Hostinger email MX, SPF and DKIM. Copy them from Hostinger's DNS page before switching nameservers."
  type = list(object({
    name    = string # "" for the apex, or a label such as "mail"
    type    = string
    ttl     = number
    records = list(string)
  }))
  default = []
}
variable "lambda_zip" {
  description = "Built API bundle (npm run build -w api). CI updates the code after the first apply."
  type        = string
  default     = "../api/dist/api.zip"
}
