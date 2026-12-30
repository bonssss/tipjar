# Payments

The rule behind everything here: **a tip counts only after Chapa itself confirms it.** Nothing sent by a browser or a webhook is trusted.

## From tip to balance

1. `createTipAction` saves a pending tip and payment, then asks Chapa for a checkout page. The server chooses the currency and the provider.
2. The supporter pays on Chapa's page.
3. Any of these then calls `verifyByReference`:
   - Chapa's webhook
   - the page the supporter returns to
   - a check every 30 seconds while the creator has the dashboard open and has pending tips
4. `verifyByReference` asks Chapa for the payment's status, amount, currency and fee.
5. `reconcile` compares them with the tip. If they don't match, the payment stays pending and the error is logged.
6. `settlePayment` records the result, updates the goal and emails the creator.

Several checks can arrive at the same moment. The first one to change the payment row wins and the rest do nothing, so a tip can't be counted twice.

The code is in `src/lib/payments/`. `settle.ts` is the file to read first.

## Fees

For a 100 ETB tip with a 2.50 ETB fee, Chapa reports one of two things:

| Chapa charged | Who paid the fee | Taken from the creator |
|---|---|---|
| 102.50 | The supporter, on top | 0 |
| 100 | The creator, out of the tip | 2.50 |

Any other amount is refused. Tiply takes no fee of its own.

## Balance

```
balance = completed tips − fees the creator paid − payouts requested or sent
```

It's calculated from the tables each time, never stored. It covers one currency at a time: the one in the creator's settings. A creator who switches from ETB to USD has to switch back to withdraw their birr.

## Payouts

Payouts are sent by hand.

1. The creator confirms their email, adds a payout account and requests a payout. It's always the whole balance.
2. An admin sees it at `/admin` and sends the money.
3. The admin marks it as sent, or rejects it. A rejected payout goes back into the balance. The creator gets an email either way.

## Refunds

1. Refund the payment in the Chapa dashboard.
2. At `/admin`, find it by its Tiply or Chapa reference and mark it as refunded.

This takes it out of the creator's balance and goal. If the money was already paid out, the balance goes below zero and later tips fill it back up. A goal that was already completed stays marked as completed.

## Testing with Chapa

1. Put a test secret key from your Chapa dashboard in `CHAPA_SECRET_KEY`, and set `PAYMENTS_MOCK="false"`.
2. Run `npm run dev:https` and open https://localhost:3000. The certificate is made on your computer, so the browser warns you the first time: choose Advanced, then Proceed.
3. Send a tip and pay with Chapa's test details.

On plain `http` (`npm run dev`), v1 keys (`CHASECK_`) are still given a return address. With v2 keys (`CHAPA_`) you stay on Chapa's receipt, because v2 only accepts `https` return addresses. Webhooks can't reach your computer, so the return page and the dashboard do the checking instead.

`CHAPA_...` keys use Chapa's v2 API and `CHASECK_...` keys use v1. The app picks the right one from the key.

The fake checkout only runs in development. Production ignores `PAYMENTS_MOCK`.

## When a payment stays pending

1. Look it up in the Chapa dashboard by its Tiply reference, which starts with `TJ-`. If it isn't paid there, pending is correct.
2. If it is paid, open `/tip/callback?tx_ref=TJ-...` to check it again.
3. If it's still pending, look in the server log:

| Log message | Meaning |
|---|---|
| `Payment TJ-... needs review` | The amount, currency or fee doesn't match the tip. The message shows both |
| `Could not verify TJ-...` | Chapa couldn't be reached, or refused the secret key |

The dashboard only rechecks payments from the last two days. The link in step 2 works for older ones.

## The webhook

`POST /api/webhooks/chapa` reads the reference and then asks Chapa, so a forged request can't complete a payment. With `CHAPA_WEBHOOK_SECRET` set, requests without a valid `x-chapa-signature` get a 401. `GET` is there for Chapa v1, which calls the address that way.

## Adding another provider

Implement `PaymentProvider` from `types.ts` (`createCheckout` and `fetchStatus`), then add it to `provider.ts`. `fetchStatus` must ask the provider directly and return amounts in whole currency units, such as 100 for 100 ETB. Settlement works without changes.
