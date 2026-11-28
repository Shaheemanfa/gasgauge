/**
 * Gas Gauge — Shared Storefront Utilities
 */

window.GasGaugeApp = (() => {
  const CART_KEY = 'gas_gauge_cart_v1';
  const CURRENCY_KEY = 'gas_gauge_currency_v1';
  const PROMO_KEY = 'gas_gauge_promo_v1';

  async function apiRequest(url, options = {}) {
    const config = {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options
    };
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || `Request failed (${response.status})`);
    }
    return data;
  }

  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type === 'success' ? 'success' : ''}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 3400);
  }

  function formatMoney(amount, currency = getCurrency()) {
    if (currency === 'USD') {
      return `$${Number(amount).toLocaleString('en-US')}`;
    }
    return `₹${Number(amount).toLocaleString('en-IN')}`;
  }

  function getCurrency() {
    return localStorage.getItem(CURRENCY_KEY) || 'INR';
  }

  function setCurrency(currency) {
    localStorage.setItem(CURRENCY_KEY, currency);
  }

  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    updateCartBadge();
  }

  function getPromo() {
    return localStorage.getItem(PROMO_KEY) || '';
  }

  function setPromo(code) {
    localStorage.setItem(PROMO_KEY, String(code || '').trim().toUpperCase());
  }

  function updateCartBadge() {
    const countEl = document.getElementById('cartCount');
    if (!countEl) return;
    const totalQty = getCart().reduce((sum, item) => sum + item.qty, 0);
    countEl.textContent = String(totalQty);
  }

  function formatDateTime(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return 'Just now';
    return date.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function initMobileMenu() {
    const toggleBtn = document.getElementById('menuToggleBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    if (!toggleBtn || !mobileMenu) return;

    toggleBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('open');
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => mobileMenu.classList.remove('open'));
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    updateCartBadge();
  });

  return {
    apiRequest,
    showToast,
    formatMoney,
    getCurrency,
    setCurrency,
    getCart,
    saveCart,
    getPromo,
    setPromo,
    updateCartBadge,
    formatDateTime
  };
})();
