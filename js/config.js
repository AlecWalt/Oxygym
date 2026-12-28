// Site configuration.
window.OXY_CONFIG = {
  // URL of the checkout endpoint (the Cloudflare Worker in /server). It creates a Stripe
  // Checkout Session and returns its URL. Leave empty until Stripe is connected: the
  // Checkout button then says "Checkout coming soon" instead of sending anyone to pay.
  checkoutEndpoint: "",
  // Where the contact form sends messages (opens the shopper's email app). Leave empty until you have one.
  contactEmail: "",

  // Free-shipping threshold and flat shipping cost, in dollars. Shown in the bag.
  // The Worker applies the same rule when it creates the session (see server/README.md).
  freeShippingOver: 40,
  shippingCost: 4.99,
};
