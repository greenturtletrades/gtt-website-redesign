# Backend Service

Express API backed by Prisma/Postgres with Resend for transactional emails.

This service is the central application backend for the repo. It sits alongside `frontend/`, `api/`, and the Python analytics code at the repository root.

## Responsibilities

- Account registration, login, session management, and password reset
- Trader profile, settings, broker accounts, and API keys
- Stripe billing and subscription control
- Public waitlist, contact, and trader-application intake
- Admin and staff operations
- MetaTrader EA download, telemetry ingestion, and history-export coordination
- Analytics job orchestration and persistence around the Python service

## Internal Structure

- `src/routes/` contains route registration modules grouped by domain
- `src/services/` contains business helpers shared across route areas
- `src/middleware/` contains auth/session helpers
- `src/db/` contains Prisma setup
- `src/app.js` wires the service together

For backend source orientation, start with [backend/src/README.md](/Users/sean/Green Turtle Trades /landing-page-no-ML-/backend/src/README.md:1).

## Setup

1. `npm install`
2. Create `.env` with the required database, auth, billing, email, and app URL settings.
3. `npx prisma migrate deploy`
4. `npm run dev`

If you change Prisma models locally, run `npx prisma migrate dev --name trader_application` (or similar) before starting the server.

## Website redesign (Oct 2026)

The trader application and investor enquiry forms need a file bucket and a few new variables. For step-by-step local
setup (Postgres and a local bucket with Docker), see `../redesign-docs/README.md`, section *How to run it*. For the
API and database details, see `../redesign-docs/02-backend-build-guide.md`.

## Professional Investor Pilot PDF (10 December 2026)

`POST /api/investor/pilot` accepts `fullName`, `company`, `email` and a UUID v4 `requestId`. The website supplies and reuses the request ID on retries. Requests are stored in `InvestorPilotRequest`; success is confirmed only after Resend accepts the email and its message ID is saved. An already accepted request returns its original acknowledgement without sending again. The existing public-form rate limit applies.

Before deploying, run `npm ci`, `npx prisma generate` and `npx prisma migrate deploy` in this backend. Migration `20261210170000_investor_pilot_requests` creates the new request table. Deploy this backend together with the updated frontend; its production `VITE_API_BASE` must point here.

Delivery uses the existing `RESEND_API_KEY` and `EMAIL_FROM` (a verified sender). `INVESTOR_PILOT_REPLY_TO` optionally overrides the default `contact@greenturtletraders.co.uk`. `ENQUIRIES_NOTIFY_TO`, falling back to `EMAIL_NOTIFY_TO`, receives a separate notification containing the requester's details after their email is accepted. No mailing-list subscription is created.

The exact supplied PDF is bundled at `assets/Professional Investor Pilot.pdf`, outside the public website assets. Include it in the backend deployment. Replace that file to update future attachments. The HTML and plain-text welcome are authored in `src/services/investor-pilot.js`; replies invite the recipient to describe their team's strategy or market interests. Resend idempotency keys protect retries while an acknowledgement is pending; a saved provider ID also suppresses later retries. Records indicate provider acceptance, not final inbox delivery. Resend documents attachments in its [send API](https://resend.com/docs/api-reference/emails/send-email).

`npm test` covers exact PDF bytes, validation, escaped emails, configuration errors, provider failures, retries, persistence and the email adapter. Tests mock delivery and send no real messages. Production still requires the migration, both service deployments and a real delivery check with the intended sender.

## Runtime Neighbors

- The React frontend in `../frontend/` calls this backend directly.
- The FastAPI service in `../api/` performs Python-side analytics when this backend triggers model runs.
- The MetaTrader EA templates in `../ea/` are generated and served through this backend.

## Auth

- `POST /api/auth/register` `{ "email": "...", "password": "..." }`
- `POST /api/auth/login` `{ "email": "...", "password": "..." }`
- `GET /api/me` (Bearer token)

## Broker Accounts

- `POST /api/broker-accounts`
- `GET /api/broker-accounts`
- `PATCH /api/broker-accounts/:id`

## API Keys (EA)

- `POST /api/api-keys` (returns the raw key once)
- `GET /api/api-keys`
- `DELETE /api/api-keys/:id` (revokes)

## EA Ingestion (ApiKey)

- `POST /v1/ea/market/batch`
- `POST /v1/ea/trades/event`
- `POST /v1/ea/history/export`

Example:

```bash
curl -X POST http://localhost:3001/v1/ea/market/batch \
  -H "Content-Type: application/json" \
  -H "x-api-key: gt_your_raw_key" \
  -H "x-broker-account-id: BROKER_ACCOUNT_ID" \
  -d '{"bars":[{"time":"2026-01-01T00:00:00Z","open":1.1,"high":1.2,"low":1.0,"close":1.15}]}'
```

```bash
curl -X POST http://localhost:3001/v1/ea/trades/event \
  -H "Content-Type: application/json" \
  -H "x-api-key: gt_your_raw_key" \
  -H "x-broker-account-id: BROKER_ACCOUNT_ID" \
  -d '{"ticket":"12345","action":"OPEN","symbol":"EURUSD"}'
```

```bash
curl -X POST http://localhost:3001/v1/ea/history/export \
  -H "Content-Type: application/json" \
  -H "x-api-key: gt_your_raw_key" \
  -H "x-broker-account-id: BROKER_ACCOUNT_ID" \
  -d '{"from":"2025-01-01","to":"2025-12-31"}'
```

## Misc

- `GET /health`
- `POST /api/waitlist`
- `POST /api/contact`
- `POST /api/trader-applications`
- `GET /api/admin/metrics` (ADMIN only)

## Related Folders

- `../frontend/` contains the React client that calls this API.
- `../api/` contains the FastAPI analytics bridge used for model runs.
- `../ea/` contains the MT4 and MT5 EA source files used for trader downloads.
