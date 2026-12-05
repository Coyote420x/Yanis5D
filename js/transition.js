/**
 * TRANSICIÓN CINEMATOGRÁFICA SPA OPTIMIZADA ENTRE PORTADA Y CATÁLOGO — YANIS5D
 * - Precarga en segundo plano (prefetch) del documento destino y manifiesto de marcas.
 * - Congela la pantalla actual antes de cambiar el DOM (cero parpadeos).
 * - Espera rápida (~260ms mínimo o hasta que las imágenes clave estén listas) para máxima fluidez.
 */

const htmlCache = new Map();

async function fetchPageHtml(pathnameAndSearch) {
  if (htmlCache.has(pathnameAndSearch)) {
    return htmlCache.get(pathnameAndSearch);
  }
  const res = await fetch(pathnameAndSearch);
  if (!res.ok) return null;
  const text = await res.text();
  htmlCache.set(pathnameAndSearch, text);
  return text;
}

function prefetchOppositePage() {
  const isCatalog = window.location.pathname.includes('catalogo');
  const nextPath = isCatalog ? 'index.html' : 'catalogo.html';
  const url = new URL(nextPath, window.location.href);
  const key = url.pathname + url.search;
  if (!htmlCache.has(key)) {
    fetchPageHtml(key).catch(() => {});
  }
  if (!isCatalog) {
    fetch('js/data/marcas-manifest.json').catch(() => {});
  }
}

function waitForImages(container, timeoutMs = 1800) {
  if (!container) return Promise.resolve();
  const imgs = [...container.querySelectorAll('img')].slice(0, 3);
  if (!imgs.length) return Promise.resolve();

  const imgPromises = imgs.map((img) => {
    if (img.complete && img.naturalWidth > 0) return Promise.resolve();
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

  // Precargar la vista contraria apenas la página actual esté tranquila
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(prefetchOppositePage, { timeout: 1200 });
  } else {
    setTimeout(prefetchOppositePage, 650);
  }

  function stripIds(root) {
    root.removeAttribute?.('id');
    root.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
  }

  function nextFrames(n = 2) {
    return new Promise((res) => {
      const step = (i) => (i <= 0 ? res() : requestAnimationFrame(() => step(i - 1)));
      step(n);
    });
  }

  async function navigateTo(url, isBack = false) {
    if (isTransitioning) return;
    isTransitioning = true;

    const targetUrl = new URL(url, window.location.href);
    const savedScrollY = window.scrollY || window.pageYOffset || 0;
    const minWait = delay(260);
    const SHADOW = '0 34px 90px rgba(31, 20, 23, 0.42)';
    let snapshotLayer = null;
    let incomingLayer = null;

    try {
      // 1. CONGELAR LA PANTALLA ACTUAL ANTES DE TOCAR NADA
      snapshotLayer = document.createElement('div');
      snapshotLayer.className = 'page-transition-layer' + (isBack ? ' page-transition-layer--behind' : '');
      const currentHeader = document.getElementById('siteHeader');
      const currentMain = document.getElementById('mainContent');
      const currentWater = document.getElementById('waterRippleCanvas');

      let waterSnapImg = null;
      if (currentWater) {
        try {
          waterSnapImg = document.createElement('img');
          waterSnapImg.src = currentWater.toDataURL('image/png');
          waterSnapImg.className = 'page-transition-water-snap';
        } catch {
          waterSnapImg = null;
        }
      }

      if (currentMain) {
        const liveCards = [...currentMain.querySelectorAll('.showcase-card')];
        const liveTops = liveCards.map((c) => c.getBoundingClientRect().top);
        const liveFxData = liveCards.map((c) => {
          const fxCanvas = c.querySelector('.showcase-fx-canvas');
          if (!fxCanvas) return null;
          try {
            return fxCanvas.toDataURL('image/png');
          } catch {
            return null;
          }
        });

        const clonedMain = currentMain.cloneNode(true);
        if (waterSnapImg) {
          clonedMain.querySelector('#waterRippleCanvas')?.replaceWith(waterSnapImg);
        }
        if (liveCards.length) {
          const clonedStack = clonedMain.querySelector('.showcase-stack');
          if (clonedStack) {
            const clonedCards = [...clonedMain.querySelectorAll('.showcase-card')];
            clonedStack.innerHTML = '';
            clonedStack.style.position = 'relative';
            clonedStack.style.height = '100vh';
            clonedStack.style.overflow = 'hidden';
            clonedCards.forEach((c, idx) => {
              if (liveFxData[idx]) {
                const fxImg = document.createElement('img');
                fxImg.src = liveFxData[idx];
                fxImg.className = 'showcase-fx-canvas';
                c.querySelector('.showcase-fx-canvas')?.replaceWith(fxImg);
              }
              c.style.position = 'absolute';
              c.style.top = `${liveTops[idx]}px`;
              c.style.left = '0';
              c.style.width = '100%';
              c.style.height = '100vh';
              c.style.zIndex = String(idx + 1);
              clonedStack.appendChild(c);
            });
          }
        } else if (savedScrollY > 0) {
          clonedMain.style.transform = `translateY(-${savedScrollY}px)`;
        }
        stripIds(clonedMain);
        snapshotLayer.appendChild(clonedMain);
      }

      if (currentHeader) {
        const clonedHeader = currentHeader.cloneNode(true);
        stripIds(clonedHeader);
        snapshotLayer.appendChild(clonedHeader);
      }

      document.body.appendChild(snapshotLayer);
      await nextFrames(2);

      // 2. Obtener HTML (instantáneo desde caché si ya se precargó)
      const htmlText = await fetchPageHtml(targetUrl.pathname + targetUrl.search);
      if (!htmlText) {
        window.location.href = targetUrl.href;
        return;
      }
      const nextDoc = new DOMParser().parseFromString(htmlText, 'text/html');
      const nextHeader = nextDoc.getElementById('siteHeader');
      const nextMain = nextDoc.getElementById('mainContent');
      const nextFooter = nextDoc.querySelector('.site-footer');
      const nextModals = [...nextDoc.querySelectorAll('.modal-overlay')];

      if (!nextMain) {
        window.location.href = targetUrl.href;
        return;
      }

      onBeforeSwap?.();

      if (targetUrl.href !== window.location.href) {
        window.history.pushState({}, '', targetUrl.pathname + targetUrl.search + targetUrl.hash);
      }
      document.title = nextDoc.title;
      document.body.className = nextDoc.body.className;

      const currentFooter = document.querySelector('.site-footer');
      document.querySelectorAll('.modal-overlay').forEach((m) => m.remove());
      const cartBackdrop = document.getElementById('cartBackdrop');
      nextModals.forEach((m) => document.body.insertBefore(m, cartBackdrop || null));

      if (!isBack) {
        if (currentHeader && nextHeader) currentHeader.replaceWith(nextHeader);
        if (currentMain) currentMain.replaceWith(nextMain);
        if (currentFooter && nextFooter) currentFooter.replaceWith(nextFooter);
        else if (!currentFooter && nextFooter) nextMain.insertAdjacentElement('afterend', nextFooter);
        else if (currentFooter && !nextFooter) currentFooter.remove();

        window.scrollTo(0, 0);
        await onMountPage?.();
        await Promise.all([minWait, waitForImages(document.getElementById('mainContent'))]);

        gsap
          .timeline({
            onComplete: () => {
              snapshotLayer.remove();
              isTransitioning = false;
              window.ScrollTrigger?.refresh();
            },
          })
          .to(snapshotLayer, {
            scale: 0.42,
            borderRadius: '32px',
            boxShadow: SHADOW,
            duration: 0.42,
            ease: 'power2.inOut',
          })
          .to(snapshotLayer, { y: '115vh', duration: 0.46, ease: 'power3.in' });
      } else {
        incomingLayer = document.createElement('div');
        incomingLayer.className = 'page-transition-incoming';
        gsap.set(incomingLayer, { y: '115vh', scale: 0.42, borderRadius: '32px', boxShadow: SHADOW });

        currentHeader?.remove();
        currentMain?.remove();
        currentFooter?.remove();
        if (nextHeader) incomingLayer.appendChild(nextHeader);
        incomingLayer.appendChild(nextMain);
        document.body.appendChild(incomingLayer);

        window.scrollTo(0, 0);
        await onMountPage?.();
        await Promise.all([minWait, waitForImages(nextMain)]);

        const layer = incomingLayer;
        gsap
          .timeline({
            onComplete: () => {
              if (nextHeader) document.body.insertBefore(nextHeader, layer);
              document.body.insertBefore(nextMain, layer);
              if (nextFooter) nextMain.insertAdjacentElement('afterend', nextFooter);
              layer.remove();
              snapshotLayer.remove();
              isTransitioning = false;
              window.dispatchEvent(new Event('resize'));
              window.ScrollTrigger?.refresh();
            },
          })
          .to(layer, { y: 0, duration: 0.46, ease: 'power3.out' })
          .to(layer, {
            scale: 1,
            borderRadius: '0px',
            boxShadow: '0 0 0 rgba(0,0,0,0)',
            duration: 0.42,
            ease: 'power2.inOut',
          });
      }
    } catch {
      snapshotLayer?.remove();
      incomingLayer?.remove();
      window.location.href = targetUrl.href;
    }
  }

  // Precargar al pasar el mouse sobre cualquier enlace interno
  document.addEventListener(
    'pointerenter',
    (e) => {
      const link = e.target?.closest?.('a[href]');
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:')) return;
      const url = new URL(href, window.location.href);
      if (url.origin === window.location.origin && url.pathname !== window.location.pathname) {
        fetchPageHtml(url.pathname + url.search).catch(() => {});
      }
    },
    true
  );

  // Interceptar clics en enlaces internos entre index.html y catalogo.html
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:')) return;

    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return;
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
