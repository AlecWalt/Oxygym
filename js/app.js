// OxyGym — tiny hash-router SPA. Routes: #/, #/shop, #/product/:id, #/cart
(function () {
  const app = document.getElementById("app");
  const $ = (sel, el = document) => el.querySelector(sel);
  const money = (n) => "$" + n.toFixed(2);
  const find = (id) => PRODUCTS.find((p) => p.id === id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Product image for cards, feature block and bag: first photo, or a plain placeholder.
  const CAMERA_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="3"/><path d="M8 6l1.5-2h5L16 6"/><circle cx="12" cy="13" r="3.5"/></svg>`;
  const productImage = (p, cls = "") => `
    <div class="pimg ${cls}">
      ${p.photos && p.photos.length
        ? `<img src="${esc(p.photos[0])}" alt="${esc(p.name)}" loading="lazy" draggable="false">`
        : `<div class="pimg-ph">${CAMERA_ICON}<span>Photo Coming Soon</span></div>`}
    </div>`;

  // Swipeable, borderless product photo gallery
  const PLACEHOLDER_SLIDES = 3;
  const gallery = (p) => {
    const photos = p.photos && p.photos.length ? p.photos : null;
    const n = photos ? photos.length : PLACEHOLDER_SLIDES;
    const slides = Array.from({ length: n }, (_, i) => `
      <div class="slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${n}">
        ${photos
          ? `<img src="${esc(photos[i])}" alt="${esc(p.name)} photo ${i + 1}" ${i ? 'loading="lazy"' : ""} draggable="false">`
          : `<div class="slide-ph">
               ${CAMERA_ICON}
               <span>Photo ${i + 1} · Coming Soon</span>
             </div>`}
      </div>`).join("");
    return `
      <div class="gallery" aria-roledescription="carousel" aria-label="${esc(p.name)} photos">
        <div class="gallery-track" id="galleryTrack">${slides}</div>
        ${n > 1 ? `
        <div class="gallery-dots">
          ${Array.from({ length: n }, (_, i) => `<button class="dot ${i ? "" : "active"}" data-slide="${i}" aria-label="Show photo ${i + 1}"></button>`).join("")}
        </div>
        <span class="gallery-count" id="galleryCount">1 / ${n}</span>` : ""}
      </div>`;
  };

  function bindGallery() {
    const track = $("#galleryTrack");
    if (!track) return;
    const dots = [...app.querySelectorAll(".gallery-dots .dot")];
    const count = $("#galleryCount");
    let current = 0;
    const update = () => {
      const i = Math.round(track.scrollLeft / track.clientWidth);
      if (i === current) return;
      current = i;
      dots.forEach((d, j) => d.classList.toggle("active", j === i));
      if (count) count.textContent = `${i + 1} / ${dots.length}`;
    };
    track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    dots.forEach((d) =>
      d.addEventListener("click", () =>
        track.scrollTo({ left: +d.dataset.slide * track.clientWidth, behavior: "smooth" })
      )
    );
  }

  const priceFrom = (p) =>
    p.status === "coming-soon" ? "Coming Soon" : "From " + money(Math.min(...p.versions.map((v) => v.price)));

  const card = (p) => `
    <a class="card" href="#/product/${p.id}">
      ${productImage(p)}
      ${p.status === "coming-soon" ? '<span class="chip chip-soon">Coming Soon</span>' : '<span class="chip">New</span>'}
      <div class="card-body">
        <div class="card-tag">${esc(p.tag)}</div>
        <div class="card-name">${esc(p.name)}</div>
        <div class="card-meta">${p.versions.length} versions</div>
        <div class="card-price">${priceFrom(p)}</div>
      </div>
    </a>`;

  // ---------- Views ----------
  const views = {
    home() {
      const lift = find("laundry-lift");
      return `
      <section class="hero">
        <div class="hero-inner">
          <p class="eyebrow">Performance Laundry Care</p>
          <h1 class="hero-title">Train<br>Hard.<br><span class="accent">Wash<br>Harder.</span></h1>
          <p class="hero-sub">Gym kit takes a beating. OxyGym is built to take the sweat, stains and stink out of it.</p>
          <div class="hero-ctas">
            <a href="#/shop" class="btn btn-primary">Shop Now</a>
            <a href="#/product/laundry-lift" class="btn btn-ghost">Laundry Lift</a>
          </div>
        </div>
        <div class="hero-stripe">SIMPLY STRONGER · SIMPLY STRONGER · SIMPLY STRONGER · SIMPLY STRONGER ·</div>
      </section>

      <section class="section">
        <div class="section-head">
          <h2 class="h2">The Lineup</h2>
          <a href="#/shop" class="link-arrow">View All</a>
        </div>
        <div class="rail">${PRODUCTS.map(card).join("")}</div>
      </section>

      <section class="section stats">
        <div class="stat"><span class="stat-n">7</span><span class="stat-l">Active Enzymes</span></div>
        <div class="stat"><span class="stat-n">O<sub>2</sub></span><span class="stat-l">Oxygen Boost</span></div>
        <div class="stat"><span class="stat-n">+1</span><span class="stat-l">Works With Your Detergent</span></div>
      </section>

      <section class="feature">
        ${productImage(lift, "pimg-tall")}
        <div class="feature-body">
          <p class="eyebrow">Flagship</p>
          <h2 class="h2">Laundry Lift</h2>
          <p>${esc(lift.description)}</p>
          <a href="#/product/laundry-lift" class="btn btn-primary btn-block">Shop Laundry Lift</a>
        </div>
      </section>

      <section class="section why">
        <h2 class="h2">Why OxyGym</h2>
        <ul class="why-list">
          <li><strong>Built for synthetics.</strong> Gym fabrics trap odor. Our formula is designed to break it down.</li>
          <li><strong>Booster, not a swap.</strong> Keep your detergent. Just add a scoop.</li>
          <li><strong>Stain-lifting enzymes.</strong> Seven enzymes targeting sweat, oils and grime.</li>
        </ul>
      </section>

      <section class="cta-band">
        <h2 class="h2">Your Kit Deserves Better.</h2>
        <a href="#/shop" class="btn btn-invert">Shop The Range</a>
      </section>`;
    },

    shop() {
      return `
      <section class="page-head">
        <p class="eyebrow">All Products</p>
        <h1 class="h1">Shop</h1>
        <p class="muted">${PRODUCTS.length} products · ${PRODUCTS.reduce((n, p) => n + p.versions.length, 0)} versions</p>
      </section>
      <div class="filters" role="tablist">
        <button class="pill active" data-filter="all">All</button>
        <button class="pill" data-filter="available">Available</button>
        <button class="pill" data-filter="coming-soon">Coming Soon</button>
      </div>
      <section class="grid" id="grid">${PRODUCTS.map(card).join("")}</section>`;
    },

    product(id) {
      const p = find(id);
      if (!p) return views.notFound();
      const soon = p.status === "coming-soon";
      const def = p.versions.find((v) => v.badge === "Most Popular") || p.versions[0];
      const ingRow = (i) => `
        <li class="${i.placeholder ? "is-ph" : ""}">
          <span class="ing-name">${esc(i.name)}</span>
          <span class="ing-role">${esc(i.role)}</span>
        </li>`;
      return `
      <section class="pdp">
        <a href="#/shop" class="back">← Shop</a>
        ${gallery(p)}
        <div class="pdp-body">
          <div class="card-tag">${esc(p.tag)}</div>
          <h1 class="h1">${esc(p.name)}</h1>
          <div class="pdp-price" id="pdpPrice">${soon ? "Coming Soon" : money(def.price)}</div>
          <p class="pdp-short">${esc(p.short)}</p>

          <div class="opt-label">Version: <strong id="verLabel">${esc(def.label)}</strong></div>
          <div class="versions" role="radiogroup" aria-label="Choose version">
            ${p.versions.map((v) => `
              <button class="ver ${v.id === def.id ? "active" : ""}" role="radio" aria-checked="${v.id === def.id}"
                data-ver="${v.id}" data-price="${v.price}" data-label="${esc(v.label)}">
                ${v.badge ? `<span class="ver-badge">${esc(v.badge)}</span>` : ""}
                <span class="ver-label">${esc(v.label)}</span>
                <span class="ver-sub">${esc(v.sub)}</span>
                <span class="ver-price">${soon ? "—" : money(v.price)}</span>
              </button>`).join("")}
          </div>

          ${soon
            ? `<button class="btn btn-primary btn-block" disabled>Coming Soon</button>
               <p class="muted small center">Product details are placeholders for now.</p>`
            : `<div class="qty-row">
                 <div class="qty" aria-label="Quantity">
                   <button data-q="-1" aria-label="Decrease">−</button>
                   <span id="qty">1</span>
                   <button data-q="1" aria-label="Increase">+</button>
                 </div>
                 <button class="btn btn-primary grow btn-add" id="addBtn"><span class="btn-text">Add To Bag</span></button>
               </div>`}

          <div class="accordion">
            <details open>
              <summary>Description</summary>
              <p>${esc(p.description)}</p>
            </details>
            <details ${soon ? "" : "open"}>
              <summary>Ingredients</summary>
              <ul class="ing">${p.ingredients.map(ingRow).join("")}</ul>
              ${p.enzymes.length ? `
                <h3 class="ing-h">Enzyme Blend <span class="muted">(${p.enzymes.length})</span></h3>
                <ul class="ing">${p.enzymes.map(ingRow).join("")}</ul>` : ""}
            </details>
            <details>
              <summary>How To Use</summary>
              <ol class="howto">${p.howTo.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
            </details>
          </div>
        </div>
      </section>
      <div class="sticky-buy" id="stickyBuy" ${soon ? "hidden" : ""} aria-hidden="true">
        <div class="sb-content">
          <div><div class="sb-name">${esc(p.name)}</div><div class="sb-price" id="sbPrice">${money(def.price)}</div></div>
          <button class="btn btn-primary" id="addBtn2" tabindex="-1">Add To Bag</button>
        </div>
        <div class="sb-check" aria-hidden="true"></div>
      </div>`;
    },

    cart() {
      const items = Cart.items()
        .map((i) => {
          const p = find(i.productId);
          const v = p && p.versions.find((x) => x.id === i.versionId);
          return p && v ? { ...i, p, v } : null;
        })
        .filter(Boolean);
      if (!items.length) {
        return `
        <section class="page-head center">
          <h1 class="h1">Your Bag</h1>
          <p class="muted">Your bag is empty.</p>
          <a href="#/shop" class="btn btn-primary">Start Shopping</a>
        </section>`;
      }
      const subtotal = items.reduce((n, i) => n + i.v.price * i.qty, 0);
      const ship = subtotal >= 40 ? 0 : 4.99;
      return `
      <section class="page-head"><h1 class="h1">Your Bag</h1></section>
      <ul class="bag">
        ${items.map((i) => `
          <li class="bag-item">
            ${productImage(i.p, "pimg-thumb")}
            <div class="bag-info">
              <div class="bag-name">${esc(i.p.name)}</div>
              <div class="muted small">${esc(i.v.label)} · ${esc(i.v.sub)}</div>
              <div class="qty qty-sm">
                <button data-cq="-1" data-p="${i.p.id}" data-v="${i.v.id}" aria-label="Decrease">−</button>
                <span>${i.qty}</span>
                <button data-cq="1" data-p="${i.p.id}" data-v="${i.v.id}" aria-label="Increase">+</button>
              </div>
            </div>
            <div class="bag-price">${money(i.v.price * i.qty)}</div>
          </li>`).join("")}
      </ul>
      <section class="summary">
        <div class="sum-row"><span>Subtotal</span><span>${money(subtotal)}</span></div>
        <div class="sum-row"><span>Shipping</span><span>${ship ? money(ship) : "FREE"}</span></div>
        <div class="sum-row sum-total"><span>Total</span><span>${money(subtotal + ship)}</span></div>
        <button class="btn btn-primary btn-block" id="checkoutBtn">Checkout</button>
        <p class="muted small center">Checkout is not connected yet.</p>
      </section>`;
    },

    notFound() {
      return `<section class="page-head center"><h1 class="h1">404</h1><p class="muted">Page not found.</p><a href="#/" class="btn btn-primary">Go Home</a></section>`;
    },
  };

  // ---------- Behaviour per view ----------
  function bindProduct(id) {
    const p = find(id);
    if (!p) return;
    bindGallery();
    let ver = (p.versions.find((v) => v.badge === "Most Popular") || p.versions[0]).id;
    let qty = 1;
    app.querySelectorAll(".ver").forEach((b) =>
      b.addEventListener("click", () => {
        app.querySelectorAll(".ver").forEach((x) => { x.classList.remove("active"); x.setAttribute("aria-checked", "false"); });
        b.classList.add("active");
        b.setAttribute("aria-checked", "true");
        ver = b.dataset.ver;
        $("#verLabel").textContent = b.dataset.label;
        if (p.status !== "coming-soon") {
          const price = money(+b.dataset.price);
          $("#pdpPrice").textContent = price;
          $("#sbPrice").textContent = price;
        }
      })
    );
    app.querySelectorAll("[data-q]").forEach((b) =>
      b.addEventListener("click", () => {
        qty = Math.max(1, Math.min(20, qty + +b.dataset.q));
        $("#qty").textContent = qty;
      })
    );
    const add = () => {
      Cart.add(p.id, ver, qty);
      const v = p.versions.find((x) => x.id === ver);
      announce(`Added ${qty} × ${p.name} ${v.label} to bag`);
    };

    const a1 = $("#addBtn"), a2 = $("#addBtn2"), bar = $("#stickyBuy");
    if (!a1 || !bar) return;

    // Inline button: text fades, swirl-to-check plays inside the button.
    a1.addEventListener("click", async () => {
      if (a1.classList.contains("done")) return;
      add();
      a1.classList.add("done");
      await playCheck(a1);
      await wait(700);
      a1.classList.remove("done");
      await wait(250);
      clearCheck(a1);
    });

    // Sticky bar: grows, content fades, swirl-to-check plays in the middle.
    a2.addEventListener("click", async () => {
      if (bar.classList.contains("adding")) return;
      add();
      bar.classList.add("adding");
      await wait(260);
      await playCheck($(".sb-check", bar));
      await wait(750);
      bar.classList.remove("adding");
      await wait(300);
      clearCheck($(".sb-check", bar));
      setBarVisible(barWanted);
    });

    // Show the sticky bar only once the inline Add To Bag row has scrolled off the top.
    let barWanted = false;
    const setBarVisible = (on) => {
      if (bar.classList.contains("adding")) return; // finish the animation first
      bar.classList.toggle("visible", on);
      bar.setAttribute("aria-hidden", String(!on));
      a2.tabIndex = on ? 0 : -1;
    };
    observer = new IntersectionObserver(([e]) => {
      barWanted = !e.isIntersecting && e.boundingClientRect.top < 56;
      setBarVisible(barWanted);
    }, { rootMargin: "-56px 0px 0px 0px" });
    observer.observe($(".qty-row"));
  }

  // ---------- Swirl → checkmark animation ----------
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  // One continuous stroke: a full loop around the circle that flows into a checkmark.
  const SWIRL_PATH = "M6 26A20 20 0 1 1 46 26A20 20 0 1 1 6 26C9.5 26 12.5 24 16 27L23 34L37 19";
  const CHECK_LEN = Math.hypot(7, 7) + Math.hypot(14, 15);

  function playCheck(host) {
    clearCheck(host);
    host.insertAdjacentHTML("beforeend",
      `<svg class="swirl" viewBox="0 0 52 52" aria-hidden="true"><path d="${SWIRL_PATH}"/></svg>`);
    const svg = host.querySelector(".swirl"), path = svg.querySelector("path");
    const L = path.getTotalLength(), D = CHECK_LEN;
    path.style.strokeDasharray = `${D} ${L}`;
    const dur = reduceMotion.matches ? 1 : 950;
    // A short dash travels around the loop and comes to rest exactly on the check.
    const draw = path.animate(
      [{ strokeDashoffset: D }, { strokeDashoffset: -(L - D) }],
      { duration: dur, easing: "cubic-bezier(.55,0,.25,1)", fill: "forwards" }
    );
    svg.animate(
      [{ transform: "rotate(-120deg) scale(.7)" }, { transform: "rotate(0) scale(1)" }],
      { duration: dur, easing: "cubic-bezier(.3,.7,.2,1)", fill: "forwards" }
    );
    return draw.finished.then(() => {
      if (!reduceMotion.matches)
        svg.animate([{ transform: "scale(1)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }],
          { duration: 320, easing: "ease-out" });
    });
  }
  const clearCheck = (host) => host.querySelectorAll(".swirl").forEach((s) => s.remove());
  const announce = (msg) => { const t = $("#toast"); t.classList.add("sr-only"); t.textContent = msg; };

  function bindShop() {
    app.querySelectorAll(".pill").forEach((b) =>
      b.addEventListener("click", () => {
        app.querySelectorAll(".pill").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        const f = b.dataset.filter;
        $("#grid").innerHTML = PRODUCTS.filter((p) => f === "all" || p.status === f).map(card).join("");
      })
    );
  }

  function bindCart() {
    app.querySelectorAll("[data-cq]").forEach((b) =>
      b.addEventListener("click", () => {
        const item = Cart.items().find((i) => i.productId === b.dataset.p && i.versionId === b.dataset.v);
        if (item) Cart.setQty(item.productId, item.versionId, item.qty + +b.dataset.cq);
        render();
      })
    );
    const c = $("#checkoutBtn");
    if (c) c.addEventListener("click", () => toast("Checkout coming soon"));
  }

  // ---------- Router ----------
  let observer = null;
  function render() {
    if (observer) { observer.disconnect(); observer = null; }
    const [, route, param] = (location.hash.replace(/^#/, "") || "/").split("/");
    let html;
    if (!route) html = views.home();
    else if (route === "shop") html = views.shop();
    else if (route === "product") html = views.product(param);
    else if (route === "cart") html = views.cart();
    else html = views.notFound();
    app.innerHTML = html;
    document.body.classList.toggle("has-sticky", route === "product" && !!$(".sticky-buy:not([hidden])"));
    if (route === "product") bindProduct(param);
    if (route === "shop") bindShop();
    if (route === "cart") bindCart();
    closeMenu();
  }

  // ---------- Chrome: menu, cart badge, toast ----------
  const drawer = $("#drawer"), scrim = $("#scrim"), menuBtn = $("#menuBtn");
  function openMenu() { drawer.classList.add("open"); scrim.classList.add("open"); menuBtn.setAttribute("aria-expanded", "true"); drawer.setAttribute("aria-hidden", "false"); }
  function closeMenu() { drawer.classList.remove("open"); scrim.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); drawer.setAttribute("aria-hidden", "true"); }
  menuBtn.addEventListener("click", () => (drawer.classList.contains("open") ? closeMenu() : openMenu()));
  scrim.addEventListener("click", closeMenu);

  function updateBadge() {
    const n = Cart.count(), el = $("#cartCount");
    el.textContent = n;
    el.hidden = n === 0;
  }

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.classList.remove("sr-only");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  document.addEventListener("cart:change", updateBadge);
  window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });
  $("#year").textContent = new Date().getFullYear();
  updateBadge();
  render();
})();
