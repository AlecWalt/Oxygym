// OxyGym checkout endpoint — a Cloudflare Worker that creates Stripe Checkout Sessions.
//
// The site (GitHub Pages) POSTs { items: [{ price: "price_...", quantity: 2 }, ...] }.
// This Worker:
//   1. only accepts requests from the site's origin,
//   2. only accepts Price IDs on the ALLOWED_PRICES list,
//   3. looks each price up in Stripe (so the browser can't change what's charged),
//   4. adds shipping (free over the threshold), and
//   5. returns { url } for Stripe's hosted checkout page.
//
// Settings (see server/README.md):
//   STRIPE_SECRET_KEY       secret  — sk_test_... or sk_live_...
//   SITE_URL                var     — e.g. https://alecwalt.github.io/Oxygym/
//   ALLOWED_ORIGIN          var     — e.g. https://alecwalt.github.io
//   ALLOWED_PRICES          var     — comma-separated Price IDs that may be sold
//   FREE_SHIPPING_OVER_CENTS var    — default 4000 ($40)
//   SHIPPING_CENTS          var     — default 499 ($4.99)
//   SHIPPING_COUNTRIES      var     — comma-separated ISO codes, default "US"

const STRIPE = "https://api.stripe.com/v1";
const MAX_LINES = 20, MAX_QTY = 99;

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGIN || "").replace(/\/$/, "");
    const cors = {
      "Access-Control-Allow-Origin": allowed,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin",
    };
    const reply = (status, body) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

    if (!allowed || origin !== allowed) return reply(403, { error: "Not allowed." });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return reply(405, { error: "Use POST." });
    if (!env.STRIPE_SECRET_KEY || !env.SITE_URL) return reply(503, { error: "Checkout isn't configured yet." });

    // ---- Validate the request ----
    let body;
    try { body = await request.json(); } catch { return reply(400, { error: "Invalid request." }); }
    const allowList = new Set((env.ALLOWED_PRICES || "").split(",").map((s) => s.trim()).filter(Boolean));
    const merged = new Map();
    for (const it of Array.isArray(body && body.items) ? body.items : []) {
      const price = typeof it.price === "string" ? it.price.trim() : "";
      const qty = Number(it.quantity);
      if (!/^price_[A-Za-z0-9]+$/.test(price) || !allowList.has(price)) return reply(400, { error: "An item in your bag isn't available." });
      if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return reply(400, { error: "Invalid quantity." });
      merged.set(price, Math.min(MAX_QTY, (merged.get(price) || 0) + qty));
    }
    if (!merged.size || merged.size > MAX_LINES) return reply(400, { error: "Your bag is empty." });

    // ---- Look up real prices in Stripe ----
    const auth = { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` };
    let subtotal = 0, currency = null;
    for (const [id, qty] of merged) {
      const r = await fetch(`${STRIPE}/prices/${id}`, { headers: auth });
      if (!r.ok) return reply(400, { error: "An item in your bag isn't available." });
      const p = await r.json();
      if (!p.active || p.type !== "one_time" || typeof p.unit_amount !== "number") return reply(400, { error: "An item in your bag isn't available." });
      if (currency && p.currency !== currency) return reply(400, { error: "Mixed currencies aren't supported." });
      currency = p.currency;
      subtotal += p.unit_amount * qty;
    }

    // ---- Shipping ----
    const freeOver = int(env.FREE_SHIPPING_OVER_CENTS, 4000);
    const shipCost = subtotal >= freeOver ? 0 : int(env.SHIPPING_CENTS, 499);
    const countries = (env.SHIPPING_COUNTRIES || "US").split(",").map((s) => s.trim().toUpperCase()).filter(Boolean);

    // ---- Create the Checkout Session ----
    const site = env.SITE_URL.endsWith("/") ? env.SITE_URL : env.SITE_URL + "/";
    const form = new URLSearchParams();
    form.set("mode", "payment");
    form.set("success_url", `${site}?checkout=success&session_id={CHECKOUT_SESSION_ID}`);
    form.set("cancel_url", `${site}?checkout=cancel`);
    form.set("allow_promotion_codes", "true");
    form.set("billing_address_collection", "auto");
    countries.forEach((c, i) => form.set(`shipping_address_collection[allowed_countries][${i}]`, c));
    form.set("shipping_options[0][shipping_rate_data][type]", "fixed_amount");
    form.set("shipping_options[0][shipping_rate_data][fixed_amount][amount]", String(shipCost));
    form.set("shipping_options[0][shipping_rate_data][fixed_amount][currency]", currency);
    form.set("shipping_options[0][shipping_rate_data][display_name]", shipCost ? "Standard shipping" : "Free shipping");
    let n = 0;
    for (const [id, qty] of merged) {
      form.set(`line_items[${n}][price]`, id);
      form.set(`line_items[${n}][quantity]`, String(qty));
      n++;
    }

    const res = await fetch(`${STRIPE}/checkout/sessions`, {
      method: "POST",
      headers: { ...auth, "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
    });
    const session = await res.json().catch(() => ({}));
    if (!res.ok || !session.url) {
      console.log("Stripe error", res.status, session && session.error && session.error.message);
      return reply(502, { error: "Checkout is unavailable right now. Please try again." });
    }
    return reply(200, { url: session.url });
  },
};

function int(v, fallback) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}
