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

  // Coreografía unificada de 2 fases en las 5 cartas de presentación:
  // Fase 1 (0 -> 85svh): zoom + rotación 3D del producto y desaparición de las letras de fondo
  // Fase 2 (85svh -> 185svh): la carta queda fija y la siguiente se sobrepone desde abajo
  const showcaseSlots = gsap.utils.toArray('.showcase-slot[data-slot-index]');
  const footerSlot = document.querySelector('.showcase-slot--footer');
  const showcaseCards = gsap.utils.toArray('.showcase-card');
  const showcaseRail = document.getElementById('showcaseRail');
  const railDots = [...document.querySelectorAll('.showcase-rail__dot')];

  showcaseSlots.forEach((slot, idx) => {
    const card = slot.querySelector('.showcase-card');
    if (!card) return;

    const floatFrame = card.querySelector('.showcase-hero-frame');
    const orbit = card.querySelector('.showcase-hero-orbit');
    const heroImg = card.querySelector('.bottle-frame__img');
    const bgWord = card.querySelector('.bg-word');
    const innerViewport = card.querySelector('.showcase-card__viewport');

    // Flotación continua elegante
    if (floatFrame) {
      gsap.to(floatFrame, {
        y: -12,
        duration: 3.0 + idx * 0.22,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }

    // Inclinación 3D interactiva al mover el mouse (sin chocar con el zoom del scroll)
    if (floatFrame && heroImg) {
      const tiltX = gsap.quickTo(floatFrame, 'rotationX', { duration: 0.55, ease: 'power3.out' });
      const tiltY = gsap.quickTo(floatFrame, 'rotationY', { duration: 0.55, ease: 'power3.out' });
      const imgShiftX = gsap.quickTo(heroImg, 'x', { duration: 0.6, ease: 'power3.out' });
      const imgShiftY = gsap.quickTo(heroImg, 'y', { duration: 0.6, ease: 'power3.out' });

      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        tiltY(nx * 14);
        tiltX(-ny * 10);
        imgShiftX(nx * -9);
        imgShiftY(ny * -7);
      });

      card.addEventListener('pointerleave', () => {
        tiltX(0);
        tiltY(0);
        imgShiftX(0);
        imgShiftY(0);
      });
    }

    // FASE 1: Zoom al modelo + desaparición de las letras ANTES de que entre la siguiente carta
    if (orbit && heroImg) {
      const isTilted =
        !orbit.classList.contains('showcase-hero-orbit--straight') &&
        !orbit.classList.contains('showcase-hero-orbit--wide');
      const startRotZ = isTilted ? -10 : 0;
      const endRotZ = isTilted ? 2 : 4;

      const phase1Tl = gsap.timeline({
        scrollTrigger: {
          trigger: slot,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * 0.85)}`,
          scrub: 0.9,
          invalidateOnRefresh: true,
        },
      });

      phase1Tl
        .fromTo(
          orbit,
          { scale: 1, y: 0, z: 0, rotationZ: startRotZ, rotationY: -6, rotationX: 4 },
          { scale: 1.16, y: -10, z: 55, rotationZ: endRotZ, rotationY: 14, rotationX: -5, ease: 'none', duration: 1 },
          0
        )
        .fromTo(heroImg, { scale: 1 }, { scale: 1.06, ease: 'none', duration: 1 }, 0);

      if (bgWord && bgWord.dataset.renderedInWater !== 'true') {
        phase1Tl.fromTo(
          bgWord,
          { scale: 1, opacity: 1, y: 0 },
          { scale: 0.84, opacity: 0, y: -24, ease: 'power2.in', duration: 1 },
          0
        );
      }
    }

    // FASE 2: Profundidad sutil mientras la siguiente carta (o el cierre negro) entra desde abajo
    const nextSlot = showcaseSlots[idx + 1] || footerSlot;
    if (nextSlot && innerViewport) {
      gsap.to(innerViewport, {
        scale: 0.93,
        opacity: 0.68,
        ease: 'none',
        scrollTrigger: {
          trigger: nextSlot,
          start: 'top bottom',
          end: 'top top',
          scrub: true,
        },
      });
    }
  });

  // Navegación del indicador lateral 01–05 y sincronización de tema por slot
  if (showcaseSlots.length && railDots.length) {
    const setActiveRail = (activeIdx) => {
      railDots.forEach((dot, i) => dot.classList.toggle('is-active', i === activeIdx));
      const isDark = showcaseCards[activeIdx]?.dataset.themeDark === 'true';
      showcaseRail?.classList.toggle('is-dark', isDark);
    };

    showcaseSlots.forEach((slot, idx) => {
      ScrollTrigger.create({
        trigger: slot,
        start: 'top 55%',
        end: () => `+=${Math.round(window.innerHeight * 1.85)}`,
        onEnter: () => setActiveRail(idx),
        onEnterBack: () => setActiveRail(idx),
        invalidateOnRefresh: true,
      });
    });

    railDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.dataset.cardTarget || 0);
        const targetSlot = showcaseSlots[idx];
        const targetY = targetSlot ? targetSlot.offsetTop : idx * window.innerHeight * 1.85;
        if (lenis) {
          lenis.scrollTo(targetY, { duration: 1.05 });
        } else {
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        }
      });
    });
  }

  // =========================================================================
  // 5. CAMBIO DINÁMICO DE PALETA Y CONTRASTE DEL HEADER POR SECCIÓN
  // =========================================================================
  const themedSections = gsap.utils.toArray('[data-theme-bg]');
  const navLinks = document.querySelectorAll('.site-nav__link');

  function applyTheme(section) {
    if (!section) return;
    const bg = section.dataset.themeBg;
    const text = section.dataset.themeText;
    const accent = section.dataset.themeAccent;
    const pillBg = section.dataset.themePillBg;
    const pillBorder = section.dataset.themePillBorder;
    const isDark = section.dataset.themeDark === 'true';

    if (bg) document.documentElement.style.setProperty('--theme-bg', bg);
    if (text) document.documentElement.style.setProperty('--theme-text', text);
    if (accent) document.documentElement.style.setProperty('--theme-accent', accent);
    if (pillBg) document.documentElement.style.setProperty('--pill-bg', pillBg);
    if (pillBorder) document.documentElement.style.setProperty('--pill-border', pillBorder);
    header?.classList.toggle('is-dark', isDark);

    const activeId = section.getAttribute('id');
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${activeId}`);
    });
  }

  if (themedSections.length) {
    applyTheme(themedSections[0]);
  }

  themedSections.forEach((section) => {
    const slot = section.closest('.showcase-slot');
    ScrollTrigger.create({
      trigger: slot || section,
      start: 'top 45%',
      end: slot ? () => `+=${Math.round(window.innerHeight * 1.85)}` : 'bottom 45%',
      onEnter: () => applyTheme(section),
      onEnterBack: () => applyTheme(section),
      invalidateOnRefresh: true,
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
