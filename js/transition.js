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
    const minWait = delay(1000);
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
          await waterSnapImg.decode().catch(() => {});
        } catch {
          waterSnapImg = null;
        }
      }

      if (currentMain) {
        const liveCards = [...currentMain.querySelectorAll('.showcase-card')];
        const liveTops = liveCards.map((c) => c.getBoundingClientRect().top);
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

      // 2. Descargar la nueva página
      const res = await fetch(targetUrl.pathname + targetUrl.search);
      if (!res.ok) {
        window.location.href = targetUrl.href;
        return;
      }
      const nextDoc = new DOMParser().parseFromString(await res.text(), 'text/html');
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

      // Retirar vista actual real (la lámina congelada la sigue mostrando)
      const currentFooter = document.querySelector('.site-footer');
      document.querySelectorAll('.modal-overlay').forEach((m) => m.remove());
      const cartBackdrop = document.getElementById('cartBackdrop');
      nextModals.forEach((m) => document.body.insertBefore(m, cartBackdrop || null));

      if (!isBack) {
        // PORTADA -> CATÁLOGO: la nueva página se monta detrás de la lámina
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
            duration: 0.5,
            ease: 'power2.inOut',
          })
          .to(snapshotLayer, { y: '115vh', duration: 0.55, ease: 'power3.in' });
      } else {
        // CATÁLOGO -> PORTADA: la portada carga fuera de pantalla, sube pequeña y se agranda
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
              // Sacar la portada de la lámina y dejarla como página normal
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
          .to(layer, { y: 0, duration: 0.55, ease: 'power3.out' })
          .to(layer, {
            scale: 1,
            borderRadius: '0px',
            boxShadow: '0 0 0 rgba(0,0,0,0)',
            duration: 0.5,
            ease: 'power2.inOut',
          });
      }
    } catch {
      snapshotLayer?.remove();
      incomingLayer?.remove();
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
