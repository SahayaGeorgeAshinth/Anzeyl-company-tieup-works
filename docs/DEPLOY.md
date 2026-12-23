# Anzeyl Solutions website: deploy guide

This guide puts the site live in Anzeyl's own accounts. Follow the parts in order. `example.com` stands for the site's
real domain everywhere below.

**What you end up with.** Visitors reach the site through Amazon CloudFront. The pages sit in Amazon S3. The enquiry form,
student login and mock tests run on AWS Lambda with a DynamoDB database, and emails go out through Amazon SES. You don't
need Hostinger. If you want pages to come from a Hostinger server first, see "Optional: Hostinger" near the end.

**Not tried yet.** The setup passes Terraform's own checks, but nobody has run it on a live AWS account. Read each plan
before you type `yes`.

## Before you start

- **The domain**, registered in Anzeyl's name, with a login that can change its nameservers.
- **Email on that domain** that already works, for example info@example.com. AWS sends a confirmation to it.
- **A second inbox on another email provider** for failure and cost alerts. When lead emails break, this one must still work.
- **A company card** for a new AWS account. An alert goes out if the month is heading past $5.
- **A GitHub organisation** owned by Anzeyl.
- **Anzeyl's answers** to the facts sheet in `docs/GROWTH.md`, section 6. The deploy stops until these are in (Part 6).
- **One computer** with Node.js 22, Git, Terraform 1.11 or newer, and the AWS CLI v2.

## Part 1. Create the AWS account safely

1. Sign up at aws.amazon.com with an Anzeyl email and card. If it asks for a plan, choose the paid one: AWS closes a free plan
   account after six months, or sooner if its credits run out.
2. Turn on MFA for the root user (Account menu > Security credentials). Store that login offline and stop using it after this part.
3. Open IAM Identity Center, enable it, and create an admin user for daily work. If George is helping, create a user for
   George too and delete it at handover.
4. Run `aws configure sso` on your computer, sign in as the admin user, then `export AWS_PROFILE=<the profile name>`.
5. Work in the Mumbai region (ap-south-1).
6. In Service Quotas > AWS Lambda, look at "Concurrent executions". New accounts often start very low. Ask for 1,000.
   The site works while you wait.

## Part 2. Move the code to Anzeyl's GitHub

Do this before Part 4. AWS trusts one exact repository, and moving or renaming it later breaks the deploy.

1. Transfer the repository to Anzeyl's organisation.
2. Settings > Environments: create `production`. Don't add required reviewers, or the daily deploy waits for a click every morning.
3. Actions > **Show deploy identity** > Run workflow, on `main`. Copy the `github_subject` line it prints for Part 4.

## Part 3. Write down the current DNS records

Skip this only if the domain is new and has no email yet.

Moving DNS to Route 53 must not break email. From the current DNS page, copy every record except NS, SOA and the old
website's own A, AAAA and www records. That includes MX, TXT (SPF, DKIM, DMARC) and CNAME: some mail hosts, Hostinger Email among them,
publish DKIM as CNAME records. They go into `extra_dns_records` in Part 4. Paste a long TXT value, such as a DKIM key, whole and without
quotes: Terraform splits it for Route 53. After the switch, send a test email to a Gmail address and check that "Show original" says DKIM: PASS.

- Use one entry for each name and type. If the bare domain has three TXT values, put all three in one `records` list.
- Add `include:amazonses.com` to the existing SPF value. Don't create a second SPF record.

## Part 4. Create the AWS setup with Terraform

1. Clone the repository, then run `npm ci && npm run content && npm run build -w api`.
2. `cd infra` and copy `terraform.tfvars.example` to `terraform.tfvars`. Fill in:

   | Setting | What to put |
   | --- | --- |
   | `domain` | The bare domain, without www |
   | `lead_to_emails` | Inboxes that receive enquiries |
   | `lead_to_students_emails` | Optional: a separate inbox for internships, courses and tests |
   | `alert_email` | The second inbox. It can't be one of the lead inboxes |
   | `admin_emails` | People who may open the leads dashboard |
   | `github_subject` | The line from Part 2 |
   | `extra_dns_records` | The records from Part 3 |

3. Turn on the S3 backend in `versions.tf` if you can. The state file holds a secret and is needed for every later change,
   so don't keep the only copy on one laptop.
4. Run `terraform init`.
5. Create only the DNS zone and your copied records first:

   ```bash
   terraform apply -target=aws_route53_zone.site -target=aws_route53_record.extra
   ```

6. Run `terraform output nameservers` and go to Part 5. Come back here when the domain uses them.
7. Run `terraform plan`, read it, then `terraform apply`. If AWS says the account must be verified before you can use
   CloudFront, open a support case with that message, then apply again.
8. Confirm the emails AWS sends: one to each lead and admin inbox, and one for the alerts. Nothing is delivered to an
   inbox until its owner has clicked the link.

## Part 5. Point the domain at Route 53

**If an old website is live on this domain, it goes offline at step 1** and stays off until the first deploy. Choose a quiet time.

1. At the registrar, replace the nameservers with the four from Terraform. The domain stays registered where it is.
2. Check with `dig NS example.com`. It often takes under two hours and can take 48.
3. Send a test email to the domain and reply to it.
4. Go back to Part 4, step 7.

## Part 6. Connect GitHub and deploy

In the repository: Settings > Secrets and variables > Actions > Variables.

| Name | Value |
| --- | --- |
| AWS_REGION | ap-south-1 |
| S3_BUCKET | `terraform output site_bucket` |
| CLOUDFRONT_DISTRIBUTION_ID | `terraform output cloudfront_distribution_id` |
| LAMBDA_FUNCTION | `terraform output api_function_name` |
| SITE_URL | `https://example.com`, no www and no slash at the end |
| PHONE | Like +919876543210 |
| WHATSAPP | Like 919876543210, no plus |
| EMAIL | The public inbox |
| GA_ID | Optional, from Part 8 |
| AWS_DEPLOY_ROLE_ARN | `terraform output deploy_role_arn`. **Add this one last:** it switches deploys on |

Terraform prints values in quote marks. Copy them without the quotes. Leave every `HOSTINGER_` name out.

**The launch check.** Each deploy runs `scripts/check-launch.mjs` and stops before uploading anything if the site isn't ready.
It wants Anzeyl's facts confirmed in `content/facts.json`, the real syllabus in `content/courses.json`, WhatsApp rates
checked in the last 60 days, and `launchDate` in `content/release.json` set to the launch day (today or earlier). It lists
everything that is missing.

1. Run Actions > Deploy > Run workflow. Fix what the launch check lists and run it again.
2. Open the site with and without www. The www address should move to the bare domain.
3. Add the variable `SITE_LIVE` = `true`. From now on a deploy fails if the live site doesn't answer properly, and a deploy
   runs every morning at about 9:07 so that dated articles appear on time.

After this, every push to `main` goes live.

## Part 7. Email and the leads dashboard

1. **Open the dashboard.** Each person in `admin_emails` signs up on the site with that address, then uses **Forgot password**
   once and sets a new password from the email. Only then does `/admin/` open. This proves the inbox is really theirs.
2. **Ask AWS to lift the email limit.** In Amazon SES (Mumbai) > Account dashboard, request production access. Until AWS
   approves, SES sends only to the inboxes confirmed in Part 4. Lead emails still arrive, but **students can't reset a
   forgotten password**, so don't promote student accounts before this is approved.
3. After approval, you can set `confirm_emails = true`, `contact_phone` and `contact_email` to send visitors a short confirmation. Apply again.
4. When the Lambda quota from Part 1 is raised, set `lambda_reserved_concurrency = 20` and apply again.

## Part 8. Google and Bing

1. Search Console: add the domain property. Add its TXT value to the bare domain's TXT entry in `extra_dns_records` and apply.
   Submit `https://example.com/sitemap.xml`.
2. Bing Webmaster Tools: import the site from Search Console.
3. Analytics (optional): create a GA4 property, put the ID (G-...) in `GA_ID`, and deploy. Visitors are asked first, and it
   loads only if they allow it. Mark `generate_lead`, `click_call` and `click_whatsapp` as key events.
4. Google Business Profile: only if the office has a sign and staff in stated hours. Use the exact registered name.

## Part 9. Test before you announce it

- [ ] `docs/dark-pattern-check.md` is filled in and signed.
- [ ] A lawyer has read the privacy policy, terms and internship terms.
- [ ] From a phone, send one business and one student enquiry. Both reach the inbox and the dashboard.
- [ ] Tap Call and WhatsApp on a phone. The right number opens.
- [ ] Take a mock test without an account. Then sign up and check that a score is saved.
- [ ] Open `/admin/` as an owner, change a lead's status, and download the CSV.
- [ ] Look at the site at securityheaders.com and pagespeed.web.dev.

## Optional: Hostinger

Pages come from Hostinger first, and CloudFront switches to S3 if Hostinger fails. This is more to look after, and the site
doesn't need it. Finish the normal setup first.

1. **Server.** Shared hosting: create the subdomain `origin.example.com` on the site's folder, install its SSL certificate,
   create an FTP account, and note the server IP. VPS: create `/var/www/anzeyl` and a deploy user with an SSH key.
2. **Terraform.** Set `hostinger_ip` and apply. Then run `terraform output -raw origin_secret`. Treat the result as a password.
3. **VPS only.** Follow the notes at the top of `infra/hostinger/nginx-anzeyl.conf`.
4. **GitHub.** Add the secret `ORIGIN_SECRET` and these:

   | | Shared hosting | VPS |
   | --- | --- | --- |
   | Variables | HOSTINGER_MODE = `ftp`, HOSTINGER_FTP_HOST, HOSTINGER_FTP_USER, HOSTINGER_PATH = `public_html` | HOSTINGER_MODE = `ssh`, HOSTINGER_SSH_HOST, HOSTINGER_SSH_USER, HOSTINGER_SSH_PORT, HOSTINGER_PATH = `/var/www/anzeyl` |
   | Secrets | HOSTINGER_FTP_PASSWORD | HOSTINGER_SSH_KEY, HOSTINGER_KNOWN_HOSTS (from `ssh-keyscan`) |

   Set `ORIGIN_HOST` too if the hostname isn't `origin.` plus the domain.
5. **Deploy, then test the backup.** Stop nginx or rename the site folder, open the site in a private window, and check that it
   still loads. Then put it back.

## Day to day

- **Change text or courses:** see README.md, then push to `main`.
- **Undo a bad deploy:** revert the commit on `main`. The deploy runs again.
- **Add someone to the dashboard:** add them to `admin_emails`, apply, then they follow Part 7, step 1.
- **An alert email arrives:** it says what failed and where to look.
- **WhatsApp rates:** check them against Meta's rate card and update `web/src/lib/waRates.ts` at least every 60 days, or deploys stop.

## Handover checklist

- [ ] Anzeyl holds the AWS root login and its MFA device.
- [ ] The domain, GitHub organisation, Google and Bing accounts are in Anzeyl's name.
- [ ] Terraform state is in Anzeyl's S3 bucket or another safe place.
- [ ] George's AWS user and any Hostinger access are removed.
