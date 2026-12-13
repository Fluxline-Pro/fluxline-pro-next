# Environment Variables Configuration Guide

## Overview

This project separates environment variables into three distinct scopes:

1. **`.env.example`** - Frontend build-time variables (checked in)
2. **`.env.local.example`** - Local development template (checked in)
3. **`api/local.settings.json`** - Azure Functions runtime secrets (NOT checked in)

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Next.js Frontend                          │
│  .env.example / .env.local → NEXT_PUBLIC_* variables embedded  │
└─────────────────────────────────────────────────────────────────┘
                                  ↓
                          fetch('/api/...')
                                  ↓
┌─────────────────────────────────────────────────────────────────┐
│                 Azure Functions Backend (Node.js)               │
│         api/local.settings.json → process.env.* at runtime      │
└─────────────────────────────────────────────────────────────────┘
```

## Variable Scopes

### Frontend Variables (`.env.example`)

**Purpose:** Build-time configuration for Next.js  
**Scope:** Published to browser via `NEXT_PUBLIC_*` prefix  
**Security:** ⚠️ **PUBLIC** - Never put secrets here

| Variable                         | Purpose                                                                                  | Example                                          |
| -------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `NEXT_PUBLIC_ENVIRONMENT`        | Environment identifier                                                                   | `prod`, `test`, `dev`                            |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` | reCAPTCHA v3 public key                                                                  | `6LeIx...`                                       |
| `NEXT_PUBLIC_API_BASE_URL`       | Backend API endpoint                                                                     | `http://localhost:7071`                          |
| `NEXT_PUBLIC_MSAL_CLIENT_ID`     | SHARED Fluxline Entra app registration (client) ID — header sign-in/avatar               | `00000000-0000-...`                              |
| `NEXT_PUBLIC_MSAL_AUTHORITY`     | Entra authority URL for the shared tenant (CIAM authority for External ID)               | `https://login.microsoftonline.com/<tenant-id>`  |
| `NEXT_PUBLIC_ACCOUNT_URL`        | Account portal URL for the avatar menu's "My Account" link (optional, has default)       | `https://account.fluxline.pro`                   |
| `NEXT_PUBLIC_CMS_URL`            | CMS origin: content gate, and where CMS search results link (optional, see below)        | `https://cms-test.fluxline.pro`                  |
| `NEXT_PUBLIC_STORE_URL`          | Storefront origin: checkout hand-off, and where store search results link (optional)     | `https://test-store.fluxline.pro`                |
| `NEXT_PUBLIC_TW_URL`             | Where TerenceWaters.com search results link (optional)                                   | `https://terencewaters.com`                      |
| `NEXT_PUBLIC_TRI_URL`            | Where TheResonantIdentity.com search results link (optional)                             | `https://tri-test.theresonantidentity.com`       |
| `SITE_URL`                       | Canonical site URL                                                                       | `https://fluxline.pro`                           |
| `GITHUB_TOKEN`                   | Optional build-time GitHub API token for the `/github` page (server-only, never public)  | `ghp_...`                                        |
| `GITHUB_API_TOKEN`               | Fallback alias for `GITHUB_TOKEN`                                                        | `ghp_...`                                        |

#### Ecosystem search origins

Ecosystem search (`/search/` and the header search icon) is on in every
environment (dev, test and PROD), controlled by `NEXT_PUBLIC_ENVIRONMENT`
(`src/lib/search/flags.ts`). Where a result from another site links is
resolved in this order (`src/lib/search/sites.ts`):

1. The site's variable above (`NEXT_PUBLIC_STORE_URL`, `NEXT_PUBLIC_CMS_URL`,
   `NEXT_PUBLIC_TW_URL`, `NEXT_PUBLIC_TRI_URL`), upgraded to `https://`
   except on localhost.
2. Otherwise the default for the build: PROD origins in PROD builds, test
   origins in dev and test builds. TerenceWaters.com has no test host yet,
   so it links to its PROD origin in every build.

Leave the variables unset in local `.env` files, so a test build never links
to PROD by accident. The test deploy workflow sets the store and CMS test
origins explicitly.

### Local Development Variables (`.env.local.example`)

**Purpose:** Developer overrides for local testing  
**Security:** 🔒 **Private** - Never commit `.env.local` (on .gitignore)

Same as `.env.example` but with local values:

```bash
# .env.local (created from .env.local.example)
NEXT_PUBLIC_ENVIRONMENT=dev
NEXT_PUBLIC_RECAPTCHA_SITE_KEY=your-dev-key-here
NEXT_PUBLIC_API_BASE_URL=http://localhost:7071
SITE_URL=http://localhost:3000
```

### Backend Variables (`api/local.settings.json`)

**Purpose:** Runtime configuration for Azure Functions  
**Scope:** Server-side only, never exposed to browser  
**Security:** 🔒 **Private** - Contains sensitive secrets

| Variable               | Purpose                    | Used By                                               |
| ---------------------- | -------------------------- | ----------------------------------------------------- |
| `ENVIRONMENT`          | Environment identifier     | All Functions                                         |
| `ACCESS_TOKEN`         | Dev/Test environment auth  | `/api/auth/validate-token`                            |
| `RECAPTCHA_SECRET_KEY` | reCAPTCHA v3 secret key    | `/api/contact`                                        |
| `SMTP_*`               | Email delivery credentials | `/api/contact`                                        |
| `CONTACT_EMAIL`        | Email destination          | `/api/contact`                                        |
| `YOUTUBE_API_KEY`      | YouTube Data API           | `/api/youtube`                                        |
| `AZURE_*`              | Azure storage credentials  | `/api/podcasts-episodes`, `/api/podcasts-rss`         |
| `CORS_ALLOWED_ORIGINS` | Comma-separated extra CORS origins (defaults cover fluxline.pro + localhost) | `api/lib/corsHeaders.js` (all CORS-enabled Functions) |
| `EVENT_SOURCE`         | Source tag written to shared Events table (default `www`) | `api/lib/events.js`                    |
| `PING_RATE_LIMIT_*`    | `WINDOW_MS` / `MAX_REQUESTS` rate limits for warmup pings (defaults: 900000 / 10) | `/api/ping-warmup`              |
| `LEAD_*`               | Lead-capture allowed origins, rate limits, queue name | `/api/lead`, `/api/tidycal-webhook`, `/api/lead-status` |
| `TIDYCAL_WEBHOOK_SECRET` | TidyCal webhook HMAC secret | `/api/tidycal-webhook`                                                              |
| `ENTRAID_SP_*` / `SHAREPOINT_*` / `LEADS_LIST_ID` | Graph service principal + SharePoint list config (optional `SHAREPOINT_STATUS_FIELD` / `SHAREPOINT_UNSUBSCRIBED_AT_FIELD`, default `Status` / `UnsubscribedAt`) | `/api/newsletter-subscribe`, `/api/newsletter-unsubscribe`, `/api/lead` |
| `ENTRA_*` / `SHARED_STORAGE_CONNECTION_STRING` / `ENTITLEMENTS_TABLE` / `EVENTS_TABLE` | Fluxline ecosystem integration (see below) | `/api/entitlements`, `api/lib/*` |
| `AI_*` / `SEARCH_SUMMARY_ENABLED` / `SEARCH_INDEX_URL` | AI gateway, AI quota and the search summary (see below) | `api/lib/ai-gateway`, `api/lib/ai-quota`, `/api/search-summary` |

#### Fluxline ecosystem integration (`/api/entitlements`)

These variables are required only for the new `/api/entitlements` integration
endpoint (Entra token validation + shared-table reads). See
[INTEGRATION-ARCHITECTURE.md](INTEGRATION-ARCHITECTURE.md) for the full
picture.

| Variable                            | Purpose                                                                                                                                                                    | Required                                    |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `ENTRA_TENANT_ID`                   | Entra tenant GUID used to validate Bearer tokens                                                                                                                            | Yes (for `/api/entitlements`)                |
| `ENTRA_API_AUDIENCE`                | Expected token `aud`; comma-separated list allowed. Default `api://fluxline-account`                                                                                       | No (default)                                 |
| `ENTRA_ISSUER`                      | Overrides the expected `iss` (needed for Entra External ID / CIAM, e.g. `https://<tenant>.ciamlogin.com/<tenantId>/v2.0`)                                                    | CIAM only                                    |
| `ENTRA_JWKS_URI`                    | Overrides the signing-key endpoint (CIAM: `https://<tenant>.ciamlogin.com/<tenantId>/discovery/v2.0/keys`)                                                                   | CIAM only                                    |
| `SHARED_STORAGE_CONNECTION_STRING`  | Connection string for the SHARED Fluxline user-data storage account (Entitlements/Events tables — a different account from this site's own `AZURE_STORAGE_CONNECTION_STRING`) | Yes (for `/api/entitlements`)                |
| `ENTITLEMENTS_TABLE`                | Entitlements table-name override (default `Entitlements`)                                                                                                                   | No (default)                                 |
| `EVENTS_TABLE`                      | Events table-name override (default `Events`)                                                                                                                               | No (default)                                 |

#### AI gateway and search summary (`/api/search-summary`)

All AI features are off by default and stay off in PROD. Leave credentials empty until they are issued; see `api/README.md` (AI gateway).

| Variable | Purpose | Default |
| --- | --- | --- |
| `AI_UPSTREAM` | `mock` (no network) \| `azure` (direct Phi-4; refused unless `ENVIRONMENT` is dev or test) \| `wynet` (governance layer, required for PROD). Anything else disables AI calls | `mock` |
| `AI_AZURE_ENDPOINT` / `AI_AZURE_KEY` / `AI_AZURE_DEPLOYMENT` | Foundry resource endpoint (https), its key, and the Phi-4 deployment name | empty |
| `AI_WYNET_BASE` | WYNet base URL (https) | empty |
| `AI_WYNET_TOKEN_URL` / `AI_WYNET_CLIENT_ID` / `AI_WYNET_CLIENT_SECRET` / `AI_WYNET_SCOPE` | OAuth client-credentials settings for WYNet | empty |
| `AI_QUOTA_STORAGE` | Table storage connection string for AI quotas. Empty: AI features fail closed everywhere except `ENVIRONMENT=dev` | empty |
| `AI_QUOTA_TABLE` | Quota table name | `AiQuota` |
| `AI_QUOTA_IP_SALT` | Secret salt for hashing client IPs (raw IPs are never stored). Required outside dev | empty |
| `AI_QUOTA_SESSION_TURNS` / `AI_QUOTA_IP_DAILY` / `AI_QUOTA_GLOBAL_DAILY` | Turns per session per day, per IP per day, and model calls per day across all flows | `10` / `20` / `1000` |
| `AI_CLIENT_IP_HEADER` | Header holding the client IP (right-most hop is used) | `x-forwarded-for` |
| `SEARCH_SUMMARY_ENABLED` | `true` turns on `/api/search-summary` | off |
| `SEARCH_INDEX_URL` | Deployed merged search index the summary reads (default `${SITE_URL}/search/ecosystem-index.json`) | empty |

## Setup Instructions

### 1. Frontend Development (Next.js)

```bash
# Copy the template
cp .env.local.example .env.local

# Edit with your local values
nano .env.local

# Should contain:
# NEXT_PUBLIC_ENVIRONMENT=dev
# NEXT_PUBLIC_RECAPTCHA_SITE_KEY=<your-test-key>
# NEXT_PUBLIC_API_BASE_URL=http://localhost:7071
# SITE_URL=http://localhost:3000

# Start dev server
yarn dev
```

### 2. Backend Development (Azure Functions)

```bash
# Edit the actual local.settings.json
nano api/local.settings.json

# Should contain all backend secrets:
# ENVIRONMENT=dev
# ACCESS_TOKEN=dev-test-token-12345
# RECAPTCHA_SECRET_KEY=<your-secret-key>
# SMTP_USER=terencewaters
# SMTP_PASS=<your-password>
# ... (all other backend vars)

# Start Azure Functions
cd api
func start
```

### 3. Production Deployment

**GitHub Actions builds the frontend with:**

```yaml
env:
  NEXT_PUBLIC_ENVIRONMENT: ${{ environment }}
  NEXT_PUBLIC_RECAPTCHA_SITE_KEY: ${{ secrets.RECAPTCHA_SITE_KEY }}
  NEXT_PUBLIC_API_BASE_URL: '' # Empty = uses relative paths
  SITE_URL: ${{ deployment_url }}
```

**Azure Static Web Apps configures backend with:**

- Application Settings → `RECAPTCHA_SECRET_KEY`
- Application Settings → `ACCESS_TOKEN` (for dev/test only)
- Key Vault → Other secrets (SMTP, Stripe, Azure credentials)

## Variable Checklist

### Frontend Building

- [ ] `.env.example` has all `NEXT_PUBLIC_*` vars
- [ ] `.env.local.example` is a template (not committed)
- [ ] `.env.local` is on `.gitignore` ✓
- [ ] No backend secrets in frontend vars

### Backend Runtime

- [ ] `api/local.settings.json` has all backend secrets
- [ ] `api/local.settings.json` is on `.gitignore` ✓
- [ ] `api/local.settings.sample.json` is a template (committed)
- [ ] `ENVIRONMENT` matches `NEXT_PUBLIC_ENVIRONMENT`
- [ ] `ACCESS_TOKEN` is set for dev/test environments

### GitHub Actions

- [ ] `RECAPTCHA_SITE_KEY` secret is set
- [ ] Workflows pass `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`
- [ ] Workflows pass correct `SITE_URL` per environment
- [ ] Workflows set `NEXT_PUBLIC_API_BASE_URL=''` for deployed

### Azure Static Web Apps

- [ ] Application Settings include `RECAPTCHA_SECRET_KEY`
- [ ] Application Settings include `ACCESS_TOKEN` (dev/test)
- [ ] Key Vault has SMTP, Stripe, and Azure credentials
- [ ] Function permissions allow accessing Key Vault

## Security Best Practices

✅ **DO:**

- ✅ Keep `.env.local` and `api/local.settings.json` on `.gitignore`
- ✅ Use `NEXT_PUBLIC_*` prefix ONLY for public frontend vars
- ✅ Store backend secrets in `api/local.settings.json` locally
- ✅ Store secrets in Azure Key Vault for production
- ✅ Use different tokens/keys per environment (dev/test/prod)
- ✅ Rotate secrets regularly

❌ **DON'T:**

- ❌ Commit `.env.local` or `api/local.settings.json`
- ❌ Put secret keys in `.env.example`
- ❌ Put backend-only vars in `.env` files
- ❌ Use production secrets for local development
- ❌ Commit credentials to any file

## Troubleshooting

### Frontend can't reach API

**Problem:** `NEXT_PUBLIC_API_BASE_URL` is wrong  
**Check:** Is `http://localhost:7071` running? (`func start`)  
**Fix:** Update `.env.local` → `NEXT_PUBLIC_API_BASE_URL=http://localhost:7071`

### Contact form shows "Failed to verify reCAPTCHA"

**Problem:** `RECAPTCHA_SECRET_KEY` not set in `api/local.settings.json`  
**Fix:** Add your secret key to `api/local.settings.json`

### Auth function says "Token is invalid"

**Problem:** `ACCESS_TOKEN` doesn't match  
**Check:** Is token in both frontend request AND `api/local.settings.json`?  
**Fix:** Update to same value in both places

### Azure Functions can't send emails

**Problem:** SMTP credentials missing from Application Settings  
**Fix:** Add `SMTP_USER` and `SMTP_PASS` to Azure Static Web Apps → Application Settings

## Reference

- [Environment Variables Documentation](#)
- [Azure Static Web Apps Configuration](azure/docs/SETUP-GUIDE.md)
- [GitHub Actions Workflows](.github/workflows/)

---

## Support Center (build-time, server only)

The `/support` pages are built from Sanity at build time (`src/lib/support`). These variables are read by the build only. **Never give them a `NEXT_PUBLIC_` prefix**: that would put them in the browser bundle.

| Variable                | Purpose                                                                                   | Example                |
| ----------------------- | ----------------------------------------------------------------------------------------- | ---------------------- |
| `SANITY_PROJECT_ID`     | Sanity project. Not set = the help center builds empty (a warning is logged)              | `abc12def`             |
| `SANITY_DATASET`        | Dataset to read. Default `production`                                                     | `production`           |
| `SANITY_API_VERSION`    | Sanity API version. Default `2024-01-01`                                                  | `2024-01-01`           |
| `SANITY_READ_TOKEN`     | Read token, only if the dataset is private. Build secret, never committed                 | (from Sanity manage)   |
| `SUPPORT_USE_FIXTURES`  | `1` builds sample `[Sample]` articles for previews. Ignored when `NEXT_PUBLIC_ENVIRONMENT=prod` | `1`              |

Behaviour: if `SANITY_PROJECT_ID` is set but Sanity cannot be read, the **build fails** rather than publishing an empty help center over a good one. Only articles with `audience == "external"` are ever built. Because the site is a static export, anything built is public: see `docs/SUPPORT_CENTER.md`.
