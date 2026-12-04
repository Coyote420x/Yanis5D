/**
 * PUNTO DE ENTRADA PRINCIPAL — YANIS5D
 */

import { renderCatalogSections, initQuickViewModal } from './render.js';
import { initCart } from './cart.js';
import { initAnimations } from './animations.js';
import { initThreeScene } from './scene3d.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Renderizar 01 Perfumería + las otras 4 categorías (Belleza, Hogar, Ropa, Calzado)
  const perfumeriaGrid = document.getElementById('perfumeriaGrid');
  const catalogContainer = document.getElementById('catalogSections');
  renderCatalogSections(perfumeriaGrid, catalogContainer);

  // 2. Inicializar carrito + WhatsApp
  const cart = initCart();

  // 3. Inicializar modal de vista rápida
  const modal = initQuickViewModal((productId, variant) => {
    cart.addItem(productId, variant);
  });

  // 4. Delegación global de eventos en todo <main> (incluye botón hero de La Panthère y tarjetas)
  const mainContent = document.getElementById('mainContent');
  mainContent?.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-action="add-to-cart"]');
    if (addBtn) {
      cart.addItem(addBtn.dataset.productId);
      return;
    }

    const quickTrigger = e.target.closest('[data-action="quick-view"]');
    if (quickTrigger) {
      modal.openModal(quickTrigger.dataset.productId);
    }
  });

  // 5. Inicializar animaciones GSAP + ScrollTrigger + Lenis y escena 3D Three.js
  const scroller = initAnimations();
  initThreeScene();

  // 6. Navegación suave hacia secciones y menú móvil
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
      if (!target) return;
      e.preventDefault();
      closeMobileMenu();
      scroller.scrollTo(target);
    });
  });

  // 7. Año dinámico en el footer
  const yearEl = document.getElementById('footerYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});
