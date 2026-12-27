# Architecture

Tiply is one Next.js app with a PostgreSQL database. Pages read the database in Server Components, and changes go through Server Actions. The only API route is Chapa's webhook.

## Folders

```
prisma/                 schema, migrations, demo data
scripts/dev-https.sh    local https server for testing Chapa
src/
  actions/              Server Actions, one file per area
  app/                  routes, fonts, global styles
  components/           grouped by feature; shared/ and ui/ are reused everywhere
  lib/
    payments/           Chapa client, fake provider, settlement
    validations/        Zod schemas for everything users send
    auth.ts             passwords, session cookie, requireAuth, requireAdmin
    balance.ts          works out what a creator can withdraw
    email.ts            sends through Resend, or prints in development
    env.ts              reads and checks settings
    rate-limit.ts       request limits, stored in PostgreSQL
    stats.ts            chart data, in Addis Ababa time
    tokens.ts           single-use email links
tests/                  unit tests
```

## Routes

| Route | Who | What |
|---|---|---|
| `/` | Everyone | Home page |
| `/tip/[username]` | Everyone | A creator's page. `?amount=200` fills in an amount |
| `/tip/callback?tx_ref=...` | Anyone with the reference | Checks the payment, then shows the receipt |
| `/tip/checkout/[reference]` | Development only | Fake checkout |
| `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email` | Everyone | Accounts |
| `/dashboard` and `tips`, `goals`, `analytics`, `profile`, `settings` below it | Signed in | Creator dashboard |
| `/admin` | Admins | Payouts and refunds. Other accounts get a 404 |
| `/terms`, `/privacy` | Everyone | Legal pages |
| `/api/webhooks/chapa` | Chapa | Payment notifications |

## Server Actions

A Server Action is a public endpoint: anyone can call it with any input, whatever the page shows. Each one therefore:

1. Calls `requireAuth()` or `requireAdmin()`, unless it's meant for signed-out visitors.
2. Checks its input with a Zod schema from `src/lib/validations/` or an explicit check.
3. Confirms the record belongs to the person asking.
4. Works out amounts, currency and payment provider on the server.

Follow the same steps when you add one.

## Database

| Table | Holds |
|---|---|
| `users` | Sign-in details and email preferences |
| `profiles` | The public page, tip settings and payout account |
| `social_links` | Extra links on a creator's page |
| `tips` | Who tipped whom, how much and the message |
| `payments` | One per tip: provider, references, fee and status |
| `goals` | Savings goals and their running total |
| `payouts` | Payout requests, with a copy of the account they go to |
| `auth_tokens` | Hashes of password reset and email confirmation links |
| `rate_limits` | Request counters |

- Money is stored as `Decimal(12, 2)`, never as a float.
- A tip and its payment always have the same status: `PENDING`, `COMPLETED`, `FAILED` or `REFUNDED`.
- Deleting a user also deletes their profile, goals, payouts and the tips they received.

To change the schema, edit `prisma/schema.prisma` and create a migration:

```bash
npx prisma migrate dev --name what_changed
```

Commit the new folder in `prisma/migrations/`. Avoid `prisma db push` on a database you want to keep, because it leaves no migration behind.

## Accounts and security

- **Passwords** are hashed with bcrypt.
- **Sessions** are a signed cookie that lasts 7 days. It holds the user's `tokenVersion`, which goes up when the password changes, so every other device is signed out.
- **Email links** work once. Password resets last 1 hour and confirmations 24 hours. Only a hash of each link is stored.
- **Admins** are the addresses in `ADMIN_EMAILS`, and only once the email is confirmed.
- **Links** on profiles must start with `http://` or `https://`.
- **CSV exports** neutralise cells that a spreadsheet could run as a formula.

Request limits:

| Action | Limit |
|---|---|
| Sign in | 8 per account and 30 in total from one address, every 15 minutes |
| Register | 10 an hour from one address |
| Request a password reset | 5 an hour from one address |
| Start a tip | 20 every 10 minutes from one address |
| Resend email confirmation | 3 an hour per account |
| Change password or delete account | 8 every 15 minutes per account |

The address comes from the `x-real-ip` or `x-forwarded-for` header, so the hosting has to set it. See [Going live](going-live.md#hosting).

## Tests

`npm test` runs `tests/` with Node's test runner. It covers reading Chapa's replies, matching amounts and fees, webhook signatures, input checks, CSV export and chart dates. It needs no database, so sign-in, settlement in the database and the pages themselves aren't covered by automated tests.
