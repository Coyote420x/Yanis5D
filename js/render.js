/**
 * RENDERIZADO DE SECCIONES Y MODAL DE VISTA RÁPIDA — YANIS5D
 */

import { CATEGORIES, findProductById, formatCOP } from './data/products.js';

function createProductCardHTML(product) {
  return `
    <article class="product-card" data-product-id="${product.id}" style="--card-accent: ${product.accent};">
      <div class="product-card__media" data-action="quick-view" data-product-id="${product.id}">
        <img
          class="product-card__img"
          src="${product.image}"
          alt="${product.name}"
          loading="lazy"
        />
        <span class="product-card__swatch" title="Tono principal del producto" aria-hidden="true"></span>
        <span class="product-card__quick">Vista rápida</span>
      </div>
      <div class="product-card__body">
        <span class="product-card__tag">${product.tagline}</span>
        <h3 class="product-card__title" data-action="quick-view" data-product-id="${product.id}">
          ${product.name}
        </h3>
        <p class="product-card__desc">${product.description}</p>
        <div class="product-card__footer">
          <span class="product-card__price">${formatCOP(product.price)}</span>
          <button
            type="button"
            class="product-card__add"
            data-action="add-to-cart"
            data-product-id="${product.id}"
          >
            + Bolsa
          </button>
        </div>
      </div>
    </article>
  `;
}

export function renderCatalogSections(perfumeriaGridEl, otherSectionsContainerEl) {
  const perfumeria = CATEGORIES.find((c) => c.id === 'perfumeria');
  if (perfumeria && perfumeriaGridEl) {
    perfumeriaGridEl.innerHTML = perfumeria.products.map(createProductCardHTML).join('');
  }

  const remainingCategories = CATEGORIES.filter((c) => c.id !== 'perfumeria');
  const html = remainingCategories
    .map((cat) => {
      const darkClass = cat.theme.isDark ? 'category-section--dark' : '';
      const ribbonDarkClass = cat.theme.isDark ? 'chapter-ribbon--dark' : '';
      const cardsHTML = cat.products.map(createProductCardHTML).join('');

      const contentHTML =
        cat.layout === 'horizontal'
          ? `
            <div class="horizontal-stage">
              <div class="horizontal-track" data-horizontal-track>
                ${cardsHTML}
              </div>
            </div>
          `
          : `<div class="products-grid">${cardsHTML}</div>`;

      const ribbonText = Array(4)
        .fill(`<span>${cat.ribbon}</span><span>✦</span>`)
        .join('');

      return `
        <div class="chapter-ribbon ${ribbonDarkClass}" aria-hidden="true">
          <div class="chapter-ribbon__track" data-ribbon-track>
            ${ribbonText}
          </div>
        </div>
        <section
          class="category-section ${darkClass}"
          id="${cat.id}"
          data-section-id="${cat.id}"
          data-transition="${cat.transition}"
          data-theme-bg="${cat.theme.bg}"
          data-theme-text="${cat.theme.text}"
          data-theme-accent="${cat.theme.accent}"
          data-theme-dark="${cat.theme.isDark}"
          style="--section-accent: ${cat.theme.accent};"
        >
          <div class="container">
            <header class="category-section__header">
              <div>
                <p class="category-section__index">${cat.number} · Categoría</p>
                <h2 class="category-section__title">${cat.name}</h2>
              </div>
              <p class="category-section__desc">${cat.description}</p>
            </header>

            ${contentHTML}
          </div>
        </section>
      `;
    })
    .join('');

  if (otherSectionsContainerEl) {
    otherSectionsContainerEl.innerHTML = html;
  }
}

export function initQuickViewModal(onAddToCart) {
  const overlay = document.getElementById('productModal');
  const card = document.getElementById('modalCard');
  const closeBtn = document.getElementById('modalClose');
  const imgEl = document.getElementById('modalImage');
  const categoryEl = document.getElementById('modalCategory');
  const taglineEl = document.getElementById('modalTagline');
  const titleEl = document.getElementById('modalTitle');
  const priceEl = document.getElementById('modalPrice');
  const descEl = document.getElementById('modalDesc');
  const variantLabelEl = document.getElementById('modalVariantLabel');
  const variantsEl = document.getElementById('modalVariants');
  const addBtn = document.getElementById('modalAddBtn');

  let activeProduct = null;
  let selectedVariant = '';

  function openModal(productId) {
    const match = findProductById(productId);
    if (!match) return;

    const { product, category } = match;
    activeProduct = product;
    selectedVariant = product.variants?.[0] || '';

    card.style.setProperty('--modal-accent', product.accent);
    imgEl.src = product.image;
    imgEl.alt = product.name;
    categoryEl.textContent = category.name;
    taglineEl.textContent = product.tagline;
    titleEl.textContent = product.name;
    priceEl.textContent = formatCOP(product.price);
    descEl.textContent = product.description;
    variantLabelEl.textContent = product.variantLabel || 'Opción';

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

    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
  }

  variantsEl.addEventListener('click', (e) => {
    const pill = e.target.closest('[data-variant]');
    if (!pill) return;
    selectedVariant = pill.dataset.variant;
    variantsEl.querySelectorAll('.variant-pill').forEach((el) => {
      el.classList.toggle('is-selected', el === pill);
    });
  });

  addBtn.addEventListener('click', () => {
    if (!activeProduct) return;
    onAddToCart(activeProduct.id, selectedVariant);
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
