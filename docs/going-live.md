# Going live

## Settings

| Setting | Needed | What it's for |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL address |
| `AUTH_SECRET` | Yes | Signs login sessions. Use the output of `openssl rand -base64 48`. Changing it signs everyone out |
| `NEXT_PUBLIC_APP_URL` | Yes | Your `https://` address. **Set it before building**, because it can be fixed into the build |
| `CHAPA_SECRET_KEY` | Yes | Your live Chapa key |
| `CHAPA_WEBHOOK_SECRET` | Strongly advised | Rejects webhooks that Chapa didn't sign |
| `RESEND_API_KEY`, `EMAIL_FROM` | Yes | Email. Without them nobody can reset a password, confirm their email or request a payout. Resend has to verify the domain in `EMAIL_FROM` |
| `ADMIN_EMAILS` | Yes | Who can open `/admin`, separated by commas |
| `PAYMENTS_MOCK` | No | Development only. Production ignores it |

Keep these in your host's settings, never in the repository. If a secret is ever committed, replace it: deleting it in a later commit doesn't remove it from the history.

## Hosting

Any host that runs Node.js 20.9 or newer works. It needs:

- **HTTPS.** Chapa won't return people to a plain `http` address, and the session cookie needs it.
- **A proxy that sets the visitor's address.** Request limits use `x-real-ip`, then `x-forwarded-for`. On your own server, make the proxy overwrite both, or visitors can fake them and get around the limits. In nginx:
  ```nginx
  proxy_set_header X-Real-IP $remote_addr;
  proxy_set_header X-Forwarded-For $remote_addr;
  ```

## First release

1. Add the settings above.
2. Start with an empty database and apply the migrations. Never run the seed script on it.
   ```bash
   npm ci
   npm run prisma:deploy
   npm run build
   npm start
   ```
3. In the Chapa dashboard, set the webhook address to `https://your-domain/api/webhooks/chapa` and copy its secret into `CHAPA_WEBHOOK_SECRET`.
4. Register with an address from `ADMIN_EMAILS` and confirm it from the email. `/admin` should open.
5. Send yourself a small real tip. Check that it reaches the receipt, the dashboard and your inbox.
6. Have someone qualified review `/terms` and `/privacy`. They're drafts.

## Later releases

Back up the database, apply the migrations, then build and restart:

```bash
pg_dump --format=custom --file=tiply.dump "postgresql://user:password@host:5432/tiply"
npm ci
npm run prisma:deploy
npm run build
```

`pg_dump` doesn't accept the `?schema=public` ending that Prisma uses, so leave it off. Backups contain personal data and password hashes, so keep them private.

## Upgrading an older database

A database made with `prisma db push` has tables but no migration history. After a backup, mark the first migration as done and apply the rest:

```bash
npx prisma migrate resolve --applied 0_init
npm run prisma:deploy
```

## Day to day

- **Payouts:** check `/admin` regularly. Nothing alerts you about new requests.
- **Refunds and stuck payments:** see [Payments](payments.md#refunds).
- **Home page creators:** run `npx prisma studio`, open `Profile` and turn on `featured`. The home page shows up to three.
- **Security updates:** run `npm audit` and keep Next.js current.

## Not built yet

- Automatic payout transfers
- Two-factor sign-in
- Image uploads. Profile pictures are links to images hosted elsewhere
- Changing an account's email address
- Browser and database tests that run in CI
