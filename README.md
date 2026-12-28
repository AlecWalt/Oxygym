# OxyGym

Mobile-first storefront for **OxyGym** — gym-branded laundry care. *Simply Stronger.*

Plain HTML, CSS and JavaScript. No build step, no dependencies.

## Run locally

Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Structure

```
index.html        App shell (header, menu, footer)
css/styles.css    All styles, mobile-first
js/config.js      Checkout endpoint and shipping settings
js/haptics.js     Phone haptics (Android vibration; iPhone system tick on iOS 18+)
js/products.js    Product catalog — names, 3 versions each, prices, Stripe Price IDs, ingredients
js/cart.js        Cart stored in localStorage
js/checkout.js    Sends the bag to the checkout endpoint and redirects to Stripe
server/           Cloudflare Worker that creates Stripe Checkout Sessions (see server/README.md)
js/app.js         Hash router, views (home, shop, product) and the bottom bag card
```

## Pages

- `#/` — landing page
- `#/shop` — product grid with filters
- `#/product/laundry-lift` — Laundry Lift with version picker and full ingredient list
- `#/product/gym-juice` — Gym Juice placeholder (coming soon)
- Bag — a card at the bottom of the screen. It pops up when an item is added, then folds away; the bag button in the header opens it with the full bag (`#/cart` links open it too). Each item has a delete button. Checkout goes to Stripe once it's connected.

## Design standards

All changes must follow [DESIGN_STANDARDS.md](DESIGN_STANDARDS.md): text animations only move and fade (no color or scale changes), and blues are never layered or partially transparent.

## Publishing updates

The site is served by GitHub Pages from `main`. Browsers cache CSS and JS, so when you change
`css/` or `js/` files, bump the `?v=` number on their links in `index.html` (all four together)
so visitors get the new version right away.

## Payments (Stripe Checkout)

Checkout is built but switched off until a Stripe account exists: the bag's Checkout button
says "Checkout coming soon". To turn it on, follow **server/README.md**. In short: create the
prices in Stripe, paste their Price IDs into `js/products.js`, deploy the Worker in `server/`
with your secret key, and set `checkoutEndpoint` in `js/config.js`. Card details are entered
only on Stripe's hosted page; this site never sees them or your secret key.

## Adding product photos

Put images in an `images/` folder and list them in the product's `photos` array in `js/products.js`, e.g. `photos: ["images/laundry-lift-1.jpg", "images/laundry-lift-2.jpg"]`. Square images (1:1) fit the gallery best. With no photos, the gallery shows placeholder slides.

## To do

- Product photos (currently styled placeholder blocks)
- Confirm the 7th enzyme in Laundry Lift (placeholder in `js/products.js`)
- Gym Juice ingredients, versions and pricing
