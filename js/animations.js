/**
 * ANIMACIONES GSAP + SCROLLTRIGGER + LENIS — YANIS5D
 * Apertura cinematográfica en 01 · Perfumería (Cartier La Panthère)
 * y transiciones vinculadas al scroll entre las 5 secciones.
 */

export function initAnimations() {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const Lenis = window.Lenis;

  if (!gsap || !ScrollTrigger) {
    console.warn('GSAP o ScrollTrigger no están disponibles.');
    return { scrollTo: (target) => document.querySelector(target)?.scrollIntoView() };
  }

  gsap.registerPlugin(ScrollTrigger);

  // 1. Scroll suave profesional con Lenis sincronizado con GSAP ticker
  let lenis = null;
  let sidebarLenis = null;

  if (Lenis) {
    lenis = new Lenis({
      autoRaf: false,
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
      prevent: (node) => {
        if (node.closest?.('.modal-overlay.is-open, .cart-drawer.is-open, .filter-sidebar')) {
          return true;
        }
        let el = node;
        while (el && el !== document.body && el !== document.documentElement) {
          const style = window.getComputedStyle(el);
          if (
            (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
            el.scrollHeight > el.clientHeight
          ) {
            return true;
          }
          el = el.parentElement;
        }
        return false;
      },
    });

    lenis.on('scroll', ScrollTrigger.update);

    // Instancia Lenis dedicada para el panel lateral de filtros (scroll interno sedoso)
    const sidebarEl = document.getElementById('filterSidebar');
    const sidebarInner = document.getElementById('filterSidebarInner');
    if (sidebarEl && sidebarInner) {
      sidebarLenis = new Lenis({
        wrapper: sidebarEl,
        content: sidebarInner,
        eventsTarget: sidebarEl,
        autoRaf: false,
        lerp: 0.11,
        smoothWheel: true,
        wheelMultiplier: 0.95,
      });
    }

    gsap.ticker.add((time) => {
      const ms = time * 1000;
      lenis.raf(ms);
      sidebarLenis?.raf(ms);
    });
    gsap.ticker.lagSmoothing(0);
  }

  // 2. Barra de progreso superior vinculada al scroll total
  const progressBar = document.getElementById('scrollProgressBar');
  if (progressBar) {
    gsap.to(progressBar, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
      },
    });
  }

  // 3. Header reactivo al scroll
  const header = document.getElementById('siteHeader');
  ScrollTrigger.create({
    start: 'top -30',
    onUpdate: (self) => {
      header?.classList.toggle('is-scrolled', self.scroll() > 30);
    },
  });

  // =========================================================================
  // 4. APERTURA EDITORIAL: FRASCO ORIGINAL CON MOVIMIENTO 3D SUTIL (SIN EFECTO HOJA)
  // =========================================================================
  const bottleFrame = document.getElementById('bottleFrame');
  const bottleOrbit = document.getElementById('bottleOrbit');
  const bottleImg = document.getElementById('bottleImg');
  const bgWordTop = document.getElementById('bgWordTop');
  const perfumeStagePin = document.getElementById('perfumeStagePin');

  // Entrada limpia al cargar la portada (en el contenedor padre para no chocar con ScrollTrigger)
  const bgTypeWrap = document.querySelector('.perfume-stage__bg-type');
  if (bgTypeWrap && bottleFrame) {
    const introTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    introTl
      .from(bgTypeWrap, {
        scale: 0.94,
        opacity: 0,
        duration: 1.0,
        clearProps: 'transform,opacity',
      })
      .from(
        bottleFrame,
        {
          y: 36,
          scale: 0.9,
          opacity: 0,
          duration: 1.1,
          clearProps: 'opacity',
        },
        '-=0.85'
      )
      .from(
        '.stage-intro',
        {
          y: 24,
          opacity: 0,
          duration: 0.85,
          stagger: 0.1,
          clearProps: 'transform,opacity',
        },
        '-=0.75'
      );
  }

  // Flotación continua elegante del perfume
  if (bottleFrame) {
    gsap.to(bottleFrame, {
      y: -14,
      duration: 3.1,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }

  // Inclinación 3D interactiva al mover el mouse sobre la escena de Perfumería
  if (perfumeStagePin && bottleOrbit && bottleImg) {
    const tiltX = gsap.quickTo(bottleOrbit, 'rotationX', { duration: 0.55, ease: 'power3.out' });
    const tiltY = gsap.quickTo(bottleOrbit, 'rotationY', { duration: 0.55, ease: 'power3.out' });
    const imgShiftX = gsap.quickTo(bottleImg, 'x', { duration: 0.6, ease: 'power3.out' });
    const imgShiftY = gsap.quickTo(bottleImg, 'y', { duration: 0.6, ease: 'power3.out' });

    perfumeStagePin.addEventListener('pointermove', (e) => {
      const rect = perfumeStagePin.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      tiltY(nx * 16);
      tiltX(-ny * 12);
      imgShiftX(nx * -10);
      imgShiftY(ny * -8);
    });

    perfumeStagePin.addEventListener('pointerleave', () => {
      tiltX(0);
      tiltY(0);
      imgShiftX(0);
      imgShiftY(0);
    });
  }

  // Coreografía vinculada al scroll en la apertura (Desktop)
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1025px)', () => {
    if (!perfumeStagePin || !bgWordTop) return;

    const stageScrollTl = gsap.timeline({
      scrollTrigger: {
        trigger: perfumeStagePin,
        start: 'top top',
        end: '+=85%',
        pin: true,
        scrub: 1,
        anticipatePin: 1,
      },
    });

    stageScrollTl
      .fromTo(
        bottleOrbit,
        { scale: 1, y: 0, z: 0, rotationZ: -10, rotationY: -6, rotationX: 4 },
        { scale: 1.24, y: -14, z: 75, rotationZ: 2, rotationY: 16, rotationX: -6, ease: 'none', duration: 1 },
        0
      )
      .fromTo(bottleImg, { scale: 1 }, { scale: 1.12, ease: 'none', duration: 1 }, 0);

    if (bgWordTop && bgWordTop.dataset.renderedInWater !== 'true') {
      stageScrollTl.fromTo(
        bgWordTop,
        { scale: 1, opacity: 1, y: 0 },
        { scale: 0.85, opacity: 0, y: -24, ease: 'power2.in', duration: 1 },
        0
      );
    }
  });

  // =========================================================================
  // 5. CAMBIO DINÁMICO DE PALETA Y CONTRASTE DEL HEADER POR SECCIÓN
  // =========================================================================
  const themedSections = gsap.utils.toArray('[data-theme-bg]');
  const navLinks = document.querySelectorAll('.site-nav__link');

  function applyTheme(section) {
    const bg = section.dataset.themeBg;
    const text = section.dataset.themeText;
    const accent = section.dataset.themeAccent;
    const isDark = section.dataset.themeDark === 'true';

    if (bg) document.documentElement.style.setProperty('--theme-bg', bg);
    if (text) document.documentElement.style.setProperty('--theme-text', text);
    if (accent) document.documentElement.style.setProperty('--theme-accent', accent);
    header?.classList.toggle('is-dark', isDark);

    const activeId = section.getAttribute('id');
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${activeId}`);
    });
  }

  themedSections.forEach((section) => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 45%',
      end: 'bottom 45%',
      onEnter: () => applyTheme(section),
      onEnterBack: () => applyTheme(section),
    });
  });

  // =========================================================================
  // 6. CINTAS EDITORIALES CINÉTICAS ENTRE SECCIONES
  // =========================================================================
  gsap.utils.toArray('[data-ribbon-track]').forEach((track, idx) => {
    const direction = idx % 2 === 0 ? -1 : 1;
    gsap.fromTo(
      track,
      { xPercent: direction === -1 ? 0 : -14 },
      {
        xPercent: direction === -1 ? -14 : 0,
        ease: 'none',
        scrollTrigger: {
          trigger: track.parentElement,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.7,
        },
      }
    );
  });

  // =========================================================================
  // 7. APARICIÓN INDEPENDIENTE POR TARJETA AL LLEGAR A PANTALLA (ScrollTrigger.batch)
  // =========================================================================
  const headers = gsap.utils.toArray('.category-section__header');
  headers.forEach((headerEl) => {
    gsap.from(headerEl, {
      y: 30,
      opacity: 0,
      duration: 0.4,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: headerEl,
        start: 'top 92%',
        once: true,
      },
    });
  });

  const allCards = gsap.utils.toArray('.product-card');
  if (allCards.length) {
    gsap.set(allCards, { y: 46, opacity: 0 });
    ScrollTrigger.batch(allCards, {
      start: 'top 92%',
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          y: 0,
          opacity: 1,
          duration: 0.44,
          stagger: 0.06,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      },
    });
  }

  return {
    scrollTo(target) {
      if (lenis) {
        lenis.scrollTo(target, { offset: -64 });
      } else {
        document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    destroy() {
      lenis?.destroy();
      sidebarLenis?.destroy();
      ScrollTrigger.getAll().forEach((st) => st.kill());
    },
  };
}
