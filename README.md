# Anzeyl Solutions website

The rebuilt Anzeyl Solutions site: company site, Students page and the learning portal
(course catalogue, study materials, practice questions, mock tests, student login and dashboard),
plus an owner leads dashboard. Built by George Studio for Anzeyl Solutions under the 20 Dec 2026 agreement.

## How it fits together

```
visitor ──> CloudFront (CDN, HTTPS, security headers)
              ├── pages:  S3 (optional: a Hostinger server first, with S3 as the automatic backup)
              └── /api/*: Lambda (Node 22) ── DynamoDB (leads, accounts, scores) + SES (lead alert emails)
```

- `web/`: Next.js 16 (App Router), exported as static files.
- `api/`: one Lambda for enquiries, sign-up and login, practice progress, server-side mock test scoring and `/admin` leads.
- `content/courses.json`: courses, lessons and questions. `scripts/build-content.mjs` splits it so mock test
  answers only ever go into the API, never into the public site.
- `infra/`: Terraform for Route 53, ACM, CloudFront, S3, Lambda, DynamoDB, SES, the GitHub deploy role, a budget alert.
- `infra/hostinger/`: only for the optional Hostinger setup, nginx config for a VPS. Shared hosting uses `web/public/.htaccess`.
- `.github/workflows/`: CI (tests, build, Terraform validate) and Deploy (launch check, Lambda, pages, cache clear).

Deploying: follow `docs/DEPLOY.md`.

## Work on it

```
npm ci
npm test            # API and web tests
npm run build       # content split, API bundle, static site in web/out
npm run preview     # site + API with an in-memory store on http://localhost:4173
                    # (log in as owner@example.com to see /admin, set ADMIN_EMAILS to change)
npm run preview:page  # the whole site in one file, preview/index.html, to send to someone (forms only pretend to send)
```

Colours are the tokens at the top of `web/src/app/globals.css`: plum, burgundy, blush and rose. Anzeyl asked for no gold,
orange, blue or green. Green stays only where it marks a correct answer or a strong result. `--or` is the accent colour; the name is older than the theme.

Edit text: pages are in `web/src/app`, business details (phone, WhatsApp, email, GA4) come from
`NEXT_PUBLIC_*` variables (see `web/.env.example`), courses and questions from `content/courses.json`.

## Security notes

- Every form is validated in the browser and again in the API; a hidden honeypot field catches bots;
  rate limits per visitor, phone, email and account live in DynamoDB.
- Passwords are hashed with scrypt; sessions are random tokens stored hashed, sent in an
  `HttpOnly; Secure; SameSite=Lax; __Host-` cookie. State-changing calls must come from the site's own origin as JSON.
- CSP: a strict per-page script policy (sha256 of each inline script, added by `scripts/postbuild-csp.mjs`)
  plus HSTS, frame-ancestors none, nosniff and more from CloudFront and `.htaccess`.
- The Lambda only answers requests that carry CloudFront's secret `X-Origin-Verify` header, runs with
  least-privilege IAM. Deploys use GitHub OIDC, no stored AWS keys.

## Still to come from Anzeyl

The old site's text and course syllabus (current copy is marked sample),
the real product list, and a legal review of the privacy policy and terms.
