# Anzeyl Solutions website: deploy guide

This guide puts the new anzeylsolutions.in live in Anzeyl's own accounts. Every live account belongs to Anzeyl. Follow the parts in order. Plan about half a day, plus waiting time for DNS (up to 48 hours, usually under 2).

What you end up with: visitors reach the site through Amazon CloudFront. Pages come from your Hostinger server; if Hostinger is down or slow, CloudFront serves an identical copy from Amazon S3 on the very next request. The enquiry form, student login and mock tests run on AWS Lambda, so they keep working during a Hostinger outage. Expected extra cost on top of Hostinger: about ₹50 to ₹300 a month.

## Before you start

Have these ready:

- Login to the domain registrar where anzeylsolutions.in is registered.
- Login to Hostinger (hPanel).
- An email inbox for leads, for example info@anzeylsolutions.in.
- A company card for a new AWS account (it stays within the free tier for most items; the budget alert in Part 4 warns you at $5 a month).
- A GitHub account for Anzeyl (the code repository is transferred to it at handover).
- The real phone and WhatsApp numbers for the site.

Tools on one computer: Node.js 22, Git, Terraform 1.6 or newer, and the AWS CLI v2.

## Part 1. Create the AWS account safely

1. Sign up at aws.amazon.com with an Anzeyl email and card.
2. Turn on MFA for the root user (Account menu > Security credentials > Assign MFA). Store the root login offline and stop using it after this part.
3. Open IAM Identity Center, enable it, and create an admin user for day-to-day work. If George is helping with setup, create a user for him too and delete it at handover.
4. Sign in with the admin user and run `aws configure sso` on your computer so Terraform can use it.
5. Choose the Mumbai region (ap-south-1) in the console.

## Part 2. Prepare Hostinger as the main host

The site is plain files, so it works on any Hostinger plan.

**Shared or Business hosting (hPanel)**

1. In hPanel go to Domains > Subdomains and create `origin.anzeylsolutions.in` pointing to the same folder as the main site (`public_html`).
2. Go to Security > SSL and install the free SSL certificate for `origin.anzeylsolutions.in`.
3. Note the server IP shown in Hosting > Details. You need it in Part 4.
4. Create an FTP account (Files > FTP Accounts) for deployments. Note host, username and password.

**VPS (including one running Coolify)**

1. Create the folder `/var/www/anzeyl` on the server.
2. Copy `infra/hostinger/nginx-anzeyl.conf` to `/etc/nginx/sites-available/anzeyl`, link it into `sites-enabled`, then run `sudo nginx -t && sudo systemctl reload nginx`.
3. Point `origin.anzeylsolutions.in` at the VPS IP (Part 4 does this for you if you give Terraform the IP), then run `sudo certbot --nginx -d origin.anzeylsolutions.in`.
4. Create a deploy user with an SSH key that can write to `/var/www/anzeyl`. Keep the private key for GitHub (Part 6) and run `ssh-keyscan -p 22 <server-ip>` to get the known-hosts line.

## Part 3. Copy your current DNS records

Moving the domain's DNS to Route 53 must not break your email. In Hostinger (or your registrar's DNS page), write down every MX record and every TXT record for SPF, DKIM and DMARC. You will add them to `extra_dns_records` in the next part. Add `include:amazonses.com` to the SPF record so lead alerts from the site are delivered.

## Part 4. Create the AWS infrastructure with Terraform

1. Get the code: `git clone <your repository URL>` and `cd` into it.
2. Build the API bundle: `npm ci && npm run build -w api` (run `npm run content` first if it complains).
3. `cd infra`, copy `terraform.tfvars.example` to `terraform.tfvars`, and fill it in:
   - `hostinger_ip`: the IP from Part 2.
   - `lead_to_email`: the inbox that receives enquiries.
   - `admin_emails`: the email(s) the owners will use to log in to the student portal; these accounts can open the leads dashboard.
   - `github_repo`: for example `anzeyl/website`.
   - `budget_email`: who gets cost and error alerts.
   - `extra_dns_records`: the records from Part 3.
4. Run `terraform init`, then `terraform plan`. Read the plan, then run `terraform apply` and type `yes`.
5. The first apply waits for the SSL certificate. It can't finish until the domain points at Route 53, so do Part 5 step 1 as soon as the `nameservers` output appears (run `terraform output nameservers` in a second window). If it times out, finish Part 5 and run `terraform apply` again.
6. Note the outputs: `nameservers`, `cloudfront_distribution_id`, `failover_bucket`, `deploy_role_arn`, `api_function_name`.
7. Check your inboxes for two emails from AWS: confirm the SES verification for the lead inbox and the alert subscription.
8. In the SES console, request production access (Account dashboard > Request production access) so alerts can go to any address. Until approved, they still reach the verified lead inbox.

Keep the `terraform.tfstate` file safe and private: it holds the secret header CloudFront uses. Better, turn on the S3 backend at the top of `versions.tf`.

## Part 5. Point the domain at Route 53

1. At your registrar, change the nameservers for anzeylsolutions.in to the four `nameservers` from Terraform. The domain stays registered where it is.
2. Wait for DNS to update. Check with `dig NS anzeylsolutions.in` or an online DNS checker.
3. Run `terraform apply` again if Part 4 timed out. It finishes once the certificate is issued.
4. Send a test email to your inbox to confirm email still works.
5. The site goes live with the first deploy in Part 6.

## Part 6. Connect GitHub so every push deploys

In the GitHub repository open Settings > Secrets and variables > Actions.

Variables (Variables tab):

| Name | Value |
| --- | --- |
| AWS_DEPLOY_ROLE_ARN | `deploy_role_arn` from Terraform |
| AWS_REGION | ap-south-1 |
| S3_BUCKET | `failover_bucket` |
| CLOUDFRONT_DISTRIBUTION_ID | `cloudfront_distribution_id` |
| LAMBDA_FUNCTION | `api_function_name` |
| SITE_URL | https://anzeylsolutions.in |
| PHONE | +91 and the 10-digit number, no spaces |
| WHATSAPP | 91 and the 10-digit number, no plus |
| EMAIL | info@anzeylsolutions.in |
| GA_ID | the GA4 measurement ID (Part 7), can be added later |
| HOSTINGER_MODE | `ftp` for shared hosting or `ssh` for a VPS |
| HOSTINGER_PATH | `public_html` (shared) or `/var/www/anzeyl` (VPS) |
| HOSTINGER_FTP_HOST, HOSTINGER_FTP_USER | from Part 2 (shared hosting) |
| HOSTINGER_SSH_HOST, HOSTINGER_SSH_USER, HOSTINGER_SSH_PORT | from Part 2 (VPS) |

Secrets (Secrets tab): `HOSTINGER_FTP_PASSWORD` for shared hosting, or `HOSTINGER_SSH_KEY` and `HOSTINGER_KNOWN_HOSTS` for a VPS.

Then go to Settings > Environments, create `production`, and add yourself as a required reviewer if you want to approve each deploy.

Run the first deploy from Actions > Deploy > Run workflow. It builds once, uploads the same files to Hostinger and S3, ships the API to Lambda, clears the CloudFront cache and checks the site answers. Then open https://anzeylsolutions.in and https://www.anzeylsolutions.in (www redirects to the bare domain). From now on every push to `main` deploys.

## Part 7. Google: Search Console, Analytics, Business Profile

1. Google Search Console: add the domain property, verify with the TXT record (add it to `extra_dns_records` and apply), submit `https://anzeylsolutions.in/sitemap.xml`, and request indexing for the home, Students and course pages.
2. Google Analytics 4: create a property and web stream, copy the measurement ID (starts with G-) into the `GA_ID` variable, and run the deploy again. In Admin > Events, mark `generate_lead`, `click_call` and `click_whatsapp` as key events.
3. Link Search Console and GA4.
4. Google Business Profile: verify the business at HSR Layout, choose the training institute and software company categories, add the website and WhatsApp links with UTM tags (for example `?utm_source=google&utm_medium=gbp`), and add photos.

Every enquiry is saved with the page and source it came from, so the leads dashboard shows which ones came from Google.

## Part 8. Test before you announce it

1. Send an enquiry from the home page and from the Students page. Check it arrives by email and in the leads dashboard.
2. Create a student account, answer practice questions, take a mock test and check the dashboard.
3. Log in with an admin email and open https://anzeylsolutions.in/admin/.
4. Test failover: temporarily rename the Hostinger site folder (or stop nginx on the VPS), open the site in a private window and confirm it still loads. Restore Hostinger afterwards.
5. Check the security headers at securityheaders.com and the page speed at pagespeed.web.dev.

## Day-to-day

- **Change text or courses:** edit the files listed in README.md and push to `main`. The site updates in about five minutes.
- **Leads:** log in at /admin/ with an admin email. Update each lead's status as you call back. Download CSV for your records.
- **Roll back a bad deploy:** revert the commit in GitHub and the deploy runs again.
- **Costs:** the budget alert emails you if the month is heading past $5.
- **Add an owner to the leads dashboard:** add their email to `admin_emails` in `terraform.tfvars` and run `terraform apply`.

## Handover checklist

- [ ] Root login and MFA held by Anzeyl.
- [ ] George's IAM Identity Center user removed.
- [ ] GitHub repository transferred to Anzeyl's GitHub account.
- [ ] Hostinger Access Manager access for George removed.
- [ ] Terraform state stored in Anzeyl's S3 backend or a safe place.
- [ ] Google properties owned by Anzeyl's Google account.
