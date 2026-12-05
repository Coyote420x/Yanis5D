/**
 * PUNTO DE ENTRADA PRINCIPAL — YANIS5D
 * Funciona tanto en la portada (index.html) como en el catálogo (catalogo.html).
 */

import { renderCatalogSections, initQuickViewModal, initProductCeoModal } from './render.js';
import { loadAutoBrandProducts } from './data/products.js';
import { initFilterSidebar } from './filters.js';
import { initCart } from './cart.js';
import { initAuth } from './auth.js';
import { initAnimations } from './animations.js';
import { initThreeScene } from './scene3d.js';
import { initWaterRipple } from './water-ripple.js';

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Cargar productos automáticos de Marcas/ y renderizar catálogo si estamos en catalogo.html
  const catalogContainer = document.getElementById('catalogSections');
  let filterController = null;
  if (catalogContainer) {
    await loadAutoBrandProducts();
    renderCatalogSections(catalogContainer);
    filterController = initFilterSidebar();
  }

  // 2. Inicializar carrito + WhatsApp y autenticación (compartidos en ambas páginas)
  const cart = initCart();
  initAuth();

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
    const ceoEditBtn = e.target.closest('[data-action="ceo-edit-card"]');
    if (ceoEditBtn) {
      e.stopPropagation();
      ceoModal.openEditor(ceoEditBtn.dataset.productId);
      return;
    }

    const addBtn = e.target.closest('[data-action="add-to-cart"]');
    if (addBtn) {
      cart.addItem(addBtn.dataset.productId, '', 1);
      return;
    }

    const quickTrigger = e.target.closest('[data-action="quick-view"]');
    if (quickTrigger) {
      modal.openModal(quickTrigger.dataset.productId);
    }
  });

  // 5. Inicializar animaciones GSAP + ScrollTrigger + Lenis, escena 3D y efecto agua en portada
  const scroller = initAnimations();
  initWaterRipple();
  initThreeScene();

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
      scroller.scrollTo(target);
    });
  });

  if (window.location.hash && document.querySelector(window.location.hash)) {
    setTimeout(() => scroller.scrollTo(window.location.hash), 120);
  }

  // 7. Año dinámico en el footer
  const yearEl = document.getElementById('footerYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});
