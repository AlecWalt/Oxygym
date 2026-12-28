// Cart stored in localStorage. Checkout is handled by js/checkout.js (Stripe).
window.Cart = (function () {
  const KEY = "oxygym-cart";
  // Drop items whose product or version no longer exists (e.g. after a size change).
  const valid = (i) => {
    const p = (window.PRODUCTS || []).find((x) => x.id === i.productId);
    return !!(p && p.versions.some((v) => v.id === i.versionId) && i.qty > 0);
  };
  const read = () => {
    try { return (JSON.parse(localStorage.getItem(KEY)) || []).filter(valid); } catch { return []; }
  };
  const write = (items) => {
    localStorage.setItem(KEY, JSON.stringify(items));
    document.dispatchEvent(new CustomEvent("cart:change"));
  };
  const same = (i, productId, versionId) => i.productId === productId && i.versionId === versionId;
  return {
    items: read,
    add(productId, versionId, qty = 1) {
      const items = read();
      const hit = items.find((i) => same(i, productId, versionId));
      if (hit) hit.qty = Math.min(99, hit.qty + qty); else items.push({ productId, versionId, qty });
      write(items);
    },
    setQty(productId, versionId, qty) {
      let items = read();
      const hit = items.find((i) => same(i, productId, versionId));
      if (!hit) return;
      hit.qty = Math.max(0, Math.min(99, qty));
      items = items.filter((i) => i.qty > 0);
      write(items);
    },
    remove(productId, versionId) {
      write(read().filter((i) => !same(i, productId, versionId)));
    },
    count: () => read().reduce((n, i) => n + i.qty, 0),
    clear: () => write([]),
  };
})();
