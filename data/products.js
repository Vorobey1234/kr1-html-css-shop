// Данные товаров каталога. Раньше три товара были тремя статическими
// HTML-страницами (product.html, product-2.html, product-3.html),
// теперь страница товара строится сервером из этого списка.

const products = [
  {
    id: 1,
    name: 'Товар 1',
    price: 1000,
    description: 'Краткое описание учебного товара.',
    detail: 'Учебный товар интернет-магазина. Эта страница содержит описание, стоимость и основные характеристики товара.',
    categories: ['popular'],
    badge: 'Хит продаж',
    modifier: 'product-card--featured',
    image: '/images/product-1.svg',
    alt: 'Иллюстрация товара 1 — товар в фирменной упаковке'
  },
  {
    id: 2,
    name: 'Товар 2',
    price: 1500,
    description: 'Краткое описание учебного товара.',
    detail: 'Учебный товар интернет-магазина. Эта страница содержит описание, стоимость и основные характеристики товара.',
    categories: ['new'],
    badge: 'Новинка',
    modifier: '',
    image: '/images/product-2.svg',
    alt: 'Иллюстрация товара 2 — товар в фирменной упаковке'
  },
  {
    id: 3,
    name: 'Товар 3',
    price: 2000,
    description: 'Краткое описание учебного товара.',
    detail: 'Учебный товар интернет-магазина. Эта страница содержит описание, стоимость и основные характеристики товара.',
    categories: ['new'],
    badge: 'Скидка',
    modifier: 'product-card--discount',
    image: '/images/product-3.svg',
    alt: 'Иллюстрация товара 3 — товар в фирменной упаковке'
  }
];

function findProduct(id) {
  const numericId = Number(id);
  return products.find((product) => product.id === numericId) || null;
}

function popularProducts() {
  return products.filter((product) => product.categories.includes('popular'));
}

module.exports = { products, findProduct, popularProducts };
