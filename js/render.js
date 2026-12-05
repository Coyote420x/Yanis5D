/**
 * RENDERIZADO DE SECCIONES, PANEL LATERAL DE FILTROS Y VISTA RÁPIDA — YANIS5D
 */

import {
  CATEGORIES,
  BRAND_LIST,
  findProductById,
  formatCOP,
  setProductOverride,
  resetPriceOverrides,
} from './data/products.js';

function createProductCardHTML(product) {
  const tagsAttr = (product.tags || []).join('|');
  const saleBadge = product.onSale
    ? `<span class="product-card__sale">Oferta %</span>`
    : '';

  return `
    <article
      class="product-card"
      data-product-id="${product.id}"
      data-brand="${product.brand || 'YANIS5D'}"
      data-subcategory="${product.subcategory || ''}"
      data-price="${product.price}"
      data-tags="${tagsAttr}"
      data-sale="${Boolean(product.onSale)}"
      style="--card-accent: ${product.accent};"
    >
      <div class="product-card__media" data-action="quick-view" data-product-id="${product.id}">
        <img
          class="product-card__img"
          src="${product.image}"
          alt="${product.name}"
          loading="lazy"
        />
        ${saleBadge}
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
          <div class="product-card__actions">
            <button
              type="button"
              class="ceo-edit-btn"
              data-action="ceo-edit-toggle"
              data-product-id="${product.id}"
              title="Editar precio (CEO)"
              aria-label="Editar precio de ${product.name}"
            >
              ✎
            </button>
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
        <div class="ceo-price-editor" data-ceo-editor="${product.id}" hidden>
          <input
            type="number"
            class="ceo-price-editor__input"
            data-ceo-price-input="${product.id}"
            value="${product.price}"
            min="1000"
            step="1000"
            aria-label="Nuevo precio en COP"
          />
          <label class="ceo-price-editor__sale">
            <input type="checkbox" data-ceo-sale-input="${product.id}" ${product.onSale ? 'checked' : ''} />
            <span>Oferta</span>
          </label>
          <button
            type="button"
            class="ceo-price-editor__save"
            data-action="ceo-save-price"
            data-product-id="${product.id}"
          >
            Guardar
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

          <div class="products-grid">${cardsHTML}</div>
        </div>
      </section>
    `;
  }).join('');

  catalogContainerEl.innerHTML = html;

  // Delegación para editar precios en Modo CEO
  catalogContainerEl.addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('[data-action="ceo-edit-toggle"]');
    if (toggleBtn) {
      const id = toggleBtn.dataset.productId;
      const editor = catalogContainerEl.querySelector(`[data-ceo-editor="${id}"]`);
      if (editor) editor.hidden = !editor.hidden;
      return;
    }

    const saveBtn = e.target.closest('[data-action="ceo-save-price"]');
    if (saveBtn) {
      const id = saveBtn.dataset.productId;
      const card = saveBtn.closest('.product-card');
      const priceInput = catalogContainerEl.querySelector(`[data-ceo-price-input="${id}"]`);
      const saleInput = catalogContainerEl.querySelector(`[data-ceo-sale-input="${id}"]`);
      const editor = catalogContainerEl.querySelector(`[data-ceo-editor="${id}"]`);
      const newPrice = Number(priceInput?.value || 0);
      const isSale = Boolean(saleInput?.checked);

      if (!newPrice || newPrice < 1000) return;

      setProductOverride(id, { price: newPrice, onSale: isSale });

      if (card) {
        card.dataset.price = String(newPrice);
        card.dataset.sale = String(isSale);
        const priceLabel = card.querySelector('.product-card__price');
        if (priceLabel) priceLabel.textContent = formatCOP(newPrice);

        const media = card.querySelector('.product-card__media');
        let badge = media?.querySelector('.product-card__sale');
        if (isSale && !badge && media) {
          badge = document.createElement('span');
          badge.className = 'product-card__sale';
          badge.textContent = 'Oferta %';
          media.appendChild(badge);
        } else if (!isSale && badge) {
          badge.remove();
        }
      }

      if (editor) editor.hidden = true;
      const toastEl = document.getElementById('toast');
      if (toastEl) {
        toastEl.textContent = `Precio actualizado: ${formatCOP(newPrice)}`;
        toastEl.classList.add('is-visible');
        setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
      }
    }
  });

  const resetCeoBtn = document.getElementById('ceoResetPricesBtn');
  resetCeoBtn?.addEventListener('click', () => {
    resetPriceOverrides();
    window.location.reload();
  });
}

export function initCatalogFilter() {
  const sidebarContent = document.getElementById('filterSidebarContent');
  const searchInput = document.getElementById('catalogSearch');
  const clearBtn = document.getElementById('catalogSearchClear');
  const clearAllBtn = document.getElementById('filterClearAll');
  const emptyState = document.getElementById('catalogEmptyState');
  const resetBtn = document.getElementById('catalogResetBtn');
  const mobileToggle = document.getElementById('mobileFilterToggle');
  const sidebarEl = document.getElementById('filterSidebar');

  if (!sidebarContent) return;

  const allProducts = CATEGORIES.flatMap((c) => c.products);
  const prices = allProducts.map((p) => p.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  const brandCounts = BRAND_LIST.reduce((acc, brand) => {
    acc[brand] = allProducts.filter((p) => p.brand === brand).length;
    return acc;
  }, {});

  const styleTags = ['Floral', 'Ambarado', 'Luminoso', 'Satinado', 'Natural'];
  const occasionTags = ['Para Mujer', 'Día a Día', 'Noche / Especial', 'Hogar'];

  // Construir acordeones + slider + marcas + pills + toggle
  const accordionsHTML = CATEGORIES.map((cat, idx) => {
    const isOpen = idx === 0;
    const subItems = (cat.subcategories || [])
      .map(
        (sub) => `
          <button
            type="button"
            class="filter-subitem"
            data-filter-cat="${cat.id}"
            data-filter-sub="${sub}"
          >
            · ${sub}
          </button>
        `
      )
      .join('');

    return `
      <div class="filter-group">
        <button
          type="button"
          class="filter-accordion__btn ${isOpen ? 'is-open' : ''}"
          data-accordion-toggle="${cat.id}"
          aria-expanded="${isOpen}"
        >
          <span>${cat.name}</span>
          <span class="filter-accordion__chevron" aria-hidden="true">${isOpen ? '∧' : '∨'}</span>
        </button>
        <div class="filter-accordion__panel ${isOpen ? 'is-open' : ''}" data-accordion-panel="${cat.id}">
          <button type="button" class="filter-subitem filter-subitem--all" data-filter-cat="${cat.id}" data-filter-sub="">
            · Todo en ${cat.name}
          </button>
          ${subItems}
        </div>
      </div>
    `;
  }).join('');

  const brandsHTML = BRAND_LIST.map(
    (brand) => `
      <label class="filter-check">
        <input type="checkbox" value="${brand}" data-filter-brand />
        <span>${brand} <small>(${brandCounts[brand] || 0})</small></span>
      </label>
    `
  ).join('');

  const stylePillsHTML = styleTags
    .map(
      (tag) => `<button type="button" class="filter-chip" data-filter-tag="${tag}">${tag}</button>`
    )
    .join('');

  const occasionPillsHTML = occasionTags
    .map(
      (tag) => `<button type="button" class="filter-chip" data-filter-tag="${tag}">${tag}</button>`
    )
    .join('');

  sidebarContent.innerHTML = `
    ${accordionsHTML}

    <div class="filter-group filter-group--padded">
      <div class="filter-price__header">
        <span>Precio: <strong>${formatCOP(minPrice)}</strong> — <strong id="priceMaxValue">${formatCOP(maxPrice)}</strong></span>
      </div>
      <div class="filter-price__row">
        <input
          type="range"
          id="priceRangeInput"
          class="filter-range"
          min="${minPrice}"
          max="${maxPrice}"
          step="5000"
          value="${maxPrice}"
          aria-label="Precio máximo"
        />
        <span class="filter-price__spark" aria-hidden="true">✦</span>
      </div>
    </div>

    <div class="filter-group filter-group--padded">
      <h3 class="filter-group__title">Marcas</h3>
      <div class="filter-checklist">${brandsHTML}</div>
    </div>

    <div class="filter-group filter-group--padded">
      <h3 class="filter-group__title">Aroma y Acabado</h3>
      <div class="filter-chips">${stylePillsHTML}</div>
    </div>

    <div class="filter-group filter-group--padded">
      <h3 class="filter-group__title">Estilo y Ocasión</h3>
      <div class="filter-chips">${occasionPillsHTML}</div>
    </div>

    <div class="filter-group filter-group--padded filter-group--switch">
      <label class="filter-switch-row" for="saleOnlyToggle">
        <span>Solo en Oferta %</span>
        <span class="switch">
          <input type="checkbox" id="saleOnlyToggle" />
          <span class="switch__track"></span>
        </span>
      </label>
    </div>
  `;

  // Estado del filtro
  const state = {
    query: '',
    category: 'all',
    subcategory: '',
    maxPrice,
    brands: new Set(),
    tags: new Set(),
    saleOnly: false,
  };

  const priceInput = document.getElementById('priceRangeInput');
  const priceMaxLabel = document.getElementById('priceMaxValue');
  const saleToggle = document.getElementById('saleOnlyToggle');

  function applyFilters() {
    if (clearBtn) clearBtn.hidden = state.query.length === 0;

    const sections = document.querySelectorAll('.category-section');
    let totalVisible = 0;

    sections.forEach((section) => {
      const sectionId = section.dataset.sectionId;
      const matchCat = state.category === 'all' || sectionId === state.category;
      const cards = section.querySelectorAll('.product-card');
      let visibleInSection = 0;

      cards.forEach((card) => {
        const text = card.textContent.toLowerCase();
        const brand = card.dataset.brand || '';
        const sub = card.dataset.subcategory || '';
        const price = Number(card.dataset.price || 0);
        const cardTags = (card.dataset.tags || '').split('|').filter(Boolean);
        const isSale = card.dataset.sale === 'true';

        const matchQuery = !state.query || text.includes(state.query);
        const matchSub = !state.subcategory || sub === state.subcategory;
        const matchPrice = price <= state.maxPrice;
        const matchBrand = state.brands.size === 0 || state.brands.has(brand);
        const matchTags =
          state.tags.size === 0 || [...state.tags].some((t) => cardTags.includes(t));
        const matchSale = !state.saleOnly || isSale;

        const show = matchCat && matchQuery && matchSub && matchPrice && matchBrand && matchTags && matchSale;
        card.style.display = show ? '' : 'none';
        if (show) {
          visibleInSection += 1;
          totalVisible += 1;
        }
      });

      section.style.display = visibleInSection > 0 ? '' : 'none';
    });

    if (emptyState) emptyState.hidden = totalVisible > 0;
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  function resetAllFilters() {
    state.query = '';
    state.category = 'all';
    state.subcategory = '';
    state.maxPrice = maxPrice;
    state.brands.clear();
    state.tags.clear();
    state.saleOnly = false;

    if (searchInput) searchInput.value = '';
    if (priceInput) priceInput.value = String(maxPrice);
    if (priceMaxLabel) priceMaxLabel.textContent = formatCOP(maxPrice);
    if (saleToggle) saleToggle.checked = false;

    sidebarContent.querySelectorAll('.filter-subitem').forEach((el) => el.classList.remove('is-active'));
    sidebarContent.querySelectorAll('[data-filter-brand]').forEach((el) => {
      el.checked = false;
    });
    sidebarContent.querySelectorAll('[data-filter-tag]').forEach((el) => el.classList.remove('is-active'));

    applyFilters();
  }

  // Eventos del sidebar
  sidebarContent.addEventListener('click', (e) => {
    const accBtn = e.target.closest('[data-accordion-toggle]');
    if (accBtn) {
      const targetId = accBtn.dataset.accordionToggle;
      const panel = sidebarContent.querySelector(`[data-accordion-panel="${targetId}"]`);
      const isOpen = accBtn.classList.toggle('is-open');
      accBtn.setAttribute('aria-expanded', String(isOpen));
      accBtn.querySelector('.filter-accordion__chevron').textContent = isOpen ? '∧' : '∨';
      panel?.classList.toggle('is-open', isOpen);
      return;
    }

    const subBtn = e.target.closest('.filter-subitem');
    if (subBtn) {
      const cat = subBtn.dataset.filterCat;
      const sub = subBtn.dataset.filterSub;
      const alreadyActive = subBtn.classList.contains('is-active');

      sidebarContent.querySelectorAll('.filter-subitem').forEach((el) => el.classList.remove('is-active'));

      if (alreadyActive) {
        state.category = 'all';
        state.subcategory = '';
      } else {
        subBtn.classList.add('is-active');
        state.category = cat;
        state.subcategory = sub;
      }
      applyFilters();
      return;
    }

    const tagBtn = e.target.closest('[data-filter-tag]');
    if (tagBtn) {
      const tag = tagBtn.dataset.filterTag;
      if (state.tags.has(tag)) {
        state.tags.delete(tag);
        tagBtn.classList.remove('is-active');
      } else {
        state.tags.add(tag);
        tagBtn.classList.add('is-active');
      }
      applyFilters();
    }
  });

  sidebarContent.addEventListener('change', (e) => {
    const brandCheck = e.target.closest('[data-filter-brand]');
    if (brandCheck) {
      if (brandCheck.checked) {
        state.brands.add(brandCheck.value);
      } else {
        state.brands.delete(brandCheck.value);
      }
      applyFilters();
      return;
    }

    if (e.target === saleToggle) {
      state.saleOnly = saleToggle.checked;
      applyFilters();
    }
  });

  priceInput?.addEventListener('input', () => {
    state.maxPrice = Number(priceInput.value);
    if (priceMaxLabel) priceMaxLabel.textContent = formatCOP(state.maxPrice);
    applyFilters();
  });

  searchInput?.addEventListener('input', () => {
    state.query = searchInput.value.trim().toLowerCase();
    applyFilters();
  });

  clearBtn?.addEventListener('click', () => {
    state.query = '';
    if (searchInput) {
      searchInput.value = '';
      searchInput.focus();
    }
    applyFilters();
  });

  clearAllBtn?.addEventListener('click', resetAllFilters);
  resetBtn?.addEventListener('click', resetAllFilters);

  mobileToggle?.addEventListener('click', () => {
    const open = sidebarEl?.classList.toggle('is-open');
    mobileToggle.setAttribute('aria-expanded', String(Boolean(open)));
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
