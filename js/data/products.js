/**
 * CONFIGURACIÓN Y CATÁLOGO — YANIS5D
 * Edita este archivo para cambiar tu número de WhatsApp o agregar/modificar productos.
 */

export const STORE_CONFIG = {
  name: 'YANIS5D',
  // Número oficial de WhatsApp Colombia (+57 3144381032)
  whatsappNumber: '573144381032',
  currency: 'COP',
};

export const BRAND_LIST = ['Yanbal', 'Avon', 'Ésika', "L'BEL", 'Leonisa', 'Natura', 'YANIS5D'];

export function formatCOP(value) {
  return `$ ${new Intl.NumberFormat('es-CO').format(value)} COP`;
}

export const CATEGORIES = [
  {
    id: 'perfumeria',
    number: '01',
    name: 'Perfumería',
    description: 'Fragancias envolventes con notas florales, amaderadas y almizcle que dejan huella.',
    subcategories: ['Para Mujer', 'Para Hombre', 'Florales', 'Ambarados & Dulces'],
    layout: 'grid',
    transition: 'curtain',
    theme: {
      bg: '#FAF5F4',
      text: '#2B1E20',
      accent: '#B57B52',
      pillBg: 'rgba(250, 236, 235, 0.86)',
      pillBorder: 'rgba(169, 110, 116, 0.24)',
      isDark: false,
    },
    products: [
      {
        id: 'perf-ccori-rose',
        name: 'Ccori Rosé Parfum 50 ml Yanbal',
        brand: 'Yanbal',
        subcategory: 'Ambarados & Dulces',
        tags: ['Para Mujer', 'Floral', 'Ambarado'],
        onSale: true,
        tagline: 'Floral Ambarado Intenso · Yanbal',
        price: 189000,
        accent: '#C48488',
        description: 'Creación moderna y femenina que fusiona notas jugosas de ciruela y rosa damascena sobre un fondo cremoso de vainilla. Uso: aplicar en cuello, muñecas y detrás de las orejas.',
        variantLabel: 'Presentación',
        variants: ['50 ml', 'Edición Estuche'],
        image: 'imagenes/Marcas/YANBAL/CCORI ROSE2.jpg',
      },
      {
        id: 'perf-temptation',
        name: 'Temptation Eau de Parfum',
        brand: 'Yanbal',
        subcategory: 'Para Mujer',
        tags: ['Para Mujer', 'Floral', 'Noche / Especial'],
        onSale: false,
        tagline: 'Yanbal · 50 ml',
        price: 175000,
        accent: '#C79B3B',
        description: 'Aroma floral sensual con notas de rosa búlgara, gardenia y un toque seductor de clavo de olor.',
        variantLabel: 'Presentación',
        variants: ['50 ml', 'Con Loción'],
        image: 'imagenes/Marcas/YANBAL/TEMPTATION.png',
      },
      {
        id: 'perf-cielo',
        name: 'Cielo Eau de Parfum',
        brand: 'Yanbal',
        subcategory: 'Florales',
        tags: ['Para Mujer', 'Floral', 'Día a Día'],
        onSale: true,
        tagline: 'Yanbal · 50 ml',
        price: 168000,
        accent: '#3F8EA3',
        description: 'Fragancia luminosa y fresca con flores blancas, jazmín y un destello cítrico irresistible.',
        variantLabel: 'Presentación',
        variants: ['50 ml', 'Con Desodorante'],
        image: 'imagenes/Marcas/YANBAL/CIELO.png',
      },
      {
        id: 'perf-ccori',
        name: 'Ccori Parfum Yanbal',
        brand: 'Yanbal',
        subcategory: 'Ambarados & Dulces',
        tags: ['Para Mujer', 'Ambarado', 'Noche / Especial'],
        onSale: false,
        tagline: 'Oriental Dulce · Yanbal',
        price: 189000,
        accent: '#B58B42',
        description: 'Aroma cálido y sofisticado con notas de rosa, chocolate negro y vainilla intensa.',
        variantLabel: 'Presentación',
        variants: ['50 ml'],
        image: 'imagenes/Marcas/YANBAL/CCORI.jpg',
      },
      {
        id: 'perf-ccori-rubi',
        name: 'Ccori Rubí Parfum',
        brand: 'Yanbal',
        subcategory: 'Ambarados & Dulces',
        tags: ['Para Mujer', 'Floral', 'Ambarado', 'Noche / Especial'],
        onSale: true,
        tagline: 'Floral Ambarado · Yanbal',
        price: 192000,
        accent: '#9E3B4A',
        description: 'Fragancia intensa con pétalos de rosa roja, frutos rojos y un fondo cálido ambarado.',
        variantLabel: 'Presentación',
        variants: ['50 ml'],
        image: 'imagenes/Marcas/YANBAL/CCORI RUBI2.jpg',
      },
      {
        id: 'perf-arom-absolute',
        name: 'Arom Absolute Parfum',
        brand: 'Yanbal',
        subcategory: 'Para Hombre',
        tags: ['Ambarado', 'Noche / Especial'],
        onSale: false,
        tagline: 'Amaderado Intenso · Yanbal',
        price: 185000,
        accent: '#154B7D',
        description: 'Perfume masculino de gran carácter con notas de cardamomo, cuero y maderas nobles.',
        variantLabel: 'Presentación',
        variants: ['90 ml'],
        image: 'imagenes/Marcas/YANBAL/AROM ABSOLUTE.png',
      },
      {
        id: 'perf-arom',
        name: 'Arom Eau de Parfum',
        brand: 'Yanbal',
        subcategory: 'Para Hombre',
        tags: ['Natural', 'Día a Día'],
        onSale: false,
        tagline: 'Amaderado Aromático · Yanbal',
        price: 172000,
        accent: '#1E1C1D',
        description: 'Esencia fresca y elegante con romero, sándalo y notas verdes de alta fijación.',
        variantLabel: 'Presentación',
        variants: ['90 ml'],
        image: 'imagenes/Marcas/YANBAL/Arom.jpg',
      },
      {
        id: 'perf-adrenaline-hombre',
        name: 'Adrenaline Hombre',
        brand: 'Yanbal',
        subcategory: 'Para Hombre',
        tags: ['Día a Día', 'Natural'],
        onSale: false,
        tagline: 'Fresco Herbal · Yanbal',
        price: 138000,
        accent: '#557A19',
        description: 'Energía vibrante con notas cítricas, vetiver y un toque especiado moderno.',
        variantLabel: 'Presentación',
        variants: ['75 ml'],
        image: 'imagenes/Marcas/YANBAL/ADRENALINE HOMBRE.jpg',
      },
      {
        id: 'perf-adrenaline-mujer',
        name: 'Adrenaline Mujer',
        brand: 'Yanbal',
        subcategory: 'Florales',
        tags: ['Para Mujer', 'Floral', 'Día a Día'],
        onSale: true,
        tagline: 'Floral Frutal · Yanbal',
        price: 138000,
        accent: '#D9331E',
        description: 'Aroma dinámico y femenino con mandarina, flor de loto y almizcle suave.',
        variantLabel: 'Presentación',
        variants: ['75 ml'],
        image: 'imagenes/Marcas/YANBAL/ADRENALINE MUJER.png',
      },
      {
        id: 'perf-eau-confianza',
        name: 'Eau Vitale Confianza',
        brand: 'Yanbal',
        subcategory: 'Florales',
        tags: ['Para Mujer', 'Natural', 'Día a Día'],
        onSale: false,
        tagline: 'Aromaterapia · Yanbal',
        price: 112000,
        accent: '#A96E74',
        description: 'Bruma aromática energizante con aceites esenciales que inspiran seguridad y bienestar.',
        variantLabel: 'Presentación',
        variants: ['200 ml'],
        image: 'imagenes/Marcas/YANBAL/EAU VITALE AROMATERAPIA CONFIANZA.jpg',
      },
      {
        id: 'perf-eau-entusiasmo',
        name: 'Eau Vitale Entusiasmo',
        brand: 'Yanbal',
        subcategory: 'Florales',
        tags: ['Para Mujer', 'Floral', 'Día a Día'],
        onSale: false,
        tagline: 'Aromaterapia · Yanbal',
        price: 112000,
        accent: '#D1825E',
        description: 'Notas cítricas y florales alegres pensadas para revitalizar tus mañanas.',
        variantLabel: 'Presentación',
        variants: ['200 ml'],
        image: 'imagenes/Marcas/YANBAL/EAU VITALE AROMATERAPIA ENTUSIASMO.jpg',
      },
      {
        id: 'perf-eau-equilibrio',
        name: 'Eau Vitale Equilibrio',
        brand: 'Yanbal',
        subcategory: 'Florales',
        tags: ['Para Mujer', 'Natural', 'Día a Día'],
        onSale: false,
        tagline: 'Aromaterapia · Yanbal',
        price: 112000,
        accent: '#6E8F78',
        description: 'Aroma herbal equilibrante con té verde y notas frescas para armonizar tu día.',
        variantLabel: 'Presentación',
        variants: ['200 ml'],
        image: 'imagenes/Marcas/YANBAL/EAU VITALE AROMATERAPIA EQUILIBRIO.jpg',
      },
      {
        id: 'perf-eau-relax',
        name: 'Eau Vitale Relax',
        brand: 'Yanbal',
        subcategory: 'Florales',
        tags: ['Para Mujer', 'Natural', 'Día a Día'],
        onSale: false,
        tagline: 'Aromaterapia · Yanbal',
        price: 112000,
        accent: '#7C6E99',
        description: 'Lavanda relajante y notas suaves de manzanilla para momentos de calma.',
        variantLabel: 'Presentación',
        variants: ['200 ml'],
        image: 'imagenes/Marcas/YANBAL/EAU VITALE AROMATERAPIA RELAX.jpg',
      },
      {
        id: 'perf-lessence-mimosa',
        name: "L'Essence Mimosa Radiante",
        brand: 'Yanbal',
        subcategory: 'Florales',
        tags: ['Para Mujer', 'Floral', 'Luminoso'],
        onSale: true,
        tagline: "L'Essence · Yanbal",
        price: 148000,
        accent: '#D4A54A',
        description: 'Bouquet luminoso de flor de mimosa con destellos frutales suaves y elegantes.',
        variantLabel: 'Presentación',
        variants: ['50 ml'],
        image: "imagenes/Marcas/YANBAL/L'ESSENCE MIMOSA RADIANTE.png",
      },
      {
        id: 'perf-lessence-orquidea',
        name: "L'Essence Orquídea Exótica",
        brand: 'Yanbal',
        subcategory: 'Florales',
        tags: ['Para Mujer', 'Floral', 'Noche / Especial'],
        onSale: false,
        tagline: "L'Essence · Yanbal",
        price: 148000,
        accent: '#9E5E82',
        description: 'Orquídea exótica envolvente con un toque dulce sofisticado y femenino.',
        variantLabel: 'Presentación',
        variants: ['50 ml'],
        image: "imagenes/Marcas/YANBAL/L'ESSENCE ORQUIDEA EXÓTICA.png",
      },
      {
        id: 'perf-lessence-cerezo',
        name: "L'Essence Flor de Cerezo",
        brand: 'Yanbal',
        subcategory: 'Florales',
        tags: ['Para Mujer', 'Floral', 'Día a Día'],
        onSale: false,
        tagline: "L'Essence · Yanbal",
        price: 148000,
        accent: '#C98A96',
        description: 'Delicada flor de cerezo con notas frescas y aterciopeladas de primavera.',
        variantLabel: 'Presentación',
        variants: ['50 ml'],
        image: "imagenes/Marcas/YANBAL/L'ESSENSE FLOR DE CEREZO.jpg",
      },
      {
        id: 'perf-lessence-violeta',
        name: "L'Essence Violeta Salvaje",
        brand: 'Yanbal',
        subcategory: 'Florales',
        tags: ['Para Mujer', 'Floral', 'Día a Día'],
        onSale: false,
        tagline: "L'Essence · Yanbal",
        price: 148000,
        accent: '#7E5E8C',
        description: 'Violeta silvestre con acorde limpio y empolvado de larga duración.',
        variantLabel: 'Presentación',
        variants: ['50 ml'],
        image: "imagenes/Marcas/YANBAL/L'ESSENSE VIOLETA SALVAJE.jpg",
      },
      {
        id: 'perf-musk-blanc',
        name: 'Musk Blanc Eau de Parfum',
        brand: 'Yanbal',
        subcategory: 'Para Hombre',
        tags: ['Natural', 'Día a Día'],
        onSale: false,
        tagline: 'Fresco Amaderado · Yanbal',
        price: 155000,
        accent: '#7D8A94',
        description: 'Almizcle blanco limpio con maderas claras y un frescor atemporal.',
        variantLabel: 'Presentación',
        variants: ['100 ml'],
        image: 'imagenes/Marcas/YANBAL/MUSK BLANC.png',
      },
      {
        id: 'perf-musk',
        name: 'Musk Eau de Parfum',
        brand: 'Yanbal',
        subcategory: 'Para Hombre',
        tags: ['Ambarado', 'Noche / Especial'],
        onSale: false,
        tagline: 'Oriental Amaderado · Yanbal',
        price: 155000,
        accent: '#825F4B',
        description: 'Clásico intenso con almizcle cálido, especias y maderas profundas.',
        variantLabel: 'Presentación',
        variants: ['100 ml'],
        image: 'imagenes/Marcas/YANBAL/MUSK.jpg',
      },
      {
        id: 'perf-ohm-black',
        name: 'Ohm Black Parfum',
        brand: 'Yanbal',
        subcategory: 'Para Hombre',
        tags: ['Ambarado', 'Noche / Especial'],
        onSale: true,
        tagline: 'Maderoso Especiado · Yanbal',
        price: 185000,
        accent: '#4A4346',
        description: 'Seductor y nocturno, con notas de lavanda negra, pimienta y madera de oud.',
        variantLabel: 'Presentación',
        variants: ['100 ml'],
        image: 'imagenes/Marcas/YANBAL/OHM BLACK.jpg',
      },
      {
        id: 'perf-ohm-now',
        name: 'Ohm Now Eau de Parfum',
        brand: 'Yanbal',
        subcategory: 'Para Hombre',
        tags: ['Día a Día', 'Natural'],
        onSale: false,
        tagline: 'Fresco Moderno · Yanbal',
        price: 178000,
        accent: '#5A7891',
        description: 'Aroma masculino contemporáneo con bergamota, salvia y maderas limpias.',
        variantLabel: 'Presentación',
        variants: ['100 ml'],
        image: 'imagenes/Marcas/YANBAL/OHM NOW.jpg',
      },
      {
        id: 'perf-ohm',
        name: 'Ohm Eau de Parfum',
        brand: 'Yanbal',
        subcategory: 'Para Hombre',
        tags: ['Día a Día', 'Ambarado'],
        onSale: false,
        tagline: 'Clásico Masculino · Yanbal',
        price: 175000,
        accent: '#7A6855',
        description: 'Inconfundible mezcla de lavanda, toronja y cedro para el hombre elegante.',
        variantLabel: 'Presentación',
        variants: ['100 ml'],
        image: 'imagenes/Marcas/YANBAL/OHM.png',
      },
      {
        id: 'perf-osadia-hombre',
        name: 'Osadía Hombre',
        brand: 'Yanbal',
        subcategory: 'Para Hombre',
        tags: ['Ambarado', 'Noche / Especial'],
        onSale: false,
        tagline: 'Maderoso · Yanbal',
        price: 165000,
        accent: '#8C4E3E',
        description: 'Audaz y cálido con notas de hierba luisa, café tostado y maderas oscuras.',
        variantLabel: 'Presentación',
        variants: ['75 ml'],
        image: 'imagenes/Marcas/YANBAL/OSADIA HOMBRE.png',
      },
      {
        id: 'perf-osadia-infinita',
        name: 'Osadía Infinita Mujer',
        brand: 'Yanbal',
        subcategory: 'Florales',
        tags: ['Para Mujer', 'Floral', 'Noche / Especial'],
        onSale: false,
        tagline: 'Floral Frutal · Yanbal',
        price: 165000,
        accent: '#B55B6E',
        description: 'Femenina y magnética con flor de naranjo, granada y maderas sensuales.',
        variantLabel: 'Presentación',
        variants: ['50 ml'],
        image: 'imagenes/Marcas/YANBAL/OSADIA INFINITA.jpg',
      },
      {
        id: 'perf-solo',
        name: 'Solo Parfum',
        brand: 'Yanbal',
        subcategory: 'Para Hombre',
        tags: ['Ambarado', 'Noche / Especial'],
        onSale: true,
        tagline: 'Alta Fijación · Yanbal',
        price: 195000,
        accent: '#6E5A4F',
        description: 'Elegancia pura en un frasco icónico con cuero, jengibre y maderas intensas.',
        variantLabel: 'Presentación',
        variants: ['80 ml'],
        image: 'imagenes/Marcas/YANBAL/SOLO.jpg',
      },
      {
        id: 'perf-soy-glow',
        name: 'Soy Glow Colonia',
        brand: 'Yanbal',
        subcategory: 'Florales',
        tags: ['Para Mujer', 'Luminoso', 'Día a Día'],
        onSale: false,
        tagline: 'Colonia · 200 ml Yanbal',
        price: 78000,
        accent: '#D4947A',
        description: 'Fresca, chispeante y juvenil con notas frutales luminosas para todo el día.',
        variantLabel: 'Presentación',
        variants: ['200 ml'],
        image: 'imagenes/Marcas/YANBAL/SOY GLOW.jpg',
      },
      {
        id: 'perf-soy-poderosa',
        name: 'Soy Poderosa Colonia',
        brand: 'Yanbal',
        subcategory: 'Ambarados & Dulces',
        tags: ['Para Mujer', 'Ambarado', 'Día a Día'],
        onSale: false,
        tagline: 'Colonia · 200 ml Yanbal',
        price: 78000,
        accent: '#9C556A',
        description: 'Aroma envolvente con frutos rojos y un toque dulce lleno de actitud.',
        variantLabel: 'Presentación',
        variants: ['200 ml'],
        image: 'imagenes/Marcas/YANBAL/SOY PODEROSA.jpg',
      },
      {
        id: 'perf-soy-sexy',
        name: 'Soy Sexy Colonia',
        brand: 'Yanbal',
        subcategory: 'Florales',
        tags: ['Para Mujer', 'Floral', 'Noche / Especial'],
        onSale: false,
        tagline: 'Colonia · 200 ml Yanbal',
        price: 78000,
        accent: '#C4535E',
        description: 'Notas florales dulces y atrevidas con un fondo cálido irresistible.',
        variantLabel: 'Presentación',
        variants: ['200 ml'],
        image: 'imagenes/Marcas/YANBAL/SOY SEXY.png',
      },
      {
        id: 'perf-soy-unica',
        name: 'Soy Única Colonia',
        brand: 'Yanbal',
        subcategory: 'Florales',
        tags: ['Para Mujer', 'Floral', 'Día a Día'],
        onSale: false,
        tagline: 'Colonia · 200 ml Yanbal',
        price: 78000,
        accent: '#B07484',
        description: 'Ligera y auténtica con flores blancas y un toque suave de durazno.',
        variantLabel: 'Presentación',
        variants: ['200 ml'],
        image: 'imagenes/Marcas/YANBAL/SOY ÚNICA.jpg',
      },
      {
        id: 'perf-xool-active',
        name: 'Xool Active',
        brand: 'Yanbal',
        subcategory: 'Para Hombre',
        tags: ['Natural', 'Día a Día'],
        onSale: false,
        tagline: 'Fresco Deportivo · Yanbal',
        price: 125000,
        accent: '#4C7C8C',
        description: 'Fragancia acuática y cítrica diseñada para acompañar un ritmo activo.',
        variantLabel: 'Presentación',
        variants: ['110 ml'],
        image: 'imagenes/Marcas/YANBAL/XOOL ACTIVE.jpg',
      },
      {
        id: 'perf-zentro',
        name: 'Zentro Eau de Parfum',
        brand: 'Yanbal',
        subcategory: 'Para Hombre',
        tags: ['Ambarado', 'Noche / Especial'],
        onSale: false,
        tagline: 'Oriental Especiado · Yanbal',
        price: 179000,
        accent: '#6B5C6E',
        description: 'Sofisticado equilibrio entre yuzu, cedro y haba tonka con gran estela.',
        variantLabel: 'Presentación',
        variants: ['75 ml'],
        image: 'imagenes/Marcas/YANBAL/ZENTRO.png',
      },
    ],
  },
  {
    id: 'belleza',
    number: '02',
    name: 'Belleza',
    description: 'Cuidado facial y maquillaje luminoso diseñado para resaltar tu brillo natural.',
    subcategories: ['Skincare & Sérums', 'Labios', 'Ojos & Paletas', 'Cuidado Corporal'],
    layout: 'grid',
    transition: 'stagger',
    theme: {
      bg: '#F3ECF9',
      text: '#261E2E',
      accent: '#7D5BA6',
      pillBg: 'rgba(241, 231, 252, 0.86)',
      pillBorder: 'rgba(125, 91, 166, 0.24)',
      isDark: false,
    },
    products: [
      {
        id: 'bell-serum-glow',
        name: 'Sérum Luminoso Rose Glow',
        brand: "L'BEL",
        subcategory: 'Skincare & Sérums',
        tags: ['Luminoso', 'Natural', 'Día a Día'],
        onSale: true,
        tagline: 'Skincare · 30 ml',
        price: 98000,
        accent: '#C97B84',
        description: 'Fórmula ligera con ácido hialurónico y extracto de rosa mosqueta para una piel radiante.',
        variantLabel: 'Tamaño',
        variants: ['30 ml', '50 ml'],
        image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
      },
      {
        id: 'bell-lip-silk',
        name: 'Labial Seda Satinada',
        brand: 'Ésika',
        subcategory: 'Labios',
        tags: ['Satinado', 'Día a Día'],
        onSale: false,
        tagline: 'Maquillaje · Larga duración',
        price: 58000,
        accent: '#A84E5A',
        description: 'Color intenso con acabado aterciopelado que hidrata sin resecar durante todo el día.',
        variantLabel: 'Tono',
        variants: ['Rose Nude', 'Malva', 'Terracota'],
        image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=80',
      },
      {
        id: 'bell-paleta-nude',
        name: 'Paleta Esencia Rose Gold',
        brand: 'Avon',
        subcategory: 'Ojos & Paletas',
        tags: ['Luminoso', 'Noche / Especial'],
        onSale: false,
        tagline: 'Sombras · 12 tonos',
        price: 125000,
        accent: '#9C6B6E',
        description: 'Tonos mate y metálicos ultra pigmentados pensados para looks de día y de noche.',
        variantLabel: 'Edición',
        variants: ['Clásica', 'Nocturna'],
        image: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'hogar',
    number: '03',
    name: 'Hogar',
    description: 'Piezas aromáticas y decorativas que transforman tus espacios en un refugio elegante.',
    subcategories: ['Velas & Aromas', 'Decoración', 'Textiles'],
    layout: 'grid',
    transition: 'stack',
    theme: {
      bg: '#121622',
      text: '#FAF5F4',
      accent: '#E2A8AC',
      pillBg: 'rgba(20, 25, 39, 0.88)',
      pillBorder: 'rgba(226, 168, 172, 0.24)',
      isDark: true,
    },
    products: [
      {
        id: 'hog-vela-seda',
        name: 'Vela Artesanal Cera de Soya',
        brand: 'Natura',
        subcategory: 'Velas & Aromas',
        tags: ['Hogar', 'Ambarado', 'Natural'],
        onSale: true,
        tagline: 'Aroma · Vainilla & Higo',
        price: 72000,
        accent: '#A67C6D',
        description: 'Vertida a mano en recipiente cerámico minimalista con más de 45 horas de duración.',
        variantLabel: 'Aroma',
        variants: ['Vainilla & Higo', 'Rosa & Sándalo'],
        image: 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=900&q=80',
      },
      {
        id: 'hog-difusor-ambar',
        name: 'Difusor de Varillas Luxury',
        brand: 'YANIS5D',
        subcategory: 'Velas & Aromas',
        tags: ['Hogar', 'Ambarado'],
        onSale: false,
        tagline: 'Aromatizador · 200 ml',
        price: 89000,
        accent: '#8F6258',
        description: 'Perfuma suavemente tu sala o habitación con aceites esenciales de liberación continua.',
        variantLabel: 'Aroma',
        variants: ['Té Blanco', 'Ámbar Dulce'],
        image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80',
      },
      {
        id: 'hog-jarron-org',
        name: 'Jarrón Cerámica Escultural',
        brand: 'YANIS5D',
        subcategory: 'Decoración',
        tags: ['Hogar', 'Natural'],
        onSale: false,
        tagline: 'Decoración · Acabado mate',
        price: 115000,
        accent: '#B08982',
        description: 'Diseño orgánico contemporáneo perfecto para flores secas o como pieza central.',
        variantLabel: 'Color',
        variants: ['Marfil', 'Rosa Arena'],
        image: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=900&q=80',
      },
      {
        id: 'hog-manta-lino',
        name: 'Manta Tejida Soft Touch',
        brand: 'YANIS5D',
        subcategory: 'Textiles',
        tags: ['Hogar', 'Natural'],
        onSale: false,
        tagline: 'Textil · 130 x 170 cm',
        price: 145000,
        accent: '#9A6E73',
        description: 'Textura cálida y ligera en tono palo de rosa suave para sofá o cama.',
        variantLabel: 'Color',
        variants: ['Palo de Rosa', 'Crema'],
        image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'ropa',
    number: '04',
    name: 'Ropa',
    description: 'Siluetas modernas, telas con caída impecable y tonos pensados para destacar con sutileza.',
    subcategories: ['Blazers & Conjuntos', 'Vestidos', 'Casual Chic'],
    layout: 'grid',
    transition: 'stack',
    theme: {
      bg: '#E4EFE9',
      text: '#1C2A24',
      accent: '#49705E',
      pillBg: 'rgba(225, 239, 231, 0.86)',
      pillBorder: 'rgba(73, 112, 94, 0.24)',
      isDark: false,
    },
    products: [
      {
        id: 'rop-blazer-satin',
        name: 'Blazer Estructurado Rose',
        brand: 'Leonisa',
        subcategory: 'Blazers & Conjuntos',
        tags: ['Satinado', 'Día a Día', 'Noche / Especial'],
        onSale: false,
        tagline: 'Colección Cápsula',
        price: 245000,
        accent: '#9E686F',
        description: 'Corte entallado moderno con forro suave y botones minimalistas tono a tono.',
        variantLabel: 'Talla',
        variants: ['S', 'M', 'L'],
        image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80',
      },
      {
        id: 'rop-vestido-seda',
        name: 'Vestido Midi Caída Seda',
        brand: 'YANIS5D',
        subcategory: 'Vestidos',
        tags: ['Satinado', 'Luminoso', 'Noche / Especial'],
        onSale: true,
        tagline: 'Elegancia Nocturna',
        price: 220000,
        accent: '#B3787E',
        description: 'Tejido satinado con brillo sutil que estiliza la figura y ofrece máxima comodidad.',
        variantLabel: 'Talla',
        variants: ['XS', 'S', 'M', 'L'],
        image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80',
      },
      {
        id: 'rop-conjunto-lino',
        name: 'Conjunto Lino Contemporáneo',
        brand: 'Leonisa',
        subcategory: 'Casual Chic',
        tags: ['Natural', 'Día a Día'],
        onSale: false,
        tagline: 'Dos piezas · Fresco',
        price: 198000,
        accent: '#8D6E6B',
        description: 'Blusa fluida y pantalón de tiro alto en mezcla de lino premium para un look impecable.',
        variantLabel: 'Talla',
        variants: ['S', 'M', 'L'],
        image: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'calzado',
    number: '05',
    name: 'Calzado',
    description: 'El cierre perfecto de cada look: diseño sofisticado y comodidad pensada para cada paso.',
    subcategories: ['Tacones & Sandalias', 'Botines', 'Mocasines'],
    layout: 'grid',
    transition: 'contrast',
    theme: {
      bg: '#F3E6D6',
      text: '#2C2119',
      accent: '#A86E44',
      pillBg: 'rgba(247, 235, 219, 0.86)',
      pillBorder: 'rgba(168, 110, 68, 0.24)',
      isDark: false,
    },
    products: [
      {
        id: 'cal-sandalia-aura',
        name: 'Sandalia Tacón Aura Rose',
        brand: 'YANIS5D',
        subcategory: 'Tacones & Sandalias',
        tags: ['Luminoso', 'Noche / Especial'],
        onSale: true,
        tagline: 'Acabado Metalizado',
        price: 195000,
        accent: '#D99B9F',
        description: 'Tiras finas minimalistas y plantilla acolchada para disfrutar toda la noche con estilo.',
        variantLabel: 'Talla',
        variants: ['36', '37', '38', '39'],
        image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=80',
      },
      {
        id: 'cal-botin-velvet',
        name: 'Botín Urbano Elegante',
        brand: 'YANIS5D',
        subcategory: 'Botines',
        tags: ['Día a Día', 'Noche / Especial'],
        onSale: false,
        tagline: 'Cuero Vegano · Tacón medio',
        price: 235000,
        accent: '#C48B8F',
        description: 'Líneas limpias, ajuste cómodo y suela antideslizante para elevar cualquier outfit.',
        variantLabel: 'Talla',
        variants: ['36', '37', '38', '39', '40'],
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
      },
      {
        id: 'cal-mocasin-perla',
        name: 'Mocasín Clásico Perla',
        brand: 'YANIS5D',
        subcategory: 'Mocasines',
        tags: ['Natural', 'Día a Día'],
        onSale: false,
        tagline: 'Casual Chic',
        price: 178000,
        accent: '#D4A5A5',
        description: 'Versátil, ligero y con herraje sutil en tono oro rosa. Ideal para oficina o fin de semana.',
        variantLabel: 'Talla',
        variants: ['36', '37', '38', '39'],
        image: 'https://images.unsplash.com/photo-1560343090-f0409e92791a?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    id: 'accesorios',
    number: '06',
    name: 'Accesorios',
    description: 'Detalles que completan tu estilo: bolsos, gafas, joyería y relojes con acabados cuidados.',
    subcategories: ['Bolsos', 'Gafas', 'Joyería', 'Relojes'],
    layout: 'grid',
    transition: 'stack',
    theme: {
      bg: '#E3F1F2',
      text: '#12292D',
      accent: '#2F7480',
      pillBg: 'rgba(226, 242, 244, 0.86)',
      pillBorder: 'rgba(47, 116, 128, 0.24)',
      isDark: false,
    },
    products: [
      {
        id: 'acc-bolso-mini',
        name: 'Bolso Mini Estructurado',
        brand: 'YANIS5D',
        subcategory: 'Bolsos',
        tags: ['Noche / Especial', 'Luminoso'],
        onSale: true,
        tagline: 'Herraje Dorado · Cadena',
        price: 165000,
        accent: '#2F7480',
        description: 'Bolso compacto de línea estructurada con cadena dorada desmontable y cierre metálico.',
        variantLabel: 'Color',
        variants: ['Verde petróleo', 'Negro', 'Rosa'],
        image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80',
      },
      {
        id: 'acc-gafas-sol',
        name: 'Gafas de Sol Cat-Eye',
        brand: 'YANIS5D',
        subcategory: 'Gafas',
        tags: ['Día a Día', 'Luminoso'],
        onSale: false,
        tagline: 'Protección UV400',
        price: 98000,
        accent: '#8A5A44',
        description: 'Monturas livianas con lentes polarizados y protección UV400 para el día a día.',
        variantLabel: 'Color',
        variants: ['Carey', 'Negro'],
        image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80',
      },
      {
        id: 'acc-reloj-rose',
        name: 'Reloj Minimal Rose',
        brand: 'YANIS5D',
        subcategory: 'Relojes',
        tags: ['Día a Día', 'Satinado'],
        onSale: false,
        tagline: 'Acero · Correa Cuero',
        price: 215000,
        accent: '#B48A78',
        description: 'Caja delgada, esfera limpia y correa en cuero vegano para un look sobrio.',
        variantLabel: 'Color',
        variants: ['Oro rosa', 'Plateado'],
        image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=900&q=80',
      },
      {
        id: 'acc-collar-perla',
        name: 'Collar Perla y Oro',
        brand: 'YANIS5D',
        subcategory: 'Joyería',
        tags: ['Noche / Especial', 'Natural'],
        onSale: true,
        tagline: 'Baño de Oro 18k',
        price: 128000,
        accent: '#C9A25E',
        description: 'Cadena fina con dije de perla cultivada y baño de oro hipoalergénico.',
        variantLabel: 'Largo',
        variants: ['40 cm', '45 cm'],
        image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
];

export function findProductById(productId) {
  for (const category of CATEGORIES) {
    const found = category.products.find((p) => p.id === productId);
    if (found) return { product: found, category };
  }
  return null;
}

export function getEffectivePrice(product) {
  if (product.onSale && typeof product.salePrice === 'number' && product.salePrice > 0 && product.salePrice < product.price) {
    return product.salePrice;
  }
  return product.price;
}

export function getAvailableStock(product) {
  if (product.soldOut) return 0;
  return typeof product.stock === 'number' ? product.stock : 8;
}

export function isProductSoldOut(product) {
  return Boolean(product.soldOut) || getAvailableStock(product) <= 0;
}

const OVERRIDES_KEY = 'yanis5d_price_overrides_v2';
const FILTERS_KEY = 'yanis5d_filters_schema_v1';

// Inicializar valores por defecto de stock y salePrice en el catálogo base
for (const category of CATEGORIES) {
  for (const product of category.products) {
    if (typeof product.stock !== 'number') {
      product.stock = 8;
    }
    if (typeof product.soldOut !== 'boolean') {
      product.soldOut = product.stock <= 0;
    }
    if (product.onSale && typeof product.salePrice !== 'number') {
      product.salePrice = Math.max(1000, Math.round((product.price * 0.85) / 1000) * 1000);
    }
  }
}

export function getPriceOverrides() {
  try {
    return JSON.parse(localStorage.getItem(OVERRIDES_KEY) || '{}');
  } catch {
    return {};
  }
}

export function applyPriceOverrides() {
  let deletedIds = [];
  try {
    const raw = localStorage.getItem('yanis_deleted_products_v1');
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) deletedIds = parsed;
  } catch {
    // Ignorar
  }
  if (deletedIds.length) {
    const delSet = new Set(deletedIds);
    for (const category of CATEGORIES) {
      category.products = category.products.filter((p) => !delSet.has(p.id));
    }
    for (let i = PRODUCTS.length - 1; i >= 0; i--) {
      if (delSet.has(PRODUCTS[i].id)) PRODUCTS.splice(i, 1);
    }
  }

  const overrides = getPriceOverrides();
  for (const category of CATEGORIES) {
    for (const product of category.products) {
      const ov = overrides[product.id];
      if (!ov) continue;
      if (typeof ov.tagline === 'string') product.tagline = ov.tagline;
      if (typeof ov.name === 'string') product.name = ov.name;
      if (typeof ov.description === 'string') product.description = ov.description;
      if (typeof ov.price === 'number' && ov.price > 0) product.price = ov.price;
      if (typeof ov.onSale === 'boolean') product.onSale = ov.onSale;
      if (typeof ov.salePrice === 'number') product.salePrice = ov.salePrice;
      if (typeof ov.stock === 'number' && ov.stock >= 0) product.stock = ov.stock;
      if (typeof ov.soldOut === 'boolean') product.soldOut = ov.soldOut;
      if (typeof ov.hidden === 'boolean') product.hidden = ov.hidden;
      if (Array.isArray(ov.tags)) product.tags = ov.tags;
      if (typeof ov.subcategory === 'string') product.subcategory = ov.subcategory;
      if (Array.isArray(ov.variants) && ov.variants.length) product.variants = ov.variants;
      if (typeof ov.variantLabel === 'string' && ov.variantLabel.trim()) product.variantLabel = ov.variantLabel.trim();
    }
  }
}

export function setProductOverride(productId, patch) {
  const overrides = getPriceOverrides();
  overrides[productId] = { ...(overrides[productId] || {}), ...patch };
  try {
    localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrides));
  } catch {
    // Ignorar si almacenamiento restringido
  }
  const match = findProductById(productId);
  if (match) {
    const p = match.product;
    if (typeof patch.tagline === 'string') p.tagline = patch.tagline;
    if (typeof patch.name === 'string') p.name = patch.name;
    if (typeof patch.description === 'string') p.description = patch.description;
    if (typeof patch.price === 'number' && patch.price > 0) p.price = patch.price;
    if (typeof patch.onSale === 'boolean') p.onSale = patch.onSale;
    if (typeof patch.salePrice === 'number') p.salePrice = patch.salePrice;
    if (typeof patch.stock === 'number' && patch.stock >= 0) p.stock = patch.stock;
    if (typeof patch.soldOut === 'boolean') p.soldOut = patch.soldOut;
    if (typeof patch.hidden === 'boolean') p.hidden = patch.hidden;
    if (Array.isArray(patch.tags)) p.tags = patch.tags;
    if (typeof patch.subcategory === 'string') p.subcategory = patch.subcategory;
    if (Array.isArray(patch.variants) && patch.variants.length) p.variants = patch.variants;
    if (typeof patch.variantLabel === 'string' && patch.variantLabel.trim()) p.variantLabel = patch.variantLabel.trim();
  }
}

export function deleteProduct(productId) {
  const idx = PRODUCTS.findIndex((p) => p.id === productId);
  if (idx !== -1) PRODUCTS.splice(idx, 1);
  for (const category of CATEGORIES) {
    const cIdx = category.products.findIndex((p) => p.id === productId);
    if (cIdx !== -1) category.products.splice(cIdx, 1);
  }
  try {
    const key = 'yanis_deleted_products_v1';
    const raw = localStorage.getItem(key);
    const list = raw ? JSON.parse(raw) : [];
    if (Array.isArray(list) && !list.includes(productId)) {
      list.push(productId);
      localStorage.setItem(key, JSON.stringify(list));
    }
  } catch {
    // Ignorar
  }
}

export function resetPriceOverrides() {
  try {
    localStorage.removeItem(OVERRIDES_KEY);
  } catch {
    // Ignorar
  }
}

export function getDefaultFilterSchema() {
  const allProducts = CATEGORIES.flatMap((c) => c.products);
  const prices = allProducts.map((p) => p.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  return [
    ...CATEGORIES.map((cat, idx) => ({
      id: `cat-${cat.id}`,
      type: 'category',
      categoryId: cat.id,
      title: cat.name,
      isOpen: idx === 0,
      items: (cat.subcategories || []).map((s) => ({ id: `${cat.id}-${s}`, label: s })),
    })),
    {
      id: 'grp-price',
      type: 'range',
      title: 'Precio',
      min: minPrice,
      max: maxPrice,
      step: 5000,
    },
    {
      id: 'grp-brands',
      type: 'tags',
      title: 'Marcas',
      matchField: 'brand',
      items: BRAND_LIST.map((b) => ({ id: `brand-${b}`, label: b })),
    },
    {
      id: 'grp-aroma',
      type: 'pills',
      title: 'Aroma y Acabado',
      items: ['Floral', 'Ambarado', 'Luminoso', 'Satinado', 'Natural'].map((t) => ({
        id: `pill-${t}`,
        label: t,
      })),
    },
    {
      id: 'grp-occasion',
      type: 'pills',
      title: 'Estilo y Ocasión',
      items: ['Para Mujer', 'Día a Día', 'Noche / Especial', 'Hogar'].map((t) => ({
        id: `occ-${t}`,
        label: t,
      })),
    },
    {
      id: 'grp-sale',
      type: 'toggle',
      title: 'Solo en Oferta %',
      filterKey: 'saleOnly',
    },
  ];
}

export function getFilterSchema() {
  try {
    const raw = localStorage.getItem(FILTERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        parsed.forEach((grp) => {
          if (grp.categoryId === 'ropa' && grp.title === 'Vestimenta') {
            grp.title = 'Ropa';
          }
        });
        // Asegurar que las categorías nuevas (p. ej. Accesorios) aparezcan en filtros guardados
        const defaults = getDefaultFilterSchema();
        const lastCatIdx = parsed.map((g) => g.type).lastIndexOf('category');
        defaults
          .filter((d) => d.type === 'category')
          .forEach((d) => {
            if (!parsed.some((g) => g.type === 'category' && g.categoryId === d.categoryId)) {
              parsed.splice(Math.max(lastCatIdx + 1, 0), 0, { ...d, isOpen: false });
            }
          });
        return parsed;
      }
    }
  } catch {
    // Ignorar
  }
  return getDefaultFilterSchema();
}

export function saveFilterSchema(schema) {
  try {
    localStorage.setItem(FILTERS_KEY, JSON.stringify(schema));
  } catch {
    // Ignorar
  }
}

export function resetFilterSchema() {
  try {
    localStorage.removeItem(FILTERS_KEY);
  } catch {
    // Ignorar
  }
}

// Aplicar cambios guardados al cargar el catálogo
applyPriceOverrides();

function inferCategoryId(entry) {
  const txt = `${entry.name} ${entry.image}`.toLowerCase();
  if (/desodorante|biomilk|loción|locion|jabon|jabón|crema|serum|sérum|labial|base|rubor|polvo|tinta|pestanina|mystic/.test(txt)) {
    return 'belleza';
  }
  if (/zapato|sandalia|botin|botín|tenis|mocasin|mocasín|tacón|tacon/.test(txt)) {
    return 'calzado';
  }
  if (/vestido|blazer|blusa|pantalon|pantalón|conjunto|lenceria|lencería|faja|brassier|top/.test(txt)) {
    return 'ropa';
  }
  if (/vela|difusor|jarron|jarrón|manta|cojin|cojín|hogar/.test(txt)) {
    return 'hogar';
  }
  return 'perfumeria';
}

let brandFolderCounts = {};

export function getBrandFolderCount(brand) {
  if (Object.prototype.hasOwnProperty.call(brandFolderCounts, brand)) {
    return brandFolderCounts[brand];
  }
  return null;
}

export async function loadAutoBrandProducts() {
  try {
    const res = await fetch('js/data/marcas-manifest.json?t=' + Date.now());
    if (!res.ok) return;
    const payload = await res.json();
    const entries = Array.isArray(payload) ? payload : payload?.items;
    if (!Array.isArray(payload) && payload?.counts && typeof payload.counts === 'object') {
      brandFolderCounts = payload.counts;
    }
    if (!Array.isArray(entries)) return;

    const existingImages = new Set(
      CATEGORIES.flatMap((c) => c.products.map((p) => p.image.toLowerCase()))
    );

    for (const entry of entries) {
      if (!entry?.image || existingImages.has(entry.image.toLowerCase())) continue;
      if (entry.image.toLowerCase().includes('/sin fondo/')) continue;

      const catId = inferCategoryId(entry);
      const targetCat = CATEGORIES.find((c) => c.id === catId) || CATEGORIES[0];
      const slug = entry.image
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      targetCat.products.push({
        id: `auto-${slug}`,
        name: entry.name,
        brand: entry.brand || 'YANIS5D',
        subcategory: targetCat.subcategories?.[0] || '',
        tags: [entry.brand || 'YANIS5D'],
        onSale: false,
        stock: 8,
        soldOut: false,
        tagline: `${entry.brand} · Nuevo ingreso`,
        price: 85000,
        accent: '#A96E74',
        description: `Producto original ${entry.brand} disponible en YANIS5D.`,
        variantLabel: 'Presentación',
        variants: ['Estándar'],
        image: entry.image,
      });

      existingImages.add(entry.image.toLowerCase());
    }

    applyPriceOverrides();
  } catch {
    // Ignorar si no hay manifest disponible
  }
}
