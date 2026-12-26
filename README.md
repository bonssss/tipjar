# Tiply

Get tipped for what you're good at. Creators share a page or QR code, supporters pay in birr through Chapa, and creators request payouts of their balance.

Built with Next.js 16 (App Router, Server Actions), TypeScript, Tailwind CSS 4, Prisma and PostgreSQL.

## Run it locally

1. `npm install`
2. `cp .env.example .env`, then set `DATABASE_URL` and `AUTH_SECRET` (`openssl rand -base64 48`). Set `PAYMENTS_MOCK="true"` to pay on a fake checkout instead of Chapa.
3. `npm run prisma:deploy` creates the tables.
4. `npm run prisma:seed` adds demo data. **It deletes everything in the database first**, so it only runs against localhost.
5. `npm run dev`, then open http://localhost:3000

### Testing with Chapa

Chapa only sends people back to `https://` addresses, so use `npm run dev:https` and open https://localhost:3000. The certificate is made on your machine, so the browser warns once: choose Advanced, then Proceed. Chapa's webhooks can't reach localhost; the return page and the dashboard check the payment instead.

Demo accounts, all with the password `password123`:

| Email | Page |
|---|---|
| `bonsa@example.com` | `/tip/bonsa` |
| `sara@example.com` | `/tip/sara` |
| `mina@example.com` | `/tip/mina` |

### Upgrading a database made with `prisma db push`

Back it up, then mark the original tables as already created and apply the rest:

```bash
npx prisma migrate resolve --applied 0_init
npm run prisma:deploy
```

## Going live

- Set every value in `.env.example`. The app refuses to sign sessions with a missing, short or publicly known `AUTH_SECRET`.
- `NEXT_PUBLIC_APP_URL` must be your real `https://` address.
- In the Chapa dashboard, point webhooks at `https://your-domain/api/webhooks/chapa` and copy the secret into `CHAPA_WEBHOOK_SECRET`.
- Set `RESEND_API_KEY` and `EMAIL_FROM`. Password resets and email confirmation depend on them, and payouts need a confirmed email.
- Run `npm run prisma:deploy` before each release.

## How payments work

1. `createTipAction` saves a pending tip and opens a Chapa checkout. The server picks the currency and provider.
2. The webhook, the return page and a background check on the dashboard all call `verifyByReference`. It asks Chapa directly and ignores any status sent by the browser.
3. The amount and currency must match exactly. A mismatch is logged and left pending.
4. `settlePayment` applies the result once, however many callers arrive together.

Balance = completed tips − fees reported by Chapa − payouts requested or sent.

Payouts are sent by hand. Accounts listed in `ADMIN_EMAILS` see requests at `/admin`, send the money, then mark it as sent. Refunds work the same way: refund in Chapa, then record it at `/admin`.

To show a creator on the home page, set `featured` on their profile (`npx prisma studio`).

## Layout

```
prisma/            schema, migrations, demo data
src/actions/       server actions
src/app/           routes
src/components/    by feature, with shared/ and ui/
src/lib/payments/  Chapa client, test provider, settlement
src/lib/           auth, balance, email, rate limits, validation
tests/             unit tests
```

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```
