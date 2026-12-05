/**
 * TRANSICIÓN CINEMATOGRÁFICA SPA ENTRE PORTADA Y CATÁLOGO — YANIS5D
 * - Al ir al Catálogo: espera a que cargue detrás (mín. 1s o hasta que esté listo),
 *   encoge la portada como una lámina y la desliza hacia abajo hasta desaparecer.
 * - Al volver atrás: la portada sube desde abajo pequeña y luego se agranda hasta 100%.
 */

function waitForImages(container, timeoutMs = 4500) {
  const imgs = [...container.querySelectorAll('img')].slice(0, 6);
  if (!imgs.length) return Promise.resolve();

  const imgPromises = imgs.map((img) => {
    if (img.complete) return Promise.resolve();
    return new Promise((res) => {
      img.addEventListener('load', res, { once: true });
      img.addEventListener('error', res, { once: true });
    });
  });

  const timeout = new Promise((res) => setTimeout(res, timeoutMs));
  return Promise.race([Promise.all(imgPromises), timeout]);
}

function delay(ms) {
  return new Promise((res) => setTimeout(res, ms));
}

export function initPageTransitions({ onBeforeSwap, onMountPage }) {
  const gsap = window.gsap;
  if (!gsap) return;

  let isTransitioning = false;

  async function navigateTo(url, isBack = false) {
    if (isTransitioning) return;
    isTransitioning = true;

    const targetUrl = new URL(url, window.location.href);
    const minWait = delay(950);

    try {
      const res = await fetch(targetUrl.pathname + targetUrl.search);
      if (!res.ok) {
        window.location.href = targetUrl.href;
        return;
      }
      const htmlText = await res.text();
      const parser = new DOMParser();
      const nextDoc = parser.parseFromString(htmlText, 'text/html');

      const nextBodyClass = nextDoc.body.className;
      const nextHeader = nextDoc.getElementById('siteHeader');
      const nextMain = nextDoc.getElementById('mainContent');
      const nextFooter = nextDoc.querySelector('.site-footer');
      const nextModals = [...nextDoc.querySelectorAll('.modal-overlay')];

      if (!nextMain) {
        window.location.href = targetUrl.href;
        return;
      }

      // Congelar la vista actual en un overlay fijo como si fuera una captura de pantalla
      const snapshotLayer = document.createElement('div');
      snapshotLayer.className = 'page-transition-layer';
      const currentHeader = document.getElementById('siteHeader');
      const currentMain = document.getElementById('mainContent');
      const currentWater = document.getElementById('waterRippleCanvas');

      // Capturar imagen del canvas WebGL si existe antes de mover el DOM
      let waterSnapImg = null;
      if (currentWater) {
        try {
          const dataUrl = currentWater.toDataURL('image/png');
          waterSnapImg = document.createElement('img');
          waterSnapImg.src = dataUrl;
          waterSnapImg.className = 'page-transition-water-snap';
        } catch {
          // Ignorar si tainted
        }
      }

      if (currentHeader) snapshotLayer.appendChild(currentHeader.cloneNode(true));
      if (currentMain) {
        const clonedMain = currentMain.cloneNode(true);
        if (waterSnapImg) {
          const clonedCanvas = clonedMain.querySelector('#waterRippleCanvas');
          clonedCanvas?.replaceWith(waterSnapImg);
        }
        snapshotLayer.appendChild(clonedMain);
      }

      // Limpiar instancias previas de GSAP/Lenis/Three antes de montar la siguiente vista
      onBeforeSwap?.();

      // Actualizar URL, título y clases del body
      if (targetUrl.href !== window.location.href) {
        window.history.pushState({}, '', targetUrl.pathname + targetUrl.search + targetUrl.hash);
      }
      document.title = nextDoc.title;
      document.body.className = nextBodyClass;

      // Reemplazar header, main, footer y modales con la nueva página detrás
      if (currentHeader && nextHeader) currentHeader.replaceWith(nextHeader);
      if (currentMain && nextMain) currentMain.replaceWith(nextMain);

      const currentFooter = document.querySelector('.site-footer');
      if (currentFooter && nextFooter) {
        currentFooter.replaceWith(nextFooter);
      } else if (!currentFooter && nextFooter) {
        nextMain.insertAdjacentElement('afterend', nextFooter);
      } else if (currentFooter && !nextFooter) {
        currentFooter.remove();
      }

      // Sincronizar modales (como #productModal y #ceoProductModal en catalogo.html)
      document.querySelectorAll('.modal-overlay').forEach((m) => m.remove());
      const cartBackdrop = document.getElementById('cartBackdrop');
      nextModals.forEach((m) => {
        if (cartBackdrop) {
          document.body.insertBefore(m, cartBackdrop);
        } else {
          document.body.appendChild(m);
        }
      });

      window.scrollTo(0, 0);

      // Montar lógica de la nueva página (catálogo, filtros, animaciones, etc.) detrás
      await onMountPage?.();

      // Esperar mínimo ~1s Y a que las primeras imágenes de atrás estén listas
      await Promise.all([minWait, waitForImages(document.getElementById('mainContent'))]);

      document.body.appendChild(snapshotLayer);

      if (!isBack) {
        // PORTADA -> CATÁLOGO: encoge la pantalla actual y luego baja hasta desaparecer
        const tl = gsap.timeline({
          onComplete: () => {
            snapshotLayer.remove();
            isTransitioning = false;
            window.ScrollTrigger?.refresh();
          },
        });
        tl.to(snapshotLayer, {
          scale: 0.72,
          borderRadius: '28px',
          boxShadow: '0 34px 80px rgba(31, 20, 23, 0.35)',
          duration: 0.45,
          ease: 'power2.inOut',
        }).to(snapshotLayer, {
          y: '112vh',
          duration: 0.55,
          ease: 'power3.in',
        });
      } else {
        // CATÁLOGO -> PORTADA (ATRÁS): la nueva portada sale desde abajo pequeña y luego se agranda
        snapshotLayer.remove();
        const incomingStage = document.getElementById('mainContent');
        if (incomingStage) {
          gsap.set(incomingStage, {
            position: 'relative',
            zIndex: 450,
            y: '100vh',
            scale: 0.72,
            borderRadius: '28px',
            overflow: 'hidden',
          });
          const tl = gsap.timeline({
            onComplete: () => {
              gsap.set(incomingStage, { clearProps: 'all' });
              isTransitioning = false;
              window.ScrollTrigger?.refresh();
            },
          });
          tl.to(incomingStage, {
            y: 0,
            duration: 0.55,
            ease: 'power3.out',
          }).to(incomingStage, {
            scale: 1,
            borderRadius: '0px',
            duration: 0.45,
            ease: 'power2.inOut',
          });
        } else {
          isTransitioning = false;
        }
      }
    } catch {
      window.location.href = targetUrl.href;
    }
  }

  // Interceptar clics en enlaces internos entre index.html y catalogo.html
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:')) return;

    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return;

    // Si vamos al mismo archivo con hash, dejar scroll normal
    if (url.pathname === window.location.pathname && url.hash) return;

    e.preventDefault();
    const isBack = link.classList.contains('back-arrow') || url.pathname.endsWith('index.html') || url.pathname === '/';
    navigateTo(url.href, isBack);
  });

  window.addEventListener('popstate', () => {
    const isBack = window.location.pathname.endsWith('index.html') || window.location.pathname === '/';
    navigateTo(window.location.href, isBack);
  });
}
