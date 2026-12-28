# OxyGym checkout endpoint

GitHub Pages only serves static files, and a Stripe Checkout Session must be created with your
**secret** key on a server. This folder is that server: a small Cloudflare Worker (free tier is
plenty). Nothing here runs until you deploy it.

## One-time setup (once the Stripe account exists)

1. **Create the products in Stripe** (Dashboard → Product catalog). For Laundry Lift, add one
   product with three one-time prices: 0.5lb $6.99, 2lb $24.99, 5lb $49.99. Copy each Price ID
   (`price_...`). Start in **Test mode**.
2. **Put the Price IDs on the site**: in `js/products.js`, set each version's `stripePrice`.
3. **Allow them on the server**: in `server/wrangler.toml`, set `ALLOWED_PRICES` to the same IDs,
   comma-separated.
4. **Deploy the Worker** (needs a free Cloudflare account and Node.js):
   ```sh
   cd server
   npx wrangler login
   npx wrangler secret put STRIPE_SECRET_KEY   # paste sk_test_... (never commit it)
   npx wrangler deploy
   ```
   Wrangler prints the Worker URL, e.g. `https://oxygym-checkout.<you>.workers.dev`.
5. **Point the site at it**: in `js/config.js`, set `checkoutEndpoint` to that URL, bump the `?v=`
   numbers in `index.html`, and push.
6. Test with Stripe's test card `4242 4242 4242 4242`, any future date, any CVC.
7. When ready to take real payments: recreate the prices in Live mode, update the Price IDs in
   both places, and run `npx wrangler secret put STRIPE_SECRET_KEY` again with `sk_live_...`.

## What it does

- Accepts `POST { items: [{ price, quantity }] }` only from `ALLOWED_ORIGIN`.
- Rejects any Price ID not in `ALLOWED_PRICES`, and quantities outside 1–99.
- Looks every price up in Stripe and charges Stripe's amount, so prices can't be changed from
  the browser.
- Adds shipping: free at or above `FREE_SHIPPING_OVER_CENTS`, otherwise `SHIPPING_CENTS`. Keep
  these matching `freeShippingOver` / `shippingCost` in `js/config.js`.
- Collects a shipping address (countries in `SHIPPING_COUNTRIES`) and allows promo codes.
- Sends the shopper back to `SITE_URL?checkout=success` (the site clears the bag and shows a
  confirmation) or `?checkout=cancel` (the bag reopens, untouched).

## Later

- **Order fulfilment**: add a Stripe webhook (`checkout.session.completed`) or use the Stripe
  Dashboard's order emails. Stripe sends receipts if enabled under Settings → Emails.
- **Sales tax**: enable Stripe Tax and add `automatic_tax[enabled]=true` in `worker.js`.
