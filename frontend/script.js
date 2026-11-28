(() => {
  "use strict";

  const API_BASE = window.ONDORE_API_URL || (
    ["localhost", "127.0.0.1"].includes(location.hostname) && location.port !== "8000"
      ? "http://127.0.0.1:8000/api"
      : ["localhost", "127.0.0.1"].includes(location.hostname)
        ? "/api"
        : "https://ondore-backend.onrender.com/api"
  );
  const DELIVERY_FEE = 80;
  const page = document.body.dataset.page || "";
  const categoryArt = {
    Gadgets: "Photos/Earbud.jpg",
    Electronics: "Photos/Speaker.jpg",
    "Computer & Office": "Photos/Keyboard.jpeg",
    Fashion: "Photos/Boys Shoe1.jpg",
    "Personal Care": "Photos/Trimmer.jpeg",
    "Beauty & Accessories": "Photos/Perfume.jpeg",
    "Home & Kitchen": "Photos/Grinder.jpg",
    "Home Improvement": "Photos/SS Shower.jpeg",
    "Sports & Fitness": "Photos/Football.jpeg",
    "Toys & Kids": "Photos/WhatsApp Image 2026-09-24 at 2.50.12 PM (1).jpeg",
    "Power & Travel": "Photos/WhatsApp Image 2026-09-24 at 2.50.09 PM (1).jpeg",
  };
  const categoryIcon = {
    Gadgets: "fas fa-headphones",
    Electronics: "fas fa-plug",
    "Computer & Office": "fas fa-laptop",
    Fashion: "fas fa-shirt",
    "Personal Care": "fas fa-wand-magic-sparkles",
    "Beauty & Accessories": "fas fa-gem",
    "Home & Kitchen": "fas fa-kitchen-set",
    "Home Improvement": "fas fa-screwdriver-wrench",
    "Sports & Fitness": "fas fa-futbol",
    "Toys & Kids": "fas fa-helicopter",
    "Power & Travel": "fas fa-battery-full",
  };
  const seedProducts = [
    ["earbuds", "Wireless Earbuds", "Gadgets", 1290, 1490, "Photos/Earbud.jpg", 4.8, "Compact wireless earbuds with a pocket-size charging case for clear everyday listening."],
    ["watch", "Smart Watch", "Gadgets", 1890, 2190, "Photos/Smartwatch.jpg", 4.7, "A sleek smart watch for notifications, activity tracking and an easier day on the go."],
    ["urban-runner", "Urban Runner Sneakers", "Fashion", 1650, 1900, "Photos/Boys Shoe1.jpg", 4.9, "Comfortable all-day sneakers with a versatile shape that works from commute to weekend."],
    ["speaker", "Portable Speaker", "Electronics", 1150, 1300, "Photos/Speaker.jpg", 4.6, "Small Bluetooth speaker with big sound for rooms, desks and get-togethers."],
    ["powerbank", "Power Bank", "Gadgets", 1390, 1590, "Photos/powerbank.jpg", 4.8, "Reliable portable power for your phone and other daily essentials."],
    ["mouse", "Wireless Mouse", "Computer & Office", 650, 790, "Photos/Mouse.jpg", 4.7, "A comfortable wireless mouse for study sessions, office work and browsing."],
    ["headphones", "Over-Ear Headphones", "Electronics", 1490, 1690, "Photos/Headphone.jpg", 4.7, "Comfortable over-ear headphones for focused music, calls and content."],
    ["trimmer", "Grooming Trimmer", "Personal Care", 890, 1050, "Photos/Trimmer.jpeg", 4.8, "A simple dependable grooming trimmer for a clean routine at home."],
    ["grinder", "Kitchen Grinder", "Home & Kitchen", 1950, 2200, "Photos/Grinder.jpg", 4.5, "A practical kitchen grinder for ingredients and quick everyday preparation."],
    ["bag", "Travel Carry Bag", "Fashion", 990, 1150, "Photos/Van Bag.jpg", 4.7, "A durable, easy-to-carry bag for commuting, campus and short journeys."],
    ["keyboard", "Mechanical Keyboard", "Computer & Office", 2350, 2600, "Photos/Keyboard.jpeg", 4.9, "A tactile keyboard built for comfortable typing and long work sessions."],
    ["router", "Wi-Fi Router", "Electronics", 1750, 2000, "Photos/Router.jpeg", 4.6, "Stay connected with a dependable router for home, study and small offices."],
    ["perfume", "Signature Perfume", "Beauty & Accessories", 1190, 1350, "Photos/Perfume.jpeg", 4.8, "A lasting everyday fragrance with a clean, confident character."],
    ["jersey", "Sports Jersey", "Fashion", 780, 900, "Photos/Jersey.jpeg", 4.7, "A comfortable sports jersey with a light feel for casual wear."],
    ["football", "Training Football", "Sports & Fitness", 690, 790, "Photos/Football.jpeg", 4.6, "A durable football for practice, friendly matches and everyday play."],
    ["mousepad", "Desk Mouse Pad", "Computer & Office", 390, 450, "Photos/Mouse Pad.jpeg", 4.5, "A smooth desk mouse pad for a cleaner setup."],
    ["usbhub", "USB Hub", "Gadgets", 590, 690, "Photos/USB Hub.jpeg", 4.6, "Add useful ports to your laptop or desk setup with a compact USB hub."],
    ["street-flex-shoe", "Street Flex Shoe", "Fashion", 1750, 2050, "Photos/Boys Shoe2.jpg", 4.7, "A lightweight everyday shoe with flexible comfort and a clean finish."],
    ["canvas-classic", "Canvas Classic Shoe", "Fashion", 1450, 1700, "Photos/Boys Shoe3.png", 4.6, "Easy-to-style canvas shoes for everyday plans and casual looks."],
    ["active-sole-shoe", "Active Sole Shoe", "Fashion", 1990, 2350, "Photos/Boys Shoe4.jpg", 4.8, "Supportive trainers built for busy days and light activity."],
    ["city-walk-shoe", "City Walk Shoe", "Fashion", 1850, 2200, "Photos/Boys Shoe5.jpeg", 4.7, "A polished casual shoe designed for comfort from morning to evening."],
    ["everyday-knit-shoe", "Everyday Knit Shoe", "Fashion", 2150, 2500, "Photos/Boys Shoe6.jpg", 4.9, "Breathable knit comfort with a modern, easy-to-wear profile."],
    ["weekend-pace-shoe", "Weekend Pace Shoe", "Fashion", 1690, 1950, "Photos/Boys Shoe7.jpg", 4.6, "A durable, simple shoe for relaxed weekends and daily errands."],
    ["trail-ready-shoe", "Trail Ready Shoe", "Fashion", 2290, 2650, "Photos/Boys Shoe8.jpeg", 4.8, "Grippy, durable footwear for outdoor walks and busy streets."],
    ["precision-trimmer", "Precision Trimmer", "Personal Care", 1090, 1290, "Photos/Trimmer1.webp", 4.8, "A compact precision trimmer for a clean, comfortable grooming routine."],
    ["pro-groom-trimmer", "Pro Groom Trimmer", "Personal Care", 1390, 1650, "Photos/Trimmer2.jpg", 4.7, "Reliable multi-use grooming with adjustable settings and a travel-ready size."],
    ["mini-travel-trimmer", "Mini Travel Trimmer", "Personal Care", 790, 950, "Photos/Trimmer3.jpg", 4.6, "A small, practical trimmer for quick touch-ups wherever you are."],
    ["mini-wireless-earbuds", "Mini Wireless Earbuds", "Gadgets", 1490, 1690, "Photos/Earbud1.jpg", 4.7, "Pocket-size wireless earbuds with a compact charging case for everyday listening."],
    ["rainfall-shower-head", "Rainfall Shower Head", "Home Improvement", 690, 790, "Photos/SS Shower.jpeg", 4.6, "An easy-to-maintain shower head with a comfortable, even water flow."],
    ["aa-battery-pair", "AA Battery Pair", "Power & Travel", 350, 420, "Photos/WhatsApp Image 2026-09-24 at 2.50.09 PM (1).jpeg", 4.5, "Reliable AA batteries for household devices, toys and everyday backup power."],
    ["performance-sports-shoe", "Performance Sports Shoe", "Sports & Fitness", 2290, 2650, "Photos/WhatsApp Image 2026-09-24 at 2.50.10 PM (3).jpeg", 4.8, "A grippy, supportive sports shoe for active routines and training sessions."],
    ["miyu-hair-clips", "Miyu Hair Clip Set", "Beauty & Accessories", 290, 390, "Photos/WhatsApp Image 2026-09-24 at 2.50.11 PM.jpeg", 4.6, "A cheerful multipack of hair clips for everyday styling and gifting."],
    ["rc-helicopter-toy", "RC Helicopter Toy", "Toys & Kids", 1890, 2190, "Photos/WhatsApp Image 2026-09-24 at 2.50.12 PM (1).jpeg", 4.7, "A fun remote-control helicopter toy for imaginative indoor and outdoor play."],
    ["classic-wrist-watch", "Classic Wrist Watch", "Gadgets", 1650, 1950, "Photos/WhatsApp Image 2026-09-24 at 2.50.12 PM.jpeg", 4.7, "A detailed classic watch with a confident mechanical-inspired look."],
    ["handheld-massager", "Handheld Massager", "Personal Care", 1350, 1550, "Photos/WhatsApp Image 2026-09-24 at 2.50.13 PM.jpeg", 4.6, "A compact handheld massager with multiple heads for easy at-home comfort."],
    ["wireless-keyboard-mouse-set", "Wireless Keyboard & Mouse Set", "Computer & Office", 2150, 2450, "Photos/WhatsApp Image 2026-09-24 at 2.50.14 PM (1).jpeg", 4.8, "A neat wireless keyboard and mouse pair for productive desks and home offices."],
  ];

  const normaliseProduct = (item) => Array.isArray(item)
    ? { id: item[0], productId: null, name: item[1], category: item[2], price: Number(item[3]), oldPrice: Number(item[4] || item[3]), image: item[5], rating: Number(item[6]), description: item[7], stock: 100, active: true }
    : { id: item.product_slug, productId: item.product_id, name: item.name, category: item.category, categoryId: item.category_id, price: Number(item.price), oldPrice: Number(item.old_price || item.price), image: item.image || categoryArt[item.category] || "Photos/Earbud.jpg", rating: Number(item.rating || 0), description: item.description || "Useful everyday product from Ondore.", stock: Number(item.stock_quantity || 0), active: item.is_active };
  let products = seedProducts.map(normaliseProduct);
  let categoryRecords = [];
  let userOrders = [];
  let adminState = { dashboard: null, products: [], categories: [], orders: [] };

  const money = (value) => "৳" + Number(value || 0).toLocaleString("en-BD", { maximumFractionDigits: 0 });
  const dateText = (value) => value ? new Intl.DateTimeFormat("en-BD", { dateStyle: "medium" }).format(new Date(value)) : "Just now";
  const escape = (value) => String(value ?? "").replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character]);
  const find = (id) => products.find((item) => item.id === id) || products[0];
  const get = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  userOrders = get("ondoreOrders", []);
  const put = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const cart = () => get("ondoreCart", []);
  const wishes = () => get("ondoreWishlist", []);
  const user = () => get("ondoreUser", null);
  const customerToken = () => localStorage.getItem("ondoreCustomerToken") || "";
  const adminToken = () => localStorage.getItem("ondoreAdminToken") || "";
  const active = (id) => page === id ? " active" : "";

  async function api(path, options = {}) {
    const request = { ...options, headers: { Accept: "application/json", ...(customerToken() ? { Authorization: `Bearer ${customerToken()}` } : {}), ...(options.headers || {}) } };
    if (options.body && typeof options.body !== "string") {
      request.body = JSON.stringify(options.body);
      request.headers["Content-Type"] = "application/json";
    }
    let response;
    try {
      response = await fetch(`${API_BASE}${path}`, request);
    } catch {
      const error = new Error("Could not connect to Ondore. Start the backend and try again.");
      error.network = true;
      throw error;
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.detail || "Something went wrong. Please try again.");
      error.status = response.status;
      throw error;
    }
    return data;
  }

  const adminApi = (path, options = {}) => api(path, { ...options, headers: { Authorization: `Bearer ${adminToken()}`, ...(options.headers || {}) } });

  function toast(message) {
    let box = document.getElementById("storeToast");
    if (!box) { box = document.createElement("div"); box.id = "storeToast"; box.className = "toast"; box.setAttribute("role", "status"); document.body.append(box); }
    box.textContent = message; box.classList.add("is-visible");
    clearTimeout(toast.timer); toast.timer = setTimeout(() => box.classList.remove("is-visible"), 2800);
  }

  function categories() {
    const counts = products.filter((item) => item.active !== false).reduce((all, item) => ({ ...all, [item.category]: (all[item.category] || 0) + 1 }), {});
    const known = categoryRecords.length ? categoryRecords : Object.keys(counts).map((name) => ({ name, display_name: name }));
    return known.map((item) => ({ name: item.name, label: item.display_name || item.name, image: item.image || categoryArt[item.name] || products.find((product) => product.category === item.name)?.image || "Photos/Earbud.jpg", count: counts[item.name] || 0 }));
  }

  function counts() {
    const cartCount = cart().reduce((sum, line) => sum + Number(line.quantity || 0), 0);
    document.querySelectorAll("[data-cart-count]").forEach((element) => { element.textContent = cartCount; element.hidden = !cartCount; });
    document.querySelectorAll("[data-wishlist-count]").forEach((element) => { element.textContent = wishes().length; element.hidden = !wishes().length; });
  }

  function renderChrome() {
    const signed = user();
    const accountHref = signed ? "account.html" : "login.html";
    const adminLink = signed?.role === "admin" ? '<a class="nav-link" href="admin.html">Business</a>' : "";
    const isDark = document.body.classList.contains("dark-mode");
    const header = document.getElementById("siteHeader");
    const footer = document.getElementById("siteFooter");
    if (header) header.innerHTML = `<div class="store-container nav-inner"><a class="brand-logo" href="index.html" aria-label="Ondore home"><img src="Photos/Logo.jpeg" alt="Ondore"></a><nav class="nav-links" id="navLinks" aria-label="Primary navigation"><a class="nav-link${active("home")}" href="index.html">Home</a><a class="nav-link${active("shop")}" href="shop.html">Shop</a><a class="nav-link${active("categories")}" href="categories.html">Categories</a><a class="nav-link${active("sourcing")}" href="custom-sourcing.html">Custom sourcing</a><a class="nav-link${active("about")}" href="about.html">About</a><a class="nav-link${active("contact")}" href="contact.html">Contact</a>${adminLink}</nav><div class="nav-right"><form class="search-form" data-global-search role="search"><label class="sr-only" for="globalSearch">Search products</label><input id="globalSearch" type="search" placeholder="Search products…"><button type="submit" aria-label="Search products"><i class="fas fa-search"></i></button></form><div class="nav-actions"><button class="nav-action theme-toggle" type="button" data-theme-toggle aria-label="${isDark ? "Switch to light mode" : "Switch to dark mode"}" aria-pressed="${isDark}"><i class="${isDark ? "fas fa-sun" : "far fa-moon"}"></i></button><a class="nav-action" href="wishlist.html" aria-label="Wishlist"><i class="far fa-heart"></i><span class="nav-count" data-wishlist-count hidden>0</span></a><a class="nav-action" href="${accountHref}" aria-label="Profile"><i class="far fa-user"></i></a><a class="nav-action" href="cart.html" aria-label="Shopping cart"><i class="fas fa-bag-shopping"></i><span class="nav-count" data-cart-count hidden>0</span></a></div></div><button class="nav-toggle" id="navToggle" type="button" aria-expanded="false" aria-label="Toggle navigation menu"><span></span><span></span><span></span></button></div>`;
    if (footer) footer.innerHTML = `<section class="newsletter-shell"><div class="store-container newsletter-inner"><div class="newsletter-copy"><span class="mini-eyebrow">Get product updates</span><h2>Stay in the loop.</h2><p>New arrivals, useful finds and special offers—occasionally, never too much.</p></div><form class="newsletter-form-store" data-newsletter><label class="sr-only" for="newsletterEmail">Email address</label><input id="newsletterEmail" name="email" type="email" placeholder="Enter your email" required><button class="store-btn store-btn--dark" type="submit">Subscribe</button></form></div><div class="store-container"><span class="newsletter-status" data-newsletter-status aria-live="polite"></span></div></section><footer class="site-footer"><div class="store-container footer-main-store"><section class="footer-brand-store"><div class="footer-logo-stack"><img src="Photos/Logo.jpeg" alt="Ondore logo"><strong>Ondore</strong></div><p>Quality products, thoughtful sourcing, and a smoother way to shop from Bangladesh.</p><div class="footer-socials"><span aria-label="Facebook"><i class="fab fa-facebook-f"></i></span><span aria-label="Instagram"><i class="fab fa-instagram"></i></span><span aria-label="WhatsApp"><i class="fab fa-whatsapp"></i></span><span aria-label="YouTube"><i class="fab fa-youtube"></i></span></div></section><section class="footer-column-store"><h3>Shop</h3><a href="shop.html">All products</a><a href="categories.html">Categories</a><a href="custom-sourcing.html">Custom sourcing</a><a href="wishlist.html">Wishlist</a></section><section class="footer-column-store"><h3>Customer care</h3><a href="orders.html">My orders</a><a href="faq.html">FAQ</a><a href="contact.html">Contact us</a><a href="terms-privacy.html#returns">Returns &amp; refunds</a></section><section class="footer-column-store"><h3>Talk to us</h3><div class="footer-contact-store"><span><i class="fas fa-location-dot"></i>Pabna, Bangladesh</span><span><i class="fas fa-phone"></i>+880 1952 885844</span><span><i class="fas fa-envelope"></i>ondore.official@gmail.com</span></div></section></div><div class="footer-bottom-store"><div class="store-container"><p>© 2026 Ondore. All rights reserved.</p><p>Built for better everyday shopping.</p></div></div></footer>`;
  }

  function card(item) {
    const saved = wishes().includes(item.id);
    const discount = item.oldPrice > item.price ? Math.round((1 - item.price / item.oldPrice) * 100) : 0;
    const availability = item.stock <= 0 ? "Out of stock" : discount ? `-${discount}%` : "New";
    return `<article class="store-product-card rise-in"><a class="store-product-card__image" href="product.html?id=${encodeURIComponent(item.id)}"><img src="${escape(item.image)}" alt="${escape(item.name)}"><span class="product-chip">${availability}</span></a><button class="wishlist-toggle${saved ? " is-saved" : ""}" type="button" data-wishlist="${escape(item.id)}" aria-label="Save ${escape(item.name)}"><i class="${saved ? "fas" : "far"} fa-heart"></i></button><div class="store-product-card__body"><span class="product-category">${escape(item.category)}</span><a class="product-name" href="product.html?id=${encodeURIComponent(item.id)}">${escape(item.name)}</a><span class="product-rating"><i class="fas fa-star"></i>${item.rating.toFixed(1)} · verified</span><div class="product-bottom"><span class="product-price">${money(item.price)} ${item.oldPrice > item.price ? `<span class="product-old-price">${money(item.oldPrice)}</span>` : ""}</span><button class="product-action" type="button" data-add="${escape(item.id)}" ${item.stock <= 0 ? "disabled" : ""}>${item.stock <= 0 ? "Sold out" : "Add"}</button></div></div></article>`;
  }

  function grid(selector, items) {
    const element = document.querySelector(selector);
    if (element) element.innerHTML = items.map(card).join("");
  }

  function renderCategories() {
    const element = document.getElementById("categoryGrid");
    if (!element) return;
    element.innerHTML = categories().filter((item) => item.count).map((item) => `<a class="category-card-store rise-in" href="shop.html?category=${encodeURIComponent(item.name)}"><span class="category-card-store__icon"><i class="${categoryIcon[item.name] || "fas fa-bag-shopping"}"></i></span><span><strong>${escape(item.label)}</strong><span>${item.count} products to explore</span></span><i class="fas fa-arrow-up-right-from-square category-card-store__arrow"></i></a>`).join("");
  }

  function renderShop() {
    const root = document.getElementById("shopGrid");
    if (!root) return;
    const params = new URLSearchParams(location.search);
    let selected = params.get("category") || "All";
    const input = document.getElementById("shopSearch");
    const group = document.querySelector(".filter-panel .filter-group");
    if (group) group.innerHTML = `<h3>Categories</h3><button class="filter-link" type="button" data-filter-category="All">All products <span>${products.length}</span></button>${categories().filter((item) => item.count).map((item) => `<button class="filter-link" type="button" data-filter-category="${escape(item.name)}">${escape(item.label)} <span>${item.count}</span></button>`).join("")}`;
    const apply = (category, search) => {
      selected = category;
      const term = search.toLowerCase();
      const results = products.filter((item) => item.active !== false && (category === "All" || item.category === category) && `${item.name} ${item.category}`.toLowerCase().includes(term));
      grid("#shopGrid", results);
      document.getElementById("shopCount").textContent = `${results.length} item${results.length === 1 ? "" : "s"} found`;
      document.getElementById("shopNoResults").hidden = Boolean(results.length);
      document.querySelectorAll("[data-filter-category]").forEach((button) => button.classList.toggle("is-active", button.dataset.filterCategory === category));
    };
    input.value = (params.get("search") || "").toLowerCase();
    apply(selected, input.value);
    document.querySelectorAll("[data-filter-category]").forEach((button) => button.addEventListener("click", () => apply(button.dataset.filterCategory, input.value)));
    input.addEventListener("input", () => apply(selected, input.value));
  }

  function renderDetail() {
    const root = document.getElementById("productDetail");
    if (!root) return;
    const item = find(new URLSearchParams(location.search).get("id"));
    const saved = wishes().includes(item.id);
    root.innerHTML = `<div class="product-detail-layout"><div class="product-detail-image"><img src="${escape(item.image)}" alt="${escape(item.name)}"></div><div><p class="breadcrumbs"><a href="index.html">Home</a> / <a href="shop.html">Shop</a> / <a href="shop.html?category=${encodeURIComponent(item.category)}">${escape(item.category)}</a></p><span class="mini-eyebrow">${escape(item.category)}</span><h1 class="product-detail__name">${escape(item.name)}</h1><div class="product-rating"><i class="fas fa-star"></i>${item.rating.toFixed(1)} · verified rating</div><p class="product-detail__price">${money(item.price)} ${item.oldPrice > item.price ? `<span class="product-old-price">${money(item.oldPrice)}</span>` : ""}</p><p class="product-detail__description">${escape(item.description)}</p><div class="detail-add-row"><button class="store-btn" type="button" data-add="${escape(item.id)}" ${item.stock <= 0 ? "disabled" : ""}><i class="fas fa-bag-shopping"></i>${item.stock <= 0 ? "Sold out" : "Add to cart"}</button><button class="store-btn store-btn--outline" type="button" data-wishlist="${escape(item.id)}"><i class="${saved ? "fas" : "far"} fa-heart"></i>${saved ? "Saved" : "Wishlist"}</button></div><p class="detail-note"><i class="fas fa-truck-fast"></i>Delivery and final availability are confirmed before processing.</p><p class="detail-note"><i class="fas fa-shield-halved"></i>Need a different model? <a href="custom-sourcing.html" style="color:var(--orange)">Request sourcing</a>.</p></div></div>`;
    grid("#relatedProducts", products.filter((other) => other.category === item.category && other.id !== item.id && other.active !== false).slice(0, 4));
  }

  function lines() { return cart().map((line) => ({ ...line, item: find(line.id) })).filter((line) => line.item); }
  function totals() { const list = lines(); const subtotal = list.reduce((sum, line) => sum + line.item.price * line.quantity, 0); return { list, subtotal, delivery: subtotal ? DELIVERY_FEE : 0, total: subtotal + (subtotal ? DELIVERY_FEE : 0) }; }
  function summary(isCheckout) {
    const value = totals();
    const rows = isCheckout ? `<div class="order-history">${value.list.map((line) => `<div class="order-row"><span>${escape(line.item.name)} × ${line.quantity}</span><strong>${money(line.item.price * line.quantity)}</strong></div>`).join("")}</div>` : "";
    const button = isCheckout ? "" : '<a class="store-btn" href="checkout.html">Proceed to checkout <i class="fas fa-arrow-right"></i></a>';
    return `<aside class="order-summary"><h2>${isCheckout ? "Your order" : "Order summary"}</h2>${rows}<div class="summary-row" style="margin-top:11px"><span>Subtotal</span><strong>${money(value.subtotal)}</strong></div><div class="summary-row"><span>Delivery</span><strong>${value.delivery ? money(value.delivery) : "—"}</strong></div><div class="summary-row summary-row--total"><span>Total</span><strong>${money(value.total)}</strong></div>${button}<p style="margin-top:12px;color:var(--slate);font-size:10px"><i class="fas fa-lock" style="color:var(--orange)"></i> Your details stay private while you shop.</p></aside>`;
  }

  function renderCart() {
    const root = document.getElementById("cartRoot");
    if (!root) return;
    const list = lines();
    if (!list.length) { root.innerHTML = '<div class="empty-state"><i class="fas fa-bag-shopping"></i><h2>Your cart is empty.</h2><p>Add something useful and come back when you are ready.</p><a class="store-btn" href="shop.html">Start shopping</a></div>'; return; }
    root.innerHTML = `<div class="cart-layout"><section class="cart-panel"><h1>Shopping cart <span style="color:var(--slate);font-size:13px">(${list.length} items)</span></h1>${list.map((line) => `<article class="cart-item"><img src="${escape(line.item.image)}" alt="${escape(line.item.name)}"><div><a class="cart-item__name" href="product.html?id=${encodeURIComponent(line.item.id)}">${escape(line.item.name)}</a><p class="cart-item__meta">${escape(line.item.category)} · Ready to order</p><div class="quantity-control"><button type="button" data-qty="${escape(line.item.id)}" data-delta="-1">−</button><span>${line.quantity}</span><button type="button" data-qty="${escape(line.item.id)}" data-delta="1">+</button></div></div><div class="cart-item__side"><strong class="cart-item__price">${money(line.item.price * line.quantity)}</strong><button class="remove-item" type="button" data-remove="${escape(line.item.id)}">Remove</button></div></article>`).join("")}</section>${summary(false)}</div>`;
  }

  function renderCheckout() {
    const root = document.getElementById("checkoutRoot");
    if (!root) return;
    if (!cart().length) { root.innerHTML = '<div class="empty-state"><i class="fas fa-receipt"></i><h2>Add an item before checkout.</h2><p>Your checkout is waiting for something in the cart.</p><a class="store-btn" href="shop.html">Browse products</a></div>'; return; }
    const person = user() || {};
    root.innerHTML = `<div class="checkout-steps"><span class="checkout-step is-current">Details</span><span class="checkout-step">Payment</span><span class="checkout-step">Confirmation</span></div><div class="checkout-layout"><form class="form-card" id="checkoutForm"><h1>Delivery details</h1><p class="section-lede">Use the address where you want the order to arrive.</p><div class="form-grid"><label class="form-field"><span>Full name</span><input name="name" value="${escape(person.name || "")}" required></label><label class="form-field"><span>Phone number</span><input name="phone" value="${escape(person.phone || "")}" required></label><label class="form-field form-field--full"><span>Email address</span><input type="email" name="email" value="${escape(person.email || "")}" required></label><label class="form-field form-field--full"><span>Full address</span><textarea name="address" rows="3" placeholder="House, road, area, district" required></textarea></label><label class="form-field"><span>District</span><input name="district" placeholder="e.g. Pabna" required></label><label class="form-field"><span>Delivery note</span><input name="note" placeholder="Optional"></label></div><label class="payment-choice"><input type="radio" name="payment_method" value="cash_on_delivery" checked> Cash on delivery</label><label class="payment-choice"><input type="radio" name="payment_method" value="mobile_payment"> Mobile payment (confirmed later)</label><button class="store-btn" style="width:100%;margin-top:20px" type="submit">Place order <i class="fas fa-arrow-right"></i></button></form>${summary(true)}</div>`;
  }

  function renderConfirmation() {
    const root = document.getElementById("confirmationRoot");
    if (!root) return;
    const last = get("ondoreLastOrder", null);
    root.innerHTML = `<div class="confirmation-card"><div class="confirmation-mark"><i class="fas fa-check"></i></div><span class="mini-eyebrow">Order placed</span><h1>Thank you for your order.</h1><p>We received your request and will confirm availability, delivery timing and payment details using the number you provided.</p><span class="confirmation-reference">Order reference: ${escape(last?.order_reference || last?.reference || "ON-NEW")}</span><div class="hero-actions" style="justify-content:center"><a class="store-btn" href="shop.html">Continue shopping</a><a class="store-btn store-btn--outline" href="orders.html">View my orders</a></div></div>`;
  }

  function renderWishlist() {
    const root = document.getElementById("wishlistRoot");
    if (!root) return;
    const items = products.filter((item) => wishes().includes(item.id) && item.active !== false);
    root.innerHTML = items.length ? `<div class="product-grid-store">${items.map(card).join("")}</div>` : '<div class="empty-state"><i class="far fa-heart"></i><h2>Your wishlist is waiting.</h2><p>Save products you may want to revisit later.</p><a class="store-btn" href="shop.html">Browse products</a></div>';
  }

  function orderRow(order, compact = false) {
    const itemSummary = (order.items || []).slice(0, compact ? 1 : 3).map((item) => `${escape(item.product_name_snap)} × ${item.quantity}`).join(", ") || "Order details saved";
    return `<article class="order-record"><div><span class="mini-eyebrow">${escape(order.order_reference || order.reference)}</span><strong>${itemSummary}</strong><small>${dateText(order.created_at)} · ${escape(order.district || "Bangladesh")}</small></div><div class="order-record__meta"><span class="order-status order-status--${escape(order.order_status || "pending")}">${escape(order.order_status || "pending")}</span><strong>${money(order.total_amount || order.total)}</strong></div></article>`;
  }

  function renderOrders() {
    const root = document.getElementById("ordersRoot");
    if (!root) return;
    if (!user()) { root.innerHTML = '<div class="empty-state"><i class="fas fa-receipt"></i><h2>Sign in to see your orders.</h2><p>Your placed orders and delivery updates will appear here.</p><a class="store-btn" href="login.html">Login</a></div>'; return; }
    root.innerHTML = `<div class="orders-heading"><div><span class="mini-eyebrow">My Ondore</span><h1 class="section-title">Order history</h1><p class="section-lede">Check your placed orders and their latest delivery status.</p></div><a class="store-btn store-btn--dark" href="shop.html">Keep shopping</a></div><div class="orders-list">${userOrders.length ? userOrders.map((order) => orderRow(order)).join("") : '<div class="empty-state"><i class="fas fa-box-open"></i><h2>No orders yet.</h2><p>Your placed orders will appear here once checkout is complete.</p><a class="store-btn" href="shop.html">Browse products</a></div>'}</div>`;
  }

  function renderAccount() {
    const root = document.getElementById("accountRoot");
    if (!root) return;
    const person = user();
    if (!person) { root.innerHTML = '<div class="empty-state"><i class="far fa-user"></i><h2>Sign in to view your account.</h2><p>Keep your contact details and order activity in one simple place.</p><a class="store-btn" href="login.html">Login</a></div>'; return; }
    const cartAmount = cart().reduce((sum, line) => sum + line.quantity, 0);
    const activeOrderCount = userOrders.filter((order) => !["delivered", "cancelled"].includes(order.order_status)).length;
    root.innerHTML = `<div class="account-layout"><aside class="account-menu"><div class="account-person"><span class="account-avatar">${escape(person.name.charAt(0).toUpperCase())}</span><span><strong>${escape(person.name)}</strong><span>${escape(person.email)}</span></span></div><a class="is-current" href="account.html"><i class="far fa-user"></i>Profile overview</a><a href="orders.html"><i class="fas fa-receipt"></i>My orders</a><a href="wishlist.html"><i class="far fa-heart"></i>Wishlist</a><a href="cart.html"><i class="fas fa-bag-shopping"></i>Cart</a>${person.role === "admin" ? '<a href="admin.html"><i class="fas fa-chart-line"></i>Business dashboard</a>' : ""}<button type="button" data-logout><i class="fas fa-arrow-right-from-bracket"></i>Sign out</button></aside><section class="account-card"><span class="mini-eyebrow">My account</span><h2>Hello, ${escape(person.name)}.</h2><p class="section-lede">Your shopping information at a glance.</p><div class="account-overview-grid"><div class="account-stat"><strong>${activeOrderCount}</strong><span>Active orders</span></div><div class="account-stat"><strong>${wishes().length}</strong><span>Saved items</span></div><div class="account-stat"><strong>${cartAmount}</strong><span>Items in cart</span></div></div><div class="order-history"><div class="order-history__heading"><h3>Recent orders</h3><a href="orders.html">View all</a></div>${userOrders.length ? userOrders.slice(0, 3).map((order) => orderRow(order, true)).join("") : '<div class="order-row"><span>Nothing ordered yet</span><a href="shop.html">Start shopping</a></div>'}</div></section></div>`;
  }

  function renderAll() {
    renderCategories();
    grid("#featuredGrid", products.filter((item) => item.active !== false).slice(0, 12));
    renderShop(); renderDetail(); renderCart(); renderCheckout(); renderConfirmation(); renderWishlist(); renderAccount(); renderOrders();
    initialiseFeaturedRail(); applyReveal();
  }

  async function hydrateCatalog() {
    try {
      const [catalogue, categoryData] = await Promise.all([api("/products/"), api("/categories/")]);
      products = catalogue.map(normaliseProduct);
      categoryRecords = categoryData;
      renderAll(); counts();
    } catch {
      // File previews still show the seeded catalogue; a connected app always uses the database.
    }
  }

  async function loadOrders() {
    const person = user();
    if (!person?.user_id) { renderOrders(); renderAccount(); return; }
    try {
      userOrders = await api(`/orders/?user_id=${encodeURIComponent(person.user_id)}`);
      put("ondoreOrders", userOrders);
      renderOrders(); renderAccount();
    } catch {
      renderOrders(); renderAccount();
    }
  }

  function initialAdminView() {
    const root = document.getElementById("adminRoot");
    if (!root) return;
    root.innerHTML = `<div class="admin-login"><div class="form-card"><span class="mini-eyebrow">Ondore business</span><h1>Administrator sign in</h1><p class="section-lede">Use the administrator account created for your business. This area is separate from customer sign-in.</p><form id="adminLoginForm"><div class="form-grid"><label class="form-field form-field--full"><span>Email</span><input name="email" type="email" required autocomplete="username"></label><label class="form-field form-field--full"><span>Password</span><input name="password" type="password" required autocomplete="current-password"></label></div><button class="store-btn" type="submit" style="width:100%;margin-top:18px">Open dashboard <i class="fas fa-arrow-right"></i></button></form></div><aside class="admin-login__note"><i class="fas fa-shield-halved"></i><h2>Manage your shop</h2><p>Add new products, change price and stock, hide products safely, and update order progress from one place.</p></aside></div>`;
  }

  function statusOptions(current) {
    return ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].map((value) => `<option value="${value}" ${current === value ? "selected" : ""}>${value}</option>`).join("");
  }

  function renderAdminDashboard() {
    const root = document.getElementById("adminRoot");
    if (!root || !adminState.dashboard) return;
    const summary = adminState.dashboard.summary;
    const options = adminState.categories.map((item) => `<option value="${item.category_id}">${escape(item.display_name)}</option>`).join("");
    root.innerHTML = `<div class="admin-shell"><div class="admin-topbar"><div><span class="mini-eyebrow">Business control centre</span><h1>Ondore dashboard</h1></div><button class="store-btn store-btn--outline" type="button" data-admin-logout>Sign out</button></div><section class="admin-stats"><article><span>Live products</span><strong>${summary.products}</strong><i class="fas fa-box"></i></article><article><span>Total orders</span><strong>${summary.orders}</strong><i class="fas fa-receipt"></i></article><article><span>Needs attention</span><strong>${summary.pending_orders}</strong><i class="fas fa-clock"></i></article><article><span>Sales value</span><strong>${money(summary.revenue)}</strong><i class="fas fa-chart-line"></i></article></section><section class="admin-grid"><article class="admin-panel admin-panel--wide"><div class="admin-panel__heading"><div><h2>Products</h2><p>Add, edit, set stock, or remove a product from the public shop.</p></div><button class="store-btn store-btn--small" type="button" data-admin-new-product><i class="fas fa-plus"></i> New product</button></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Visibility</th><th></th></tr></thead><tbody>${adminState.products.map((item) => `<tr><td><strong>${escape(item.name)}</strong><small>${escape(item.product_slug)}</small></td><td>${escape(item.category)}</td><td>${money(item.price)}</td><td class="${item.stock_quantity <= 5 ? "stock-low" : ""}">${item.stock_quantity}</td><td><span class="visibility-badge ${item.is_active ? "is-live" : ""}">${item.is_active ? "Live" : "Hidden"}</span></td><td><button class="table-action" type="button" data-admin-edit="${item.product_id}">Edit</button><button class="table-action table-action--danger" type="button" data-admin-delete="${item.product_id}" ${item.is_active ? "" : "disabled"}>Remove</button></td></tr>`).join("") || '<tr><td colspan="6">No products yet.</td></tr>'}</tbody></table></div></article><aside class="admin-panel" id="adminProductEditor"><div class="admin-panel__heading"><div><h2 data-editor-title>New product</h2><p>Use a relative photo path such as <code>Photos/product.jpg</code>.</p></div></div><form id="adminProductForm" data-product-id=""><div class="admin-form-grid"><label class="form-field admin-form-full"><span>Product name</span><input name="name" required></label><label class="form-field"><span>Product slug</span><input name="product_slug" placeholder="Auto from name"></label><label class="form-field"><span>Category</span><select name="category_id" required><option value="">Choose category</option>${options}</select></label><label class="form-field"><span>Current price</span><input name="price" type="number" min="0" step="1" required></label><label class="form-field"><span>Old price</span><input name="old_price" type="number" min="0" step="1"></label><label class="form-field"><span>Stock quantity</span><input name="stock_quantity" type="number" min="0" step="1" value="10" required></label><label class="form-field"><span>Rating</span><input name="rating" type="number" min="0" max="5" step="0.1" value="4.5" required></label><label class="form-field admin-form-full"><span>Image path / URL</span><input name="image" required placeholder="Photos/new-product.jpg"></label><label class="form-field admin-form-full"><span>Description</span><textarea name="description" rows="3" required></textarea></label><label class="admin-checkbox"><input type="checkbox" name="is_active" checked> Show this product in the shop</label></div><div class="admin-form-actions"><button class="store-btn" type="submit">Save product</button><button class="store-btn store-btn--outline" type="button" data-admin-reset>Cancel</button></div></form></aside><article class="admin-panel"><div class="admin-panel__heading"><div><h2>Recent orders</h2><p>Update a status as your team progresses each order.</p></div></div><div class="admin-order-list">${adminState.orders.slice(0, 8).map((order) => `<div class="admin-order"><div><strong>${escape(order.order_reference)}</strong><span>${escape(order.full_name)} · ${money(order.total_amount)}</span></div><select data-admin-status="${order.order_id}" aria-label="Status for ${escape(order.order_reference)}">${statusOptions(order.order_status)}</select></div>`).join("") || '<p class="admin-empty">Orders will show here after checkout.</p>'}</div></article><article class="admin-panel"><div class="admin-panel__heading"><div><h2>Low stock</h2><p>Products with five or fewer available units.</p></div></div><div class="admin-low-stock">${adminState.dashboard.low_stock.length ? adminState.dashboard.low_stock.map((item) => `<div><span>${escape(item.name)}</span><strong>${item.stock_quantity} left</strong></div>`).join("") : '<p class="admin-empty">All live products have enough stock.</p>'}</div></article><article class="admin-panel"><div class="admin-panel__heading"><div><h2>Categories</h2><p>Add a category before adding a product to it.</p></div></div><form id="adminCategoryForm" class="admin-category-form"><input name="display_name" placeholder="Display name" required><input name="name" placeholder="Internal name" required><input name="image" placeholder="Photos/category.jpg"><button class="store-btn store-btn--small" type="submit">Add</button></form><div class="admin-category-list">${adminState.categories.map((item) => `<span>${escape(item.display_name)} <small>${item.product_count || 0}</small></span>`).join("")}</div></article></section></div>`;
  }

  async function loadAdminDashboard() {
    if (!adminToken()) { initialAdminView(); return; }
    try {
      const [dashboard, productData, categoryData, orderData] = await Promise.all([
        adminApi("/admin/dashboard/"), adminApi("/admin/products/"), adminApi("/admin/categories/"), adminApi("/admin/orders/"),
      ]);
      adminState = { dashboard, products: productData, categories: categoryData, orders: orderData };
      renderAdminDashboard();
    } catch (error) {
      if (error.status === 401) { localStorage.removeItem("ondoreAdminToken"); initialAdminView(); return; }
      const root = document.getElementById("adminRoot");
      if (root) root.innerHTML = `<div class="empty-state"><i class="fas fa-triangle-exclamation"></i><h2>Dashboard unavailable.</h2><p>${escape(error.message)}</p><button class="store-btn" type="button" data-admin-retry>Try again</button></div>`;
    }
  }

  async function submitCheckout(form) {
    const values = new FormData(form);
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    button.textContent = "Placing order…";
    try {
      const person = user();
      const order = await api("/orders/", { method: "POST", body: { user_id: person?.user_id, name: values.get("name"), phone: values.get("phone"), email: values.get("email"), address: values.get("address"), district: values.get("district"), note: values.get("note"), payment_method: values.get("payment_method"), items: cart().map((line) => ({ product_slug: line.id, quantity: line.quantity })) } });
      put("ondoreLastOrder", order);
      userOrders = [order, ...userOrders];
      put("ondoreOrders", userOrders);
      put("ondoreCart", []); counts(); location.href = "order-confirmation.html";
    } catch (error) {
      toast(error.message); button.disabled = false; button.innerHTML = 'Place order <i class="fas fa-arrow-right"></i>';
    }
  }

  function featuredRailMove(direction) {
    const rail = document.getElementById("featuredGrid");
    if (rail) rail.scrollBy({ left: direction * Math.min(rail.clientWidth * 0.82, 980), behavior: "smooth" });
  }

  function initialiseFeaturedRail() {
    const rail = document.getElementById("featuredGrid");
    if (!rail || rail.dataset.railReady) return;
    rail.dataset.railReady = "true";
    document.querySelector("[data-featured-prev]")?.addEventListener("click", () => featuredRailMove(-1));
    document.querySelector("[data-featured-next]")?.addEventListener("click", () => featuredRailMove(1));
  }

  function interactions() {
    document.addEventListener("click", (event) => {
      const add = event.target.closest("[data-add]");
      if (add && !add.disabled) { const next = cart(); const old = next.find((line) => line.id === add.dataset.add); if (old) old.quantity += 1; else next.push({ id: add.dataset.add, quantity: 1 }); put("ondoreCart", next); counts(); toast(`${find(add.dataset.add).name} added to your cart.`); return; }
      const wish = event.target.closest("[data-wishlist]");
      if (wish) { const id = wish.dataset.wishlist; const current = wishes(); const next = current.includes(id) ? current.filter((value) => value !== id) : [...current, id]; put("ondoreWishlist", next); counts(); renderAll(); toast(`${find(id).name} ${next.includes(id) ? "saved to wishlist." : "removed from wishlist."}`); return; }
      const qty = event.target.closest("[data-qty]");
      if (qty) { const next = cart().map((line) => line.id === qty.dataset.qty ? { ...line, quantity: Math.max(0, line.quantity + Number(qty.dataset.delta)) } : line).filter((line) => line.quantity); put("ondoreCart", next); counts(); renderCart(); return; }
      const remove = event.target.closest("[data-remove]");
      if (remove) { put("ondoreCart", cart().filter((line) => line.id !== remove.dataset.remove)); counts(); renderCart(); toast("Item removed from your cart."); return; }
      if (event.target.closest("[data-theme-toggle]")) { const next = document.body.classList.contains("dark-mode") ? "light" : "dark"; localStorage.setItem("ondoreTheme", next); applyTheme(next); renderChrome(); counts(); return; }
      if (event.target.closest("[data-logout]")) { localStorage.removeItem("ondoreUser"); localStorage.removeItem("ondoreCustomerToken"); localStorage.removeItem("ondoreAdminToken"); location.href = "index.html"; return; }
      if (event.target.closest("[data-admin-logout]")) { localStorage.removeItem("ondoreAdminToken"); initialAdminView(); return; }
      if (event.target.closest("[data-admin-retry]")) { loadAdminDashboard(); return; }
      if (event.target.closest("[data-admin-new-product]") || event.target.closest("[data-admin-reset]")) { resetProductEditor(); return; }
      const edit = event.target.closest("[data-admin-edit]");
      if (edit) { fillProductEditor(adminState.products.find((item) => item.product_id === Number(edit.dataset.adminEdit))); return; }
      const removeProduct = event.target.closest("[data-admin-delete]");
      if (removeProduct) { removeAdminProduct(Number(removeProduct.dataset.adminDelete)); return; }
    });
    document.addEventListener("change", (event) => { if (event.target.matches("[data-admin-status]")) updateOrderStatus(Number(event.target.dataset.adminStatus), event.target.value); });
    document.addEventListener("submit", (event) => {
      const form = event.target;
      if (form.matches("[data-global-search]")) { event.preventDefault(); const term = form.querySelector("input").value.trim(); location.href = `shop.html${term ? `?search=${encodeURIComponent(term)}` : ""}`; }
      if (form.matches("[data-newsletter]")) { event.preventDefault(); submitNewsletter(form); }
      if (form.matches("#loginForm")) { event.preventDefault(); submitLogin(form); }
      if (form.matches("#registerForm")) { event.preventDefault(); submitRegister(form); }
      if (form.matches("#checkoutForm")) { event.preventDefault(); if (form.reportValidity()) submitCheckout(form); }
      if (form.matches("#sourcingRequest")) { event.preventDefault(); submitSourcing(form); }
      if (form.matches("#contactRequest")) { event.preventDefault(); submitContact(form); }
      if (form.matches("#adminLoginForm")) { event.preventDefault(); submitAdminLogin(form); }
      if (form.matches("#adminProductForm")) { event.preventDefault(); submitAdminProduct(form); }
      if (form.matches("#adminCategoryForm")) { event.preventDefault(); submitAdminCategory(form); }
    });
  }

  async function submitLogin(form) {
    try { const values = new FormData(form); const session = await api("/auth/login/", { method: "POST", body: Object.fromEntries(values) }); put("ondoreUser", session.user); localStorage.setItem("ondoreCustomerToken", session.token); location.href = "account.html"; } catch (error) { toast(error.message); }
  }
  async function submitRegister(form) {
    try { const values = new FormData(form); const session = await api("/auth/register/", { method: "POST", body: Object.fromEntries(values) }); put("ondoreUser", session.user); localStorage.setItem("ondoreCustomerToken", session.token); location.href = "account.html"; } catch (error) { toast(error.message); }
  }
  async function submitNewsletter(form) {
    try { await api("/newsletter/", { method: "POST", body: { email: new FormData(form).get("email") } }); form.reset(); document.querySelectorAll("[data-newsletter-status]").forEach((element) => { element.textContent = "Thanks — you are on the list!"; }); } catch (error) { toast(error.message); }
  }
  async function submitSourcing(form) {
    const values = new FormData(form); const success = form.querySelector("[data-form-success]");
    try { await api("/sourcing-requests/", { method: "POST", body: { user_id: user()?.user_id, full_name: values.get("name"), phone: values.get("phone"), product_query: values.get("product"), reference_link: values.get("reference"), notes: values.get("notes") } }); form.reset(); success.hidden = false; success.focus(); } catch (error) { toast(error.message); }
  }
  async function submitContact(form) {
    const values = new FormData(form); const success = form.querySelector("[data-form-success]");
    try { await api("/contact-messages/", { method: "POST", body: Object.fromEntries(values) }); form.reset(); success.hidden = false; success.focus(); } catch (error) { toast(error.message); }
  }
  async function submitAdminLogin(form) {
    try { const response = await api("/admin/login/", { method: "POST", body: Object.fromEntries(new FormData(form)) }); localStorage.setItem("ondoreAdminToken", response.token); put("ondoreUser", response.user); renderChrome(); counts(); loadAdminDashboard(); } catch (error) { toast(error.message); }
  }
  function slugFrom(value) { return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""); }
  function resetProductEditor() { const form = document.getElementById("adminProductForm"); if (!form) return; form.reset(); form.dataset.productId = ""; form.querySelector("[name=stock_quantity]").value = 10; form.querySelector("[name=rating]").value = 4.5; form.querySelector("[name=is_active]").checked = true; document.querySelector("[data-editor-title]").textContent = "New product"; }
  function fillProductEditor(product) { if (!product) return; const form = document.getElementById("adminProductForm"); if (!form) return; form.dataset.productId = product.product_id; ["name", "product_slug", "price", "old_price", "stock_quantity", "rating", "image", "description"].forEach((key) => { const input = form.elements[key]; if (input) input.value = product[key] ?? ""; }); form.elements.category_id.value = product.category_id; form.elements.is_active.checked = product.is_active; document.querySelector("[data-editor-title]").textContent = `Edit: ${product.name}`; document.getElementById("adminProductEditor").scrollIntoView({ behavior: "smooth", block: "start" }); }
  async function submitAdminProduct(form) {
    const values = new FormData(form); const id = form.dataset.productId; const payload = { name: values.get("name"), product_slug: values.get("product_slug") || slugFrom(values.get("name")), category_id: Number(values.get("category_id")), price: Number(values.get("price")), old_price: values.get("old_price") ? Number(values.get("old_price")) : null, stock_quantity: Number(values.get("stock_quantity")), rating: Number(values.get("rating")), image: values.get("image"), description: values.get("description"), is_active: values.get("is_active") === "on" };
    try { await adminApi(id ? `/admin/products/${id}/` : "/admin/products/", { method: id ? "PATCH" : "POST", body: payload }); toast(id ? "Product updated." : "Product added to the shop."); await loadAdminDashboard(); } catch (error) { toast(error.message); }
  }
  async function removeAdminProduct(id) { if (!confirm("Remove this product from the public shop? Existing order history will remain safe.")) return; try { const data = await adminApi(`/admin/products/${id}/`, { method: "DELETE" }); toast(data.detail); await loadAdminDashboard(); } catch (error) { toast(error.message); } }
  async function updateOrderStatus(id, order_status) { try { await adminApi(`/admin/orders/${id}/`, { method: "PATCH", body: { order_status } }); toast("Order status updated."); await loadAdminDashboard(); } catch (error) { toast(error.message); } }
  async function submitAdminCategory(form) { const values = new FormData(form); try { await adminApi("/admin/categories/", { method: "POST", body: Object.fromEntries(values) }); toast("Category added."); await loadAdminDashboard(); } catch (error) { toast(error.message); } }

  function applyTheme(theme) { const dark = theme === "dark"; document.body.classList.toggle("dark-mode", dark); const toggle = document.querySelector("[data-theme-toggle]"); if (toggle) { toggle.setAttribute("aria-pressed", String(dark)); toggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode"); toggle.innerHTML = `<i class="${dark ? "fas fa-sun" : "far fa-moon"}"></i>`; } }
  function initialiseTheme() { let theme; try { theme = localStorage.getItem("ondoreTheme"); } catch {} if (!theme) theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; applyTheme(theme); }
  function homeSlider() { const slider = document.querySelector("[data-home-slider]"); if (!slider) return; const slides = [...slider.querySelectorAll("[data-hero-slide]")], dots = [...slider.querySelectorAll("[data-hero-dot]")]; let current = 0, timer; const show = (index) => { current = (index + slides.length) % slides.length; slides.forEach((slide, i) => { const visible = i === current; slide.classList.toggle("is-active", visible); slide.setAttribute("aria-hidden", String(!visible)); }); dots.forEach((dot, i) => dot.classList.toggle("is-active", i === current)); }; const stop = () => window.clearInterval(timer); const start = () => { stop(); if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) timer = window.setInterval(() => show(current + 1), 5000); }; slider.querySelector("[data-hero-prev]")?.addEventListener("click", () => { show(current - 1); start(); }); slider.querySelector("[data-hero-next]")?.addEventListener("click", () => { show(current + 1); start(); }); dots.forEach((dot, index) => dot.addEventListener("click", () => { show(index); start(); })); slider.addEventListener("mouseenter", stop); slider.addEventListener("mouseleave", start); slider.addEventListener("focusin", stop); slider.addEventListener("focusout", start); start(); }
  function applyReveal() { const items = [...document.querySelectorAll(".content-section, .how-it-works, .why-us, .testimonials, .home-contact, .benefit-item, .store-product-card")].filter((element) => !element.dataset.revealReady); if (!items.length) return; if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { items.forEach((element) => element.classList.add("is-visible")); return; } const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); } }), { threshold: 0.12 }); items.forEach((element) => { element.dataset.revealReady = "true"; element.classList.add("reveal"); observer.observe(element); }); }
  function mobileMenu() { const toggle = document.getElementById("navToggle"), links = document.getElementById("navLinks"), close = () => { links?.classList.remove("is-open"); toggle?.classList.remove("is-open"); toggle?.setAttribute("aria-expanded", "false"); document.body.classList.remove("menu-open"); }; toggle?.addEventListener("click", () => { const open = links.classList.toggle("is-open"); toggle.classList.toggle("is-open", open); toggle.setAttribute("aria-expanded", open); document.body.classList.toggle("menu-open", open); }); links?.addEventListener("click", close); document.addEventListener("keydown", (event) => { if (event.key === "Escape") close(); }); window.addEventListener("resize", () => { if (innerWidth > 900) close(); }); }

  document.addEventListener("DOMContentLoaded", () => { initialiseTheme(); renderChrome(); renderAll(); counts(); interactions(); mobileMenu(); homeSlider(); hydrateCatalog(); loadOrders(); if (document.getElementById("adminRoot")) loadAdminDashboard(); });
})();
