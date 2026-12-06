/**
 * RENDERIZADO DE TARJETAS, VISTA RÁPIDA (- 1 +) Y EDITOR CEO DE PRODUCTOS — YANIS5D
 */

import {
  CATEGORIES,
  findProductById,
  formatCOP,
  getEffectivePrice,
  getAvailableStock,
  isProductSoldOut,
  setProductOverride,
  resetPriceOverrides,
  resetFilterSchema,
} from './data/products.js';
import { getAllAssignableFilterLabels } from './filters.js';

function buildPriceBlockHTML(product) {
  const effective = getEffectivePrice(product);
  const hasOffer = effective < product.price;

  if (hasOffer) {
    return `
      <div class="price-stack">
        <span class="price-old">${formatCOP(product.price)}</span>
        <span class="price-current price-current--offer">${formatCOP(effective)}</span>
      </div>
    `;
  }

  return `
    <div class="price-stack">
      <span class="price-current">${formatCOP(product.price)}</span>
    </div>
  `;
}

const EYE_OPEN_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
const EYE_CLOSED_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;

export function createProductCardHTML(product, idx = 10) {
  const tagsAttr = (product.tags || []).join('|');
  const effective = getEffectivePrice(product);
  const hasOffer = effective < product.price;
  const stock = getAvailableStock(product);
  const soldOut = isProductSoldOut(product);
  const isHidden = Boolean(product.hidden);

  const saleBadge = hasOffer
    ? `<span class="product-card__sale">Oferta %</span>`
    : '';

  const stockHTML = soldOut
    ? `<span class="product-card__stock is-soldout">Agotado</span>`
    : `<span class="product-card__stock">${stock} disp.</span>`;

  return `
    <article
      class="product-card ${soldOut ? 'is-soldout' : ''} ${isHidden ? 'is-hidden-product' : ''}"
      data-product-id="${product.id}"
      data-brand="${product.brand || 'YANIS5D'}"
      data-subcategory="${product.subcategory || ''}"
      data-price="${product.price}"
      data-effective-price="${effective}"
      data-tags="${tagsAttr}"
      data-sale="${Boolean(hasOffer)}"
      data-hidden="${isHidden}"
      style="--card-accent: ${product.accent};"
    >
      <div class="product-card__media" data-action="quick-view" data-product-id="${product.id}">
        <img
          class="product-card__img"
          src="${product.image}"
          alt="${product.name}"
          loading="${idx < 4 ? 'eager' : 'lazy'}"
          decoding="async"
        />
        ${saleBadge}
        <div class="ceo-card-tools">
          <button
            type="button"
            class="ceo-card-eye"
            data-action="ceo-toggle-hide"
            data-product-id="${product.id}"
            title="${isHidden ? 'Mostrar producto al público' : 'Ocultar producto temporalmente'}"
            aria-label="${isHidden ? 'Mostrar producto' : 'Ocultar producto'}"
          >
            ${isHidden ? EYE_CLOSED_SVG : EYE_OPEN_SVG}
          </button>
          <button
            type="button"
            class="ceo-card-pencil"
            data-action="ceo-edit-card"
            data-product-id="${product.id}"
            title="Editar producto (CEO)"
            aria-label="Editar ${product.name}"
          >
            ✎
          </button>
          <button
            type="button"
            class="ceo-card-pencil ceo-card-delete"
            data-action="ceo-delete-card"
            data-product-id="${product.id}"
            title="Eliminar producto (CEO)"
            aria-label="Eliminar ${product.name}"
          >
            −
          </button>
        </div>
        <span class="product-card__quick">${soldOut ? 'Ver detalles' : 'Elegir y agregar'}</span>
      </div>
      <div class="product-card__body">
        <span class="product-card__tag">${product.tagline}</span>
        <h3 class="product-card__title" data-action="quick-view" data-product-id="${product.id}">
          ${product.name}
        </h3>
        <p class="product-card__desc">${product.description}</p>
        <div class="product-card__footer">
          ${buildPriceBlockHTML(product)}
          ${stockHTML}
        </div>
      </div>
    </article>
  `;
}

function extractDominantColor(img) {
  try {
    const canvas = document.createElement('canvas');
    const size = 40;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    ctx.drawImage(img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);

    const buckets = new Map();
    let darkCount = 0;
    let nonWhiteCount = 0;

    for (let y = 4; y < size - 4; y += 1) {
      for (let x = 4; x < size - 4; x += 1) {
        const i = (y * size + x) * 4;
        const a = data[i + 3];
        if (a < 180) continue;

        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const sat = max === 0 ? 0 : (max - min) / max;
        const lum = (r + g + b) / 3;

        // Ignorar únicamente el fondo blanco / gris muy pálido
        if (lum > 232 && sat < 0.14) continue;

        nonWhiteCount += 1;
        if (lum < 65 && sat < 0.25) {
          darkCount += 1;
          continue;
        }
        if (sat < 0.16) continue;

        const qr = Math.round(r / 24) * 24;
        const qg = Math.round(g / 24) * 24;
        const qb = Math.round(b / 24) * 24;
        const key = `${qr},${qg},${qb}`;
        const weight = 1 + sat * 2;
        const entry = buckets.get(key) || { score: 0, rSum: 0, gSum: 0, bSum: 0, count: 0 };
        entry.score += weight;
        entry.rSum += r;
        entry.gSum += g;
        entry.bSum += b;
        entry.count += 1;
        buckets.set(key, entry);
      }
    }

    // Si la botella es predominantemente negra/oscura (como Arom o Ohm Black)
    if (nonWhiteCount > 0 && darkCount / nonWhiteCount > 0.52 && buckets.size === 0) {
      return 'rgb(28, 25, 26)';
    }

    let bestBucket = null;
    for (const entry of buckets.values()) {
      if (!bestBucket || entry.score > bestBucket.score) {
        bestBucket = entry;
      }
    }

    if (!bestBucket) {
      return darkCount > 10 ? 'rgb(28, 25, 26)' : null;
    }

    let r = Math.round(bestBucket.rSum / bestBucket.count);
    let g = Math.round(bestBucket.gSum / bestBucket.count);
    let b = Math.round(bestBucket.bSum / bestBucket.count);

    // Mantener legibilidad sobre fondo blanco/marfil sin apagar el tono
    const lum = (r + g + b) / 3;
    if (lum > 185) {
      r = Math.round(r * 0.78);
      g = Math.round(g * 0.78);
      b = Math.round(b * 0.78);
    }

    return `rgb(${r}, ${g}, ${b})`;
  } catch {
    return null;
  }
}

function bindCardAccentColors(containerEl) {
  const imgs = containerEl.querySelectorAll('.product-card__img');
  imgs.forEach((img) => {
    const applyColor = () => {
      const color = extractDominantColor(img);
      const card = img.closest('.product-card');
      if (color && card) {
        card.style.setProperty('--card-accent', color);
      }
    };
    if (img.complete && img.naturalWidth > 0) {
      applyColor();
    } else {
      img.addEventListener('load', applyColor, { once: true });
    }
  });
}

export function toggleProductHidden(productId) {
  const match = findProductById(productId);
  if (!match) return false;

  const nextHidden = !Boolean(match.product.hidden);
  setProductOverride(productId, { hidden: nextHidden });

  const card = document.querySelector(`.product-card[data-product-id="${productId}"]`);
  if (card) {
    card.dataset.hidden = String(nextHidden);
    card.classList.toggle('is-hidden-product', nextHidden);
    const eyeBtn = card.querySelector('.ceo-card-eye');
    if (eyeBtn) {
      eyeBtn.innerHTML = nextHidden ? EYE_CLOSED_SVG : EYE_OPEN_SVG;
      eyeBtn.title = nextHidden ? 'Mostrar producto al público' : 'Ocultar producto temporalmente';
      eyeBtn.setAttribute('aria-label', nextHidden ? 'Mostrar producto' : 'Ocultar producto');
    }
  }

  const toastEl = document.getElementById('toast');
  if (toastEl) {
    toastEl.textContent = nextHidden
      ? 'Producto oculto temporalmente (movido al final)'
      : 'Producto visible nuevamente';
    toastEl.classList.add('is-visible');
    setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
  }
  return nextHidden;
}

export function renderCatalogSections(catalogContainerEl) {
  if (!catalogContainerEl) return;

  const html = CATEGORIES.map((cat) => {
    const darkClass = cat.theme.isDark ? 'category-section--dark' : '';
    const cardsHTML = cat.products.map((p, pIdx) => createProductCardHTML(p, cat.id === 'perfumeria' ? pIdx : 10)).join('');

    return `
      <section
        class="category-section ${darkClass}"
        id="${cat.id}"
        data-section-id="${cat.id}"
        data-transition="${cat.transition}"
        data-theme-bg="${cat.theme.bg}"
        data-theme-text="${cat.theme.text}"
        data-theme-accent="${cat.theme.accent}"
        data-theme-pill-bg="${cat.theme.pillBg || ''}"
        data-theme-pill-border="${cat.theme.pillBorder || ''}"
        data-theme-dark="${cat.theme.isDark}"
        style="--section-bg: ${cat.theme.bg}; --section-accent: ${cat.theme.accent};"
      >
        <div class="container">
          <header class="category-section__header">
            <div>
              <p class="category-section__index">${cat.number} · Categoría</p>
              <h2 class="category-section__title">${cat.name}</h2>
            </div>
            <p class="category-section__desc">${cat.description}</p>
          </header>

          <div class="products-grid">${cardsHTML}</div>
          <nav class="section-pagination" data-pagination-for="${cat.id}" aria-label="Páginas de ${cat.name}" hidden></nav>
        </div>
      </section>
    `;
  }).join('');

  catalogContainerEl.innerHTML = html;
  bindCardAccentColors(catalogContainerEl);

  const resetCeoBtn = document.getElementById('ceoResetPricesBtn');
  resetCeoBtn?.addEventListener('click', () => {
    resetPriceOverrides();
    resetFilterSchema();
    window.location.reload();
  });
}

export function initQuickViewModal(onAddToCart) {
  const overlay = document.getElementById('productModal');
  if (!overlay) return { openModal: () => {}, closeModal: () => {} };

  const card = document.getElementById('modalCard');
  const closeBtn = document.getElementById('modalClose');
  const imgEl = document.getElementById('modalImage');
  const categoryEl = document.getElementById('modalCategory');
  const taglineEl = document.getElementById('modalTagline');
  const titleEl = document.getElementById('modalTitle');
  const priceWrapEl = document.getElementById('modalPriceWrap');
  const stockEl = document.getElementById('modalStockStatus');
  const descEl = document.getElementById('modalDesc');
  const variantLabelEl = document.getElementById('modalVariantLabel');
  const variantsEl = document.getElementById('modalVariants');
  const qtyMinusBtn = document.getElementById('modalQtyMinus');
  const qtyPlusBtn = document.getElementById('modalQtyPlus');
  const qtyValueEl = document.getElementById('modalQtyValue');
  const addBtn = document.getElementById('modalAddBtn');

  let activeProduct = null;
  let selectedVariant = '';
  let qty = 1;

  function syncQtyControls() {
    if (!activeProduct) return;
    const stock = getAvailableStock(activeProduct);
    const soldOut = isProductSoldOut(activeProduct);

    if (soldOut) {
      qty = 0;
      qtyValueEl.textContent = '0';
      qtyMinusBtn.disabled = true;
      qtyPlusBtn.disabled = true;
      addBtn.disabled = true;
      addBtn.innerHTML = 'Producto agotado';
    } else {
      qty = Math.max(1, Math.min(qty, stock));
      qtyValueEl.textContent = String(qty);
      qtyMinusBtn.disabled = qty <= 1;
      qtyPlusBtn.disabled = qty >= stock;
      addBtn.disabled = false;
      addBtn.innerHTML = `<span class="silver-plus-icon">+</span> Agregar a la bolsa`;
    }
  }

  function openModal(productId) {
    const match = findProductById(productId);
    if (!match) return;

    const { product, category } = match;
    activeProduct = product;
    selectedVariant = product.variants?.[0] || '';
    qty = 1;

    const effective = getEffectivePrice(product);
    const hasOffer = effective < product.price;
    const stock = getAvailableStock(product);
    const soldOut = isProductSoldOut(product);

    card.style.setProperty('--modal-accent', product.accent);
    imgEl.src = product.image;
    imgEl.alt = product.name;
    categoryEl.textContent = category.name;
    taglineEl.textContent = product.tagline;
    titleEl.textContent = product.name;
    descEl.textContent = product.description;
    variantLabelEl.textContent = product.variantLabel || 'Opción';

    if (priceWrapEl) {
      priceWrapEl.innerHTML = hasOffer
        ? `
          <span class="modal-price-old">${formatCOP(product.price)}</span>
          <span class="modal-price-current">${formatCOP(effective)}</span>
          <span class="modal-sale-badge">Oferta %</span>
        `
        : `<span class="modal-price-current">${formatCOP(product.price)}</span>`;
    }

    if (stockEl) {
      stockEl.textContent = soldOut ? 'Agotado' : `${stock} unidades disponibles`;
      stockEl.classList.toggle('is-soldout', soldOut);
    }

    variantsEl.innerHTML = (product.variants || [])
      .map(
        (variant, idx) => `
          <button
            type="button"
            class="variant-pill ${idx === 0 ? 'is-selected' : ''}"
            data-variant="${variant}"
          >
            ${variant}
          </button>
        `
      )
      .join('');

    syncQtyControls();
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
  }

  qtyMinusBtn?.addEventListener('click', () => {
    if (qty > 1) {
      qty -= 1;
      syncQtyControls();
    }
  });

  qtyPlusBtn?.addEventListener('click', () => {
    if (!activeProduct) return;
    const stock = getAvailableStock(activeProduct);
    if (qty < stock) {
      qty += 1;
      syncQtyControls();
    }
  });

  variantsEl.addEventListener('click', (e) => {
    const pill = e.target.closest('[data-variant]');
    if (!pill) return;
    selectedVariant = pill.dataset.variant;
    variantsEl.querySelectorAll('.variant-pill').forEach((el) => {
      el.classList.toggle('is-selected', el === pill);
    });
  });

  addBtn.addEventListener('click', () => {
    if (!activeProduct || isProductSoldOut(activeProduct)) return;
    onAddToCart(activeProduct.id, selectedVariant, qty);
    closeModal();
  });

  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
      closeModal();
    }
  });

  return { openModal, closeModal };
}

export function initProductCeoModal(onProductUpdated) {
  const overlay = document.getElementById('ceoProductModal');
  if (!overlay) return { openEditor: () => {} };

  const closeBtn = document.getElementById('ceoProductClose');
  const form = document.getElementById('ceoProductForm');
  const taglineInput = document.getElementById('ceoEditTagline');
  const nameInput = document.getElementById('ceoEditName');
  const descInput = document.getElementById('ceoEditDesc');
  const priceInput = document.getElementById('ceoEditPrice');
  const stockInput = document.getElementById('ceoEditStock');
  const variantsInput = document.getElementById('ceoEditVariants');
  const offerToggle = document.getElementById('ceoEditOfferToggle');
  const salePriceGroup = document.getElementById('ceoSalePriceGroup');
  const salePriceInput = document.getElementById('ceoEditSalePrice');
  const soldOutToggle = document.getElementById('ceoEditSoldOutToggle');
  const tagsWrap = document.getElementById('ceoEditTagsWrap');

  let editingProductId = null;
  let selectedTags = new Set();

  function syncOfferVisibility() {
    if (salePriceGroup) {
      salePriceGroup.hidden = !offerToggle.checked;
    }
  }

  function renderTagSelector(product) {
    const available = getAllAssignableFilterLabels();
    selectedTags = new Set([...(product.tags || [])]);
    if (product.subcategory) selectedTags.add(product.subcategory);

    tagsWrap.innerHTML = available
      .map((lbl) => {
        const isOn = selectedTags.has(lbl);
        return `
          <button
            type="button"
            class="filter-chip ${isOn ? 'is-active' : ''}"
            data-ceo-tag="${lbl}"
          >
            ${lbl}
          </button>
        `;
      })
      .join('');
  }

  function openEditor(productId) {
    const match = findProductById(productId);
    if (!match) return;

    const { product } = match;
    editingProductId = product.id;

    taglineInput.value = product.tagline || '';
    nameInput.value = product.name || '';
    descInput.value = product.description || '';
    priceInput.value = String(product.price);
    const stock = getAvailableStock(product);
    stockInput.value = String(stock);
    if (variantsInput) {
      variantsInput.value = (product.variants || []).join(', ');
    }

    offerToggle.checked = Boolean(product.onSale);
    salePriceInput.value = String(
      product.salePrice || Math.max(1000, Math.round((product.price * 0.85) / 1000) * 1000)
    );
    soldOutToggle.checked = isProductSoldOut(product);

    syncOfferVisibility();
    renderTagSelector(product);

    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
  }

  function closeEditor() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    editingProductId = null;
  }

  // Si cantidades disponibles = 0, activa automáticamente Agotado
  stockInput?.addEventListener('input', () => {
    const val = Number(stockInput.value);
    if (!Number.isNaN(val) && val <= 0) {
      soldOutToggle.checked = true;
    } else if (val > 0) {
      soldOutToggle.checked = false;
    }
  });

  soldOutToggle?.addEventListener('change', () => {
    if (soldOutToggle.checked && Number(stockInput.value) > 0) {
      stockInput.value = '0';
    } else if (!soldOutToggle.checked && Number(stockInput.value) <= 0) {
      stockInput.value = '1';
    }
  });

  offerToggle?.addEventListener('change', syncOfferVisibility);

  tagsWrap?.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-ceo-tag]');
    if (!chip) return;
    const tag = chip.dataset.ceoTag;
    if (selectedTags.has(tag)) {
      selectedTags.delete(tag);
      chip.classList.remove('is-active');
    } else {
      selectedTags.add(tag);
      chip.classList.add('is-active');
    }
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!editingProductId) return;

    const price = Math.max(1000, Number(priceInput.value) || 1000);
    const stock = Math.max(0, Number(stockInput.value) || 0);
    const soldOut = stock <= 0 || soldOutToggle.checked;
    const onSale = offerToggle.checked;
    const salePrice = onSale ? Math.max(1000, Number(salePriceInput.value) || price) : undefined;

    const parsedVariants = (variantsInput?.value || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const patch = {
      tagline: taglineInput.value.trim(),
      name: nameInput.value.trim(),
      description: descInput.value.trim(),
      price,
      stock,
      soldOut,
      onSale,
      tags: [...selectedTags],
    };
    if (parsedVariants.length) patch.variants = parsedVariants;
    if (typeof salePrice === 'number') patch.salePrice = salePrice;

    setProductOverride(editingProductId, patch);

    // Reemplazar solo la tarjeta editada en el DOM
    const match = findProductById(editingProductId);
    const existingCard = document.querySelector(`.product-card[data-product-id="${editingProductId}"]`);
    if (match && existingCard) {
      const temp = document.createElement('div');
      temp.innerHTML = createProductCardHTML(match.product).trim();
      const newCard = temp.firstElementChild;
      existingCard.replaceWith(newCard);
    }

    onProductUpdated?.();
    closeEditor();

    const toastEl = document.getElementById('toast');
    if (toastEl) {
      toastEl.textContent = 'Producto actualizado correctamente';
      toastEl.classList.add('is-visible');
      setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
    }
  });

  closeBtn?.addEventListener('click', closeEditor);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeEditor();
  });

  return { openEditor, closeEditor };
}
