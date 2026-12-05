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

  // 1. Scroll suave con Lenis sincronizado con GSAP ticker
  let lenis = null;
  if (Lenis) {
    lenis = new Lenis({
      autoRaf: false,
      duration: 1.15,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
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
        bgWordTop,
        { scale: 1, opacity: 1, y: 0 },
        { scale: 0.85, opacity: 0, y: -24, ease: 'power2.in', duration: 1 },
        0
      )
      .fromTo(
        bottleOrbit,
        { scale: 1, y: 0, z: 0, rotationZ: -10, rotationY: -6, rotationX: 4 },
        { scale: 1.24, y: -14, z: 75, rotationZ: 2, rotationY: 16, rotationX: -6, ease: 'none', duration: 1 },
        0
      )
      .fromTo(bottleImg, { scale: 1 }, { scale: 1.12, ease: 'none', duration: 1 }, 0);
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
  // 7. TRANSICIONES 3D EN PROFUNDIDAD (EJE Z + INCLINACIÓN) POR SECCIÓN
  // =========================================================================
  const perfumeriaCards = document.querySelectorAll('#perfumeriaGrid .product-card');
  if (perfumeriaCards.length) {
    gsap.from(perfumeriaCards, {
      z: -160,
      y: 65,
      rotationX: 14,
      opacity: 0,
      stagger: 0.12,
      duration: 0.95,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: '#perfumeria-coleccion',
        start: 'top 82%',
        once: true,
      },
    });
  }

  const categorySections = gsap.utils.toArray('.category-section');

  categorySections.forEach((section) => {
    const transitionType = section.dataset.transition;
    const headerEl = section.querySelector('.category-section__header');
    const cards = section.querySelectorAll('.product-card');

    if (headerEl) {
      gsap.from(headerEl, {
        y: 44,
        z: -90,
        rotationX: 12,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 86%',
          once: true,
        },
      });
    }

    // Inclinación 3D de salida cuando la sección sube hacia el borde superior
    if (transitionType !== 'horizontal') {
      gsap.to(section, {
        rotationX: -6,
        scale: 0.96,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'bottom 55%',
          end: 'bottom top',
          scrub: 0.7,
        },
      });
    }

    // 01. Perfumería: Tarjetas emergiendo desde el eje Z al abrir catálogo
    if (transitionType === 'curtain') {
      gsap.from(cards, {
        z: -160,
        y: 55,
        rotationX: 14,
        opacity: 0,
        stagger: 0.12,
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 88%',
          once: true,
        },
      });
    }

    // 02. Belleza: Wipe suave + tarjetas emergiendo desde el eje Z
    if (transitionType === 'stagger') {
      gsap.fromTo(
        section,
        { clipPath: 'inset(5% 3% 0% 3% round 28px)', rotationX: 7, scale: 0.96 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          rotationX: 0,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 95%',
            end: 'top 35%',
            scrub: 0.7,
          },
        }
      );

      gsap.from(cards, {
        z: -180,
        y: 65,
        rotationX: 16,
        rotationY: (i) => (i % 2 === 0 ? -8 : 8),
        scale: 0.92,
        opacity: 0,
        stagger: 0.14,
        duration: 0.95,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 82%',
          once: true,
        },
      });
    }

    // 03. Hogar: Galería horizontal fijada (pin) con ligera inclinación 3D
    if (transitionType === 'horizontal') {
      const track = section.querySelector('[data-horizontal-track]');
      if (track) {
        mm.add('(min-width: 769px)', () => {
          const getDistance = () => Math.max(0, track.scrollWidth - track.parentElement.clientWidth);

          gsap.to(track, {
            x: () => -getDistance(),
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 8%',
              end: () => `+=${getDistance() + 260}`,
              pin: true,
              scrub: 1,
              invalidateOnRefresh: true,
              anticipatePin: 1,
            },
          });
        });
      }
    }

    // 04. Ropa: Lámina editorial 3D ascendente desde el fondo
    if (transitionType === 'stack') {
      gsap.from(section, {
        y: 55,
        z: -120,
        rotationX: 9,
        scale: 0.95,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top 95%',
          end: 'top 38%',
          scrub: 0.7,
        },
      });

      gsap.from(cards, {
        z: -170,
        y: 60,
        rotationX: 15,
        rotationY: (i) => (i % 2 === 0 ? 7 : -7),
        opacity: 0,
        stagger: 0.14,
        duration: 0.95,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 82%',
          once: true,
        },
      });
    }

    // 05. Calzado: Cierre dramático 3D en Bronce Rosado Oscuro
    if (transitionType === 'contrast') {
      gsap.fromTo(
        section,
        { clipPath: 'inset(7% 3% 0% 3% round 38px 38px 0 0)', rotationX: 8, scale: 0.96 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          rotationX: 0,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 95%',
            end: 'top 32%',
            scrub: 0.7,
          },
        }
      );

      gsap.from(cards, {
        z: -180,
        y: 60,
        rotationX: 16,
        opacity: 0,
        stagger: 0.14,
        duration: 0.95,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 82%',
          once: true,
        },
      });
    }
  });

  return {
    scrollTo(target) {
      if (lenis) {
        lenis.scrollTo(target, { offset: -64 });
      } else {
        document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
      }
    },
  };
}
