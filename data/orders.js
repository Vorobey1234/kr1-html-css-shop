// Хранилище заявок в оперативной памяти сервера.
// Раньше форма заявки обрабатывалась в браузере (js/main.js) и никуда
// не сохранялась, теперь заявки отправляются на сервер и хранятся здесь.

let orders = [];

function addOrder(fields) {
  const order = {
    number: orders.length + 1,
    createdAt: new Date().toISOString(),
    name: fields.name,
    email: fields.email,
    phone: fields.phone,
    contactDate: fields.date || '',
    topic: fields.topic,
    product: fields.product,
    comment: fields.comment || ''
  };
  orders.push(order);
  return order;
}

function allOrders() {
  return orders.slice().reverse();
}

module.exports = { addOrder, allOrders };
