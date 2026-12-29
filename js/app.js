// OxyGym — tiny hash-router SPA. Routes: #/, #/shop, #/product/:id (#/cart opens the bag card)
(function () {
  const app = document.getElementById("app");
  const $ = (sel, el = document) => el.querySelector(sel);
  const money = (n) => "$" + n.toFixed(2);
  const find = (id) => PRODUCTS.find((p) => p.id === id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const CFG = window.OXY_CONFIG || {};
  const FREE_SHIP = CFG.freeShippingOver ?? 40, SHIP_COST = CFG.shippingCost ?? 4.99;
  const reduceMotionQ = matchMedia("(prefers-reduced-motion: reduce)");
  // Page scroll lock while the menu or the full bag is open. Overflow hidden covers desktop and
  // iOS 16+; blocking touchmove outside scrollable panels covers older mobile browsers.
  const locks = new Set();
  let lockedAt = 0;
  const setScrollLock = (reason, on) => {
    const was = locks.size > 0;
    on ? locks.add(reason) : locks.delete(reason);
    const now = locks.size > 0;
    if (now === was) return;
    if (now) lockedAt = window.scrollY;
    document.body.classList.toggle("scroll-locked", now);
    if (!now && Math.abs(window.scrollY - lockedAt) > 1) window.scrollTo(0, lockedAt); // keep the reader's place
  };
  document.addEventListener("touchmove", (e) => {
    if (!locks.size) return;
    const panel = e.target.closest(".lines-scroll, .drawer");
    if (panel && panel.scrollHeight > panel.clientHeight) return; // let the panel itself scroll
    if (e.cancelable) e.preventDefault();
  }, { passive: false });

  // Brief "bump" on an element whose value just changed.
  // Value change: the old text slides out to the left, the new text slides in from the right.
  // Rapid changes are safe: only the latest value is shown once the outgoing slide ends.
  const swapText = (el, v) => {
    if (!el) return;
    v = String(v);
    if ((el._to ?? el.textContent) === v) return;
    el._to = v;
    if (reduceMotionQ.matches) { el.textContent = v; return; }
    el.classList.add("swap");
    el.getAnimations().forEach((a) => a.cancel());
    const out = el.animate([{ transform: "none", opacity: 1 }, { transform: "translateX(-3px)", opacity: 0 }],
      { duration: 130, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" });
    out.onfinish = () => {
      if (el._to !== v) return;
      el.textContent = v;
      out.cancel();
      el.animate([{ transform: "translateX(3px)", opacity: 0 }, { transform: "none", opacity: 1 }],
        { duration: 220, easing: "cubic-bezier(.2,.8,.2,1)" });
    };
  };
  const bump = (el) => { if (!el || reduceMotionQ.matches) return; el.classList.remove("bumping"); void el.offsetWidth; el.classList.add("bumping"); };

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
        <span class="gallery-count" id="galleryCount">1 / ${n}</span>
        <button class="gal-arrow gal-prev" data-dir="-1" aria-label="Previous photo" disabled>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
        </button>
        <button class="gal-arrow gal-next" data-dir="1" aria-label="Next photo">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
        </button>` : ""}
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
      haptic("select");
      dots.forEach((d, j) => d.classList.toggle("active", j === i));
      if (count) count.textContent = `${i + 1} / ${dots.length}`;
    };
    const prev = $(".gal-prev"), next = $(".gal-next");
    const setArrows = () => {
      if (!prev) return;
      prev.disabled = current <= 0;
      next.disabled = current >= dots.length - 1;
    };
    [prev, next].forEach((btn) => btn && btn.addEventListener("click", () => {
      haptic("tap");
      const to = Math.max(0, Math.min(dots.length - 1, current + +btn.dataset.dir));
      track.scrollTo({ left: to * track.clientWidth, behavior: reduceMotionQ.matches ? "auto" : "smooth" });
    }));
    track.addEventListener("scroll", () => requestAnimationFrame(() => { update(); setArrows(); }), { passive: true });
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
        <div class="card-name">${esc(p.name)}</div>
        <div class="card-tag">${esc(p.tag)}</div>
        <div class="card-price">${priceFrom(p)}</div>
      </div>
    </a>`;

  // ---------- Views ----------
  const views = {
    home() {
      const lift = find("laundry-lift");
      return `
      <section class="hero">
        <!-- Animated backdrop goes here later. It sits behind the hero content and fills the section. -->
        <div class="hero-bg" id="heroBg" aria-hidden="true"></div>
        <div class="hero-top">
          <p class="eyebrow">Performance Laundry Care</p>
          <h1 class="hero-title">Train Hard.<br><span class="accent">Wash Harder.</span></h1>
          <p class="hero-sub">Oxygen powered for stronger, healthier cleaning</p>
        </div>
        <div class="hero-ctas">
          <a href="#/shop" class="btn btn-primary">Shop Now</a>
          <a href="#/product/laundry-lift" class="link-arrow">Laundry Lift →</a>
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <h2 class="h2">Shop</h2>
          <a href="#/shop" class="link-arrow">View All</a>
        </div>
        <div class="rail">${PRODUCTS.map(card).join("")}</div>
      </section>

      <section class="section stats">
        <div class="stat"><span class="stat-n">6</span><span class="stat-l">Active Proteins</span></div>
        <div class="stat"><span class="stat-n">O<sub>2</sub></span><span class="stat-l">Oxygen-Powered Whitening</span></div>
        <div class="stat"><span class="stat-n stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M3.34 7l17.32 10M3.34 17L20.66 7"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5M3.2 10.1l3.4-.9-.9-3.4M20.8 13.9l-3.4.9.9 3.4M5.7 18.2l.9-3.4-3.4-.9M18.3 5.8l-.9 3.4 3.4.9"/></svg></span><span class="stat-l">Works In Cold Water</span></div>
      </section>

      <section class="section how">
        <p class="eyebrow">How It Works</p>
        <h2 class="h2">Three Steps. <span class="accent">Cleaner Clothes.</span></h2>
        <ol class="how-steps">
          <li>
            <div class="how-media" aria-hidden="true"><span>Image</span></div>
            <span class="how-n">01</span>
            <h3>Add Your Detergent</h3>
            <p>Use your regular detergent, same as always.</p>
          </li>
          <li>
            <div class="how-media" aria-hidden="true"><span>Image</span></div>
            <span class="how-n">02</span>
            <h3>Add One Scoop</h3>
            <p>Drop a scoop of Laundry Lift straight into the drum.</p>
          </li>
          <li>
            <div class="how-media" aria-hidden="true"><span>Image</span></div>
            <span class="how-n">03</span>
            <h3>Wash As Normal</h3>
            <p>Any detergent, any machine. Your clothes come out cleaner every cycle.</p>
          </li>
        </ol>
      </section>

      <section class="feature">
        ${productImage(lift, "pimg-tall")}
        <div class="feature-body">
          <p class="eyebrow">The Flagship</p>
          <h2 class="h2">Laundry <span class="accent">Lift</span></h2>
          <p>${esc(lift.description)}</p>
          <a href="#/product/laundry-lift" class="btn btn-primary btn-block">Shop Laundry Lift</a>
        </div>
      </section>

      <section class="cta-band">
        <h2 class="h2">Your Gear<br>Deserves <span class="accent">Better.</span></h2>
        <a href="#/shop" class="btn btn-primary">Shop The Range</a>
      </section>`;
    },

    shop() {
      return `
      <section class="page-head">
        <p class="eyebrow">All Products</p>
        <h1 class="h1">Shop</h1>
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
          <h1 class="h1">${esc(p.name)}</h1>
          <div class="card-tag pdp-tag">${esc(p.tag)}</div>
          <div class="pdp-price" id="pdpPrice">${soon ? "Coming Soon" : money(def.price)}</div>
          <p class="pdp-short">${esc(p.short)}</p>
          ${p.features && p.features.length ? `
          <ul class="features" aria-label="Product features">
            ${p.features.map((f, i) => `<li style="--i:${i}"><span class="feat-check" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9"/></svg></span>${esc(f)}</li>`).join("")}
          </ul>` : ""}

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
            <details>
              <summary>Ingredients</summary>
              <ul class="ing">${p.ingredients.map(ingRow).join("")}</ul>
              ${p.proteins.length ? `
                <h3 class="ing-h">Protein Blend <span class="accent">(${p.proteins.length})</span></h3>
                <ul class="ing">${p.proteins.map(ingRow).join("")}</ul>` : ""}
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

    success() {
      return `
      <section class="page-head center confirm">
        <div class="confirm-check" id="confirmCheck"></div>
        <p class="eyebrow">Order Confirmed</p>
        <h1 class="h1">Thank <span class="accent">You.</span></h1>
        <p class="muted">Your order is in. A receipt is on its way to your email.</p>
        <a href="#/shop" class="btn btn-primary">Keep Shopping</a>
      </section>`;
    },

    faq() {
      const lift = find("laundry-lift");
      const sizes = lift.versions.map((v) => `${v.label} (${money(v.price)})`).join(", ");
      const qa = [
        ["What is Laundry Lift?", esc(lift.description)],
        ["How do I use it?", "Add one scoop to the drum alongside your usual detergent, then wash as normal. It works with any detergent and any machine."],
        ["Does it replace my detergent?", "No. Laundry Lift is a booster. Keep using your regular detergent and add a scoop on top."],
        ["What's in it?", `Sodium percarbonate, sodium carbonate, TAED and a blend of six proteins: ${lift.proteins.map((x) => esc(x.name)).join(", ")}. See the full list on the <a href="#/product/laundry-lift" class="link">product page</a>.`],
        ["Is it fragrance free?", "Yes. Laundry Lift is fragrance free and contains no optical brighteners."],
        ["What sizes are available?", esc(sizes) + "."],
        ["How much is shipping?", `Shipping is free on orders over ${money(FREE_SHIP)}. Orders under that ship for ${money(SHIP_COST)}.`],
        ["When is Gym Juice coming?", "Gym Juice is in development. Check back soon."],
      ];
      return `
      <section class="page-head">
        <p class="eyebrow">Help</p>
        <h1 class="h1">FAQ</h1>
      </section>
      <section class="accordion faq">
        ${qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join("")}
      </section>
      <section class="section center faq-more">
        <p class="muted">Still have a question?</p>
        <a href="#/contact" class="btn btn-primary">Contact Us</a>
      </section>`;
    },

    contact() {
      return `
      <section class="page-head">
        <p class="eyebrow">Get In Touch</p>
        <h1 class="h1">Contact</h1>
        <p class="muted">Questions about an order or our products? Send us a message.</p>
      </section>
      <form class="contact-form" id="contactForm" novalidate>
        <label class="field"><span>Name</span><input name="name" autocomplete="name" required></label>
        <label class="field"><span>Email</span><input name="email" type="email" autocomplete="email" required></label>
        <label class="field"><span>Order number <em>(optional)</em></span><input name="order"></label>
        <label class="field"><span>Message</span><textarea name="message" rows="5" required></textarea></label>
        <button class="btn btn-primary btn-block" type="submit">Send Message</button>
        <p class="muted small center">Prefer quick answers? Check the <a href="#/faq" class="link">FAQ</a>.</p>
      </form>`;
    },

    about() {
      return `
      <section class="page-head">
        <p class="eyebrow">Our Story</p>
        <h1 class="h1">About <span class="accent">OxyGym</span></h1>
      </section>
      <article class="doc">
        <p class="doc-note"><strong>Placeholder.</strong> Replace this page's text with the OxyGym story.</p>
        <h2>Why we started</h2>
        <p><span class="ph">[Where the idea came from and the problem you set out to solve.]</span></p>
        <h2>What makes it different</h2>
        <p><span class="ph">[What sets Laundry Lift apart: the formula, the oxygen boost, the six proteins.]</span></p>
        <h2>Who's behind it</h2>
        <p><span class="ph">[The founders or team, and a line about each.]</span></p>
        <p><a href="#/shop" class="btn btn-primary" style="margin-top:20px">Shop Now</a></p>
      </article>`;
    },

    policy(kind) {
      const pages = {
        shipping: { title: "Shipping Policy", body: `
          <h2>Processing time</h2>
          <p>Orders are processed within <span class="ph">[X]</span> business days. Orders placed on weekends or holidays are processed the next business day.</p>
          <h2>Shipping rates</h2>
          <ul>
            <li>Orders over ${money(FREE_SHIP)}: free shipping</li>
            <li>Orders under ${money(FREE_SHIP)}: ${money(SHIP_COST)} flat rate</li>
          </ul>
          <h2>Where we ship</h2>
          <p>We currently ship to <span class="ph">[the United States only / list of countries]</span>.</p>
          <h2>Delivery times</h2>
          <p>Standard delivery takes <span class="ph">[X–Y]</span> business days after your order ships, via <span class="ph">[carrier]</span>.</p>
          <h2>Tracking</h2>
          <p>You'll receive a tracking number by email when your order ships.</p>
          <h2>Lost or damaged packages</h2>
          <p><span class="ph">[What customers should do if a package is lost, late or arrives damaged, and how soon to contact you.]</span></p>` },
        returns: { title: "Return Policy", body: `
          <h2>Return window</h2>
          <p>You can request a return within <span class="ph">[X]</span> days of delivery.</p>
          <h2>Eligibility</h2>
          <p><span class="ph">[Which items can be returned, e.g. unopened products only, and any items that can't be returned.]</span></p>
          <h2>How to start a return</h2>
          <p>Contact us through our <a href="#/contact" class="link">contact page</a> with your order number. <span class="ph">[Steps: return authorization, where to send it, who pays return shipping.]</span></p>
          <h2>Refunds</h2>
          <p>Approved refunds go back to your original payment method within <span class="ph">[X]</span> business days of us receiving the return. <span class="ph">[Whether original shipping is refunded.]</span></p>
          <h2>Damaged or incorrect items</h2>
          <p><span class="ph">[How to report a damaged or wrong item and what you'll do about it, e.g. replacement or refund, photo required.]</span></p>
          <h2>Exchanges</h2>
          <p><span class="ph">[Whether you offer exchanges, e.g. for a different size.]</span></p>` },
        privacy: { title: "Privacy Policy", body: `
          <h2>Information we collect</h2>
          <ul>
            <li>Order details: your name, email, shipping address and what you bought.</li>
            <li>Messages you send us through the contact form.</li>
            <li><span class="ph">[Anything else, e.g. newsletter sign-ups or analytics data.]</span></li>
          </ul>
          <p>Payments are processed by Stripe. We never see or store your full card details.</p>
          <h2>How we use it</h2>
          <p>To process and ship your order, send order updates and answer your questions. <span class="ph">[Marketing emails, if any, and how to opt out.]</span></p>
          <h2>Who we share it with</h2>
          <p>Only the services needed to run the store: Stripe (payments), <span class="ph">[shipping carrier]</span>, <span class="ph">[email provider]</span>. We do not sell your personal information.</p>
          <h2>Cookies and local storage</h2>
          <p>Your bag is saved in your browser's local storage so it's still there when you come back. <span class="ph">[Analytics or other cookies, if any.]</span></p>
          <h2>Your rights</h2>
          <p><span class="ph">[How customers can access, correct or delete their data, and any state-specific rights, e.g. California.]</span></p>
          <h2>Data retention</h2>
          <p><span class="ph">[How long you keep order and contact records.]</span></p>
          <h2>Changes to this policy</h2>
          <p>We'll post any changes on this page with a new "last updated" date.</p>` },
      };
      const pg = pages[kind];
      return `
      <section class="page-head">
        <p class="eyebrow">Policies</p>
        <h1 class="h1">${pg.title}</h1>
        <p class="updated">Last updated: <span class="ph">[date]</span></p>
      </section>
      <article class="doc">
        <p class="doc-note"><strong>Template.</strong> Fill in the bracketed parts before launch${kind === "privacy" ? ", and have the final policy reviewed" : ""}.</p>
        ${pg.body}
        <h2>Questions</h2>
        <p>Reach us through our <a href="#/contact" class="link">contact page</a>.</p>
      </article>`;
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
        if (!b.classList.contains("active")) haptic("select");
        app.querySelectorAll(".ver").forEach((x) => { x.classList.remove("active"); x.setAttribute("aria-checked", "false"); });
        b.classList.add("active");
        b.setAttribute("aria-checked", "true");
        ver = b.dataset.ver;
        swapText($("#verLabel"), b.dataset.label);
        if (p.status !== "coming-soon") {
          const price = money(+b.dataset.price);
          swapText($("#pdpPrice"), price);
          swapText($("#sbPrice"), price);
        }
      })
    );
    app.querySelectorAll("[data-q]").forEach((b) =>
      b.addEventListener("click", () => {
        const next = Math.max(1, Math.min(20, qty + +b.dataset.q));
        if (next === qty) { haptic("warning"); shake($(".qty-row .qty")); return; }
        qty = next;
        haptic("tap");
        swapText($("#qty"), qty);
      })
    );
    const add = () => {
      Cart.add(p.id, ver, qty);
      return { productId: p.id, versionId: ver, qty };
    };

    const a1 = $("#addBtn"), a2 = $("#addBtn2"), bar = $("#stickyBuy");
    if (!a1 || !bar) return;

    // Inline button: swirl-to-check inside the button, then the bag card pops up.
    a1.addEventListener("click", async () => {
      if (a1.classList.contains("done")) return;
      const added = add();
      haptic("success");
      a1.classList.add("done");
      const anim = playCheck(a1);
      await wait(650);
      Sheet.showAdded(added);
      await anim;
      await wait(500);
      a1.classList.remove("done");
      await wait(250);
      clearCheck(a1);
    });

    // Sticky bar: grows, swirl-to-check, then hands off to the bag card.
    a2.addEventListener("click", async () => {
      if (bar.classList.contains("adding")) return;
      const added = add();
      haptic("success");
      bar.classList.add("adding");
      await wait(240);
      await playCheck($(".sb-check", bar));
      await wait(250);
      Sheet.showAdded(added);
      await wait(150);
      bar.classList.remove("adding");
      await wait(300);
      clearCheck($(".sb-check", bar));
      setBarVisible(barWanted);
    });

    // Show the sticky bar only once the inline Add To Bag row has scrolled off the top.
    let barWanted = false;
    const setBarVisible = (on) => {
      if (bar.classList.contains("adding")) return;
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
  function bindShop() {
    app.querySelectorAll(".pill").forEach((b) =>
      b.addEventListener("click", () => {
        if (b.classList.contains("active")) return;
        haptic("select");
        app.querySelectorAll(".pill").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        const f = b.dataset.filter, grid = $("#grid");
        const swap = () => {
          grid.innerHTML = PRODUCTS.filter((p) => f === "all" || p.status === f).map(card).join("");
          grid.querySelectorAll(".card").forEach((c, i) => { c.style.setProperty("--i", i); c.classList.add("enter"); });
        };
        if (reduceMotionQ.matches) return swap();
        grid.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "ease-in" }).finished.then(swap);
      })
    );
  }

  // ---------- Bottom bag card ----------
  // Modes: "added" pops up with the item just added, then folds back down on its own.
  //        "full" opens from the bag button and stays until dismissed.
  const Sheet = (function () {
    const el = $("#cartSheet"), body = $("#sheetBody"), scrimEl = $("#sheetScrim"), grip = $("#sheetGrip");
    const cartBtn = $("#cartBtn");
    let mode = null, lastAdded = null, foldTimer = null, hovering = false;
    const AUTO_FOLD = 3200;

    const lines = () => Cart.items()
      .map((i) => {
        const p = find(i.productId);
        const v = p && p.versions.find((x) => x.id === i.versionId);
        return p && v ? { ...i, p, v } : null;
      })
      .filter(Boolean);
    const totals = (items) => {
      const subtotal = items.reduce((n, i) => n + i.v.price * i.qty, 0);
      const ship = subtotal === 0 || subtotal >= FREE_SHIP ? 0 : SHIP_COST;
      return { subtotal, ship, total: subtotal + ship, count: items.reduce((n, i) => n + i.qty, 0) };
    };
    let lastPct = 0;
    const shipBar = (subtotal) => {
      const left = FREE_SHIP - subtotal, pct = Math.min(100, (subtotal / FREE_SHIP) * 100);
      const from = lastPct; lastPct = pct;
      return `
        <div class="ship">
          <div class="ship-text">${left > 0 ? `You're <b>${money(left)}</b> away from free shipping` : `<b>Free shipping</b> unlocked`}</div>
          <div class="ship-track"><span style="width:${from}%" data-to="${pct}"></span></div>
        </div>`;
    };
    const TRASH = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>`;
    const row = (i, controls) => `
      <li class="line" data-key="${i.p.id}|${i.v.id}">
        ${productImage(i.p, "pimg-thumb")}
        <div class="line-main">
          <div class="line-top">
            <div class="line-name">${esc(i.p.name)}</div>
            <div class="line-price">${money(i.v.price * i.qty)}</div>
          </div>
          <div class="line-size">Size: ${esc(i.v.label)} · ${esc(i.v.sub)}</div>
          <div class="line-bottom">
            ${controls ? `
            <div class="qty qty-sm">
              <button data-cq="-1" data-p="${i.p.id}" data-v="${i.v.id}" aria-label="Decrease">−</button>
              <span class="qty-n">${i.qty}</span>
              <button data-cq="1" data-p="${i.p.id}" data-v="${i.v.id}" aria-label="Increase">+</button>
            </div>
            <button class="line-del" data-del data-p="${i.p.id}" data-v="${i.v.id}" aria-label="Remove ${esc(i.p.name)} ${esc(i.v.label)}">${TRASH}<span class="line-del-text">Remove</span></button>`
            : `<span class="muted small">Qty ${i.qty}</span>`}
          </div>
        </div>
      </li>`;

    function renderAdded() {
      const items = lines(), t = totals(items);
      const it = items.find((i) => i.productId === lastAdded.productId && i.versionId === lastAdded.versionId);
      if (!it) return renderFull();
      body.innerHTML = `
        <div class="sheet-head">
          <div class="added-title"><span class="tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9"/></svg></span>Added to Bag</div>
          <button class="sheet-x" data-close aria-label="Close">×</button>
        </div>
        <ul class="lines">${row({ ...it, qty: lastAdded.qty }, false)}</ul>
        <div class="added-foot">
          <span class="muted small">Bag · ${t.count} item${t.count === 1 ? "" : "s"}</span>
          <span class="added-sub">${money(t.subtotal)}</span>
        </div>
        <div class="sheet-ctas">
          <button class="btn btn-outline" data-full>View Bag</button>
          <button class="btn btn-primary" data-checkout>Checkout</button>
        </div>`;
    }

    function renderFull() {
      const items = lines(), t = totals(items);
      if (!items.length) {
        body.innerHTML = `
          <div class="sheet-head"><h2 class="sheet-title">Your Bag</h2><button class="sheet-x" data-close aria-label="Close">×</button></div>
          <div class="sheet-empty">
            <p class="muted">Your bag is empty.</p>
            <a href="#/shop" class="btn btn-primary" data-close>Start Shopping</a>
          </div>`;
        return;
      }
      body.innerHTML = `
        <div class="sheet-head">
          <h2 class="sheet-title">Your Bag <span class="accent">(${t.count} item${t.count === 1 ? "" : "s"})</span></h2>
          <button class="sheet-x" data-close aria-label="Close">×</button>
        </div>
        ${shipBar(t.subtotal)}
        <ul class="lines lines-scroll">${items.map((i) => row(i, true)).join("")}</ul>
        <div class="sheet-foot">
          <div class="summary">
            <div class="sum-row"><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
            <div class="sum-row"><span>Shipping</span><span>${t.ship ? money(t.ship) : "FREE"}</span></div>
            <div class="sum-row sum-total"><span>Total</span><span>${money(t.total)}</span></div>
          </div>
          ${checkoutButton(items)}
        </div>`;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const bar = body.querySelector(".ship-track span");
        if (bar) bar.style.width = bar.dataset.to + "%";
      }));
    }

    // Patch values in the open bag without rebuilding it (no image reloads, smooth transitions).
    // Falls back to a full render when lines were added or the bag became empty.
    function update() {
      if (mode !== "full") return renderFull();
      const items = lines(), t = totals(items);
      const domKeys = [...body.querySelectorAll(".line")].map((li) => li.dataset.key);
      const keys = items.map((i) => `${i.p.id}|${i.v.id}`);
      if (!items.length || keys.length !== domKeys.length || keys.some((k, n) => k !== domKeys[n])) return renderFull();
      items.forEach((i) => {
        const li = body.querySelector(`.line[data-key="${CSS.escape(`${i.p.id}|${i.v.id}`)}"]`);
        setText(li.querySelector(".qty-n"), String(i.qty));
        setText(li.querySelector(".line-price"), money(i.v.price * i.qty));
      });
      setText(body.querySelector(".sheet-title .accent"), `(${t.count} item${t.count === 1 ? "" : "s"})`);
      const sums = body.querySelectorAll(".summary .sum-row span:last-child");
      setText(sums[0], money(t.subtotal));
      setText(sums[1], t.ship ? money(t.ship) : "FREE");
      setText(sums[2], money(t.total));
      const left = FREE_SHIP - t.subtotal, pct = Math.min(100, (t.subtotal / FREE_SHIP) * 100);
      lastPct = pct;
      body.querySelector(".ship-text").innerHTML = left > 0 ? `You're <b>${money(left)}</b> away from free shipping` : `<b>Free shipping</b> unlocked`;
      body.querySelector(".ship-track span").style.width = pct + "%";
    }
    const setText = swapText;

    function checkoutButton(items) {
      const s = Checkout.status(items);
      return `
        <button class="btn btn-primary btn-block btn-checkout" data-checkout ${s.ready ? "" : 'aria-describedby="coNote"'}>
          <span class="btn-text">Checkout Securely</span><span class="spinner" aria-hidden="true"></span>
          <span class="co-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
        </button>
        <p class="co-note" id="coNote">${s.ready
          ? `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg> Secure checkout by Stripe`
          : esc(s.reason)}</p>`;
    }

    async function doCheckout(btn) {
      const items = Cart.items();
      const s = Checkout.status(items);
      if (!s.ready) { haptic("warning"); shake(btn); toast(s.reason); return; }
      haptic("success");
      btn.classList.add("loading"); btn.disabled = true;
      try {
        await Checkout.start(items); // navigates away on success
      } catch (e) {
        btn.classList.remove("loading"); btn.disabled = false;
        shake(btn); toast(e.message);
      }
    }

    // Slide the row out, collapse its space, then remove it from the bag.
    async function removeLine(btn) {
      const li = btn.closest(".line");
      haptic("heavy");
      if (li && !reduceMotionQ.matches) {
        // 1) slide straight out sideways (height and padding untouched, so no diagonal drift)
        await li.animate(
          [{ transform: "translateX(0)", opacity: 1 }, { transform: "translateX(-56px)", opacity: 0 }],
          { duration: 240, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" }
        ).finished;
        // 2) then close the gap it leaves
        const cs = getComputedStyle(li);
        await li.animate(
          [{ height: li.offsetHeight + "px", paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom },
           { height: "0px", paddingTop: "0px", paddingBottom: "0px" }],
          { duration: 200, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" }
        ).finished;
      }
      Cart.remove(btn.dataset.p, btn.dataset.v);
      if (li) li.remove();
      update();
    }

    function setOpen(on) {
      el.classList.toggle("open", on);
      el.classList.toggle("is-full", on && mode === "full");
      el.setAttribute("aria-hidden", String(!on));
      scrimEl.classList.toggle("open", on && mode === "full");
      document.body.classList.toggle("sheet-open", on);
      document.body.classList.toggle("sheet-full", on && mode === "full");
      setScrollLock("bag", on && mode === "full");
      cartBtn.classList.toggle("active", on);
      cartBtn.setAttribute("aria-expanded", String(on));
    }

    const desktop = matchMedia("(min-width: 768px)");
    function showAdded(added) {
      lastAdded = added;
      if (desktop.matches) {
        // Desktop: open the full side panel and slide the added line in.
        if (mode === "full" && el.classList.contains("open")) { update(); return; }
        showFull();
        const li = body.querySelector(`.line[data-key="${CSS.escape(added.productId + "|" + added.versionId)}"]`);
        if (li && !reduceMotionQ.matches) {
          li.animate([{ opacity: 0, transform: "translateX(24px)" }, { opacity: 1, transform: "none" }],
            { duration: 420, delay: 180, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
          li.scrollIntoView({ block: "nearest" });
        }
        return;
      }
      if (mode === "full" && el.classList.contains("open")) { renderFull(); return; }
      mode = "added";
      renderAdded();
      // Re-trigger the pop even if it's already up.
      el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
      setOpen(true);
      scheduleFold(AUTO_FOLD);
    }
    function showFull() {
      clearTimeout(foldTimer);
      mode = "full";
      renderFull();
      setOpen(true);
    }
    function close() {
      clearTimeout(foldTimer);
      if (!el.classList.contains("open")) return;
      const wasAdded = mode === "added";
      setOpen(false);
      mode = null;
      if (wasAdded) bumpBadge();
    }
    function scheduleFold(ms) {
      clearTimeout(foldTimer);
      foldTimer = setTimeout(() => { if (mode === "added" && !hovering) close(); }, ms);
    }
    desktop.addEventListener("change", () => close());
    const toggle = () => (el.classList.contains("open") && mode === "full" ? close() : showFull());

    // Pause auto-fold while the shopper is touching or hovering the card.
    el.addEventListener("pointerenter", () => { hovering = true; });
    el.addEventListener("pointerleave", () => { hovering = false; if (mode === "added") scheduleFold(1800); });
    el.addEventListener("touchstart", () => { if (mode === "added") scheduleFold(4000); }, { passive: true });

    body.addEventListener("click", (e) => {
      const t = e.target.closest("button, a");
      if (!t) return;
      if (t.hasAttribute("data-close")) { haptic("tap"); close(); }
      else if (t.hasAttribute("data-full")) { haptic("tap"); showFull(); }
      else if (t.hasAttribute("data-checkout")) doCheckout(t);
      else if (t.hasAttribute("data-del")) removeLine(t);
      else if (t.dataset.cq) {
        const item = Cart.items().find((i) => i.productId === t.dataset.p && i.versionId === t.dataset.v);
        if (!item) return;
        if (item.qty + +t.dataset.cq < 1) { removeLine(t); return; }
        haptic("tap");
        Cart.setQty(item.productId, item.versionId, item.qty + +t.dataset.cq);
        update();
      }
    });
    scrimEl.addEventListener("click", () => { haptic("tap"); close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

    // Drag the card down to dismiss it.
    let startY = null, dy = 0;
    const onDown = (e) => {
      if (!el.classList.contains("open") || desktop.matches) return; // drag-to-dismiss is for the mobile card
      if (e.target.closest("button, a, .lines-scroll")) return;
      startY = e.clientY; dy = 0;
      el.classList.add("dragging");
      el.setPointerCapture(e.pointerId);
    };
    const onMove = (e) => {
      if (startY === null) return;
      dy = Math.max(0, e.clientY - startY);
      el.style.transform = `translateY(${dy}px)`;
    };
    const onUp = () => {
      if (startY === null) return;
      el.classList.remove("dragging");
      el.style.transform = "";
      startY = null;
      if (dy > 70) { haptic("tap"); close(); }
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    grip.addEventListener("click", () => { haptic("tap"); close(); });

    return { showAdded, showFull, close, toggle };
  })();

  // ---------- Router ----------
  let observer = null;
  function render() {
    if (observer) { observer.disconnect(); observer = null; }
    let [, route, param] = (location.hash.replace(/^#/, "") || "/").split("/");
    if (route === "cart") {
      // Old cart page links open the bag card instead.
      history.replaceState(null, "", location.pathname + location.search + "#/");
      route = ""; param = undefined;
      setTimeout(Sheet.showFull, 50);
    }
    let html;
    if (!route) html = views.home();
    else if (route === "shop") html = views.shop();
    else if (route === "product") html = views.product(param);
    else if (route === "success") html = views.success();
    else if (route === "faq") html = views.faq();
    else if (route === "contact") html = views.contact();
    else if (route === "about") html = views.about();
    else if (["shipping", "returns", "privacy"].includes(route)) html = views.policy(route);
    else html = views.notFound();
    // Browser tab title for each page
    const prod = route === "product" && find(param);
    const titles = { shop: "Shop", faq: "FAQ", contact: "Contact", about: "About", success: "Order Confirmed",
      shipping: "Shipping Policy", returns: "Return Policy", privacy: "Privacy Policy" };
    const name = !route ? "" : prod ? prod.name : titles[route] || "Page Not Found";
    document.title = name ? `${name} | OxyGym` : "OxyGym | Simply Stronger";
    app.innerHTML = html;
    // Page entrance: content rises in.
    if (!reduceMotionQ.matches) app.animate(
      [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
      { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" });
    bindAccordions();
    bindReveal();
    if (route === "success") setTimeout(() => { const c = $("#confirmCheck"); if (c) playCheck(c); }, 250);
    document.body.classList.toggle("has-sticky", route === "product" && !!$(".sticky-buy:not([hidden])"));
    if (route === "product") bindProduct(param);
    if (route === "shop") bindShop();
    if (route === "contact") bindContact();
    // Highlight the current page in the menu.
    const key = route ? (param ? `${route}/${param}` : route) : "home";
    document.querySelectorAll(".drawer [data-route]").forEach((a) => {
      const on = a.dataset.route === key;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    closeMenu();
  }

  // Animated open/close for the product page's accordions.
  function bindContact() {
    const form = $("#contactForm");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const bad = [...form.querySelectorAll("[required]")].filter((f) => !f.value.trim() || !f.checkValidity());
      form.querySelectorAll(".field").forEach((f) => f.classList.remove("invalid"));
      if (bad.length) {
        bad.forEach((f) => f.closest(".field").classList.add("invalid"));
        haptic("warning"); shake(bad[0].closest(".field")); bad[0].focus();
        return;
      }
      const to = CFG.contactEmail;
      if (!to) { haptic("warning"); toast("Contact form coming soon"); return; }
      const d = Object.fromEntries(new FormData(form));
      const body = `${d.message}\n\n${d.name}\n${d.email}${d.order ? `\nOrder: ${d.order}` : ""}`;
      haptic("success");
      location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent("OxyGym enquiry" + (d.order ? ` (order ${d.order})` : ""))}&body=${encodeURIComponent(body)}`;
    });
  }

  function bindAccordions() {
    app.querySelectorAll(".accordion details").forEach((d) => {
      const summary = d.querySelector("summary");
      summary.addEventListener("click", (e) => {
        if (reduceMotionQ.matches) { haptic("tap"); return; }
        e.preventDefault();
        haptic("tap");
        if (d.dataset.animating) return;
        d.dataset.animating = "1";
        const start = d.offsetHeight;
        if (d.open) {
          d.classList.add("closing");
          const end = summary.offsetHeight;
          d.animate([{ height: start + "px" }, { height: end + "px" }], { duration: 260, easing: "cubic-bezier(.4,0,.2,1)" })
            .finished.then(() => { d.open = false; d.classList.remove("closing"); delete d.dataset.animating; });
        } else {
          d.open = true;
          const end = d.offsetHeight;
          d.animate([{ height: start + "px" }, { height: end + "px" }], { duration: 300, easing: "cubic-bezier(.2,.8,.2,1)" })
            .finished.then(() => { delete d.dataset.animating; });
          [...d.children].slice(1).forEach((c) =>
            c.animate([{ opacity: 0, transform: "translateY(-4px)" }, { opacity: 1, transform: "none" }], { duration: 300, delay: 60, fill: "backwards" }));
        }
      });
    });
  }

  // Sections fade up as they scroll into view.
  let revealObs = null;
  function bindReveal() {
    if (revealObs) revealObs.disconnect();
    const els = app.querySelectorAll(".section, .feature, .cta-band");
    if (reduceMotionQ.matches || !("IntersectionObserver" in window)) return;
    revealObs = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); revealObs.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return; // already on screen
      el.classList.add("reveal");
      revealObs.observe(el);
    });
  }

  function shake(el) {
    if (!el || reduceMotionQ.matches) return;
    el.animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(5px)" },
      { transform: "translateX(-3px)" }, { transform: "translateX(0)" }], { duration: 320, easing: "ease-out" });
  }

  // ---------- Chrome: menu, bag button, badge, toast ----------
  const drawer = $("#drawer"), scrim = $("#scrim"), menuBtn = $("#menuBtn");
  // Height of the promo bar + header, so the home hero can fill the rest of the first screen.
  const setChromeHeight = () => {
    const h = $(".promo").offsetHeight + $(".topbar").offsetHeight;
    document.documentElement.style.setProperty("--chrome-h", h + "px");
  };
  setChromeHeight();
  window.addEventListener("resize", setChromeHeight);
  function openMenu() { Sheet.close(); document.documentElement.style.setProperty("--menu-top", Math.max(0, $(".topbar").getBoundingClientRect().bottom) + "px"); setScrollLock("menu", true); drawer.classList.add("open"); scrim.classList.add("open"); menuBtn.setAttribute("aria-expanded", "true"); drawer.setAttribute("aria-hidden", "false"); }
  function closeMenu() { setScrollLock("menu", false); drawer.classList.remove("open"); scrim.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); drawer.setAttribute("aria-hidden", "true"); }
  menuBtn.addEventListener("click", () => { haptic("tap"); drawer.classList.contains("open") ? closeMenu() : openMenu(); });
  scrim.addEventListener("click", () => { haptic("tap"); closeMenu(); });
  $("#cartBtn").addEventListener("click", () => { haptic("tap"); closeMenu(); Sheet.toggle(); });
  $("#drawerBag").addEventListener("click", () => { haptic("tap"); closeMenu(); Sheet.showFull(); });
  // A light tick on every link tap (menu links, cards, buttons that navigate).
  document.addEventListener("click", (e) => { if (e.target.closest("a[href]")) haptic("tap"); });

  function updateBadge() {
    const n = Cart.count(), el = $("#cartCount");
    if (String(n) !== el.textContent && n > 0 && !el.hidden) bumpBadge();
    el.textContent = n;
    el.hidden = n === 0;
  }
  function bumpBadge() {
    const el = $("#cartCount");
    el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump");
  }

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  document.addEventListener("cart:change", updateBadge);
  window.addEventListener("hashchange", () => { Sheet.close(); render(); window.scrollTo(0, 0); });
  $("#year").textContent = new Date().getFullYear();

  // Returning from Stripe Checkout: ?checkout=success|cancel
  const params = new URLSearchParams(location.search);
  const result = params.get("checkout");
  if (result) history.replaceState(null, "", location.pathname + (result === "success" ? "#/success" : "#/"));
  if (result === "success") Cart.clear();

  updateBadge();
  render();
  if (result === "cancel") setTimeout(() => { Sheet.showFull(); toast("Checkout cancelled. Your bag is saved."); }, 300);
})();
