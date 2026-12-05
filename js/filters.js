/**
 * MÓDULO DE FILTROS DINÁMICOS Y EDITOR CEO — YANIS5D
 * Soporta 5 tipos de filtros:
 * 1. Categoría (con subcategorías editables)
 * 2. Barra deslizante (rango de dinero configurable)
 * 3. Etiquetas seleccionables (checkboxes con contador)
 * 4. Botones tipo píldora (chips redondeados)
 * 5. Píldoras de alternancia (switch único)
 */

import {
  CATEGORIES,
  formatCOP,
  getBrandFolderCount,
  getFilterSchema,
  saveFilterSchema,
} from './data/products.js';

function formatThousands(num) {
  const digits = String(num).replace(/\D/g, '');
  if (!digits) return '';
  return new Intl.NumberFormat('es-CO').format(Number(digits));
}

function parseThousands(str) {
  return Number(String(str).replace(/\D/g, '')) || 0;
}

export function getAllAssignableFilterLabels() {
  const schema = getFilterSchema();
  const labels = new Set();

  for (const grp of schema) {
    if (grp.type === 'range') continue;
    if (grp.type === 'toggle') {
      if (grp.filterKey !== 'saleOnly' && grp.title) labels.add(grp.title);
      continue;
    }
    for (const item of grp.items || []) {
      if (item.label) labels.add(item.label);
    }
  }
  return [...labels];
}

export function initFilterSidebar() {
  const sidebarContent = document.getElementById('filterSidebarContent');
  const searchInput = document.getElementById('catalogSearch');
  const clearBtn = document.getElementById('catalogSearchClear');
  const clearAllBtn = document.getElementById('filterClearAll');
  const editToggleBtn = document.getElementById('filterEditToggle');
  const emptyState = document.getElementById('catalogEmptyState');
  const resetBtn = document.getElementById('catalogResetBtn');
  const mobileToggle = document.getElementById('mobileFilterToggle');
  const mobileCloseBtn = document.getElementById('filterMobileClose');
  const sidebarEl = document.getElementById('filterSidebar');

  if (!sidebarContent) return { refresh: () => {} };

  let schema = getFilterSchema();
  let isEditMode = false;
  let showAddTypeMenu = false;
  let pendingCategoryGroupId = null;
  let pendingSubcategoryGroupId = null;
  const sectionPages = {};
  let lastIsMobilePageSize = window.innerWidth <= 720;

  function getPageSize() {
    return window.innerWidth <= 720 ? 8 : 12;
  }

  const state = {
    query: '',
    sort: 'default', // 'default' | 'az' | 'za' | 'price-asc' | 'price-desc'
    sortOpen: true,
    category: 'all',
    subcategory: '',
    ranges: {}, // { groupId: maxVal }
    selectedLabels: new Set(),
    toggles: new Set(),
  };

  // Guardar orden original de las tarjetas para poder restaurar al limpiar orden o mostrar ocultos
  document.querySelectorAll('.products-grid').forEach((grid) => {
    [...grid.querySelectorAll('.product-card')].forEach((card, idx) => {
      card.dataset.origIndex = String(idx);
    });
  });

  function applySortOrder() {
    document.querySelectorAll('.products-grid').forEach((grid) => {
      const cards = [...grid.querySelectorAll('.product-card')];
      cards.sort((a, b) => {
        // Las tarjetas ocultas por el CEO siempre se mueven al final de su sección
        const hiddenA = a.dataset.hidden === 'true' ? 1 : 0;
        const hiddenB = b.dataset.hidden === 'true' ? 1 : 0;
        if (hiddenA !== hiddenB) return hiddenA - hiddenB;

        if (state.sort === 'az') {
          const nameA = a.querySelector('.product-card__title')?.textContent.trim() || '';
          const nameB = b.querySelector('.product-card__title')?.textContent.trim() || '';
          return nameA.localeCompare(nameB, 'es');
        }
        if (state.sort === 'za') {
          const nameA = a.querySelector('.product-card__title')?.textContent.trim() || '';
          const nameB = b.querySelector('.product-card__title')?.textContent.trim() || '';
          return nameB.localeCompare(nameA, 'es');
        }
        if (state.sort === 'price-asc') {
          const pA = Number(a.dataset.effectivePrice || a.dataset.price || 0);
          const pB = Number(b.dataset.effectivePrice || b.dataset.price || 0);
          return pA - pB;
        }
        if (state.sort === 'price-desc') {
          const pA = Number(a.dataset.effectivePrice || a.dataset.price || 0);
          const pB = Number(b.dataset.effectivePrice || b.dataset.price || 0);
          return pB - pA;
        }
        return Number(a.dataset.origIndex || 0) - Number(b.dataset.origIndex || 0);
      });
      cards.forEach((card) => grid.appendChild(card));
    });
  }

  function initRangeDefaults() {
    schema.forEach((grp) => {
      if (grp.type === 'range' && typeof state.ranges[grp.id] !== 'number') {
        state.ranges[grp.id] = grp.max;
      }
    });
  }

  function countMatchesForLabel(label, matchField = '') {
    if (matchField === 'brand') {
      const folderCount = getBrandFolderCount(label);
      if (typeof folderCount === 'number') return folderCount;
    }
    const cards = document.querySelectorAll('.product-card');
    let count = 0;
    cards.forEach((card) => {
      const brand = card.dataset.brand || '';
      const sub = card.dataset.subcategory || '';
      const tags = (card.dataset.tags || '').split('|').filter(Boolean);
      if (matchField === 'brand') {
        if (brand === label) count += 1;
      } else if (sub === label || tags.includes(label) || brand === label) {
        count += 1;
      }
    });
    return count;
  }

  function renderSectionPagination(section, sectionId, currentPage, totalPages) {
    const nav = section.querySelector(`.section-pagination[data-pagination-for="${sectionId}"]`);
    if (!nav) return;

    if (totalPages <= 1) {
      nav.hidden = true;
      nav.innerHTML = '';
      return;
    }

    nav.hidden = false;
    const nums = Array.from({ length: totalPages }, (_, i) => i + 1)
      .map(
        (num) => `
        <button
          type="button"
          class="section-pagination__btn ${num === currentPage ? 'is-active' : ''}"
          data-page-section="${sectionId}"
          data-page-num="${num}"
          aria-current="${num === currentPage ? 'page' : 'false'}"
        >
          ${num}
        </button>
      `
      )
      .join('');

    nav.innerHTML = `
      <button
        type="button"
        class="section-pagination__btn section-pagination__arrow"
        data-page-section="${sectionId}"
        data-page-num="${Math.max(1, currentPage - 1)}"
        ${currentPage <= 1 ? 'disabled' : ''}
        aria-label="Página anterior"
      >‹</button>
      ${nums}
      <button
        type="button"
        class="section-pagination__btn section-pagination__arrow"
        data-page-section="${sectionId}"
        data-page-num="${Math.min(totalPages, currentPage + 1)}"
        ${currentPage >= totalPages ? 'disabled' : ''}
        aria-label="Página siguiente"
      >›</button>
    `;
  }

  function applyFilters(resetPages = true) {
    applySortOrder();

    if (clearBtn) {
      clearBtn.hidden = !state.query;
    }

    const sections = document.querySelectorAll('.category-section');
    const perPage = getPageSize();
    let totalVisible = 0;

    sections.forEach((section) => {
      const sectionId = section.dataset.sectionId;
      if (resetPages) sectionPages[sectionId] = 1;
      const matchCat = state.category === 'all' || sectionId === state.category;
      const cards = [...section.querySelectorAll('.product-card')];
      const matchedCards = [];

      cards.forEach((card) => {
        const isCeo = document.body.classList.contains('is-ceo');
        const isHiddenProduct = card.dataset.hidden === 'true';
        if (isHiddenProduct && !isCeo) {
          card.style.display = 'none';
          return;
        }

        const text = card.textContent.toLowerCase();
        const brand = card.dataset.brand || '';
        const sub = card.dataset.subcategory || '';
        const effectivePrice = Number(card.dataset.effectivePrice || card.dataset.price || 0);
        const cardTags = (card.dataset.tags || '').split('|').filter(Boolean);
        const isSale = card.dataset.sale === 'true';

        const matchQuery = !state.query || text.includes(state.query);
        const matchSub =
          !state.subcategory || sub === state.subcategory || cardTags.includes(state.subcategory);

        const matchRanges = Object.entries(state.ranges).every(([, maxVal]) => {
          return effectivePrice <= maxVal;
        });

        const matchSelected =
          state.selectedLabels.size === 0 ||
          [...state.selectedLabels].some(
            (lbl) => brand === lbl || sub === lbl || cardTags.includes(lbl)
          );

        let matchToggles = true;
        for (const toggleId of state.toggles) {
          const grp = schema.find((g) => g.id === toggleId);
          if (!grp) continue;
          if (grp.filterKey === 'saleOnly') {
            if (!isSale) matchToggles = false;
          } else if (!cardTags.includes(grp.title) && sub !== grp.title) {
            matchToggles = false;
          }
        }

        const show =
          matchCat && matchQuery && matchSub && matchRanges && matchSelected && matchToggles;
        if (show) {
          matchedCards.push(card);
        } else {
          card.style.display = 'none';
        }
      });

      const totalPages = Math.max(1, Math.ceil(matchedCards.length / perPage));
      const currentPage = Math.min(Math.max(1, sectionPages[sectionId] || 1), totalPages);
      sectionPages[sectionId] = currentPage;
      const startIdx = (currentPage - 1) * perPage;
      const endIdx = startIdx + perPage;

      matchedCards.forEach((card, idx) => {
        const inPage = idx >= startIdx && idx < endIdx;
        card.style.display = inPage ? '' : 'none';
        if (inPage && !resetPages) {
          card.style.opacity = '1';
          card.style.transform = 'none';
        }
      });

      totalVisible += matchedCards.length;
      section.style.display = matchedCards.length > 0 ? '' : 'none';
      renderSectionPagination(section, sectionId, currentPage, totalPages);
    });

    if (emptyState) emptyState.hidden = totalVisible > 0;
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  function renderSidebar() {
    initRangeDefaults();

    if (!isEditMode) {
      renderPublicSidebar();
    } else {
      renderEditSidebar();
    }
  }

  function renderPublicSidebar() {
    const groupsHTML = schema
      .map((grp) => {
        if (grp.type === 'category') {
          const isOpen = Boolean(grp.isOpen);
          const catId = grp.categoryId || grp.title.toLowerCase();
          const subItems = (grp.items || [])
            .map((item) => {
              const isActive =
                state.category === catId && state.subcategory === item.label;
              return `
                <button
                  type="button"
                  class="filter-subitem ${isActive ? 'is-active' : ''}"
                  data-filter-cat="${catId}"
                  data-filter-sub="${item.label}"
                >
                  · ${item.label}
                </button>
              `;
            })
            .join('');

          return `
            <div class="filter-group">
              <button
                type="button"
                class="filter-accordion__btn ${isOpen ? 'is-open' : ''}"
                data-accordion-toggle="${grp.id}"
                aria-expanded="${isOpen}"
              >
                <span>${grp.title}</span>
                <span class="filter-accordion__chevron" aria-hidden="true">${isOpen ? '∧' : '∨'}</span>
              </button>
              <div class="filter-accordion__panel ${isOpen ? 'is-open' : ''}" data-accordion-panel="${grp.id}">
                <button
                  type="button"
                  class="filter-subitem filter-subitem--all ${state.category === catId && !state.subcategory ? 'is-active' : ''}"
                  data-filter-cat="${catId}"
                  data-filter-sub=""
                >
                  · Todo en ${grp.title}
                </button>
                ${subItems}
              </div>
            </div>
          `;
        }

        if (grp.type === 'range') {
          const currentVal = state.ranges[grp.id] ?? grp.max;
          return `
            <div class="filter-group filter-group--padded">
              <div class="filter-price__header">
                <span>${grp.title}: <strong>${formatCOP(grp.min)}</strong> — <strong data-range-label="${grp.id}">${formatCOP(currentVal)}</strong></span>
              </div>
              <div class="filter-price__row">
                <input
                  type="range"
                  class="filter-range"
                  data-range-input="${grp.id}"
                  min="${grp.min}"
                  max="${grp.max}"
                  step="${grp.step || 5000}"
                  value="${currentVal}"
                  aria-label="${grp.title}"
                />
                <span class="filter-price__spark" aria-hidden="true">✦</span>
              </div>
            </div>
          `;
        }

        if (grp.type === 'tags') {
          const checks = (grp.items || [])
            .map((item) => {
              const count = countMatchesForLabel(item.label, grp.matchField);
              const checked = state.selectedLabels.has(item.label) ? 'checked' : '';
              return `
                <label class="filter-check">
                  <input type="checkbox" value="${item.label}" data-filter-label-check ${checked} />
                  <span>${item.label} <small>(${count})</small></span>
                </label>
              `;
            })
            .join('');

          return `
            <div class="filter-group filter-group--padded">
              <h3 class="filter-group__title">${grp.title}</h3>
              <div class="filter-checklist">${checks}</div>
            </div>
          `;
        }

        if (grp.type === 'pills') {
          const pills = (grp.items || [])
            .map((item) => {
              const active = state.selectedLabels.has(item.label) ? 'is-active' : '';
              return `
                <button type="button" class="filter-chip ${active}" data-filter-chip="${item.label}">
                  ${item.label}
                </button>
              `;
            })
            .join('');

          return `
            <div class="filter-group filter-group--padded">
              <h3 class="filter-group__title">${grp.title}</h3>
              <div class="filter-chips">${pills}</div>
            </div>
          `;
        }

        if (grp.type === 'toggle') {
          const checked = state.toggles.has(grp.id) ? 'checked' : '';
          return `
            <div class="filter-group filter-group--padded filter-group--switch">
              <label class="filter-switch-row">
                <span>${grp.title}</span>
                <span class="switch">
                  <input type="checkbox" data-filter-toggle="${grp.id}" ${checked} />
                  <span class="switch__track"></span>
                </span>
              </label>
            </div>
          `;
        }

        return '';
      })
      .join('');

    const sortOptions = [
      { id: 'az', label: 'A - Z' },
      { id: 'za', label: 'Z - A' },
      { id: 'price-asc', label: 'Menor a mayor precio' },
      { id: 'price-desc', label: 'Mayor a menor precio' },
    ];

    const fixedSortHTML = `
      <div class="filter-group">
        <button
          type="button"
          class="filter-accordion__btn ${state.sortOpen ? 'is-open' : ''}"
          data-sort-accordion
          aria-expanded="${state.sortOpen}"
        >
          <span>Ordenar por</span>
          <span class="filter-accordion__chevron" aria-hidden="true">${state.sortOpen ? '∧' : '∨'}</span>
        </button>
        <div class="filter-accordion__panel ${state.sortOpen ? 'is-open' : ''}">
          ${sortOptions
            .map(
              (opt) => `
                <button
                  type="button"
                  class="filter-subitem ${state.sort === opt.id ? 'is-active' : ''}"
                  data-filter-sort="${opt.id}"
                >
                  · ${opt.label}
                </button>
              `
            )
            .join('')}
        </div>
      </div>
    `;

    sidebarContent.innerHTML = fixedSortHTML + groupsHTML;
  }

  function renderEditSidebar() {
    const groupsHTML = schema
      .map((grp) => {
        const headerHTML = `
          <div class="filter-edit-group__head">
            <input
              type="text"
              class="filter-edit-input filter-edit-input--title"
              value="${grp.title}"
              data-edit-group-title="${grp.id}"
              aria-label="Nombre del filtro"
            />
            <button type="button" class="filter-edit-del" data-delete-group="${grp.id}" title="Eliminar grupo">&times;</button>
          </div>
        `;

        if (grp.type === 'range') {
          return `
            <div class="filter-group filter-group--padded filter-edit-group">
              ${headerHTML}
              <div class="filter-edit-range-grid">
                <label>
                  <span>Mín COP</span>
                  <input
                    type="text"
                    inputmode="numeric"
                    class="filter-edit-input"
                    value="${formatThousands(grp.min)}"
                    data-edit-range-min="${grp.id}"
                  />
                </label>
                <label>
                  <span>Máx COP</span>
                  <input
                    type="text"
                    inputmode="numeric"
                    class="filter-edit-input"
                    value="${formatThousands(grp.max)}"
                    data-edit-range-max="${grp.id}"
                  />
                </label>
              </div>
            </div>
          `;
        }

        if (grp.type === 'toggle') {
          return `
            <div class="filter-group filter-group--padded filter-edit-group">
              ${headerHTML}
              <p class="filter-edit-hint">Píldora de alternancia (switch único)</p>
            </div>
          `;
        }

        const itemsHTML = (grp.items || [])
          .map(
            (item) => `
              <div class="filter-edit-item">
                <input
                  type="text"
                  class="filter-edit-input"
                  value="${item.label}"
                  data-edit-item="${grp.id}::${item.id}"
                />
                <button
                  type="button"
                  class="filter-edit-del"
                  data-delete-item="${grp.id}::${item.id}"
                  title="Quitar"
                >&times;</button>
              </div>
            `
          )
          .join('');

        const addLabel = grp.type === 'category' ? '+ Subcategoría' : '+ Agregar opción';
        const autoFocusSub = pendingSubcategoryGroupId === grp.id ? 'autofocus' : '';

        return `
          <div class="filter-group filter-group--padded filter-edit-group">
            ${headerHTML}
            <div class="filter-edit-items">${itemsHTML}</div>
            <form class="filter-edit-add-item" data-add-item-form="${grp.id}">
              <input
                type="text"
                class="filter-edit-input"
                placeholder="${grp.type === 'category' ? 'Nueva subcategoría (Enter)...' : 'Nueva opción (Enter)...'}"
                ${autoFocusSub}
              />
              <button type="submit" class="filter-edit-mini-btn">${addLabel}</button>
            </form>
          </div>
        `;
      })
      .join('');

    const addMenuHTML = showAddTypeMenu
      ? `
        <div class="filter-add-menu" role="menu">
          <button type="button" class="filter-add-menu__opt" data-create-type="category">Categoría</button>
          <button type="button" class="filter-add-menu__opt" data-create-type="range">Barra deslizante</button>
          <button type="button" class="filter-add-menu__opt" data-create-type="pills">Botones tipo píldora</button>
          <button type="button" class="filter-add-menu__opt" data-create-type="tags">Etiquetas seleccionables</button>
          <button type="button" class="filter-add-menu__opt" data-create-type="toggle">Píldoras de alternancia</button>
        </div>
      `
      : '';

    sidebarContent.innerHTML = `
      ${groupsHTML}
      <div class="filter-edit-footer">
        <button
          type="button"
          class="silver-plus-bar"
          id="filterAddGroupBtn"
          aria-expanded="${showAddTypeMenu}"
          title="Agregar nuevo filtro"
        >
          <span class="silver-plus-bar__icon">+</span>
        </button>
        ${addMenuHTML}
        <button type="button" class="btn btn--primary btn--full filter-save-btn" id="filterSaveSchemaBtn">
          Guardar cambios
        </button>
      </div>
    `;

    // Enfocar input de categoría recién creada o subcategoría al dar Enter
    if (pendingCategoryGroupId) {
      const titleInput = sidebarContent.querySelector(
        `[data-edit-group-title="${pendingCategoryGroupId}"]`
      );
      titleInput?.focus();
      titleInput?.select();
      pendingCategoryGroupId = null;
    } else if (pendingSubcategoryGroupId) {
      const targetInput = sidebarContent.querySelector(
        `[data-add-item-form="${pendingSubcategoryGroupId}"] input`
      );
      targetInput?.focus();
      pendingSubcategoryGroupId = null;
    }
  }

  function resetAllFilters() {
    state.query = '';
    state.sort = 'default';
    state.category = 'all';
    state.subcategory = '';
    state.selectedLabels.clear();
    state.toggles.clear();
    schema.forEach((grp) => {
      if (grp.type === 'range') state.ranges[grp.id] = grp.max;
    });
    if (searchInput) searchInput.value = '';
    renderSidebar();
    applyFilters();
  }

  // Eventos del sidebar (vista pública + edición CEO)
  sidebarContent.addEventListener('click', (e) => {
    if (isEditMode) {
      const delGroup = e.target.closest('[data-delete-group]');
      if (delGroup) {
        schema = schema.filter((g) => g.id !== delGroup.dataset.deleteGroup);
        saveFilterSchema(schema);
        renderSidebar();
        applyFilters();
        return;
      }

      const delItem = e.target.closest('[data-delete-item]');
      if (delItem) {
        const [gid, iid] = delItem.dataset.deleteItem.split('::');
        const grp = schema.find((g) => g.id === gid);
        if (grp) {
          grp.items = (grp.items || []).filter((it) => it.id !== iid);
          saveFilterSchema(schema);
          renderSidebar();
          applyFilters();
        }
        return;
      }

      if (e.target.closest('#filterSaveSchemaBtn')) {
        // Persistir cualquier texto/rango que esté escrito en los inputs actuales
        sidebarContent.querySelectorAll('[data-edit-group-title]').forEach((inp) => {
          const g = schema.find((x) => x.id === inp.dataset.editGroupTitle);
          if (g && inp.value.trim()) g.title = inp.value.trim();
        });
        sidebarContent.querySelectorAll('[data-edit-item]').forEach((inp) => {
          const [gid, iid] = inp.dataset.editItem.split('::');
          const g = schema.find((x) => x.id === gid);
          const it = g?.items?.find((x) => x.id === iid);
          if (it && inp.value.trim()) it.label = inp.value.trim();
        });
        sidebarContent.querySelectorAll('[data-edit-range-min]').forEach((inp) => {
          const g = schema.find((x) => x.id === inp.dataset.editRangeMin);
          if (g) g.min = parseThousands(inp.value);
        });
        sidebarContent.querySelectorAll('[data-edit-range-max]').forEach((inp) => {
          const g = schema.find((x) => x.id === inp.dataset.editRangeMax);
          if (g) {
            g.max = Math.max(g.min + 1000, parseThousands(inp.value));
            state.ranges[g.id] = g.max;
          }
        });

        saveFilterSchema(schema);
        isEditMode = false;
        showAddTypeMenu = false;
        editToggleBtn?.classList.remove('is-active');
        renderSidebar();
        applyFilters();

        const toastEl = document.getElementById('toast');
        if (toastEl) {
          toastEl.textContent = 'Filtros guardados correctamente';
          toastEl.classList.add('is-visible');
          setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
        }
        return;
      }

      if (e.target.closest('#filterAddGroupBtn')) {
        showAddTypeMenu = !showAddTypeMenu;
        renderSidebar();
        return;
      }

      const createBtn = e.target.closest('[data-create-type]');
      if (createBtn) {
        const type = createBtn.dataset.createType;
        const newId = `grp-${Date.now()}`;
        showAddTypeMenu = false;

        if (type === 'category') {
          schema.unshift({
            id: newId,
            type: 'category',
            categoryId: newId,
            title: 'Nueva categoría',
            isOpen: true,
            items: [],
          });
          pendingCategoryGroupId = newId;
          saveFilterSchema(schema);
          renderSidebar();
          return;
        }

        if (type === 'range') {
          schema.push({
            id: newId,
            type: 'range',
            title: 'Rango de precio',
            min: 20000,
            max: 300000,
            step: 5000,
          });
        } else if (type === 'pills') {
          schema.push({
            id: newId,
            type: 'pills',
            title: 'Nuevas píldoras',
            items: [{ id: `${newId}-1`, label: 'Opción 1' }],
          });
        } else if (type === 'tags') {
          schema.push({
            id: newId,
            type: 'tags',
            title: 'Etiquetas',
            items: [{ id: `${newId}-1`, label: 'Etiqueta 1' }],
          });
        } else if (type === 'toggle') {
          schema.push({
            id: newId,
            type: 'toggle',
            title: 'Destacado',
          });
        }

        saveFilterSchema(schema);
        renderSidebar();
        return;
      }
      return;
    }

    // Vista pública: Acordeón y opciones de Ordenar por
    if (e.target.closest('[data-sort-accordion]')) {
      state.sortOpen = !state.sortOpen;
      renderSidebar();
      return;
    }

    const sortBtn = e.target.closest('[data-filter-sort]');
    if (sortBtn) {
      const sortId = sortBtn.dataset.filterSort;
      state.sort = state.sort === sortId ? 'default' : sortId;
      renderSidebar();
      applyFilters();
      return;
    }

    // Vista pública
    const accBtn = e.target.closest('[data-accordion-toggle]');
    if (accBtn) {
      const grp = schema.find((g) => g.id === accBtn.dataset.accordionToggle);
      if (grp) {
        grp.isOpen = !grp.isOpen;
        renderSidebar();
      }
      return;
    }

    const subBtn = e.target.closest('.filter-subitem');
    if (subBtn) {
      const cat = subBtn.dataset.filterCat;
      const sub = subBtn.dataset.filterSub;
      const isSame = state.category === cat && state.subcategory === sub;
      const catExists = CATEGORIES.some((c) => c.id === cat);

      if (isSame) {
        state.category = 'all';
        state.subcategory = '';
      } else {
        // Si es una categoría personalizada creada por el CEO, filtramos por etiqueta/subcategoría
        state.category = catExists ? cat : 'all';
        state.subcategory = sub || (catExists ? '' : subBtn.closest('.filter-group')?.querySelector('.filter-accordion__btn span')?.textContent || '');
      }
      renderSidebar();
      applyFilters();
      return;
    }

    const chipBtn = e.target.closest('[data-filter-chip]');
    if (chipBtn) {
      const lbl = chipBtn.dataset.filterChip;
      if (state.selectedLabels.has(lbl)) {
        state.selectedLabels.delete(lbl);
      } else {
        state.selectedLabels.add(lbl);
      }
      renderSidebar();
      applyFilters();
    }
  });

  sidebarContent.addEventListener('change', (e) => {
    if (isEditMode) {
      const titleInput = e.target.closest('[data-edit-group-title]');
      if (titleInput) {
        const grp = schema.find((g) => g.id === titleInput.dataset.editGroupTitle);
        if (grp && titleInput.value.trim()) {
          grp.title = titleInput.value.trim();
          saveFilterSchema(schema);
        }
        return;
      }

      const itemInput = e.target.closest('[data-edit-item]');
      if (itemInput) {
        const [gid, iid] = itemInput.dataset.editItem.split('::');
        const grp = schema.find((g) => g.id === gid);
        const item = grp?.items?.find((it) => it.id === iid);
        if (item && itemInput.value.trim()) {
          item.label = itemInput.value.trim();
          saveFilterSchema(schema);
        }
        return;
      }

      const minInput = e.target.closest('[data-edit-range-min]');
      if (minInput) {
        const grp = schema.find((g) => g.id === minInput.dataset.editRangeMin);
        if (grp) {
          grp.min = Math.max(0, parseThousands(minInput.value));
          if (grp.min > grp.max) grp.max = grp.min + 10000;
          state.ranges[grp.id] = grp.max;
          saveFilterSchema(schema);
        }
        return;
      }

      const maxInput = e.target.closest('[data-edit-range-max]');
      if (maxInput) {
        const grp = schema.find((g) => g.id === maxInput.dataset.editRangeMax);
        if (grp) {
          grp.max = Math.max(grp.min + 1000, parseThousands(maxInput.value));
          state.ranges[grp.id] = grp.max;
          saveFilterSchema(schema);
        }
        return;
      }
      return;
    }

    const labelCheck = e.target.closest('[data-filter-label-check]');
    if (labelCheck) {
      if (labelCheck.checked) state.selectedLabels.add(labelCheck.value);
      else state.selectedLabels.delete(labelCheck.value);
      applyFilters();
      return;
    }

    const toggleCheck = e.target.closest('[data-filter-toggle]');
    if (toggleCheck) {
      const id = toggleCheck.dataset.filterToggle;
      if (toggleCheck.checked) state.toggles.add(id);
      else state.toggles.delete(id);
      applyFilters();
    }
  });

  sidebarContent.addEventListener('keydown', (e) => {
    if (!isEditMode || e.key !== 'Enter') return;
    const titleInput = e.target.closest('[data-edit-group-title]');
    if (titleInput) {
      e.preventDefault();
      const gid = titleInput.dataset.editGroupTitle;
      const grp = schema.find((g) => g.id === gid);
      if (grp && titleInput.value.trim()) {
        grp.title = titleInput.value.trim();
        saveFilterSchema(schema);
      }
      if (grp?.type === 'category') {
        const subInput = sidebarContent.querySelector(`[data-add-item-form="${gid}"] input`);
        subInput?.focus();
      } else {
        titleInput.blur();
      }
    }
  });

  sidebarContent.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-add-item-form]');
    if (!form) return;
    e.preventDefault();
    const gid = form.dataset.addItemForm;
    const input = form.querySelector('input');
    const val = input?.value.trim();
    if (!val) return;
    const grp = schema.find((g) => g.id === gid);
    if (grp) {
      grp.items = grp.items || [];
      grp.items.push({ id: `${gid}-${Date.now()}`, label: val });
      saveFilterSchema(schema);
      renderSidebar();
      applyFilters();
    }
  });

  sidebarContent.addEventListener('input', (e) => {
    const priceTextInput = e.target.closest('[data-edit-range-min], [data-edit-range-max]');
    if (priceTextInput) {
      priceTextInput.value = formatThousands(priceTextInput.value);
      return;
    }

    const rangeInput = e.target.closest('[data-range-input]');
    if (rangeInput) {
      const id = rangeInput.dataset.rangeInput;
      const val = Number(rangeInput.value);
      state.ranges[id] = val;
      const lbl = sidebarContent.querySelector(`[data-range-label="${id}"]`);
      if (lbl) lbl.textContent = formatCOP(val);
      applyFilters();
    }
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

  editToggleBtn?.addEventListener('click', () => {
    isEditMode = !isEditMode;
    showAddTypeMenu = false;
    editToggleBtn.classList.toggle('is-active', isEditMode);
    renderSidebar();
  });

  // Si cambia el estado de sesión (CEO/Cliente), actualizar visibilidad de ocultos
  window.addEventListener('yanis5d:auth-change', (e) => {
    if (!e.detail?.isCeo && isEditMode) {
      isEditMode = false;
      editToggleBtn?.classList.remove('is-active');
    }
    renderSidebar();
    applyFilters();
  });

  function setMobileFilterOpen(open) {
    if (open) searchInput?.blur();
    sidebarEl?.classList.toggle('is-open', Boolean(open));
    document.body.classList.toggle('is-mobile-filter-open', Boolean(open));
    mobileToggle?.setAttribute('aria-expanded', String(Boolean(open)));
  }

  mobileToggle?.addEventListener('click', () => {
    const isOpen = sidebarEl?.classList.contains('is-open');
    setMobileFilterOpen(!isOpen);
  });

  mobileCloseBtn?.addEventListener('click', () => setMobileFilterOpen(false));

  // Paginación interactiva por sección
  const catalogSectionsWrap = document.getElementById('catalogSections');
  catalogSectionsWrap?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-page-section][data-page-num]');
    if (!btn || btn.disabled) return;
    const secId = btn.dataset.pageSection;
    const nextPage = Number(btn.dataset.pageNum || 1);
    if (sectionPages[secId] === nextPage) return;
    sectionPages[secId] = nextPage;
    applyFilters(false);
    const secEl = document.getElementById(secId);
    if (secEl) {
      const targetTop = Math.max(0, secEl.getBoundingClientRect().top + window.scrollY - 92);
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  });

  // Ajustar automáticamente 12 (PC) ↔ 8 (Celular) al cambiar ancho de pantalla
  window.addEventListener('resize', () => {
    const nowMobile = window.innerWidth <= 720;
    if (nowMobile !== lastIsMobilePageSize) {
      lastIsMobilePageSize = nowMobile;
      applyFilters(false);
    }
  });

  renderSidebar();
  applyFilters(true);

  return {
    refresh: () => {
      renderSidebar();
      applyFilters(false);
    },
  };
}
