const path = require('path');

const express = require('express');
const { products, findProduct, popularProducts } = require('./data/products');
const { addOrder, allOrders } = require('./data/orders');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Новая функция: логирование запросов с временем ответа.
app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} — ${res.statusCode} (${Date.now() - startedAt} ms)`);
  });
  next();
});

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

const TOPICS = ['product', 'consultation', 'delivery'];
const PHONE_PATTERN = /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateOrder(body) {
  const values = {
    name: (body.name || '').trim(),
    email: (body.email || '').trim(),
    phone: (body.phone || '').trim(),
    date: (body.date || '').trim(),
    topic: body.topic || '',
    product: body.product || '',
    comment: (body.comment || '').trim()
  };

  const errors = {};
  if (values.name.length < 2) errors.name = 'Укажите имя (минимум 2 символа).';
  if (!EMAIL_PATTERN.test(values.email)) errors.email = 'Укажите корректный e-mail.';
  if (!PHONE_PATTERN.test(values.phone)) errors.phone = 'Формат: +7 (900) 000-00-00.';
  if (!TOPICS.includes(values.topic)) errors.topic = 'Выберите тему заявки.';
  if (!products.some((product) => product.name === values.product)) {
    errors.product = 'Выберите товар.';
  }
  if (!body.agreement) errors.agreement = 'Требуется согласие на обработку данных.';

  return { values, errors };
}

// Главная страница.
app.get('/', (req, res) => {
  res.render('index', {
    active: 'index',
    title: 'Учебный интернет-магазин',
    products: popularProducts()
  });
});

// Каталог: фильтры применяются на сервере (перенос из статической разметки).
app.get('/catalog', (req, res) => {
  const categories = [].concat(req.query.category || []).filter(Boolean);
  const selected = categories.length > 0 ? categories : ['all'];
  const priceFrom = Number(req.query['price-from']) || 0;
  const priceTo = Number(req.query['price-to']) || Infinity;

  const filtered = products.filter((product) => {
    const byCategory =
      selected.includes('all') ||
      product.categories.some((category) => selected.includes(category));
    const byPrice = product.price >= priceFrom && product.price <= priceTo;
    return byCategory && byPrice;
  });

  res.render('catalog', {
    active: 'catalog',
    title: 'Каталог товаров — Учебный интернет-магазин',
    products: filtered,
    selected,
    priceFrom: req.query['price-from'] || '',
    priceTo: req.query['price-to'] || ''
  });
});

// Страница товара: одна динамическая страница вместо трёх статических.
app.get('/products/:id', (req, res, next) => {
  const product = findProduct(req.params.id);
  if (!product) {
    next();
    return;
  }
  res.render('product', {
    active: 'product',
    title: `${product.name} — Учебный интернет-магазин`,
    product
  });
});

// Форма заявки: выбранный товар подставляется на сервере (перенос из js/main.js).
app.get('/order', (req, res) => {
  const product = findProduct(req.query.product);
  res.render('order', {
    active: 'order',
    title: 'Оформление заявки — Учебный интернет-магазин',
    products,
    values: {},
    errors: {},
    selectedProduct: product ? product.name : ''
  });
});

// Обработка заявки: валидация и сохранение на сервере (перенос из js/main.js).
app.post('/order', (req, res) => {
  const { values, errors } = validateOrder(req.body);

  if (Object.keys(errors).length > 0) {
    res.status(422).render('order', {
      active: 'order',
      title: 'Оформление заявки — Учебный интернет-магазин',
      products,
      values,
      errors,
      selectedProduct: values.product
    });
    return;
  }

  const order = addOrder(values);
  res.render('order-success', {
    active: 'order',
    title: 'Заявка отправлена — Учебный интернет-магазин',
    order
  });
});

// Тот же обработчик для модального окна на главной и в каталоге.
app.post('/api/order', (req, res) => {
  const { values, errors } = validateOrder(req.body);

  if (Object.keys(errors).length > 0) {
    res.status(422).json({ ok: false, errors });
    return;
  }

  const order = addOrder(values);
  res.json({ ok: true, order });
});

// Контакты.
app.get('/contacts', (req, res) => {
  res.render('contacts', {
    active: 'contacts',
    title: 'Контакты — Учебный интернет-магазин'
  });
});

// Новая функция: страница списка отправленных заявок.
app.get('/orders', (req, res) => {
  res.render('orders', {
    active: 'orders',
    title: 'Заявки — Учебный интернет-магазин',
    orders: allOrders()
  });
});

// Новая функция: JSON API каталога и заявок.
app.get('/api/products', (req, res) => {
  res.json(products);
});

app.get('/api/products/:id', (req, res) => {
  const product = findProduct(req.params.id);
  if (!product) {
    res.status(404).json({ error: 'Товар не найден' });
    return;
  }
  res.json(product);
});

app.get('/api/orders', (req, res) => {
  res.json(allOrders());
});

// Новая функция: собственная страница 404.
app.use((req, res) => {
  res.status(404).render('404', {
    active: '',
    title: 'Страница не найдена — Учебный интернет-магазин'
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});
