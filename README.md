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
js/products.js    Product catalog — names, 3 versions each, prices, ingredients
js/cart.js        Cart stored in localStorage
js/app.js         Hash router and views: home, shop, product, cart
```

## Pages

- `#/` — landing page
- `#/shop` — product grid with filters
- `#/product/laundry-lift` — Laundry Lift with version picker and full ingredient list
- `#/product/gym-juice` — Gym Juice placeholder (coming soon)
- `#/cart` — bag with quantity controls (checkout not connected yet)

## To do

- Product photos (currently styled placeholder blocks)
- Confirm the 7th enzyme in Laundry Lift (placeholder in `js/products.js`)
- Gym Juice ingredients, versions and pricing
- Real checkout (e.g. Shopify or Stripe)
