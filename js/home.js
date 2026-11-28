/**
 * Gas Gauge — Advertising Website & Storefront Interactions
 */

document.addEventListener('DOMContentLoaded', () => {
  const {
    apiRequest,
    showToast,
    formatMoney,
    getCurrency,
    setCurrency,
    getCart,
    saveCart,
    getPromo,
    setPromo,
    formatDateTime
  } = window.GasGaugeApp;

  let products = [];

  /* ========================================================================
     1. Smooth Scroll-Reveal Animations
     ======================================================================== */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ========================================================================
     2. 360° Gallery Switcher, Lightbox & Hardware Anatomy
     ======================================================================== */
  const galleryData = {
    angles: {
      src: '/images/gas-gauge-angles.jpg',
      alt: 'Gas Gauge Smart Stand shown from Top View, Front View, and Side View',
      caption: 'Low-profile 5.8 cm matte X-frame with integrated glowing red LED rails.'
    },
    hero: {
      src: '/images/gas-gauge-hero.jpg',
      alt: 'Gas Gauge Smart Stand holding an LPG cylinder in a modern kitchen',
      caption: 'Real-world kitchen fitment with seamless Gas Gauge mobile app pairing.'
    }
  };

  const galleryMainImg = document.getElementById('galleryMainImg');
  const galleryCaption = document.getElementById('galleryCaptionText');

  document.querySelectorAll('[data-gallery]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.getAttribute('data-gallery');
      const item = galleryData[key];
      if (!item || !galleryMainImg) return;

      document.querySelectorAll('[data-gallery]').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      galleryMainImg.src = item.src;
      galleryMainImg.alt = item.alt;
      if (galleryCaption) galleryCaption.textContent = item.caption;
    });
  });

  function openLightbox() {
    const img = document.getElementById('lightboxImg');
    const title = document.getElementById('lightboxTitle');
    if (img && galleryMainImg) {
      img.src = galleryMainImg.src;
      img.alt = galleryMainImg.alt;
    }
    if (title && galleryCaption) title.textContent = galleryCaption.textContent;
    openModal('lightboxModal');
  }

  if (galleryMainImg) galleryMainImg.addEventListener('click', openLightbox);
  document.getElementById('zoomGalleryBtn')?.addEventListener('click', openLightbox);

  document.querySelectorAll('.anatomy-item[data-part]').forEach((item) => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.anatomy-item[data-part]').forEach((i) => i.classList.remove('active'));
      item.classList.add('active');
    });
  });

  /* ========================================================================
     3. Cylinder Life & Refill Estimator
     ======================================================================== */
  const calcSize = document.getElementById('calcSize');
  const calcUsage = document.getElementById('calcUsage');
  const calcLevel = document.getElementById('calcLevel');

  function updateCalculator() {
    if (!calcSize || !calcUsage || !calcLevel) return;
    const capacity = Number(calcSize.value);
    const dailyKg = Number(calcUsage.value);
    const pct = Number(calcLevel.value);

    const remainingKg = (capacity * pct) / 100;
    const daysLeft = Math.max(1, Math.round(remainingKg / dailyKg));

    const refillDate = new Date();
    refillDate.setDate(refillDate.getDate() + Math.max(0, daysLeft - 3));
    const dateStr = refillDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

    document.getElementById('calcLevelVal').textContent = `${pct}%`;
    document.getElementById('calcRemainingKg').textContent = `${remainingKg.toFixed(2)} kg`;
    document.getElementById('calcDaysLeft').textContent = `${daysLeft} days`;
    document.getElementById('calcRefillDate').textContent = dateStr;
    document.getElementById('calcRecAlert').textContent = capacity >= 19 ? '20%' : '15%';
  }

  [calcSize, calcUsage, calcLevel].forEach((el) => {
    if (el) el.addEventListener('input', updateCalculator);
  });
  updateCalculator();

  /* ========================================================================
     4. Pricing Catalog, Currency Toggle & Cart Drawer
     ======================================================================== */
  async function loadProducts() {
    try {
      const data = await apiRequest('/api/products');
      products = data.products || [];
      renderPricingCards();
      renderCart();
    } catch {
      showToast('Failed to load product catalog.');
    }
  }

  function getUnitPrice(product, currency = getCurrency()) {
    return currency === 'USD' ? product.priceUsd : product.priceInr;
  }

  function renderPricingCards() {
    const grid = document.getElementById('pricingGrid');
    if (!grid || products.length === 0) return;

    const currency = getCurrency();
    grid.innerHTML = products
      .map((product) => {
        const price = getUnitPrice(product, currency);
        const origPrice = currency === 'USD' ? product.originalPriceUsd : product.originalPriceInr;
        const featured = product.id === 'duo' ? 'featured' : '';
        const featuresHtml = product.features
          .map(
            (feat) => `
          <li>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg>
            <span>${feat}</span>
          </li>`
          )
          .join('');

        return `
        <article class="pricing-card ${featured}">
          <div>
            <span class="plan-badge">${product.badge}</span>
            <h3>${product.name}</h3>
            <p style="color:var(--text-secondary);font-size:0.9rem;margin-top:4px;">${product.tagline}</p>
            <div class="plan-price">
              <strong>${formatMoney(price, currency)}</strong>
              <s>${formatMoney(origPrice, currency)}</s>
            </div>
            <div style="font-size:0.8rem;color:var(--status-green);font-weight:600;">${product.warranty}</div>
            <ul class="plan-features">${featuresHtml}</ul>
          </div>
          <button type="button" class="btn ${featured ? 'btn-primary' : 'btn-secondary'} btn-block" data-add-cart="${product.id}">
            Add to Cart
          </button>
        </article>`;
      })
      .join('');

    grid.querySelectorAll('[data-add-cart]').forEach((btn) => {
      btn.addEventListener('click', () => {
        addToCart(btn.getAttribute('data-add-cart'));
      });
    });
  }

  const currencyBtns = document.querySelectorAll('[data-currency]');
  currencyBtns.forEach((btn) => {
    if (btn.getAttribute('data-currency') === getCurrency()) {
      currencyBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    }
    btn.addEventListener('click', () => {
      const curr = btn.getAttribute('data-currency');
      setCurrency(curr);
      currencyBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderPricingCards();
      renderCart();
    });
  });

  function addToCart(productId) {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const cart = getCart();
    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: product.id, qty: 1 });
    }
    saveCart(cart);
    renderCart();
    openCartDrawer();
    showToast(`${product.name} added to cart`, 'success');
  }

  function updateCartQty(productId, delta) {
    let cart = getCart();
    cart = cart
      .map((item) => (item.id === productId ? { ...item, qty: item.qty + delta } : item))
      .filter((item) => item.qty > 0);
    saveCart(cart);
    renderCart();
  }

  function computeCartTotals() {
    const currency = getCurrency();
    const cart = getCart();
    let subtotal = 0;
    const detailed = [];

    for (const item of cart) {
      const product = products.find((p) => p.id === item.id);
      if (!product) continue;
      const unitPrice = getUnitPrice(product, currency);
      subtotal += unitPrice * item.qty;
      detailed.push({ ...product, qty: item.qty, unitPrice });
    }

    const promo = getPromo();
    const discount = promo === 'SAFEHOME10' ? Math.round(subtotal * 0.1) : 0;
    const total = Math.max(0, subtotal - discount);

    return { currency, detailed, subtotal, discount, total, promo };
  }

  function renderCart() {
    const body = document.getElementById('cartBody');
    if (!body) return;

    const { currency, detailed, subtotal, discount, total, promo } = computeCartTotals();
    const promoInput = document.getElementById('promoInput');
    if (promoInput && promo) promoInput.value = promo;

    if (detailed.length === 0) {
      body.innerHTML = `
        <div style="text-align:center;padding:44px 12px;color:var(--text-secondary);">
          <p style="margin-bottom:16px;">Your cart is empty.</p>
          <a href="#pricing" class="btn btn-secondary btn-sm" id="cartBrowseBtn">Browse Smart Stands</a>
        </div>`;
      document.getElementById('cartBrowseBtn')?.addEventListener('click', closeCartDrawer);
    } else {
      body.innerHTML = detailed
        .map(
          (item) => `
        <div class="cart-item">
          <div>
            <strong>${item.name}</strong>
            <div style="font-size:0.84rem;color:var(--text-secondary);">${formatMoney(item.unitPrice, currency)} each</div>
          </div>
          <div class="qty-controls">
            <button type="button" class="qty-btn" data-qty-minus="${item.id}" aria-label="Decrease quantity">-</button>
            <span>${item.qty}</span>
            <button type="button" class="qty-btn" data-qty-plus="${item.id}" aria-label="Increase quantity">+</button>
          </div>
        </div>`
        )
        .join('');

      body.querySelectorAll('[data-qty-minus]').forEach((b) =>
        b.addEventListener('click', () => updateCartQty(b.getAttribute('data-qty-minus'), -1))
      );
      body.querySelectorAll('[data-qty-plus]').forEach((b) =>
        b.addEventListener('click', () => updateCartQty(b.getAttribute('data-qty-plus'), 1))
      );
    }

    document.getElementById('cartSubtotal').textContent = formatMoney(subtotal, currency);
    document.getElementById('cartTotal').textContent = formatMoney(total, currency);
    const discountRow = document.getElementById('cartDiscountRow');
    const discountVal = document.getElementById('cartDiscount');
    if (discount > 0) {
      discountRow.classList.remove('hidden');
      discountVal.textContent = `-${formatMoney(discount, currency)}`;
    } else {
      discountRow.classList.add('hidden');
    }

    const checkoutBtn = document.getElementById('checkoutOpenBtn');
    if (checkoutBtn) checkoutBtn.disabled = detailed.length === 0;
  }

  const cartDrawer = document.getElementById('cartDrawer');
  const cartBackdrop = document.getElementById('cartBackdrop');

  function openCartDrawer() {
    cartDrawer.classList.add('open');
    cartBackdrop.classList.add('open');
  }
  function closeCartDrawer() {
    cartDrawer.classList.remove('open');
    cartBackdrop.classList.remove('open');
  }

  document.getElementById('openCartBtn')?.addEventListener('click', openCartDrawer);
  document.getElementById('closeCartBtn')?.addEventListener('click', closeCartDrawer);
  cartBackdrop?.addEventListener('click', closeCartDrawer);

  document.getElementById('applyPromoBtn')?.addEventListener('click', () => {
    const code = (document.getElementById('promoInput')?.value || '').trim().toUpperCase();
    if (code === 'SAFEHOME10') {
      setPromo('SAFEHOME10');
      renderCart();
      showToast('Promo code SAFEHOME10 applied (10% off)!', 'success');
    } else if (!code) {
      setPromo('');
      renderCart();
    } else {
      showToast('Invalid promo code. Try SAFEHOME10 for 10% off.');
    }
  });

  /* ========================================================================
     5. Modals (Checkout, Order Tracker, App Store Guide, Lightbox)
     ======================================================================== */
  const modalBackdrop = document.getElementById('modalBackdrop');

  function openModal(modalId) {
    closeCartDrawer();
    document.querySelectorAll('.modal-box').forEach((m) => m.classList.remove('open'));
    modalBackdrop?.classList.add('open');
    document.getElementById(modalId)?.classList.add('open');
  }

  function closeAllModals() {
    modalBackdrop?.classList.remove('open');
    document.querySelectorAll('.modal-box').forEach((m) => m.classList.remove('open'));
  }

  modalBackdrop?.addEventListener('click', closeAllModals);
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  document.querySelectorAll('[data-app-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const storeName = btn.getAttribute('data-app-modal');
      const titleEl = document.getElementById('appModalTitle');
      if (titleEl) titleEl.textContent = `Gas Gauge on ${storeName}`;
      openModal('appModal');
    });
  });

  document.getElementById('checkoutOpenBtn')?.addEventListener('click', () => {
    const { currency, detailed, total } = computeCartTotals();
    if (detailed.length === 0) {
      showToast('Add a Gas Gauge kit to your cart first.');
      return;
    }
    document.getElementById('checkoutForm').classList.remove('hidden');
    document.getElementById('orderReceipt').classList.add('hidden');
    document.getElementById('checkoutPayableTotal').textContent = formatMoney(total, currency);
    openModal('checkoutModal');
  });

  document.getElementById('checkoutForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const cart = getCart();
    if (cart.length === 0) return;

    const payload = {
      customerName: document.getElementById('orderName').value,
      email: document.getElementById('orderEmail').value,
      phone: document.getElementById('orderPhone').value,
      paymentMethod: document.getElementById('orderPayment').value,
      address: document.getElementById('orderAddress').value,
      city: document.getElementById('orderCity').value,
      pincode: document.getElementById('orderPincode').value,
      currency: getCurrency(),
      promoCode: getPromo(),
      items: cart
    };

    try {
      const { order } = await apiRequest('/api/orders', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      saveCart([]);
      setPromo('');
      renderCart();

      const receiptEl = document.getElementById('orderReceipt');
      document.getElementById('checkoutForm').classList.add('hidden');
      receiptEl.classList.remove('hidden');
      receiptEl.innerHTML = `
        <div style="text-align:center;padding:10px 4px;">
          <div style="width:52px;height:52px;border-radius:50%;background:var(--status-green-bg);color:var(--status-green);display:grid;place-items:center;margin:0 auto 14px;font-size:1.5rem;font-weight:800;">✓</div>
          <h3 style="margin-bottom:6px;">Order Confirmed!</h3>
          <p style="color:var(--text-secondary);margin-bottom:16px;">Save your Order ID below to track dispatch status anytime.</p>
          <div style="padding:14px;border-radius:12px;background:#0a0d14;border:1px solid var(--border-subtle);text-align:left;margin-bottom:18px;">
            <div><strong>Order ID:</strong> <span class="text-red">${order.id}</span></div>
            <div><strong>Status:</strong> ${order.status}</div>
            <div><strong>Total Paid:</strong> ${formatMoney(order.total, order.currency)}</div>
            <div><strong>Shipping To:</strong> ${order.address}, ${order.city} - ${order.pincode}</div>
          </div>
          <button type="button" class="btn btn-primary btn-block" id="receiptDoneBtn">Done</button>
        </div>`;

      document.getElementById('receiptDoneBtn')?.addEventListener('click', closeAllModals);
      showToast(`Order ${order.id} placed successfully!`, 'success');
    } catch (err) {
      showToast(err.message);
    }
  });

  function openTracker() {
    openModal('trackerModal');
  }
  document.getElementById('openTrackerBtn')?.addEventListener('click', openTracker);
  document.getElementById('supportTrackBtn')?.addEventListener('click', openTracker);

  document.getElementById('trackerForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const orderId = document.getElementById('trackerOrderId').value.trim();
    const resultEl = document.getElementById('trackerResult');
    if (!orderId || !resultEl) return;

    try {
      const { order } = await apiRequest(`/api/orders/${encodeURIComponent(orderId)}`);
      const itemsSummary = order.items.map((i) => `${i.qty}× ${i.name}`).join(', ');
      resultEl.innerHTML = `
        <div style="padding:16px;border-radius:12px;background:#0a0d14;border:1px solid rgba(34,197,94,0.4);">
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
            <strong>Order ${order.id}</strong>
            <span style="color:var(--status-green);font-weight:700;">${order.status}</span>
          </div>
          <div>Items: ${itemsSummary}</div>
          <div>Total: ${formatMoney(order.total, order.currency)} (${order.paymentMethod})</div>
          <div>Destination: ${order.city} (${order.pincode})</div>
          <div style="font-size:0.8rem;color:var(--text-muted);margin-top:6px;">Placed on ${formatDateTime(order.createdAt)}</div>
        </div>`;
    } catch (err) {
      resultEl.innerHTML = `<div style="color:#ff7a82;">${err.message}</div>`;
    }
  });

  /* ========================================================================
     6. FAQ Accordion, Contact Form & Newsletter
     ======================================================================== */
  document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.closest('.faq-item')?.classList.toggle('open');
    });
  });

  document.getElementById('contactForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const feedback = document.getElementById('contactFeedback');
    const payload = {
      name: document.getElementById('contactName').value,
      email: document.getElementById('contactEmail').value,
      topic: document.getElementById('contactTopic').value,
      message: document.getElementById('contactMessage').value
    };

    try {
      const res = await apiRequest('/api/inquiries', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      e.target.reset();
      if (feedback) {
        feedback.style.color = 'var(--status-green)';
        feedback.textContent = res.message;
      }
      showToast('Message sent successfully!', 'success');
    } catch (err) {
      if (feedback) {
        feedback.style.color = '#ff7a82';
        feedback.textContent = err.message;
      }
      showToast(err.message);
    }
  });

  document.getElementById('newsletterForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailInput = document.getElementById('newsletterEmail');
    try {
      const res = await apiRequest('/api/subscribers', {
        method: 'POST',
        body: JSON.stringify({ email: emailInput.value })
      });
      emailInput.value = '';
      showToast(res.message, 'success');
    } catch (err) {
      showToast(err.message);
    }
  });

  loadProducts();
});
