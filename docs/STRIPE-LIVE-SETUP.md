# Taking real payments in I Gotta Guy CC

Customer payments go straight to the business's own Stripe account
(`STRIPE_PAYOUT_MODE=direct`, the default). No money passes through Softwarely.

## What the business owner does (in their own Stripe dashboard)

1. Sign in to (or open) their Stripe account and finish activation:
   business details, the bank account payouts go to, identity check.
   These are the owner's own steps and terms.
2. Settings > Payment methods: keep Cards and Apple Pay on.
3. Developers > API keys > Create restricted key, named "I Gotta Guy app",
   with these permissions set to Write: Checkout Sessions, Customers,
   PaymentIntents, Refunds. Set to Read: SetupIntents, Payment methods,
   Charges, Balance transactions. Everything else: None.
4. Developers > Webhooks > Add endpoint:
   `https://igottaguy.softwarely.ai/api/webhooks/stripe`,
   event `checkout.session.completed`. Copy its signing secret.

Do steps 3 and 4 first with test mode on, then again in live mode.

## What gets pasted into Vercel (project i-gotta-guy-git, Production)

- `STRIPE_SECRET_KEY`: the restricted key from step 3 (Sensitive).
- `STRIPE_WEBHOOK_SECRET`: the signing secret from step 4 (Sensitive).

Then redeploy once. Until `STRIPE_SECRET_KEY` is set the app runs the demo
processor: nobody is asked for a card and nobody is charged.

## How money moves

- At booking: the customer saves a card or Apple Pay on Stripe's page.
  Nothing is charged.
- When the customer confirms the job is done: the saved card is charged the
  confirmed price into the owner's Stripe balance, then paid out to the
  owner's bank on Stripe's normal payout schedule.
- Tips are charged to the same saved card and land in the same account.
- Refunds come out of the same account.
