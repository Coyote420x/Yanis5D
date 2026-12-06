/**
 * TRANSICIÓN CINEMATOGRÁFICA SPA CON VELO BLUR + BARRA DE CARGA — YANIS5D
 * - Al hacer clic: congela la vista actual y muestra un blur sutil con "Cargando" + barra indeterminada.
 * - Monta la sección destino detrás (incluso haciendo scroll directo al #hash destino).
 * - Cuando está listo, retira el blur y ejecuta la animación de encoger y bajar (o subir y expandir).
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

function waitForImages(container, timeoutMs = 1600) {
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

function createLoaderVeil() {
  const veil = document.createElement('div');
  veil.className = 'page-loader-veil';
  veil.innerHTML = `
    <div class="page-loader-box" role="status" aria-live="polite">
      <span class="page-loader-label">Cargando</span>
      <div class="page-loader-track">
        <div class="page-loader-bar"></div>
      </div>
    </div>
  `;
  return veil;
}

export function initPageTransitions({ onBeforeSwap, onMountPage }) {
  const gsap = window.gsap;
  if (!gsap) return;

  let isTransitioning = false;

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
    const minWait = delay(340);
    const SHADOW = '0 34px 90px rgba(31, 20, 23, 0.42)';
    let snapshotLayer = null;
    let incomingLayer = null;
    let loaderVeil = null;

    try {
      // 1. CONGELAR LA PANTALLA ACTUAL + MOSTRAR BLUR CON BARRA "CARGANDO"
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
        if (liveCards.length) {
          // Clonar SOLO las cartas visibles en el viewport (rápido y sin lag en móvil ni en cartas 2-5)
          const vh = window.innerHeight;
          const snapStack = document.createElement('div');
          snapStack.className = 'showcase-stack';
          snapStack.style.position = 'relative';
          snapStack.style.height = '100vh';
          snapStack.style.overflow = 'hidden';

          liveCards.forEach((liveCard, idx) => {
            const rect = liveCard.getBoundingClientRect();
            if (rect.bottom <= 0 || rect.top >= vh) return;

            const clonedCard = liveCard.cloneNode(true);
            if (idx === 0 && waterSnapImg) {
              clonedCard.querySelector('#waterRippleCanvas')?.replaceWith(waterSnapImg);
            }
            const liveFx = liveCard.querySelector('.showcase-fx-canvas');
            if (liveFx) {
              try {
                const fxImg = document.createElement('img');
                fxImg.src = liveFx.toDataURL('image/png');
                fxImg.className = 'showcase-fx-canvas';
                clonedCard.querySelector('.showcase-fx-canvas')?.replaceWith(fxImg);
              } catch {
                // Ignorar si no se puede leer
              }
            }

            clonedCard.style.position = 'absolute';
            clonedCard.style.top = `${Math.round(rect.top)}px`;
            clonedCard.style.left = '0';
            clonedCard.style.width = '100%';
            clonedCard.style.height = '100vh';
            clonedCard.style.zIndex = String(idx + 1);
            stripIds(clonedCard);
            snapStack.appendChild(clonedCard);
          });

          const snapMain = document.createElement('main');
          snapMain.appendChild(snapStack);
          snapshotLayer.appendChild(snapMain);
        } else {
          const clonedMain = currentMain.cloneNode(true);
          if (savedScrollY > 0) {
            clonedMain.style.transform = `translateY(-${savedScrollY}px)`;
          }
          stripIds(clonedMain);
          snapshotLayer.appendChild(clonedMain);
        }
      }

      if (currentHeader) {
        const clonedHeader = currentHeader.cloneNode(true);
        stripIds(clonedHeader);
        snapshotLayer.appendChild(clonedHeader);
      }

      loaderVeil = createLoaderVeil();
      document.body.appendChild(snapshotLayer);
      document.body.appendChild(loaderVeil);
      await nextFrames(2);
      loaderVeil.classList.add('is-visible');

      // 2. Obtener HTML destino (instantáneo si ya se precargó)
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
        let cleanPath = targetUrl.pathname;
        if (window.location.protocol.startsWith('http')) {
          if (cleanPath === '/' || cleanPath.endsWith('/index.html')) cleanPath = '/inicio';
          else if (cleanPath.endsWith('/catalogo.html')) cleanPath = '/catalogo';
        }
        window.history.pushState({}, '', cleanPath + targetUrl.search + targetUrl.hash);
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
        await onMountPage?.({ skipHashScroll: true });

        // Si había un #hash (ej. #belleza, #hogar, #ropa, #calzado), ubicarse ahí ANTES de revelar
        if (targetUrl.hash) {
          const anchor = document.querySelector(targetUrl.hash);
          if (anchor) {
            const top = Math.max(0, anchor.getBoundingClientRect().top + window.scrollY - 82);
            window.scrollTo(0, top);
            window.ScrollTrigger?.update();
          }
        }

        await Promise.all([minWait, waitForImages(document.getElementById('mainContent'))]);

        // Quitar blur + barra cargando suavemente y recién entonces encoger y bajar
        loaderVeil.classList.remove('is-visible');
        await delay(200);
        loaderVeil.remove();
        loaderVeil = null;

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
        await onMountPage?.({ skipHashScroll: true });
        await Promise.all([minWait, waitForImages(nextMain)]);

        loaderVeil.classList.remove('is-visible');
        await delay(200);
        loaderVeil.remove();
        loaderVeil = null;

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
      loaderVeil?.remove();
      snapshotLayer?.remove();
      incomingLayer?.remove();
      window.location.href = targetUrl.href;
    }
  }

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
