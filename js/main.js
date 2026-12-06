/**
 * PUNTO DE ENTRADA PRINCIPAL — YANIS5D
 * Funciona tanto en la portada (index.html) como en el catálogo (catalogo.html)
 * con transiciones cinematográficas SPA entre vistas.
 */

import {
  renderCatalogSections,
  initQuickViewModal,
  initProductCeoModal,
  toggleProductHidden,
} from './render.js';
import { loadAutoBrandProducts, deleteProduct } from './data/products.js';
import { initFilterSidebar } from './filters.js';
import { initCart } from './cart.js';
import { initAuth } from './auth.js';
import { initAnimations } from './animations.js';
import { initThreeScene } from './scene3d.js';
import { initWaterRipple } from './water-ripple.js';
import { initShowcaseEffects, initFooterNet, initCatalogNet } from './showcase-effects.js';
import { initPageTransitions } from './transition.js';

// Al reiniciar la página, volver siempre al inicio (tope superior)
if ('scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

// URLs limpias sin .html en producción (Cloudflare Pages)
if (window.location.protocol.startsWith('http')) {
  const path = window.location.pathname;
  if (path === '/' || path.endsWith('/index.html')) {
    window.history.replaceState(null, '', '/inicio' + window.location.search + window.location.hash);
  } else if (path.endsWith('/catalogo.html')) {
    window.history.replaceState(null, '', '/catalogo' + window.location.search + window.location.hash);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const navEntry = performance.getEntriesByType?.('navigation')?.[0];
  const isReload = navEntry?.type === 'reload';
  if (isReload && window.location.hash) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  window.scrollTo(0, 0);
  const cart = initCart();
  let scroller = null;
  let destroyWater = null;
  let destroyThree = null;
  let destroyEffectsLab = null;
  let destroyLab = null;
  let filterController = null;

  function cleanupPageInstances() {
    scroller?.destroy?.();
    destroyWater?.();
    destroyThree?.();
    destroyEffectsLab?.();
    destroyLab?.();
    scroller = null;
    destroyWater = null;
    destroyThree = null;
    destroyEffectsLab = null;
    destroyLab = null;
    filterController = null;
  }

  async function mountCurrentPage(options = {}) {
    // 1. Cargar productos automáticos de Marcas/ y renderizar catálogo si estamos en catalogo.html
    const catalogContainer = document.getElementById('catalogSections');
    if (catalogContainer) {
      await loadAutoBrandProducts();
      renderCatalogSections(catalogContainer);
      filterController = initFilterSidebar();
    }

    // 2. Re-vincular autenticación y botón de Bolsa del header recién montado
    initAuth();
    cart.bindHeaderTriggers();

    // 3. Inicializar modal de vista rápida y modal editor CEO
    const modal = initQuickViewModal((productId, variant, qty) => {
      cart.addItem(productId, variant, qty);
    });

    const ceoModal = initProductCeoModal(() => {
      filterController?.refresh();
    });

    // 4. Delegación global de eventos en <main>
    const mainContent = document.getElementById('mainContent');
    mainContent?.addEventListener('click', (e) => {
      const ceoEyeBtn = e.target.closest('[data-action="ceo-toggle-hide"]');
      if (ceoEyeBtn) {
        e.stopPropagation();
        toggleProductHidden(ceoEyeBtn.dataset.productId);
        filterController?.refresh();
        return;
      }

      const ceoEditBtn = e.target.closest('[data-action="ceo-edit-card"]');
      if (ceoEditBtn) {
        e.stopPropagation();
        ceoModal.openEditor(ceoEditBtn.dataset.productId);
        return;
      }

      const ceoDeleteBtn = e.target.closest('[data-action="ceo-delete-card"]');
      if (ceoDeleteBtn) {
        e.stopPropagation();
        const productId = ceoDeleteBtn.dataset.productId;
        deleteProduct(productId);
        ceoDeleteBtn.closest('.product-card')?.remove();
        filterController?.refresh();
        return;
      }

      const addBtn = e.target.closest('[data-action="add-to-cart"]');
      if (addBtn) {
        cart.addItem(addBtn.dataset.productId, '', 1);
        return;
      }

      const quickCard = e.target.closest('.product-card');
      if (quickCard) {
        modal.openModal(quickCard.dataset.productId);
      }
    });

    // 5. Inicializar efecto agua en portada, 4 efectos interactivos en cartas 2-5, GSAP + Lenis y escena 3D
    destroyWater = initWaterRipple();
    destroyEffectsLab = initShowcaseEffects();
    destroyLab = initFooterNet();
    initCatalogNet();
    scroller = initAnimations();
    destroyThree = initThreeScene();

    // 6. Navegación suave hacia anclas locales y menú móvil
    const menuToggle = document.getElementById('menuToggle');
    const mobileNav = document.getElementById('mobileNav');

    function closeMobileMenu() {
      mobileNav?.classList.remove('is-open');
      mobileNav?.setAttribute('aria-hidden', 'true');
      menuToggle?.setAttribute('aria-expanded', 'false');
    }

    menuToggle?.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('is-open');
      mobileNav.setAttribute('aria-hidden', String(!isOpen));
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    document.querySelectorAll('[data-scroll-to]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const target = link.dataset.scrollTo;
        if (!target || !document.querySelector(target)) return;
        e.preventDefault();
        closeMobileMenu();
        scroller?.scrollTo(target);
      });
    });

    if (!options.skipHashScroll && !isReload && window.location.hash && document.querySelector(window.location.hash)) {
      setTimeout(() => scroller?.scrollTo(window.location.hash), 120);
    } else if (isReload) {
      window.scrollTo(0, 0);
    }

    // 7. Año dinámico en el footer
    const yearEl = document.getElementById('footerYear');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  await mountCurrentPage();

  // Inicializar transiciones SPA entre Portada y Catálogo
  initPageTransitions({
    onBeforeSwap: cleanupPageInstances,
    onMountPage: mountCurrentPage,
  });
});
