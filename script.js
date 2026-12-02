// Configuración principal de WhatsApp
const WHATSAPP_NUMBER = "573127761176";
const FREE_SHIPPING_THRESHOLD = 120000;

// Base de datos de los 8 productos exactos de las imágenes
const PRODUCTS = [
  {
    id: 1,
    name: "Corrector Bloomshell My Concealer 10ml",
    shortName: "Corrector Bloomshell 10ml",
    brand: "Bloomshell",
    category: "Rostro",
    subcategory: "Correctores",
    price: 15300,
    oldPrice: 18000,
    discountBadge: "-15% OFF",
    reviews: 48,
    variantType: "Tono",
    variantSummary: "16 TONOS DISPONIBLES",
    skinType: "Todo tipo",
    finish: "Natural",
    isGirlyBrand: false,
    image: "imagenes/prod-1-corrector.jpg",
    desc: "Corrector líquido de alta cobertura y textura ligera que no cuartea la zona de la ojera. Enriquecido con agentes hidratantes.",
    variants: [
      { name: "01 Vainilla", color: "#f5dec9" },
      { name: "02 Crema", color: "#edd0b6" },
      { name: "03 Miel", color: "#dfb998" },
      { name: "04 Almendra", color: "#cfa37e" },
      { name: "05 Caramelo", color: "#b6855e" },
      { name: "06 Cacao", color: "#8c5e3c" }
    ]
  },
  {
    id: 2,
    name: "Lip Balm con Péptidos Girly",
    shortName: "Lip Balm Péptidos",
    brand: "Girly",
    category: "Labios",
    subcategory: "Lip Balm",
    price: 26400,
    oldPrice: 33000,
    discountBadge: "-20% MARCA GIRLY ✨",
    reviews: 112,
    variantType: "Tono",
    variantSummary: "5 TONOS DISPONIBLES",
    skinType: "Todo tipo",
    finish: "Glow / Luminoso",
    isGirlyBrand: true,
    isTopLoved: true,
    lovedThumb: "imagenes/amado-lipbalm.jpg",
    image: "imagenes/prod-2-lipbalm.jpg",
    desc: "Bálsamo labial viral con péptidos y niacinamida que rellena, hidrata profundamente y deja un brillo espejo irresistible.",
    variants: [
      { name: "Pink Glaze", color: "#f39db3" },
      { name: "Rose Jam", color: "#d96b88" },
      { name: "Berry Peptide", color: "#b84463" },
      { name: "Cherry Glow", color: "#9c2848" },
      { name: "Espresso Tint", color: "#6d2335" }
    ]
  },
  {
    id: 3,
    name: "Polvo Suelto Rosado 03 Girly",
    shortName: "Polvo Rosado Girly",
    brand: "Girly",
    category: "Rostro",
    subcategory: "Polvos Sueltos",
    price: 17600,
    oldPrice: 22000,
    discountBadge: "-20% MARCA GIRLY ✨",
    reviews: 84,
    variantType: "Tamaño",
    variantSummary: "2 Tamaños",
    skinType: "Piel Mixta",
    finish: "Matificante",
    isGirlyBrand: true,
    isTopLoved: true,
    lovedThumb: "imagenes/amado-polvo.jpg",
    image: "imagenes/prod-3-polvo.jpg",
    desc: "Polvo traslúcido rosado ultrafino que ilumina la zona de la ojera, sella el maquillaje por 12 horas y controla el brillo sin resecar.",
    variants: [
      { name: "Tamaño Full (25g)", color: "#f6b8c8" },
      { name: "Tamaño Mini Bolso (10g)", color: "#fbd0dc" }
    ]
  },
  {
    id: 4,
    name: "Rubor Liquid Blush Bonita Ani-K",
    shortName: "Rubor Liquid Blush Ani-K",
    brand: "Ani-K",
    category: "Rostro",
    subcategory: "Rubores",
    price: 23800,
    oldPrice: 28000,
    discountBadge: "-15% OFF",
    reviews: 36,
    variantType: "Tono",
    variantSummary: "7 TONOS DISPONIBLES",
    skinType: "Piel Seca",
    finish: "Glow / Luminoso",
    isGirlyBrand: false,
    image: "imagenes/prod-4-rubor.jpg",
    desc: "Rubor líquido de ultra pigmentación: con un solo punto logras un sonrojo natural, fresco y de larga duración.",
    variants: [
      { name: "01 Peach Glow", color: "#f39f8e" },
      { name: "02 Coral Pop", color: "#e87872" },
      { name: "03 Baby Pink", color: "#eb7fa2" },
      { name: "04 Rose Mauve", color: "#c95b7b" },
      { name: "05 Berry Flush", color: "#a5385c" }
    ]
  },
  {
    id: 5,
    name: "Tinta de Labios Sugar Girly",
    shortName: "Tinta Sugar Girly",
    brand: "Girly",
    category: "Labios",
    subcategory: "Tintas",
    price: 17600,
    oldPrice: 22000,
    discountBadge: "-20% MARCA GIRLY ✨",
    reviews: 156,
    variantType: "Tono",
    variantSummary: "4 TONOS DISPONIBLES",
    skinType: "Todo tipo",
    finish: "Natural",
    isGirlyBrand: true,
    isTopLoved: true,
    lovedThumb: "imagenes/amado-tinta.jpg",
    image: "imagenes/prod-5-tinta.jpg",
    desc: "Tinta para labios y mejillas con aroma dulce, textura acuosa que no transfiere y color modulable que dura todo el día.",
    variants: [
      { name: "01 Strawberry", color: "#dc3d6e" },
      { name: "02 Raspberry", color: "#b62453" },
      { name: "03 Cherry Bomb", color: "#8e183c" },
      { name: "04 Wine Sugar", color: "#5e1128" }
    ]
  },
  {
    id: 6,
    name: "Gel Fijador de Cejas Melu Ruby Rose",
    shortName: "Gel Fijador Cejas Melu",
    brand: "Ruby Rose",
    category: "Ojos",
    subcategory: "Cejas",
    price: 11900,
    oldPrice: 14000,
    discountBadge: "-15% OFF",
    reviews: 67,
    variantType: "Directo",
    variantSummary: "Fijación 24H",
    skinType: "Todo tipo",
    finish: "Natural",
    isGirlyBrand: false,
    image: "imagenes/prod-6-gelcejas.jpg",
    desc: "Gel laminador transparente de fijación extrema 24H sin dejar residuos blancos. Ideal para cejas orgánicas o definidas.",
    variants: [{ name: "Transparente 24H", color: "#f8dce6" }]
  },
  {
    id: 7,
    name: "Base Humide Montoc Healthy",
    shortName: "Base Humide Montoc",
    brand: "Montoc",
    category: "Rostro",
    subcategory: "Bases",
    price: 42500,
    oldPrice: 50000,
    discountBadge: "-15% OFF",
    reviews: 52,
    variantType: "Tono",
    variantSummary: "13 TONOS DISPONIBLES",
    skinType: "Piel Mixta",
    finish: "Satinado",
    isGirlyBrand: false,
    image: "imagenes/prod-7-base.jpg",
    desc: "Base fluida de acabado saludable y luminoso con ácido hialurónico. Unifica el tono dejando la piel como segunda piel.",
    variants: [
      { name: "N10 Porcelana", color: "#f2d8c2" },
      { name: "N20 Beige Claro", color: "#e4c3a6" },
      { name: "W30 Arena", color: "#d5ae8b" },
      { name: "W40 Trigo", color: "#c29670" },
      { name: "N50 Bronce", color: "#a47451" },
      { name: "W60 Canela", color: "#7f5438" }
    ]
  },
  {
    id: 8,
    name: "Pestañina Café Im Girly",
    shortName: "Pestañina Café Girly",
    brand: "Girly",
    category: "Ojos",
    subcategory: "Pestañinas",
    price: 16000,
    oldPrice: 20000,
    discountBadge: "-20% MARCA GIRLY ✨",
    reviews: 93,
    variantType: "Directo",
    variantSummary: "Efecto Alargado",
    skinType: "Todo tipo",
    finish: "Natural",
    isGirlyBrand: true,
    image: "imagenes/prod-8-pestanina.jpg",
    desc: "Pestañina tono café espresso a prueba de agua que alarga y curva las pestañas con una mirada dulce y sofisticada.",
    variants: [{ name: "Café Espresso Waterproof", color: "#5c3828" }]
  }
];

const formatCOP = (num) => "$" + Number(num).toLocaleString("es-CO");

// Estado global
let currentView = "home"; // "home" | "catalog"
let activeCategory = "Todos";
let activeSubcategory = null;
let searchQuery = "";
let maxPriceFilter = 150000;
let selectedBrands = new Set();
let selectedSkin = null;
let selectedFinish = null;
let onlyOffers = false;
let sortBy = "popular";

let bag = [
  // Pre-cargamos 1 producto o empezamos vacío; empecemos con 1 producto para que la bolsa luzca viva o vacío si el usuario lo prefiere
];
let wishlist = new Set();

// Estado del modal de producto
let modalProduct = null;
let modalVariantIndex = 0;
let modalQuantity = 1;

// Referencias DOM
const homeView = document.getElementById("homeView");
const catalogView = document.getElementById("catalogView");
const lovedCardsTrack = document.getElementById("lovedCardsTrack");
const catalogGrid = document.getElementById("catalogGrid");
const catalogShowingText = document.getElementById("catalogShowingText");
const globalSearchInput = document.getElementById("globalSearchInput");

// =========================================================
// NAVEGACIÓN ENTRE PORTADA Y CATÁLOGO (CON ANIMACIÓN 1 EXCLUSIVA)
// =========================================================
let isAnim1Running = false;

function applyViewDOM(viewName, options = {}) {
  currentView = viewName;

  if (options.category !== undefined) {
    activeCategory = options.category;
    activeSubcategory = null;
  }
  if (options.brand !== undefined) {
    selectedBrands.clear();
    if (options.brand) selectedBrands.add(options.brand);
    syncBrandCheckboxes();
  }
  if (options.sort !== undefined) {
    sortBy = options.sort;
    document.getElementById("sortSelect").value = sortBy;
  }

  const headerQuickPills = document.getElementById("headerQuickPills");
  if (viewName === "home") {
    homeView.classList.remove("hidden");
    catalogView.classList.add("hidden");
    if (headerQuickPills) headerQuickPills.classList.remove("hidden");
  } else {
    homeView.classList.add("hidden");
    catalogView.classList.remove("hidden");
    if (headerQuickPills) headerQuickPills.classList.add("hidden");
    renderCatalog();
  }

  syncHeaderNavActive();
  syncQuickPillsActive();
  window.scrollTo({ top: 0, behavior: "instant" });
}

function switchView(viewName, options = {}) {
  // Animación 1 se ejecuta al cambiar entre la página de Inicio ("home") y el Catálogo ("catalog") en ambos sentidos
  if (currentView !== viewName && !options.skipTransition) {
    runAnimacion1Transition(() => {
      applyViewDOM(viewName, options);
    });
    return;
  }
  applyViewDOM(viewName, options);
}

function syncHeaderNavActive() {
  document.querySelectorAll(".main-nav .nav-link").forEach((btn) => {
    const isHome = btn.dataset.view === "home" && currentView === "home";
    const isCat = currentView === "catalog" && btn.dataset.cat === activeCategory;
    btn.classList.toggle("active", isHome || isCat);
  });
}

function syncQuickPillsActive() {
  document.querySelectorAll("#catalogQuickPills .q-pill").forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.qcat === activeCategory);
  });
}

// =========================================================
// RENDER: LOS 3 MÁS AMADOS EN LA PORTADA (Imagen 1 y 2)
// =========================================================
let lovedOrder = [3, 2, 5]; // Polvo Rosado, Lip Balm Péptidos, Tinta Sugar

function renderLovedCarousel() {
  lovedCardsTrack.innerHTML = "";

  lovedOrder.forEach((prodId) => {
    const p = PRODUCTS.find((item) => item.id === prodId);
    if (!p) return;

    const card = document.createElement("article");
    card.className = "loved-h-card";

    const isSize = p.variantType === "Tamaño";
    const discountPct = p.oldPrice ? `-${Math.round((1 - p.price / p.oldPrice) * 100)}%` : null;

    card.innerHTML = `
      <img src="${p.lovedThumb || p.image}" alt="${p.shortName}" class="loved-h-thumb" />
      <div class="loved-h-info">
        <div class="loved-h-title">${p.shortName}</div>
        <div class="stars-gold">★★★★★</div>
        <div class="loved-h-price-row">
          <div class="loved-price-group">
            <span class="price-pink">${formatCOP(p.price)}</span>
            ${p.oldPrice ? `<span class="price-old-sm">${formatCOP(p.oldPrice)}</span>` : ""}
            ${discountPct ? `<span class="discount-chip-sm">${discountPct}</span>` : ""}
          </div>
          <span class="meta-variants-count">${p.variants.length} ${isSize ? "tamaños" : "tonos"}</span>
        </div>
        <div class="loved-h-bottom">
          <button type="button" class="loved-choose-btn">
            ${isSize ? "Elegir tamaño" : "Elegir tono"}
          </button>
          <div class="swatches-inline">
            ${p.variants
              .map(
                (v, idx) =>
                  `<span class="swatch-dot" style="background:${v.color}" title="${v.name}" data-vidx="${idx}"></span>`
              )
              .join("")}
          </div>
        </div>
      </div>
    `;

    card.querySelector(".loved-h-thumb").addEventListener("click", () => openProductModal(p, 0));
    card.querySelector(".loved-h-title").addEventListener("click", () => openProductModal(p, 0));
    card.querySelector(".loved-choose-btn").addEventListener("click", () => openProductModal(p, 0));

    card.querySelectorAll(".swatch-dot").forEach((dot) => {
      dot.addEventListener("click", (e) => {
        e.stopPropagation();
        openProductModal(p, Number(dot.dataset.vidx));
      });
    });

    lovedCardsTrack.appendChild(card);
  });
}

// Flechas del carrusel de Los Más Amados
document.getElementById("lovedPrevBtn").addEventListener("click", () => {
  lovedOrder.unshift(lovedOrder.pop());
  renderLovedCarousel();
});

document.getElementById("lovedNextBtn").addEventListener("click", () => {
  lovedOrder.push(lovedOrder.shift());
  renderLovedCarousel();
});

// =========================================================
// RENDER: CATÁLOGO DE MAQUILLAJE Y FILTROS (Imagen 4)
// =========================================================
function getFilteredProducts() {
  return PRODUCTS.filter((p) => {
    if (activeCategory === "Marca Girly" && !p.isGirlyBrand) return false;
    if (activeCategory === "Ofertas" && !p.oldPrice) return false;
    if (
      activeCategory !== "Todos" &&
      activeCategory !== "Marca Girly" &&
      activeCategory !== "Ofertas" &&
      activeCategory !== "Kits y Combos" &&
      p.category !== activeCategory
    ) {
      return false;
    }

    if (activeSubcategory && p.subcategory !== activeSubcategory) return false;
    if (p.price > maxPriceFilter) return false;
    if (selectedBrands.size > 0 && !selectedBrands.has(p.brand)) return false;
    if (selectedSkin && p.skinType !== selectedSkin && p.skinType !== "Todo tipo") return false;
    if (selectedFinish && p.finish !== selectedFinish) return false;
    if (onlyOffers && !p.oldPrice) return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  }).sort((a, b) => {
    if (sortBy === "price-asc") return a.price - b.price;
    if (sortBy === "price-desc") return b.price - a.price;
    if (sortBy === "discount") return (b.oldPrice - b.price) - (a.oldPrice - a.price);
    return b.reviews - a.reviews;
  });
}

function renderCatalog() {
  const list = getFilteredProducts();
  catalogShowingText.textContent = `Mostrando 1–${list.length} de 921 productos`;
  catalogGrid.innerHTML = "";

  if (list.length === 0) {
    catalogGrid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align:center; padding: 48px 20px; background:#fff; border-radius:18px; border:1px solid var(--pink-border);">
        <h3 style="margin-bottom:8px;">No encontramos productos con esos filtros ✨</h3>
        <p style="color:var(--text-muted); margin-bottom:16px;">Prueba limpiando los filtros o buscando otra categoría.</p>
        <button class="btn-comprar-ahora btn-sm" id="emptyResetBtn">Ver todos los productos</button>
      </div>
    `;
    const resetBtn = document.getElementById("emptyResetBtn");
    if (resetBtn) resetBtn.addEventListener("click", resetAllFilters);
    return;
  }

  list.forEach((p) => {
    const card = document.createElement("article");
    card.className = "cat-prod-card";

    const isDirect = p.variantType === "Directo";
    const isSize = p.variantType === "Tamaño";
    const isFav = wishlist.has(p.id);

    card.innerHTML = `
      <div class="cat-prod-img-box">
        <span class="card-discount-badge">${p.discountBadge}</span>
        <button type="button" class="card-fav-btn" aria-label="Favorito">${isFav ? "💖" : "♡"}</button>
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
      </div>

      <h3 class="cat-prod-title">${p.name}</h3>

      <div class="cat-prod-rating">
        <span class="stars-gold">★★★★★</span>
        <span class="review-count">(${p.reviews})</span>
      </div>

      <div class="cat-prod-prices">
        <span class="price-pink">${formatCOP(p.price)}</span>
        ${p.oldPrice ? `<span class="price-old-sm">${formatCOP(p.oldPrice)}</span>` : ""}
      </div>

      <div class="cat-prod-meta-row">
        <span class="tonos-label">${p.variantSummary}</span>
        ${
          !isDirect && !isSize
            ? `<div class="swatches-inline">
                ${p.variants
                  .slice(0, 6)
                  .map(
                    (v, idx) =>
                      `<span class="swatch-dot" style="background:${v.color}" title="${v.name}" data-vidx="${idx}"></span>`
                  )
                  .join("")}
               </div>`
            : ""
        }
      </div>

      <button type="button" class="btn-card-gradient">
        ${
          isDirect
            ? "🛒 AGREGAR AL CARRITO"
            : isSize
            ? "Elegir Tamaño ▾"
            : "Elegir Tono ▾"
        }
      </button>
    `;

    // Eventos de la tarjeta
    card.querySelector(".cat-prod-img-box img").addEventListener("click", () => openProductModal(p, 0));
    card.querySelector(".cat-prod-title").addEventListener("click", () => openProductModal(p, 0));

    // Favoritos
    card.querySelector(".card-fav-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      toggleWishlist(p.id);
      renderCatalog();
    });

    // Selección de bolita de tono
    card.querySelectorAll(".swatch-dot").forEach((dot) => {
      dot.addEventListener("click", (e) => {
        e.stopPropagation();
        openProductModal(p, Number(dot.dataset.vidx));
      });
    });

    // Botón principal de la tarjeta
    card.querySelector(".btn-card-gradient").addEventListener("click", () => {
      if (isDirect) {
        addToBag(p, p.variants[0].name, 1);
      } else {
        openProductModal(p, 0);
      }
    });

    catalogGrid.appendChild(card);
  });
}

function resetAllFilters() {
  activeCategory = "Todos";
  activeSubcategory = null;
  searchQuery = "";
  globalSearchInput.value = "";
  maxPriceFilter = 150000;
  document.getElementById("priceRangeSlider").value = 150000;
  document.getElementById("priceMaxDisplay").textContent = "$150.000";
  selectedBrands.clear();
  syncBrandCheckboxes();
  selectedSkin = null;
  selectedFinish = null;
  onlyOffers = false;
  document.getElementById("onlyOffersToggle").checked = false;
  document.querySelectorAll(".subcat-btn, .tag-pill").forEach((el) => el.classList.remove("active"));
  syncQuickPillsActive();
  syncHeaderNavActive();
  renderCatalog();
}

function syncBrandCheckboxes() {
  document.querySelectorAll("#brandCheckboxes input[type='checkbox']").forEach((cb) => {
    cb.checked = selectedBrands.has(cb.value);
  });
}

// =========================================================
// MODAL DE PRODUCTO Y SELECTOR DE TONO / TAMAÑO
// =========================================================
const productModal = document.getElementById("productModal");

function openProductModal(product, variantIdx = 0) {
  modalProduct = product;
  modalVariantIndex = variantIdx;
  modalQuantity = 1;

  document.getElementById("modalDiscountBadge").textContent = product.discountBadge;
  document.getElementById("modalProductImg").src = product.image;
  document.getElementById("modalProductImg").alt = product.name;
  document.getElementById("modalProductBrand").textContent = `Marca ${product.brand}`;
  document.getElementById("modalProductTitle").textContent = product.name;
  document.getElementById("modalReviewCount").textContent = `(${product.reviews} reseñas verificadas)`;
  document.getElementById("modalPriceCurrent").textContent = formatCOP(product.price);
  document.getElementById("modalPriceOld").textContent = product.oldPrice ? formatCOP(product.oldPrice) : "";
  document.getElementById("modalProductDesc").textContent = product.desc;
  document.getElementById("modalQtyValue").textContent = "1";

  const variantTitleEl = document.getElementById("modalVariantTitle");
  variantTitleEl.textContent =
    product.variantType === "Tamaño" ? "Elegir Tamaño:" : "Elegir Tono:";

  renderModalSwatches();

  const waMsg = encodeURIComponent(
    `Hola Girly ✨, estoy viendo "${product.name}" en la web y quiero asesoría para elegir mi tono ideal.`
  );
  document.getElementById("modalAskWhatsappBtn").href = `https://wa.me/${WHATSAPP_NUMBER}?text=${waMsg}`;

  productModal.classList.remove("hidden");
  productModal.setAttribute("aria-hidden", "false");
}

function renderModalSwatches() {
  if (!modalProduct) return;
  const container = document.getElementById("modalSwatchesList");
  const selectedNameEl = document.getElementById("modalSelectedVariantName");
  const currentVariant = modalProduct.variants[modalVariantIndex] || modalProduct.variants[0];
  selectedNameEl.textContent = currentVariant.name;

  container.innerHTML = "";
  modalProduct.variants.forEach((v, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `modal-swatch-btn ${idx === modalVariantIndex ? "active" : ""}`;
    btn.innerHTML = `
      <span class="swatch-dot" style="background:${v.color}"></span>
      <span>${v.name}</span>
    `;
    btn.addEventListener("click", () => {
      modalVariantIndex = idx;
      renderModalSwatches();
    });
    container.appendChild(btn);
  });
}

function closeProductModal() {
  productModal.classList.add("hidden");
  productModal.setAttribute("aria-hidden", "true");
}

document.getElementById("productModalClose").addEventListener("click", closeProductModal);
document.getElementById("productModalBackdrop").addEventListener("click", closeProductModal);

document.getElementById("modalQtyMinus").addEventListener("click", () => {
  if (modalQuantity > 1) {
    modalQuantity--;
    document.getElementById("modalQtyValue").textContent = String(modalQuantity);
  }
});

document.getElementById("modalQtyPlus").addEventListener("click", () => {
  modalQuantity++;
  document.getElementById("modalQtyValue").textContent = String(modalQuantity);
});

document.getElementById("modalAddToBagBtn").addEventListener("click", () => {
  if (!modalProduct) return;
  const chosenVariant = (modalProduct.variants[modalVariantIndex] || modalProduct.variants[0]).name;
  addToBag(modalProduct, chosenVariant, modalQuantity);
  closeProductModal();
  openBagDrawer();
});

// =========================================================
// MI BOLSA GIRLY (CARRITO LATERAL)
// =========================================================
const bagDrawerOverlay = document.getElementById("bagDrawerOverlay");

function openBagDrawer() {
  bagDrawerOverlay.classList.remove("hidden");
  bagDrawerOverlay.setAttribute("aria-hidden", "false");
}

function closeBagDrawer() {
  bagDrawerOverlay.classList.add("hidden");
  bagDrawerOverlay.setAttribute("aria-hidden", "true");
}

function addToBag(product, variantName, qty = 1) {
  const key = `${product.id}__${variantName}`;
  const existing = bag.find((item) => item.key === key);
  if (existing) {
    existing.qty += qty;
  } else {
    bag.push({
      key,
      id: product.id,
      name: product.shortName || product.name,
      price: product.price,
      oldPrice: product.oldPrice || product.price,
      image: product.image,
      variantName,
      qty
    });
  }
  updateBagUI();
  showToast(`✨ ${product.shortName || product.name} (${variantName}) agregado a tu bolsa`);
}

function changeBagItemQty(key, delta) {
  const idx = bag.findIndex((i) => i.key === key);
  if (idx === -1) return;
  bag[idx].qty += delta;
  if (bag[idx].qty <= 0) {
    bag.splice(idx, 1);
  }
  updateBagUI();
}

function removeBagItem(key) {
  bag = bag.filter((i) => i.key !== key);
  updateBagUI();
}

function updateBagUI() {
  const totalCount = bag.reduce((sum, i) => sum + i.qty, 0);
  const totalAmount = bag.reduce((sum, i) => sum + i.price * i.qty, 0);
  const totalOriginal = bag.reduce((sum, i) => sum + i.oldPrice * i.qty, 0);
  const totalSavings = Math.max(0, totalOriginal - totalAmount);

  // Botón en el header: 🛒 $ 29.500 (1)
  document.getElementById("headerBagTotal").textContent = `${formatCOP(totalAmount)} (${totalCount})`;
  document.getElementById("bagHeaderCount").textContent = `${totalCount} producto${totalCount === 1 ? "" : "s"} seleccionado${totalCount === 1 ? "" : "s"}`;

  // Barra de envío gratis ($120.000)
  const pct = Math.min(100, Math.round((totalAmount / FREE_SHIPPING_THRESHOLD) * 100));
  document.getElementById("freeShippingFill").style.width = `${pct}%`;
  const freeShipText = document.getElementById("freeShippingText");
  const shippingCostEl = document.getElementById("bagShippingCost");

  if (totalAmount >= FREE_SHIPPING_THRESHOLD) {
    freeShipText.innerHTML = "¡Felicidades! Tienes <strong>ENVÍO GRATIS</strong> en tu pedido 🎉🚚";
    shippingCostEl.innerHTML = "<strong style='color:var(--pink-deep)'>¡GRATIS!</strong>";
  } else {
    const missing = FREE_SHIPPING_THRESHOLD - totalAmount;
    freeShipText.innerHTML = `¡Te faltan <strong>${formatCOP(missing)}</strong> para tener <strong>ENVÍO GRATIS</strong>! 🚚💖`;
    shippingCostEl.textContent = totalCount > 0 ? "$12.000" : "Por calcular";
  }

  // Lista de items
  const container = document.getElementById("bagItemsContainer");
  if (bag.length === 0) {
    container.innerHTML = `
      <div class="bag-empty-state">
        <div style="font-size:2.4rem; margin-bottom:8px;">🛍️</div>
        <strong style="display:block; color:var(--text-dark); margin-bottom:4px;">Tu bolsa está vacía</strong>
        <p style="font-size:0.82rem; margin-bottom:16px;">Agrega tus productos virales favoritos para armar tu pedido.</p>
        <button type="button" class="btn-comprar-ahora btn-sm" id="bagEmptyExploreBtn">Explorar Catálogo ✨</button>
      </div>
    `;
    const exploreBtn = document.getElementById("bagEmptyExploreBtn");
    if (exploreBtn) {
      exploreBtn.addEventListener("click", () => {
        closeBagDrawer();
        switchView("catalog", { category: "Todos" });
      });
    }
  } else {
    container.innerHTML = "";
    bag.forEach((item) => {
      const row = document.createElement("div");
      row.className = "bag-item-card";
      row.innerHTML = `
        <img src="${item.image}" alt="${item.name}" class="bag-item-thumb" />
        <div class="bag-item-details">
          <div class="bag-item-title">${item.name}</div>
          <div class="bag-item-variant">Tono/Tamaño: ${item.variantName}</div>
          <div class="bag-item-controls">
            <div class="bag-mini-qty">
              <button type="button" data-action="minus">&minus;</button>
              <span>${item.qty}</span>
              <button type="button" data-action="plus">+</button>
            </div>
            <span class="bag-item-price">${formatCOP(item.price * item.qty)}</span>
          </div>
        </div>
        <button type="button" class="bag-remove-btn" title="Eliminar">&times;</button>
      `;

      row.querySelector("[data-action='minus']").addEventListener("click", () => changeBagItemQty(item.key, -1));
      row.querySelector("[data-action='plus']").addEventListener("click", () => changeBagItemQty(item.key, 1));
      row.querySelector(".bag-remove-btn").addEventListener("click", () => removeBagItem(item.key));

      container.appendChild(row);
    });
  }

  document.getElementById("bagSubtotal").textContent = formatCOP(totalOriginal);
  document.getElementById("bagSavings").textContent = `-${formatCOP(totalSavings)}`;
  document.getElementById("bagTotalAmount").textContent = formatCOP(totalAmount);

  // Link de WhatsApp para finalizar compra
  const lines = bag
    .map((i) => `• ${i.qty}x ${i.name} [${i.variantName}] — ${formatCOP(i.price * i.qty)}`)
    .join("\n");
  const waText = encodeURIComponent(
    `Hola Girly Maquillaje ✨, quiero finalizar mi pedido de la web:\n\n${lines || "(Sin productos aún)"}\n\n*Total productos:* ${formatCOP(totalAmount)}\n*Ahorro:* ${formatCOP(totalSavings)}`
  );
  document.getElementById("bagCheckoutWhatsappBtn").href = `https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`;
}

// =========================================================
// FAVORITOS & TOAST
// =========================================================
function toggleWishlist(prodId) {
  if (wishlist.has(prodId)) {
    wishlist.delete(prodId);
    showToast("Quitado de tus favoritos");
  } else {
    wishlist.add(prodId);
    showToast("💖 Guardado en tus favoritos");
  }
  const badge = document.getElementById("wishlistCount");
  badge.textContent = String(wishlist.size);
  badge.classList.toggle("hidden", wishlist.size === 0);
}

let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById("toastNotification");
  document.getElementById("toastMessage").textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 2600);
}

// =========================================================
// EVENTOS GLOBALES E INTERACCIONES
// =========================================================
document.getElementById("logoHomeBtn").addEventListener("click", (e) => {
  e.preventDefault();
  switchView("home");
});

document.getElementById("heroShopNowBtn").addEventListener("click", () => {
  switchView("catalog", { category: "Todos" });
});

document.getElementById("backToHomeBtn").addEventListener("click", () => {
  switchView("home");
});

// Menú principal
document.querySelectorAll(".main-nav .nav-link").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.dataset.view === "home") {
      switchView("home");
    } else if (btn.dataset.whatsapp === "mayoristas") {
      window.open(
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hola Girly ✨, quiero información sobre precios para Mayoristas.")}`,
        "_blank"
      );
    } else if (btn.dataset.cat) {
      switchView("catalog", {
        category: btn.dataset.cat,
        sort: btn.dataset.sort || "popular"
      });
    }
  });
});

// Tarjetas de categoría y botones "Ver colección" en la portada
document.querySelectorAll("[data-go-cat]").forEach((el) => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    switchView("catalog", { category: el.dataset.goCat });
  });
});

// Logos de marcas en la portada
document.querySelectorAll("[data-go-brand]").forEach((btn) => {
  btn.addEventListener("click", () => {
    switchView("catalog", { category: "Todos", brand: btn.dataset.goBrand });
  });
});

// Reels de Girly Lovers en Acción -> Abren el producto usado en el look
document.querySelectorAll("[data-reel-product]").forEach((card) => {
  card.addEventListener("click", () => {
    const prodId = Number(card.dataset.reelProduct);
    const p = PRODUCTS.find((item) => item.id === prodId);
    if (p) openProductModal(p, 0);
  });
});

// Píldoras del encabezado (solo visibles en la portada)
document.querySelectorAll("#headerQuickPills .q-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    switchView("catalog", { category: pill.dataset.hcat });
  });
});

// Píldoras rápidas del Catálogo
document.querySelectorAll("#catalogQuickPills .q-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    activeCategory = pill.dataset.qcat;
    activeSubcategory = null;
    syncQuickPillsActive();
    syncHeaderNavActive();
    renderCatalog();
  });
});

// Filtros del Sidebar
document.getElementById("clearFiltersBtn").addEventListener("click", resetAllFilters);

document.querySelectorAll(".subcat-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const sub = btn.dataset.subcat;
    activeSubcategory = activeSubcategory === sub ? null : sub;
    activeCategory = "Rostro";
    document.querySelectorAll(".subcat-btn").forEach((b) =>
      b.classList.toggle("active", b.dataset.subcat === activeSubcategory)
    );
    syncQuickPillsActive();
    renderCatalog();
  });
});

document.querySelectorAll("[data-sidecat]").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeCategory = btn.dataset.sidecat;
    activeSubcategory = null;
    syncQuickPillsActive();
    renderCatalog();
  });
});

document.getElementById("priceRangeSlider").addEventListener("input", (e) => {
  maxPriceFilter = Number(e.target.value);
  document.getElementById("priceMaxDisplay").textContent = formatCOP(maxPriceFilter);
  renderCatalog();
});

document.querySelectorAll("#brandCheckboxes input[type='checkbox']").forEach((cb) => {
  cb.addEventListener("change", () => {
    if (cb.checked) selectedBrands.add(cb.value);
    else selectedBrands.delete(cb.value);
    renderCatalog();
  });
});

document.querySelectorAll("#skinTypePills .tag-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    const val = pill.dataset.skin;
    selectedSkin = selectedSkin === val ? null : val;
    document.querySelectorAll("#skinTypePills .tag-pill").forEach((p) =>
      p.classList.toggle("active", p.dataset.skin === selectedSkin)
    );
    renderCatalog();
  });
});

document.querySelectorAll("#finishPills .tag-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    const val = pill.dataset.finish;
    selectedFinish = selectedFinish === val ? null : val;
    document.querySelectorAll("#finishPills .tag-pill").forEach((p) =>
      p.classList.toggle("active", p.dataset.finish === selectedFinish)
    );
    renderCatalog();
  });
});

document.getElementById("onlyOffersToggle").addEventListener("change", (e) => {
  onlyOffers = e.target.checked;
  renderCatalog();
});

document.getElementById("sortSelect").addEventListener("change", (e) => {
  sortBy = e.target.value;
  renderCatalog();
});

document.getElementById("gridViewBtn").addEventListener("click", () => {
  catalogGrid.classList.remove("list-view");
  document.getElementById("gridViewBtn").classList.add("active");
  document.getElementById("listViewBtn").classList.remove("active");
});

document.getElementById("listViewBtn").addEventListener("click", () => {
  catalogGrid.classList.add("list-view");
  document.getElementById("listViewBtn").classList.add("active");
  document.getElementById("gridViewBtn").classList.remove("active");
});

// Buscador global (busca y pasa automáticamente al catálogo)
globalSearchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value.trim();
  if (searchQuery && currentView !== "catalog") {
    switchView("catalog");
  } else {
    renderCatalog();
  }
});

// Eventos de la Bolsa
document.getElementById("openBagBtn").addEventListener("click", openBagDrawer);
document.getElementById("closeBagBtn").addEventListener("click", closeBagDrawer);
document.getElementById("bagBackdrop").addEventListener("click", closeBagDrawer);
document.getElementById("continueShoppingBtn").addEventListener("click", closeBagDrawer);

document.getElementById("upsellQuickAddBtn").addEventListener("click", () => {
  const lipBalm = PRODUCTS.find((p) => p.id === 2);
  if (lipBalm) addToBag(lipBalm, lipBalm.variants[0].name, 1);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeProductModal();
    closeBagDrawer();
  }
});

// =========================================================
// BURBUJAS FLOTANTES ALEATORIAS EN LA PORTADA (mensajes.txt)
// =========================================================
const FALLBACK_HERO_MESSAGES = [
  "Envíos a toda Colombia",
  "Compra segura por WhatsApp",
  "Productos 100% originales",
  "Asesoría personalizada gratis",
  "Lazos y detalles hechos con amor",
  "Skincare para tu rutina diaria"
];

// 6 zonas seguras alrededor de las chicas (sin tapar rostros ni el texto izquierdo)
const HERO_BUBBLE_SLOTS = [
  { left: "41%", top: "14%" },
  { right: "23%", top: "7%" },
  { right: "3%", top: "11%" },
  { right: "2%", top: "46%" },
  { left: "42%", bottom: "16%" },
  { right: "3%", bottom: "15%" }
];

async function initHeroFloatingBubbles() {
  const container = document.getElementById("heroFloatingBubbles");
  if (!container) return;

  let messages = [...FALLBACK_HERO_MESSAGES];
  try {
    const res = await fetch(`mensajes.txt?v=${Date.now()}`);
    if (res.ok) {
      const text = await res.text();
      const parsed = text
        .split(/\r?\n/)
        .map((line) => line.replace(/^\s*\d+\.\s*/, "").trim())
        .filter(Boolean);
      if (parsed.length > 0) messages = parsed;
    }
  } catch (err) {
    // Usa el respaldo si falla la lectura
  }

  function spawnSlotBubble(slot) {
    if (currentView !== "home") {
      setTimeout(() => spawnSlotBubble(slot), 1000);
      return;
    }

    const msg = messages[Math.floor(Math.random() * messages.length)];
    const el = document.createElement("div");
    el.className = "hero-msg-bubble";
    el.textContent = msg;

    if (slot.left) el.style.left = slot.left;
    if (slot.right) el.style.right = slot.right;
    if (slot.top) el.style.top = slot.top;
    if (slot.bottom) el.style.bottom = slot.bottom;

    container.appendChild(el);

    // Dura 4s y luego se elimina; reaparece otro aleatorio tras 300ms - 950ms
    setTimeout(() => {
      el.remove();
      const nextDelay = 300 + Math.floor(Math.random() * 650);
      setTimeout(() => spawnSlotBubble(slot), nextDelay);
    }, 4000);
  }

  // Escalonar el inicio de los 6 espacios para que no salgan todos al tiempo
  HERO_BUBBLE_SLOTS.forEach((slot, idx) => {
    const initialDelay = idx * 550 + Math.floor(Math.random() * 350);
    setTimeout(() => spawnSlotBubble(slot), initialDelay);
  });
}

// =========================================================
// ANIMACIÓN 1 (CORTINAS SE CIERRAN -> MOÑO GIRA -> CORTINAS SE ABREN CON MOÑO PEGADO)
// =========================================================
function runAnimacion1Transition(onSwitchCallback) {
  const overlay = document.getElementById("anim1Overlay");
  const bow = document.getElementById("anim1BowImg");
  if (!overlay || !bow || isAnim1Running) {
    if (onSwitchCallback) onSwitchCallback();
    return;
  }

  isAnim1Running = true;

  // 1. Iniciar con las cortinas ABIERTAS en los bordes y el moño oculto
  bow.classList.remove("animate-intro", "hold-visible");
  overlay.classList.add("open");
  overlay.classList.remove("done");
  void overlay.offsetWidth; // forzar reflow para que la transición de cierre se vea

  // 2. Cerrar las cortinas hacia el centro (0.48s)
  requestAnimationFrame(() => {
    overlay.classList.remove("open");
  });

  // 3. Cuando las cortinas se juntan en el centro (480ms): cambiar la vista por debajo y sacar el moño + giro 360° (0.71s)
  setTimeout(() => {
    if (onSwitchCallback) onSwitchCallback();
    bow.classList.add("animate-intro");
  }, 480);

  // 4. Cuando el moño termina su giro (480ms + 710ms = 1190ms): mantener moño visible pegado a la cortina izquierda y abrir cortinas (0.48s)
  setTimeout(() => {
    bow.classList.remove("animate-intro");
    bow.classList.add("hold-visible");
    overlay.classList.add("open");
  }, 1190);

  // 5. Al terminar de abrirse las cortinas (1.70s total): ocultar overlay
  setTimeout(() => {
    overlay.classList.add("done");
    bow.classList.remove("hold-visible");
    isAnim1Running = false;
  }, 1700);
}

// =========================================================
// ANIMACIÓN 2 (INTRO AL CARGAR LA PÁGINA: MOÑO + SOPHIAS DESDE ADENTRO + CURVA RÁPIDA + STORE)
// =========================================================
function runAnimacion2Intro() {
  const overlay = document.getElementById("anim2Overlay");
  const bow = document.getElementById("anim2FlyingBow");
  const logoBox = document.getElementById("anim2LogoBox");
  const wordReveal = document.getElementById("anim2WordReveal");
  const storeText = document.getElementById("anim2StoreText");
  if (!overlay || !bow || !logoBox || !wordReveal || !storeText) return;

  const startTime = performance.now();
  let swappedToSinFondo = false;
  let triggeredStore = false;
  let openedCurtains = false;

  // Coordenadas exactas de la 'i' en anim2LogoBox (520x227):
  // x = +81.4px desde el centro, y = -34.9px desde el centro, escala final = 0.32 (54.4px)
  const targetX = 81.4;
  const targetY = -34.9;
  const targetScale = 0.32;

  function step(now) {
    const t = (now - startTime) / 1000; // tiempo en segundos

    if (t <= 0.37) {
      // Fase 1A (0.00s - 0.37s): El moño aparece diminuto en el centro y crece a su tamaño
      const p = Math.min(1, t / 0.37);
      const ease = 1 - Math.pow(1 - p, 3);
      const scale = 0.05 + 0.95 * ease;
      bow.style.opacity = String(Math.min(1, p * 2));
      bow.style.transform = `translate(0px, 0px) scale(${scale}) rotate(0deg)`;
      wordReveal.style.clipPath = "inset(0 100% 0 100%)";
    } else if (t <= 0.89) {
      // Fase 1B (0.37s - 0.89s): Giro 360° en su eje en el centro
      const p = Math.min(1, (t - 0.37) / 0.52);
      const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const deg = 360 * ease;
      bow.style.opacity = "1";
      bow.style.transform = `translate(0px, 0px) scale(1) rotate(${deg}deg)`;
      wordReveal.style.clipPath = "inset(0 100% 0 100%)";
    } else if (t <= 1.60) {
      // Fase 2 (0.89s - 1.60s): El moño se mueve a la izquierda (-240px) y las letras salen ESTRICTAMENTE DESDE ADENTRO del moño hacia la derecha
      const p = Math.min(1, (t - 0.89) / 0.71);
      const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;

      const bowX = -240 * ease;
      bow.style.transform = `translate(${bowX}px, 0px) scale(1) rotate(360deg)`;

      // La caja de la palabra se desplaza de izquierda (-115px) a derecha (+38px) mientras nace desde el centro del moño
      const boxX = -115 + 153 * ease;
      logoBox.style.transform = `translateX(${boxX}px)`;
      wordReveal.style.transform = "translateX(0px)";

      // Coordenada del centro del moño dentro de logoBox (520px de ancho, centro en 260px):
      // Nada a la izquierda del centro del moño puede verse jamás (sale desde adentro del moño)
      const localBowCenterX = 260 + (bowX - boxX);
      const clipLeftPx = Math.max(0, Math.min(520, localBowCenterX));
      const clipRightPct = Math.max(0, 100 - 100 * ease);

      wordReveal.style.clipPath = `inset(0 ${clipRightPct}% 0 ${clipLeftPx}px)`;
    } else if (t <= 2.46) {
      // Fase 3 (1.60s - 2.46s): El moño sube en curva hasta la 'i' girando rápido (6 vueltas = 2160°)
      const p = Math.min(1, (t - 1.60) / 0.86);
      const easePos = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;

      // La palabra se centra suavemente en 0px
      const boxShift = 38 * (1 - easePos);
      logoBox.style.transform = `translateX(${boxShift}px)`;
      wordReveal.style.clipPath = "inset(0 0% 0 0px)";
      wordReveal.style.transform = "translateX(0px)";

      // Curva Bézier cuadrática desde (-240, 0) pasando por arriba (-40, -185) hasta (targetX, targetY)
      const u = 1 - easePos;
      const p0x = -240, p0y = 0;
      const pcx = -40,  pcy = -185;
      const p1x = targetX, p1y = targetY;

      const curX = u * u * p0x + 2 * u * easePos * pcx + easePos * easePos * p1x;
      const curY = u * u * p0y + 2 * u * easePos * pcy + easePos * easePos * p1y;

      // Tamaño disminuye progresivamente hasta el tamaño sobre la 'i'
      const curScale = 1 - (1 - targetScale) * easePos;

      // Giro progresivo rápido (6 vueltas = 2160° acelerando)
      const accelSpin = 360 + 2160 * Math.pow(p, 2.15);

      // A mitad de la curva sale STORE de derecha a izquierda
      if (p >= 0.45 && !triggeredStore) {
        triggeredStore = true;
        storeText.classList.add("show-store");
      }

      // Cerca del final del recorrido (p >= 0.80): cambia a "Moño sin fondo.png"
      if (p >= 0.80 && !swappedToSinFondo) {
        swappedToSinFondo = true;
        bow.src = "imagenes/Moño sin fondo.png";
        bow.style.filter = "none";
      }

      bow.style.transform = `translate(${curX}px, ${curY}px) scale(${curScale}) rotate(${accelSpin}deg)`;
    } else if (t <= 2.87) {
      // Fase 4 (2.46s - 2.87s): Pausa breve con el logo completo armado sobre la 'i'
      logoBox.style.transform = "translateX(0px)";
      bow.style.transform = `translate(${targetX}px, ${targetY}px) scale(${targetScale}) rotate(2520deg)`;
    } else if (t <= 3.50) {
      // Fase 5 (2.87s - 3.50s): Se abren las cortinas para revelar la página (3.50s total)
      if (!openedCurtains) {
        openedCurtains = true;
        overlay.classList.add("open");
      }
    } else {
      overlay.classList.add("done");
      return;
    }

    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

// Inicialización
runAnimacion2Intro();
renderLovedCarousel();
renderCatalog();
updateBagUI();
initHeroFloatingBubbles();
