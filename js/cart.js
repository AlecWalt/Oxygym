// Simple cart stored in localStorage. No checkout backend yet.
window.Cart = (function () {
  const KEY = "oxygym-cart";
  const read = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
  };
  const write = (items) => {
    localStorage.setItem(KEY, JSON.stringify(items));
    document.dispatchEvent(new CustomEvent("cart:change"));
  };
  return {
    items: read,
    add(productId, versionId, qty = 1) {
      const items = read();
      const hit = items.find((i) => i.productId === productId && i.versionId === versionId);
      if (hit) hit.qty += qty; else items.push({ productId, versionId, qty });
      write(items);
    },
    setQty(productId, versionId, qty) {
      let items = read();
      const hit = items.find((i) => i.productId === productId && i.versionId === versionId);
      if (!hit) return;
      hit.qty = qty;
      items = items.filter((i) => i.qty > 0);
      write(items);
    },
    count: () => read().reduce((n, i) => n + i.qty, 0),
    clear: () => write([]),
  };
})();
