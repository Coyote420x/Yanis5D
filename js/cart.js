/**
 * CARRITO DE COMPRAS + ENVÍO DE PEDIDO POR WHATSAPP — YANIS5D
 */

import {
  STORE_CONFIG,
  findProductById,
  formatCOP,
  getEffectivePrice,
  getAvailableStock,
  isProductSoldOut,
} from './data/products.js';

const STORAGE_KEY = 'yanis5d_cart_v1';

export function initCart() {
  const drawer = document.getElementById('cartDrawer');
  const backdrop = document.getElementById('cartBackdrop');
  const closeBtn = document.getElementById('cartClose');

  function syncHeaderBadge() {
    const badge = document.getElementById('cartBadge');
    if (badge) {
      const totalCount = cart.reduce((acc, item) => acc + item.qty, 0);
      badge.textContent = String(totalCount);
    }
  }
  const itemsEl = document.getElementById('cartItems');
  const subtotalEl = document.getElementById('cartSubtotal');
  const checkoutBtn = document.getElementById('whatsappCheckoutBtn');
  const nameInput = document.getElementById('customerName');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;
  let cart = loadCart();

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      // Sincronizar imagen y precio actuales desde el catálogo para evitar rutas viejas
      return list.map((item) => {
        const match = findProductById(item.id);
        if (match) {
          return {
            ...item,
            name: match.product.name,
            image: match.product.image,
            price: getEffectivePrice(match.product),
          };
        }
        return item;
      });
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignorar si el almacenamiento está restringido
    }
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  function openCart() {
    drawer.classList.add('is-open');
    backdrop.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    backdrop.setAttribute('aria-hidden', 'false');
  }

  function closeCart() {
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    backdrop.setAttribute('aria-hidden', 'true');
  }

  function addItem(productId, variant = '', quantity = 1) {
    const match = findProductById(productId);
    if (!match) return;

    const { product, category } = match;
    if (isProductSoldOut(product)) {
      showToast(`${product.name} está agotado`);
      return;
    }

    const maxStock = getAvailableStock(product);
    const qtyToAdd = Math.max(1, Math.min(Number(quantity) || 1, maxStock));
    const chosenVariant = variant || product.variants?.[0] || '';
    const key = `${product.id}__${chosenVariant}`;
    const unitPrice = getEffectivePrice(product);

    const existing = cart.find((item) => item.key === key);
    if (existing) {
      existing.price = unitPrice;
      existing.qty = Math.min(existing.qty + qtyToAdd, maxStock);
    } else {
      cart.push({
        key,
        id: product.id,
        name: product.name,
        category: category.name,
        price: unitPrice,
        image: product.image,
        variant: chosenVariant,
        qty: qtyToAdd,
      });
    }

    saveCart();
    renderCart();
    showToast(`Agregado: ${product.name} (x${qtyToAdd})`);
  }

  function updateQty(key, delta) {
    const item = cart.find((entry) => entry.key === key);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter((entry) => entry.key !== key);
    }

    saveCart();
    renderCart();
  }

  function removeItem(key) {
    cart = cart.filter((entry) => entry.key !== key);
    saveCart();
    renderCart();
  }

  function getSubtotal() {
    return cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  }

  function renderCart() {
    syncHeaderBadge();

    const subtotal = getSubtotal();
    subtotalEl.textContent = formatCOP(subtotal);
    checkoutBtn.disabled = cart.length === 0;

    if (cart.length === 0) {
      itemsEl.innerHTML = `
        <div class="cart-empty">
          <p class="cart-empty__title">Tu bolsa está vacía</p>
          <p>Explora nuestras 5 categorías y agrega tus productos favoritos para armar tu pedido.</p>
        </div>
      `;
      return;
    }

    itemsEl.innerHTML = cart
      .map(
        (item) => `
          <div class="cart-item" data-key="${item.key}">
            <div class="cart-item__thumb">
              <img class="cart-item__img" src="${item.image}" alt="${item.name}" />
            </div>
            <div class="cart-item__info">
              <div class="cart-item__top">
                <h4 class="cart-item__name">${item.name}</h4>
                <button type="button" class="cart-item__remove" data-cart-action="remove" data-key="${item.key}">
                  Quitar
                </button>
              </div>
              <p class="cart-item__meta">${item.category}${item.variant ? ` · ${item.variant}` : ''}</p>
              <div class="cart-item__bottom">
                <div class="qty-control">
                  <button type="button" data-cart-action="dec" data-key="${item.key}" aria-label="Restar unidad">−</button>
                  <span>${item.qty}</span>
                  <button type="button" data-cart-action="inc" data-key="${item.key}" aria-label="Sumar unidad">+</button>
                </div>
                <span class="cart-item__price">${formatCOP(item.price * item.qty)}</span>
              </div>
            </div>
          </div>
        `
      )
      .join('');
  }

  function buildWhatsAppMessage() {
    const lines = [
      `Hola *${STORE_CONFIG.name}* ✨, quiero realizar el siguiente pedido:`,
      '',
    ];

    cart.forEach((item, index) => {
      const variantText = item.variant ? ` (${item.variant})` : '';
      lines.push(
        `${index + 1}. *${item.name}*${variantText} x${item.qty} — ${formatCOP(item.price * item.qty)}`
      );
    });

    lines.push('');
    lines.push(`*Total estimado:* ${formatCOP(getSubtotal())}`);

    const customerName = nameInput?.value.trim();
    if (customerName) lines.push(`*Nombre:* ${customerName}`);

    lines.push('');
    lines.push('Quedo atento(a) para confirmar disponibilidad y pago. ¡Gracias!');

    return lines.join('\n');
  }

  checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) return;
    const message = encodeURIComponent(buildWhatsAppMessage());
    const url = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${message}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  itemsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cart-action]');
    if (!btn) return;
    const { cartAction, key } = btn.dataset;
    if (cartAction === 'inc') updateQty(key, 1);
    if (cartAction === 'dec') updateQty(key, -1);
    if (cartAction === 'remove') removeItem(key);
  });

  function bindHeaderTriggers() {
    const trigger = document.getElementById('cartTrigger');
    const heroBtn = document.getElementById('heroOpenCart');
    if (trigger && trigger.dataset.cartBound !== 'true') {
      trigger.dataset.cartBound = 'true';
      trigger.addEventListener('click', openCart);
    }
    if (heroBtn && heroBtn.dataset.cartBound !== 'true') {
      heroBtn.dataset.cartBound = 'true';
      heroBtn.addEventListener('click', openCart);
    }
    syncHeaderBadge();
  }

  bindHeaderTriggers();
  closeBtn.addEventListener('click', closeCart);
  backdrop.addEventListener('click', closeCart);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      closeCart();
    }
  });

  renderCart();

  return { addItem, openCart, closeCart, bindHeaderTriggers };
}
