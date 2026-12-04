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
  // 4. APERTURA EDITORIAL PRO: CARTIER LA PANTHÈRE (01 PERFUMERÍA)
  // =========================================================================
  const bottleFrame = document.getElementById('bottleFrame');
  const bottleOrbit = document.getElementById('bottleOrbit');
  const bottleImg = document.getElementById('bottleImg');
  const bottleShadow = document.getElementById('bottleShadow');
  const perfumeGlow = document.getElementById('perfumeGlow');
  const bgWordTop = document.getElementById('bgWordTop');
  const bgWordBottom = document.getElementById('bgWordBottom');
  const perfumeStagePin = document.getElementById('perfumeStagePin');
  const stageScrollCue = document.getElementById('stageScrollCue');

  // Entrada limpia al cargar la página
  const introTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  introTl
    .from('.stage-intro', {
      y: 28,
      opacity: 0,
      duration: 0.9,
      stagger: 0.08,
      clearProps: 'transform,opacity',
    })
    .from(
      bottleFrame,
      {
        y: 40,
        scale: 0.9,
        opacity: 0,
        duration: 1.1,
        clearProps: 'opacity',
      },
      '-=0.75'
    )
    .from(
      '.bottle-ring',
      {
        scale: 0.82,
        opacity: 0,
        duration: 1.1,
        stagger: 0.12,
      },
      '-=0.85'
    );

  // Flotación continua elegante del perfume + rotación lenta de anillos
  if (bottleFrame) {
    gsap.to(bottleFrame, {
      y: -14,
      duration: 3.1,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }

  if (bottleShadow) {
    gsap.to(bottleShadow, {
      scaleX: 0.86,
      opacity: 0.5,
      duration: 3.1,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }

  gsap.to('.bottle-ring--outer', {
    rotation: 360,
    duration: 46,
    repeat: -1,
    ease: 'none',
  });

  gsap.to('.bottle-ring--inner', {
    rotation: -360,
    duration: 34,
    repeat: -1,
    ease: 'none',
  });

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
      imgShiftX(nx * -12);
      imgShiftY(ny * -10);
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
    if (!perfumeStagePin) return;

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
      .to(bgWordTop, { xPercent: -16, ease: 'none' }, 0)
      .to(bgWordBottom, { xPercent: 16, ease: 'none' }, 0)
      .to(bottleOrbit, { scale: 1.09, y: -18, rotationZ: -2.5, ease: 'none' }, 0)
      .to(bottleImg, { scale: 1.12, ease: 'none' }, 0)
      .to(perfumeGlow, { scale: 1.35, opacity: 0.9, ease: 'none' }, 0)
      .to(stageScrollCue, { opacity: 0, y: 12, ease: 'none' }, 0);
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
  // 7. TRANSICIONES ESPECTACULARES POR SECCIÓN
  // =========================================================================
  const categorySections = gsap.utils.toArray('.category-section');

  categorySections.forEach((section) => {
    const transitionType = section.dataset.transition;
    const headerEl = section.querySelector('.category-section__header');
    const cards = section.querySelectorAll('.product-card');

    if (headerEl) {
      gsap.from(headerEl, {
        y: 36,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 86%',
          once: true,
        },
      });
    }

    // 02. Belleza: Wipe suave tipo cortina + tarjetas escalonadas
    if (transitionType === 'stagger') {
      gsap.fromTo(
        section,
        { clipPath: 'inset(5% 3% 0% 3% round 28px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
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
        y: 52,
        scale: 0.95,
        opacity: 0,
        stagger: 0.12,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 82%',
          once: true,
        },
      });
    }

    // 03. Hogar: Galería horizontal fijada (pin) controlada por scroll vertical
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

    // 04. Ropa: Lámina editorial ascendente con escala y revelado
    if (transitionType === 'stack') {
      gsap.from(section, {
        y: 46,
        scale: 0.97,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top 95%',
          end: 'top 38%',
          scrub: 0.7,
        },
      });

      gsap.from(cards, {
        y: 54,
        opacity: 0,
        stagger: 0.12,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: section,
          start: 'top 82%',
          once: true,
        },
      });
    }

    // 05. Calzado: Cierre dramático en Bronce Rosado Oscuro con cortina curva
    if (transitionType === 'contrast') {
      gsap.fromTo(
        section,
        { clipPath: 'inset(7% 3% 0% 3% round 38px 38px 0 0)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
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
        y: 50,
        opacity: 0,
        stagger: 0.12,
        duration: 0.85,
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
