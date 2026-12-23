variable "region" {
  description = "Main AWS region for the site's files and the leads backend. Mumbai keeps data in India."
  type        = string
  default     = "ap-south-1"
}
variable "domain" {
  description = "The site's domain, without www or https."
  type        = string
  validation {
    condition     = can(regex("^[a-z0-9-]+(\\.[a-z0-9-]+)+$", var.domain)) && !startswith(var.domain, "www.") && !endswith(var.domain, "example.com")
    error_message = "Give the real bare domain in lower case, without www or https."
  }
}
variable "hostinger_ip" {
  description = "Leave empty for the normal AWS-only setup. Only if pages should come from a Hostinger server first (S3 stays as the backup): its public IPv4."
  type        = string
  default     = ""
}
variable "origin_host" {
  description = "Only with Hostinger: hostname that reaches the Hostinger copy over HTTPS. Empty means origin.<domain>."
  type        = string
  default     = ""
}
variable "lead_to_emails" {
  description = "Inboxes that receive every enquiry."
  type        = list(string)
  validation {
    condition     = length(var.lead_to_emails) > 0
    error_message = "Give at least one inbox for enquiries."
  }
}
variable "lead_to_students_emails" {
  description = "Separate inboxes for internship, course and mock test enquiries, so they don't bury business ones. Empty sends everything to lead_to_emails."
  type        = list(string)
  default     = []
}
variable "confirm_emails" {
  description = "Send a short confirmation to visitors who gave an email address. Turn on only after AWS has approved SES production access; before that these emails are refused."
  type        = bool
  default     = false
}
variable "contact_phone" {
  description = "Phone number shown in the confirmation email, as people should read it. Empty leaves the line out."
  type        = string
  default     = ""
}
variable "contact_email" {
  description = "Inbox that gets replies to the confirmation email. Empty leaves the line out."
  type        = string
  default     = ""
}
variable "mail_from" {
  description = "Sender address for the site's emails. Empty means website@<domain>."
  type        = string
  default     = ""
  validation {
    condition     = var.mail_from == "" || endswith(var.mail_from, "@${var.domain}")
    error_message = "mail_from must be on the site's domain, or Amazon SES refuses every email."
  }
}
variable "admin_emails" {
  description = "Student-portal accounts (by email) that may open the leads dashboard at /admin/."
  type        = list(string)
}
variable "alert_email" {
  description = "Who hears about failures and AWS spend. Must not be a lead inbox: when lead emails break, this one has to get through."
  type        = string
  validation {
    condition     = !contains([for e in var.lead_to_emails : lower(e)], lower(var.alert_email))
    error_message = "Use a different inbox from lead_to_emails, ideally on another email provider."
  }
}
variable "github_subject" {
  description = "Exact `sub` value of the deploy job's sign-in token. Run the \"Show deploy identity\" workflow to read it. Looks like repo:OWNER@123/REPO@456:environment:production."
  type        = string
  validation {
    condition     = can(regex("^repo:[^*?]+:environment:production$", var.github_subject))
    error_message = "Copy the whole value from the workflow. It starts with repo:, ends with :environment:production and has no wildcards."
  }
}
variable "lambda_reserved_concurrency" {
  description = "Most API requests that may run at once. -1 means no reservation: new AWS accounts have too small a quota to reserve any. Set 20 or more once AWS has raised the quota."
  type        = number
  default     = -1
}
variable "monthly_budget_usd" {
  description = "Alert when the month's AWS bill is forecast to pass this."
  type        = number
  default     = 5
}
variable "extra_dns_records" {
  description = "Records that must move to Route 53 with the domain, such as email MX, SPF and DKIM (TXT or CNAME, depending on the mail host). Copy every record except NS, SOA and the old website's own A, AAAA and www before switching nameservers. Paste long TXT values whole, without quotes."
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

locals {
  mail_from   = var.mail_from != "" ? var.mail_from : "website@${var.domain}"
  origin_host = var.origin_host != "" ? var.origin_host : "origin.${var.domain}"
}
