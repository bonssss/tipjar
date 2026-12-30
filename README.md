# Tiply

Get tipped for what you're good at. Creators share a page or a QR code, supporters pay in birr through [Chapa](https://chapa.co), and creators request payouts of their balance.

| Light | Dark |
|---|---|
| ![Tiply home page in light mode](docs/images/home-light.png) | ![Tiply home page in dark mode](docs/images/home-dark.png) |

The look comes from an azmari night, where a good verse earns the singer a birr note stuck to the forehead.

## What it does

**Supporters**
- Tip with Telebirr, CBE Birr or a card, without an account
- Leave a message, or tip without giving a name if the creator allows it
- Get a receipt they can print

**Creators**
- A public page at `/tip/username`, with a QR code, suggested amounts and a goal
- A dashboard with balance, charts, tip history and CSV export
- Payout requests to a mobile wallet or bank account
- Emails for new tips and goals

**Admins**
- A page at `/admin` to handle payouts and record refunds

Built with Next.js 16 (App Router and Server Actions), React 19, TypeScript, Tailwind CSS 4, Prisma 6 and PostgreSQL.

## Run it locally

You need Node.js 20.9 or newer (CI uses 22) and PostgreSQL.

1. Install the packages:
   ```bash
   npm install
   ```
2. Create a database user and an empty database. `createuser` asks you to choose a password; letters and numbers are safest, because symbols can break the address in the next step.
   ```bash
   sudo -u postgres createuser --pwprompt tiply
   sudo -u postgres createdb --owner=tiply tiply
   ```
3. Create your settings file with `cp .env.example .env`, then set these three values in it:
   ```bash
   DATABASE_URL="postgresql://tiply:YOUR_PASSWORD@localhost:5432/tiply?schema=public"
   AUTH_SECRET="paste the output of: openssl rand -base64 48"
   PAYMENTS_MOCK="true"
   ```
4. Create the tables, add demo data and start the app:
   ```bash
   npm run prisma:deploy
   npm run prisma:seed
   npm run dev
   ```
5. Open http://localhost:3000 and sign in as `bonsa@example.com` with the password `password123`.

> **`prisma:seed` deletes the users, tips, goals and payments in the database first.** It refuses to run against anything but localhost.

`sara@example.com` and `mina@example.com` are demo accounts too, with the same password. Their pages are `/tip/sara` and `/tip/mina`.

With `PAYMENTS_MOCK="true"`, tips go to a fake checkout where you choose whether the payment works. To test with Chapa itself, see [Testing with Chapa](docs/payments.md#testing-with-chapa).

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server on http://localhost:3000 |
| `npm run dev:https` | The same on https://localhost:3000, which Chapa v2 keys (`CHAPA_`) need to send people back |
| `npm run build`, `npm start` | Production build, then run it |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Unit tests |
| `npm run prisma:deploy` | Apply database migrations |
| `npm run prisma:seed` | Replace the local data with demo data |
| `npx prisma studio` | Browse and edit the database |

## Documentation

| Guide | Read it when you want to |
|---|---|
| [Architecture](docs/architecture.md) | Find your way around the code, routes and database |
| [Payments](docs/payments.md) | Understand or change how money is confirmed, counted, paid out and refunded |
| [Going live](docs/going-live.md) | Deploy the app, set it up for real payments and run it day to day |
| [Design](docs/design.md) | Add or change a page and keep both themes working |

## Contributing

Work on a branch and open a pull request to `main`. CI runs lint, typecheck, tests and the build, so run them first:

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

This version of Next.js differs from older ones. Its own guides are in `node_modules/next/dist/docs/` after installing.

## Problems you might hit

| What you see | What to do |
|---|---|
| `Authentication failed against database server` | The user or password in `DATABASE_URL` is wrong |
| `The column ... does not exist` | The database is behind the code. Run `npm run prisma:deploy` |
| `P3005: The database schema is not empty` | The tables were made with `prisma db push`. See [Upgrading an older database](docs/going-live.md#upgrading-an-older-database) |
| `AUTH_SECRET is missing or shorter than 32 characters` | Set it in `.env` to the output of `openssl rand -base64 48` |
| `AUTH_SECRET is the public example value` | Production refuses the value once printed in this README. Generate your own |
| Secure connection error after paying | Chapa returned you to `https` but the server is on `http`. Use `npm run dev:https` |
| A tip stays pending | See [When a payment stays pending](docs/payments.md#when-a-payment-stays-pending) |
| No emails arrive locally | Without `RESEND_API_KEY`, emails are printed in the terminal, links included |
