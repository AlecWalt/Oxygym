// Stripe Checkout hand-off.
// The browser never sees a secret key and never decides the price: it sends Stripe Price IDs
// and quantities to the checkout endpoint (server/worker.js), which looks the prices up in
// Stripe, creates a Checkout Session and returns its URL. The shopper then pays on Stripe's
// hosted page and comes back to #/success or #/cart.
window.Checkout = (function () {
  const cfg = () => window.OXY_CONFIG || {};

  function lineItems(items) {
    return items.map((i) => {
      const p = PRODUCTS.find((x) => x.id === i.productId);
      const v = p && p.versions.find((x) => x.id === i.versionId);
      return { price: v && v.stripePrice, quantity: i.qty, name: p ? `${p.name} ${v ? v.label : ""}` : i.productId };
    });
  }

  // Ready only when an endpoint is set and every item in the bag has a Stripe Price ID.
  function status(items) {
    if (!cfg().checkoutEndpoint) return { ready: false, reason: "Checkout coming soon" };
    const missing = lineItems(items).filter((l) => !l.price);
    if (missing.length) return { ready: false, reason: `${missing[0].name.trim()} isn't available to buy yet` };
    return { ready: true };
  }

  async function start(items) {
    const s = status(items);
    if (!s.ready) throw new Error(s.reason);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let res;
    try {
      res = await fetch(cfg().checkoutEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: lineItems(items).map(({ price, quantity }) => ({ price, quantity })) }),
        signal: controller.signal,
      });
    } catch (e) {
      throw new Error(e.name === "AbortError" ? "Checkout timed out. Please try again." : "Couldn't reach checkout. Check your connection.");
    } finally {
      clearTimeout(timer);
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.url) throw new Error(data.error || "Checkout is unavailable right now.");
    window.location.assign(data.url);
  }

  return { status, start };
})();
