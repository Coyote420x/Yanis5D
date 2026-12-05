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
            aria-label="Agregar ${product.name} a la bolsa"
          >
            +
          </button>
        </div>
      </div>
    </article>
  `;
}

export function renderCatalogSections(catalogContainerEl) {
  if (!catalogContainerEl) return;

  const html = CATEGORIES.map((cat) => {
    const darkClass = cat.theme.isDark ? 'category-section--dark' : '';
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

    return `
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
  }).join('');

  catalogContainerEl.innerHTML = html;
}

export function initCatalogFilter() {
  const searchInput = document.getElementById('catalogSearch');
  const clearBtn = document.getElementById('catalogSearchClear');
  const categoryPills = document.getElementById('catalogFilterPills');
  const emptyState = document.getElementById('catalogEmptyState');
  const resetBtn = document.getElementById('catalogResetBtn');

  if (!searchInput || !categoryPills) return;

  let activeCategory = 'all';

  function applyFilters() {
    const query = searchInput.value.trim().toLowerCase();
    clearBtn.hidden = query.length === 0;

    const sections = document.querySelectorAll('.category-section');
    let totalVisibleCards = 0;

    sections.forEach((section) => {
      const sectionId = section.dataset.sectionId;
      const categoryMatches = activeCategory === 'all' || sectionId === activeCategory;
      const cards = section.querySelectorAll('.product-card');
      let visibleInSection = 0;

      cards.forEach((card) => {
        const text = card.textContent.toLowerCase();
        const matchesQuery = !query || text.includes(query);
        const show = categoryMatches && matchesQuery;
        card.style.display = show ? '' : 'none';
        if (show) {
          visibleInSection += 1;
          totalVisibleCards += 1;
        }
      });

      section.style.display = visibleInSection > 0 ? '' : 'none';
    });

    if (emptyState) {
      emptyState.hidden = totalVisibleCards > 0;
    }

    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }
  }

  searchInput.addEventListener('input', applyFilters);

  clearBtn?.addEventListener('click', () => {
    searchInput.value = '';
    applyFilters();
    searchInput.focus();
  });

  categoryPills.addEventListener('click', (e) => {
    const pill = e.target.closest('[data-filter-cat]');
    if (!pill) return;
    activeCategory = pill.dataset.filterCat;
    categoryPills.querySelectorAll('.filter-pill').forEach((el) => {
      el.classList.toggle('is-active', el === pill);
    });
    applyFilters();
  });

  resetBtn?.addEventListener('click', () => {
    searchInput.value = '';
    activeCategory = 'all';
    categoryPills.querySelectorAll('.filter-pill').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.filterCat === 'all');
    });
    applyFilters();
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
